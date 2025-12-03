"use strict";
const electron = require("electron");
electron.contextBridge.exposeInMainWorld("api", {
  resources: {
    create: (dto) => electron.ipcRenderer.invoke("resources:create", dto),
    list: (collectionId) => electron.ipcRenderer.invoke("resources:list", collectionId),
    get: (id) => electron.ipcRenderer.invoke("resources:get", id),
    update: (dto) => electron.ipcRenderer.invoke("resources:update", dto),
    delete: (id) => electron.ipcRenderer.invoke("resources:delete", id)
  },
  collections: {
    create: (dto) => electron.ipcRenderer.invoke("collections:create", dto),
    list: () => electron.ipcRenderer.invoke("collections:list"),
    update: (dto) => electron.ipcRenderer.invoke("collections:update", dto),
    delete: (id) => electron.ipcRenderer.invoke("collections:delete", id)
  },
  search: {
    query: (query) => electron.ipcRenderer.invoke("search:query", query)
  },
  config: {
    getPort: () => electron.ipcRenderer.invoke("config:get-port"),
    setPort: (port) => electron.ipcRenderer.invoke("config:set-port", port),
    getTheme: () => electron.ipcRenderer.invoke("config:get-theme"),
    setTheme: (theme) => electron.ipcRenderer.invoke("config:set-theme", theme)
  }
});
