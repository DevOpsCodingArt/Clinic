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
