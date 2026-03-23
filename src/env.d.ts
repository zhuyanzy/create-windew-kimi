/// <reference types="vite/client" />

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<{}, {}, any>
  export default component
}

interface Window {
  electronAPI: {
    window: {
      create: (config: { id: string; title?: string; width?: number; height?: number }) => Promise<boolean>
      close: (id: string) => Promise<boolean>
      minimize: (id: string) => Promise<boolean>
      maximize: (id: string) => Promise<boolean>
      hide: (id: string) => Promise<boolean>
      show: (id: string) => Promise<boolean>
      getState: (id: string) => Promise<{ isMinimized: boolean; isMaximized: boolean; isVisible: boolean; isFocused: boolean } | null>
      createSettings: () => Promise<boolean>
    }
    store: {
      get: <K extends keyof AppStoreSchema>(key: K) => Promise<AppStoreSchema[K]>
      set: <K extends keyof AppStoreSchema>(key: K, value: AppStoreSchema[K]) => Promise<boolean>
      delete: <K extends keyof AppStoreSchema>(key: K) => Promise<boolean>
      clear: () => Promise<boolean>
    }
    dialog: {
      selectFolder: () => Promise<string | null>
      selectFile: (filters?: Electron.FileFilter[]) => Promise<string | null>
    }
    fs: {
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
  }
}

interface AppStoreSchema {
  app: {
    theme: 'light' | 'dark' | 'system'
    language: string
    windowBounds: {
      width: number
      height: number
      x?: number
      y?: number
    }
    recentFiles: string[]
  }
  user: {
    name: string
    preferences: Record<string, unknown>
  }
}
