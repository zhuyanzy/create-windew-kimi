import { ref, readonly } from 'vue'

interface FileInfo {
  name: string
  path: string
  isDirectory: boolean
  size: number
  modifiedTime: string
}

const selectedFolder = ref<string>('')
const fileList = ref<FileInfo[]>([])
const isLoading = ref(false)
const error = ref<string | null>(null)

export function useFileSystem() {
  const selectFolder = async (): Promise<string | null> => {
    isLoading.value = true
    error.value = null
    try {
      const folderPath = await window.electronAPI.dialog.selectFolder()
      if (folderPath) {
        selectedFolder.value = folderPath
        return folderPath
      }
      return null
    } catch (e) {
      error.value = String(e)
      return null
    } finally {
      isLoading.value = false
    }
  }

  const selectFile = async (filters?: Electron.FileFilter[]): Promise<string | null> => {
    isLoading.value = true
    error.value = null
    try {
      const filePath = await window.electronAPI.dialog.selectFile(filters)
      return filePath
    } catch (e) {
      error.value = String(e)
      return null
    } finally {
      isLoading.value = false
    }
  }

  const readDirectory = async (dirPath?: string): Promise<FileInfo[]> => {
    const targetPath = dirPath || selectedFolder.value
    if (!targetPath) {
      error.value = '未选择文件夹'
      return []
    }

    isLoading.value = true
    error.value = null
    try {
      const files = await window.electronAPI.fs.readDirectory(targetPath)
      fileList.value = files
      return files
    } catch (e) {
      error.value = String(e)
      return []
    } finally {
      isLoading.value = false
    }
  }

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const formatDate = (isoString: string): string => {
    const date = new Date(isoString)
    return date.toLocaleString('zh-CN')
  }

  const clearSelection = () => {
    selectedFolder.value = ''
    fileList.value = []
    error.value = null
  }

  return {
    selectedFolder: readonly(selectedFolder),
    fileList: readonly(fileList),
    isLoading: readonly(isLoading),
    error: readonly(error),
    selectFolder,
    selectFile,
    readDirectory,
    formatFileSize,
    formatDate,
    clearSelection
  }
}
