const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electronAPI", {
  isElectron: true,
  getVersion: () => ipcRenderer.invoke("app:version"),
  getPrinters: () => ipcRenderer.invoke("printers:getAll"),
  getDefaultPrinter: () => ipcRenderer.invoke("printers:getDefault"),
  printTest: (deviceName) =>
    ipcRenderer.invoke("printers:printTest", { deviceName }),
  printHtml: (html, deviceName, options) =>
    ipcRenderer.invoke("printers:printHtml", { html, deviceName, options }),
});
