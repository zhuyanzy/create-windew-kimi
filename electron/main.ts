import { app, ipcMain, dialog } from 'electron'
import { readdir, stat } from 'fs/promises'
import { join } from 'path'
import windowManager from './WindowManager'
import store from './store'

const createMainWindow = () => {
  const bounds = store.get('app.windowBounds')
  
  const mainWindow = windowManager.createWindow({
    id: 'main',
    title: 'Electron Vue App - 主窗口',
    width: bounds.width,
    height: bounds.height,
    x: bounds.x,
    y: bounds.y,
    resizable: true,
    minimizable: true,
    maximizable: true
  })

  mainWindow.on('close', () => {
    const bounds = mainWindow.getBounds()
    store.set('app.windowBounds', {
      width: bounds.width,
      height: bounds.height,
      x: bounds.x,
      y: bounds.y
    })
  })

  return mainWindow
}

const createSettingsWindow = () => {
  const mainWindow = windowManager.getWindow('main')
  
  return windowManager.createWindow({
    id: 'settings',
    title: '设置',
    width: 600,
    height: 500,
    resizable: false,
    minimizable: false,
    maximizable: false,
    parent: mainWindow,
    modal: true
  })
}

app.whenReady().then(() => {
  createMainWindow()

  app.on('activate', () => {
    if (windowManager.getAllWindows().length === 0) {
      createMainWindow()
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

ipcMain.handle('window:create', (_event, config: { id: string; title?: string; width?: number; height?: number }) => {
  const window = windowManager.createWindow({
    id: config.id,
    title: config.title,
    width: config.width,
    height: config.height
  })
  return !!window
})

ipcMain.handle('window:close', (_event, id: string) => {
  return windowManager.closeWindow(id)
})

ipcMain.handle('window:minimize', (_event, id: string) => {
  return windowManager.minimizeWindow(id)
})

ipcMain.handle('window:maximize', (_event, id: string) => {
  return windowManager.maximizeWindow(id)
})

ipcMain.handle('window:hide', (_event, id: string) => {
  return windowManager.hideWindow(id)
})

ipcMain.handle('window:show', (_event, id: string) => {
  return windowManager.showWindow(id)
})

ipcMain.handle('window:getState', (_event, id: string) => {
  return windowManager.getWindowState(id)
})

ipcMain.handle('window:createSettings', () => {
  const window = createSettingsWindow()
  return !!window
})

ipcMain.handle('store:get', <K extends keyof AppStoreSchema>(_event: unknown, key: K) => {
  return store.get(key)
})

ipcMain.handle('store:set', <K extends keyof AppStoreSchema>(_event: unknown, key: K, value: AppStoreSchema[K]) => {
  store.set(key, value)
  return true
})

ipcMain.handle('store:delete', <K extends keyof AppStoreSchema>(_event: unknown, key: K) => {
  store.delete(key as string)
  return true
})

ipcMain.handle('store:clear', () => {
  store.clear()
  return true
})

ipcMain.handle('dialog:selectFolder', async () => {
  const result = await dialog.showOpenDialog({
    properties: ['openDirectory'],
    title: '选择文件夹'
  })
  
  if (result.canceled || result.filePaths.length === 0) {
    return null
  }
  
  return result.filePaths[0]
})

ipcMain.handle('dialog:selectFile', async (_event, filters?: Electron.FileFilter[]) => {
  const result = await dialog.showOpenDialog({
    properties: ['openFile'],
    title: '选择文件',
    filters: filters || [{ name: '所有文件', extensions: ['*'] }]
  })
  
  if (result.canceled || result.filePaths.length === 0) {
    return null
  }
  
  return result.filePaths[0]
})

interface FileInfo {
  name: string
  path: string
  isDirectory: boolean
  size: number
  modifiedTime: string
}

ipcMain.handle('fs:readDirectory', async (_event, dirPath: string): Promise<FileInfo[]> => {
  try {
    const entries = await readdir(dirPath, { withFileTypes: true })
    const fileInfos: FileInfo[] = []
    
    for (const entry of entries) {
      const fullPath = join(dirPath, entry.name)
      try {
        const stats = await stat(fullPath)
        fileInfos.push({
          name: entry.name,
          path: fullPath,
          isDirectory: entry.isDirectory(),
          size: stats.size,
          modifiedTime: stats.mtime.toISOString()
        })
      } catch {
        // 跳过无法访问的文件
      }
    }
    
    return fileInfos.sort((a, b) => {
      if (a.isDirectory === b.isDirectory) {
        return a.name.localeCompare(b.name)
      }
      return a.isDirectory ? -1 : 1
    })
  } catch (error) {
    console.error('读取目录失败:', error)
    throw new Error(`读取目录失败: ${error}`)
  }
})

ipcMain.handle('fs:addRecentFile', (_event, filePath: string) => {
  const recentFiles = store.get('app.recentFiles')
  const filtered = recentFiles.filter(f => f !== filePath)
  filtered.unshift(filePath)
  store.set('app.recentFiles', filtered.slice(0, 10))
  return true
})

ipcMain.handle('fs:getRecentFiles', () => {
  return store.get('app.recentFiles')
})

declare global {
  type AppStoreSchema = import('./store').AppStoreSchema
}
