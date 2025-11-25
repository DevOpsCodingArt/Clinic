const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");
const { fork } = require("child_process");
const { getPrinterService } = require("./utils/printer");

const isDev = process.env.NODE_ENV !== "production";

let mainWindow;
let nextProcess;
const printerService = getPrinterService();

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    title: "Clinical MS Desktop",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });
  const url = isDev ? "http://localhost:3000" : "http://localhost:3000";
  mainWindow.loadURL(url);

  // Open DevTools for debugging
  // if (isDev) {
  //   mainWindow.webContents.openDevTools();
  // }

  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

function startNextProd() {
  const appRoot = path.join(__dirname, "..");
  const nextCli = path.join(
    appRoot,
    "node_modules",
    "next",
    "dist",
    "bin",
    "next"
  );
  nextProcess = fork(nextCli, ["start", "-p", "3000"], {
    cwd: appRoot,
    env: { ...process.env, NODE_ENV: "production" },
    stdio: "inherit",
  });
}

app.whenReady().then(() => {
  if (isDev) {
    // Next dev already started via concurrent script
    setTimeout(createWindow, 1500);
  } else {
    startNextProd();
    setTimeout(createWindow, 4000);
  }
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
app.on("before-quit", () => {
  if (nextProcess) nextProcess.kill();
});

ipcMain.handle("app:version", () => app.getVersion());

// Printer handlers
ipcMain.handle("printers:getAll", async (event) => {
  try {
    // Use the printer service to get all printers with better detection
    const printers = printerService.getAllPrinters();
    console.log(
      "[Printers] Found printers:",
      printers.map((p) => p.name)
    );

    // Map to format expected by frontend
    return printers.map((p) => ({
      name: p.name,
      displayName: p.name,
      isDefault: false, // Will be determined by scoring in detectThermalPrinter
      status: p.isPrinterOnline ? "ready" : "offline",
      port: p.port,
      driver: p.driver,
    }));
  } catch (e) {
    console.error("[Printers] Error getting printers:", e);
    // Fallback to Electron's method
    const wc = event.sender;
    try {
      if (typeof wc.getPrintersAsync === "function") {
        return await wc.getPrintersAsync();
      }
      return wc.getPrinters();
    } catch (e2) {
      return [];
    }
  }
});

ipcMain.handle("printers:getDefault", async (event) => {
  const wc = event.sender;
  try {
    const printers =
      typeof wc.getPrintersAsync === "function"
        ? await wc.getPrintersAsync()
        : wc.getPrinters();
    if (Array.isArray(printers)) {
      return printers.find((p) => p.isDefault) || null;
    }
  } catch {}
  return null;
});

ipcMain.handle("printers:printTest", async (event, { deviceName } = {}) => {
  console.log("[Print] Received deviceName:", deviceName);

  try {
    // Initialize printer with the specified device name
    if (deviceName) {
      await printerService.setPrinter(deviceName);
    } else {
      await printerService.initialize();
    }

    // Print test receipt using ESC/POS
    const result = await printerService.printTestReceipt();
    console.log("[Print] Result:", result);

    return {
      success: result.success,
      deviceName: result.printerName,
      reason: result.error || null,
    };
  } catch (error) {
    console.error("[Print] Error:", error);
    return {
      success: false,
      reason: error.message,
      deviceName: deviceName,
    };
  }
});

ipcMain.handle(
  "printers:printInvoice",
  async (event, { deviceName, invoiceData } = {}) => {
    console.log("[Print Invoice] Received deviceName:", deviceName);
    console.log("[Print Invoice] Invoice data:", invoiceData);

    try {
      // Initialize printer with the specified device name
      if (deviceName) {
        await printerService.setPrinter(deviceName);
      } else {
        await printerService.initialize();
      }

      // Print invoice receipt using ESC/POS
      const result = await printerService.printInvoiceReceipt(invoiceData);
      console.log("[Print Invoice] Result:", result);

      return {
        success: result.success,
        deviceName: result.printerName,
        reason: result.error || null,
      };
    } catch (error) {
      console.error("[Print Invoice] Error:", error);
      return {
        success: false,
        reason: error.message,
        deviceName: deviceName,
      };
    }
  }
);

// Non-print connectivity/status test
ipcMain.handle(
  "printers:testConnection",
  async (event, { deviceName } = {}) => {
    const wc = event.sender;
    try {
      const printers =
        typeof wc.getPrintersAsync === "function"
          ? await wc.getPrintersAsync()
          : wc.getPrinters();
      const norm = (s) => (s || "").toLowerCase().trim();
      const target = norm(deviceName);
      const match = printers.find((p) => {
        const n = norm(p.name);
        const d = norm(p.displayName);
        return (
          n === target ||
          d === target ||
          n.includes(target) ||
          target.includes(n) ||
          (d && d.includes(target)) ||
          (target && target.includes(d))
        );
      });
      if (!match) return { found: false, online: false };
      // If we can see it in list, treat as online (spooler reachable). Provide status if available.
      return { found: true, status: match.status || "unknown", online: true };
    } catch (e) {
      return { found: false, error: e.message };
    }
  }
);

ipcMain.handle(
  "printers:printHtml",
  async (event, { html, deviceName, options } = {}) => {
    const temp = new BrowserWindow({
      show: false,
      webPreferences: { offscreen: true },
    });
    await temp.loadURL(
      `data:text/html;charset=utf-8,${encodeURIComponent(
        html || "<html></html>"
      )}`
    );
    return new Promise((resolve) => {
      temp.webContents.print(
        {
          silent: Boolean(options?.silent),
          printBackground: options?.printBackground !== false,
          deviceName: deviceName || undefined,
          pageSize: options?.pageSize,
        },
        (success, failureReason) => {
          setTimeout(() => {
            if (!temp.isDestroyed()) temp.close();
          }, 100);
          if (!success) {
            return resolve({
              success: false,
              canceled: failureReason === "Print job canceled",
              reason: failureReason,
            });
          }
          resolve({ success: true });
        }
      );
    });
  }
);
