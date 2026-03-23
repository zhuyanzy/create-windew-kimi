"use strict";
const electron = require("electron");
const windowAPI = {
  create: (config) => electron.ipcRenderer.invoke("window:create", config),
  close: (id) => electron.ipcRenderer.invoke("window:close", id),
  minimize: (id) => electron.ipcRenderer.invoke("window:minimize", id),
  maximize: (id) => electron.ipcRenderer.invoke("window:maximize", id),
  hide: (id) => electron.ipcRenderer.invoke("window:hide", id),
  show: (id) => electron.ipcRenderer.invoke("window:show", id),
  getState: (id) => electron.ipcRenderer.invoke("window:getState", id),
  createSettings: () => electron.ipcRenderer.invoke("window:createSettings")
};
const storeAPI = {
  get: (key) => electron.ipcRenderer.invoke("store:get", key),
  set: (key, value) => electron.ipcRenderer.invoke("store:set", key, value),
  delete: (key) => electron.ipcRenderer.invoke("store:delete", key),
  clear: () => electron.ipcRenderer.invoke("store:clear")
};
const dialogAPI = {
  selectFolder: () => electron.ipcRenderer.invoke("dialog:selectFolder"),
  selectFile: (filters) => electron.ipcRenderer.invoke("dialog:selectFile", filters)
};
const fileSystemAPI = {
  readDirectory: (dirPath) => electron.ipcRenderer.invoke("fs:readDirectory", dirPath),
  addRecentFile: (filePath) => electron.ipcRenderer.invoke("fs:addRecentFile", filePath),
  getRecentFiles: () => electron.ipcRenderer.invoke("fs:getRecentFiles")
};
electron.contextBridge.exposeInMainWorld("electronAPI", {
  window: windowAPI,
  store: storeAPI,
  dialog: dialogAPI,
  fs: fileSystemAPI
});
