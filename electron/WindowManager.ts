import { BrowserWindow, screen } from 'electron'
import { join } from 'path'

export interface WindowConfig {
  id: string
  title?: string
  width?: number
  height?: number
  x?: number
  y?: number
  resizable?: boolean
  minimizable?: boolean
  maximizable?: boolean
  alwaysOnTop?: boolean
  show?: boolean
  parent?: BrowserWindow
  modal?: boolean
}

export class WindowManager {
  private windows: Map<string, BrowserWindow> = new Map()
  private static instance: WindowManager

  static getInstance(): WindowManager {
    if (!WindowManager.instance) {
      WindowManager.instance = new WindowManager()
    }
    return WindowManager.instance
  }

  createWindow(config: WindowConfig): BrowserWindow {
    const {
      id,
      title = 'Electron Vue App',
      width = 1200,
      height = 800,
      resizable = true,
      minimizable = true,
      maximizable = true,
      alwaysOnTop = false,
      show = true,
      parent,
      modal = false
    } = config

    if (this.windows.has(id)) {
      const existingWindow = this.windows.get(id)!
      existingWindow.focus()
      return existingWindow
    }

    const primaryDisplay = screen.getPrimaryDisplay()
    const { width: screenWidth, height: screenHeight } = primaryDisplay.workAreaSize

    const windowOptions: Electron.BrowserWindowConstructorOptions = {
      title,
      width,
      height,
      x: config.x ?? Math.round((screenWidth - width) / 2),
      y: config.y ?? Math.round((screenHeight - height) / 2),
      resizable,
      minimizable,
      maximizable,
      alwaysOnTop,
      show: false,
      parent,
      modal,
      webPreferences: {
        preload: join(__dirname, 'preload.js'),
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: true
      },
      titleBarStyle: 'default'
    }

    const window = new BrowserWindow(windowOptions)

    if (process.env.VITE_DEV_SERVER_URL) {
      // 子窗口加载主页面，通过 URL hash 区分
      const route = id === 'settings' ? 'settings' : 'main'
      window.loadURL(`${process.env.VITE_DEV_SERVER_URL}#/${route}`)
      window.webContents.openDevTools()
    } else {
      const route = id === 'settings' ? 'settings' : 'main'
      window.loadFile(join(__dirname, '../dist/index.html'), {
        hash: `/${route}`
      })
    }

    window.once('ready-to-show', () => {
      if (show) {
        window.show()
        window.focus()
      }
    })

    window.on('closed', () => {
      this.windows.delete(id)
    })

    window.on('minimize', () => {
      console.log(`Window ${id} minimized`)
    })

    window.on('maximize', () => {
      console.log(`Window ${id} maximized`)
    })

    window.on('restore', () => {
      console.log(`Window ${id} restored`)
    })

    this.windows.set(id, window)
    return window
  }

  getWindow(id: string): BrowserWindow | undefined {
    return this.windows.get(id)
  }

  hasWindow(id: string): boolean {
    return this.windows.has(id)
  }

  closeWindow(id: string): boolean {
    const window = this.windows.get(id)
    if (window && !window.isDestroyed()) {
      window.close()
      return true
    }
    return false
  }

  minimizeWindow(id: string): boolean {
    const window = this.windows.get(id)
    if (window && !window.isDestroyed()) {
      window.minimize()
      return true
    }
    return false
  }

  maximizeWindow(id: string): boolean {
    const window = this.windows.get(id)
    if (window && !window.isDestroyed()) {
      if (window.isMaximized()) {
        window.unmaximize()
      } else {
        window.maximize()
      }
      return true
    }
    return false
  }

  hideWindow(id: string): boolean {
    const window = this.windows.get(id)
    if (window && !window.isDestroyed()) {
      window.hide()
      return true
    }
    return false
  }

  showWindow(id: string): boolean {
    const window = this.windows.get(id)
    if (window && !window.isDestroyed()) {
      window.show()
      window.focus()
      return true
    }
    return false
  }

  getAllWindows(): BrowserWindow[] {
    return Array.from(this.windows.values())
  }

  closeAllWindows(): void {
    this.windows.forEach((window, id) => {
      if (!window.isDestroyed()) {
        window.close()
      }
    })
    this.windows.clear()
  }

  getWindowState(id: string): { isMinimized: boolean; isMaximized: boolean; isVisible: boolean; isFocused: boolean } | null {
    const window = this.windows.get(id)
    if (!window || window.isDestroyed()) {
      return null
    }
    return {
      isMinimized: window.isMinimized(),
      isMaximized: window.isMaximized(),
      isVisible: window.isVisible(),
      isFocused: window.isFocused()
    }
  }
}

export default WindowManager.getInstance()
