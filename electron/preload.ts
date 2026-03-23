import { contextBridge, ipcRenderer } from 'electron'

export interface WindowAPI {
  create: (config: { id: string; title?: string; width?: number; height?: number }) => Promise<boolean>
  close: (id: string) => Promise<boolean>
  minimize: (id: string) => Promise<boolean>
  maximize: (id: string) => Promise<boolean>
  hide: (id: string) => Promise<boolean>
  show: (id: string) => Promise<boolean>
  getState: (id: string) => Promise<{ isMinimized: boolean; isMaximized: boolean; isVisible: boolean; isFocused: boolean } | null>
  createSettings: () => Promise<boolean>
}

export interface StoreAPI {
  get: <K extends keyof AppStoreSchema>(key: K) => Promise<AppStoreSchema[K]>
  set: <K extends keyof AppStoreSchema>(key: K, value: AppStoreSchema[K]) => Promise<boolean>
  delete: <K extends keyof AppStoreSchema>(key: K) => Promise<boolean>
  clear: () => Promise<boolean>
}

export interface DialogAPI {
  selectFolder: () => Promise<string | null>
  selectFile: (filters?: Electron.FileFilter[]) => Promise<string | null>
}

export interface FileSystemAPI {
  readDirectory: (dirPath: string) => Promise<Array<{
    name: string
    path: string
    isDirectory: boolean
    size: number
    modifiedTime: string
  }>>
  addRecentFile: (filePath: string) => Promise<boolean>
  getRecentFiles: () => Promise<string[]>
}

declare global {
  interface Window {
    electronAPI: {
      window: WindowAPI
      store: StoreAPI
      dialog: DialogAPI
      fs: FileSystemAPI
    }
  }
  
  type AppStoreSchema = import('./store').AppStoreSchema
}

const windowAPI: WindowAPI = {
  create: (config) => ipcRenderer.invoke('window:create', config),
  close: (id) => ipcRenderer.invoke('window:close', id),
  minimize: (id) => ipcRenderer.invoke('window:minimize', id),
  maximize: (id) => ipcRenderer.invoke('window:maximize', id),
  hide: (id) => ipcRenderer.invoke('window:hide', id),
  show: (id) => ipcRenderer.invoke('window:show', id),
  getState: (id) => ipcRenderer.invoke('window:getState', id),
  createSettings: () => ipcRenderer.invoke('window:createSettings')
}

const storeAPI: StoreAPI = {
  get: (key) => ipcRenderer.invoke('store:get', key),
  set: (key, value) => ipcRenderer.invoke('store:set', key, value),
  delete: (key) => ipcRenderer.invoke('store:delete', key),
  clear: () => ipcRenderer.invoke('store:clear')
}

const dialogAPI: DialogAPI = {
  selectFolder: () => ipcRenderer.invoke('dialog:selectFolder'),
  selectFile: (filters) => ipcRenderer.invoke('dialog:selectFile', filters)
}

const fileSystemAPI: FileSystemAPI = {
  readDirectory: (dirPath) => ipcRenderer.invoke('fs:readDirectory', dirPath),
  addRecentFile: (filePath) => ipcRenderer.invoke('fs:addRecentFile', filePath),
  getRecentFiles: () => ipcRenderer.invoke('fs:getRecentFiles')
}

contextBridge.exposeInMainWorld('electronAPI', {
  window: windowAPI,
  store: storeAPI,
  dialog: dialogAPI,
  fs: fileSystemAPI
})
