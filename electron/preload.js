const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electronAPI", {
  isElectron: true,
  printThermal: (bill) => ipcRenderer.invoke("print:thermal", bill),
  printEscpos: (bill) => ipcRenderer.invoke("print:escpos", bill),
  getVersion: () => ipcRenderer.invoke("app:version"),
});
