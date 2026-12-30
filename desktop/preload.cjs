const { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("akbDesktop", {
  connectCodex: () => ipcRenderer.invoke("connect-codex"),
  connectClaude: () => ipcRenderer.invoke("connect-claude"),
});
