const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");
const { fork } = require("child_process");
const isDev = process.env.NODE_ENV !== "production";

let mainWindow;
let nextProcess;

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
  const wc = event.sender;
  try {
    if (typeof wc.getPrintersAsync === "function") {
      return await wc.getPrintersAsync();
    }
    // Fallback for older Electron
    return wc.getPrinters();
  } catch (e) {
    return [];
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
  const parent = BrowserWindow.fromWebContents(event.sender);
  const temp = new BrowserWindow({
    show: false,
    webPreferences: {
      offscreen: true,
    },
  });

  const html = `<!DOCTYPE html><html><head><meta charset="utf-8" /><title>Test Receipt</title>
  <style>
  body { font-family: 'Courier New', monospace; font-size: 12px; padding: 16px; }
  .h { text-align:center; font-weight:700; margin-bottom:8px; }
  .r { display:flex; justify-content:space-between; margin:4px 0; }
  @page { size: 80mm auto; margin: 0; }
  </style></head><body>
  <div class="h">TEST RECEIPT</div>
  <div class="r"><span>Date</span><span>${new Date().toLocaleDateString()}</span></div>
  <div class="r"><span>Time</span><span>${new Date().toLocaleTimeString()}</span></div>
  <div style="margin-top:10px; text-align:center;">If this printed, your printer works.</div>
  </body></html>`;

  await temp.loadURL(
    `data:text/html;charset=utf-8,${encodeURIComponent(html)}`
  );

  return new Promise((resolve) => {
    temp.webContents.print(
      {
        silent: false,
        printBackground: true,
        deviceName: deviceName || undefined,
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
});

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
