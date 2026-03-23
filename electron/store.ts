import Store from 'electron-store'

export interface AppStoreSchema {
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

const store = new Store<AppStoreSchema>({
  name: 'app-config',
  defaults: {
    app: {
      theme: 'system',
      language: 'zh-CN',
      windowBounds: {
        width: 1200,
        height: 800
      },
      recentFiles: []
    },
    user: {
      name: '',
      preferences: {}
    }
  }
})

export default store
