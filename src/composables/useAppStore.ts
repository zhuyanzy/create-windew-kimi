import { ref, readonly } from 'vue'

type Theme = 'light' | 'dark' | 'system'

interface AppState {
  theme: Theme
  language: string
  recentFiles: string[]
}

interface UserState {
  name: string
  preferences: Record<string, unknown>
}

const appState = ref<AppState>({
  theme: 'system',
  language: 'zh-CN',
  recentFiles: []
})

const userState = ref<UserState>({
  name: '',
  preferences: {}
})

const isLoading = ref(false)
const error = ref<string | null>(null)

export function useAppStore() {
  const loadAppConfig = async () => {
    isLoading.value = true
    error.value = null
    try {
      const app = await window.electronAPI.store.get('app')
      if (app) {
        appState.value = {
          theme: app.theme,
          language: app.language,
          recentFiles: app.recentFiles
        }
      }
    } catch (e) {
      error.value = String(e)
    } finally {
      isLoading.value = false
    }
  }

  const loadUserConfig = async () => {
    isLoading.value = true
    error.value = null
    try {
      const user = await window.electronAPI.store.get('user')
      if (user) {
        userState.value = {
          name: user.name,
          preferences: user.preferences
        }
      }
    } catch (e) {
      error.value = String(e)
    } finally {
      isLoading.value = false
    }
  }

  const saveAppConfig = async (config: Partial<AppState>) => {
    isLoading.value = true
    error.value = null
    try {
      const current = await window.electronAPI.store.get('app')
      const newConfig = { ...current, ...config }
      await window.electronAPI.store.set('app', newConfig)
      appState.value = {
        theme: newConfig.theme,
        language: newConfig.language,
        recentFiles: newConfig.recentFiles
      }
      return true
    } catch (e) {
      error.value = String(e)
      return false
    } finally {
      isLoading.value = false
    }
  }

  const saveUserConfig = async (config: Partial<UserState>) => {
    isLoading.value = true
    error.value = null
    try {
      const current = await window.electronAPI.store.get('user')
      const newConfig = { ...current, ...config }
      await window.electronAPI.store.set('user', newConfig)
      userState.value = {
        name: newConfig.name,
        preferences: newConfig.preferences
      }
      return true
    } catch (e) {
      error.value = String(e)
      return false
    } finally {
      isLoading.value = false
    }
  }

  const setTheme = async (theme: Theme) => {
    return saveAppConfig({ theme })
  }

  const setLanguage = async (language: string) => {
    return saveAppConfig({ language })
  }

  const setUserName = async (name: string) => {
    return saveUserConfig({ name })
  }

  const addRecentFile = async (filePath: string) => {
    await window.electronAPI.fs.addRecentFile(filePath)
    const recentFiles = await window.electronAPI.fs.getRecentFiles()
    appState.value.recentFiles = recentFiles
  }

  const loadRecentFiles = async () => {
    const recentFiles = await window.electronAPI.fs.getRecentFiles()
    appState.value.recentFiles = recentFiles
  }

  const clearAllData = async () => {
    isLoading.value = true
    try {
      await window.electronAPI.store.clear()
      appState.value = {
        theme: 'system',
        language: 'zh-CN',
        recentFiles: []
      }
      userState.value = {
        name: '',
        preferences: {}
      }
      return true
    } catch (e) {
      error.value = String(e)
      return false
    } finally {
      isLoading.value = false
    }
  }

  return {
    appState: readonly(appState),
    userState: readonly(userState),
    isLoading: readonly(isLoading),
    error: readonly(error),
    loadAppConfig,
    loadUserConfig,
    saveAppConfig,
    saveUserConfig,
    setTheme,
    setLanguage,
    setUserName,
    addRecentFile,
    loadRecentFiles,
    clearAllData
  }
}
