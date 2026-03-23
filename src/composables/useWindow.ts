import { ref, readonly } from 'vue'

interface WindowState {
  isMinimized: boolean
  isMaximized: boolean
  isVisible: boolean
  isFocused: boolean
}

const windowStates = ref<Map<string, WindowState>>(new Map())
const isLoading = ref(false)
const error = ref<string | null>(null)

export function useWindow() {
  const createWindow = async (config: { 
    id: string; 
    title?: string; 
    width?: number; 
    height?: number 
  }): Promise<boolean> => {
    isLoading.value = true
    error.value = null
    try {
      const result = await window.electronAPI.window.create(config)
      return result
    } catch (e) {
      error.value = String(e)
      return false
    } finally {
      isLoading.value = false
    }
  }

  const closeWindow = async (id: string): Promise<boolean> => {
    isLoading.value = true
    error.value = null
    try {
      const result = await window.electronAPI.window.close(id)
      if (result) {
        windowStates.value.delete(id)
      }
      return result
    } catch (e) {
      error.value = String(e)
      return false
    } finally {
      isLoading.value = false
    }
  }

  const minimizeWindow = async (id: string): Promise<boolean> => {
    isLoading.value = true
    error.value = null
    try {
      const result = await window.electronAPI.window.minimize(id)
      if (result) {
        await updateWindowState(id)
      }
      return result
    } catch (e) {
      error.value = String(e)
      return false
    } finally {
      isLoading.value = false
    }
  }

  const maximizeWindow = async (id: string): Promise<boolean> => {
    isLoading.value = true
    error.value = null
    try {
      const result = await window.electronAPI.window.maximize(id)
      if (result) {
        await updateWindowState(id)
      }
      return result
    } catch (e) {
      error.value = String(e)
      return false
    } finally {
      isLoading.value = false
    }
  }

  const hideWindow = async (id: string): Promise<boolean> => {
    isLoading.value = true
    error.value = null
    try {
      const result = await window.electronAPI.window.hide(id)
      if (result) {
        await updateWindowState(id)
      }
      return result
    } catch (e) {
      error.value = String(e)
      return false
    } finally {
      isLoading.value = false
    }
  }

  const showWindow = async (id: string): Promise<boolean> => {
    isLoading.value = true
    error.value = null
    try {
      const result = await window.electronAPI.window.show(id)
      if (result) {
        await updateWindowState(id)
      }
      return result
    } catch (e) {
      error.value = String(e)
      return false
    } finally {
      isLoading.value = false
    }
  }

  const getWindowState = async (id: string): Promise<WindowState | null> => {
    try {
      const state = await window.electronAPI.window.getState(id)
      if (state) {
        windowStates.value.set(id, state)
      }
      return state
    } catch (e) {
      error.value = String(e)
      return null
    }
  }

  const updateWindowState = async (id: string) => {
    await getWindowState(id)
  }

  const openSettingsWindow = async (): Promise<boolean> => {
    isLoading.value = true
    error.value = null
    try {
      const result = await window.electronAPI.window.createSettings()
      return result
    } catch (e) {
      error.value = String(e)
      return false
    } finally {
      isLoading.value = false
    }
  }

  const createChildWindow = async (
    id: string, 
    title: string, 
    width: number = 800, 
    height: number = 600
  ): Promise<boolean> => {
    return createWindow({ id, title, width, height })
  }

  return {
    windowStates: readonly(windowStates),
    isLoading: readonly(isLoading),
    error: readonly(error),
    createWindow,
    closeWindow,
    minimizeWindow,
    maximizeWindow,
    hideWindow,
    showWindow,
    getWindowState,
    updateWindowState,
    openSettingsWindow,
    createChildWindow
  }
}
