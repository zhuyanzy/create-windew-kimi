<template>
  <div class="main-view">
    <header class="header">
      <h1>Electron Vue App</h1>
      <div class="header-actions">
        <button class="btn" @click="openSettings">⚙️ 设置</button>
        <button class="btn" @click="createChildWindow">📄 新建窗口</button>
      </div>
    </header>

    <main class="content">
      <section class="card">
        <h2>窗口管理</h2>
        <div class="window-controls">
          <button class="btn btn-primary" @click="minimizeMainWindow">最小化</button>
          <button class="btn btn-primary" @click="maximizeMainWindow">最大化/还原</button>
          <button class="btn" @click="hideMainWindow">隐藏</button>
          <button class="btn" @click="showMainWindow">显示</button>
        </div>
        <div v-if="mainWindowState" class="state-info">
          <p>状态: {{ formatWindowState(mainWindowState) }}</p>
        </div>
      </section>

      <section class="card">
        <h2>文件系统</h2>
        <div class="file-controls">
          <button class="btn btn-primary" @click="handleSelectFolder">📁 选择文件夹</button>
          <button class="btn" @click="handleSelectFile">📄 选择文件</button>
          <button class="btn" @click="clearFileSelection" v-if="selectedFolder">清除</button>
        </div>
        
        <div v-if="selectedFolder" class="folder-info">
          <p class="folder-path">📂 {{ selectedFolder }}</p>
          <div v-if="isLoading" class="loading">加载中...</div>
          <div v-else-if="fileList.length > 0" class="file-list">
            <table>
              <thead>
                <tr>
                  <th>名称</th>
                  <th>类型</th>
                  <th>大小</th>
                  <th>修改时间</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="file in fileList" :key="file.path" :class="{ 'is-dir': file.isDirectory }">
                  <td>{{ file.name }}</td>
                  <td>{{ file.isDirectory ? '文件夹' : '文件' }}</td>
                  <td>{{ file.isDirectory ? '-' : formatFileSize(file.size) }}</td>
                  <td>{{ formatDate(file.modifiedTime) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div v-else class="empty">文件夹为空</div>
        </div>
      </section>

      <section class="card">
        <h2>用户配置</h2>
        <div class="config-info">
          <p><strong>主题:</strong> {{ appState.theme }}</p>
          <p><strong>语言:</strong> {{ appState.language }}</p>
          <p><strong>用户名:</strong> {{ userState.name || '未设置' }}</p>
        </div>
        <div v-if="appState.recentFiles.length > 0" class="recent-files">
          <h3>最近文件</h3>
          <ul>
            <li v-for="(file, index) in appState.recentFiles" :key="index">{{ file }}</li>
          </ul>
        </div>
      </section>
    </main>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useWindow } from '../composables/useWindow'
import { useFileSystem } from '../composables/useFileSystem'
import { useAppStore } from '../composables/useAppStore'

const { 
  minimizeWindow, 
  maximizeWindow, 
  hideWindow, 
  showWindow, 
  getWindowState,
  openSettingsWindow,
  createChildWindow: createWindow
} = useWindow()

const { 
  selectedFolder, 
  fileList, 
  isLoading, 
  selectFolder, 
  readDirectory, 
  formatFileSize, 
  formatDate,
  clearSelection
} = useFileSystem()

const { appState, userState, loadAppConfig, loadUserConfig, loadRecentFiles } = useAppStore()

const mainWindowState = ref<{ isMinimized: boolean; isMaximized: boolean; isVisible: boolean; isFocused: boolean } | null>(null)

const updateMainWindowState = async () => {
  mainWindowState.value = await getWindowState('main')
}

const formatWindowState = (state: { isMinimized: boolean; isMaximized: boolean; isVisible: boolean; isFocused: boolean }) => {
  const states = []
  if (state.isMinimized) states.push('最小化')
  if (state.isMaximized) states.push('最大化')
  if (state.isVisible) states.push('可见')
  if (state.isFocused) states.push('聚焦')
  return states.join(', ') || '正常'
}

const minimizeMainWindow = async () => {
  await minimizeWindow('main')
  await updateMainWindowState()
}

const maximizeMainWindow = async () => {
  await maximizeWindow('main')
  await updateMainWindowState()
}

const hideMainWindow = async () => {
  await hideWindow('main')
  await updateMainWindowState()
}

const showMainWindow = async () => {
  await showWindow('main')
  await updateMainWindowState()
}

const openSettings = async () => {
  await openSettingsWindow()
}

const createChildWindow = async () => {
  const timestamp = Date.now()
  await createWindow(`child-${timestamp}`, `子窗口 ${timestamp}`, 800, 600)
}

const handleSelectFolder = async () => {
  const folder = await selectFolder()
  if (folder) {
    await readDirectory(folder)
  }
}

const handleSelectFile = async () => {
  // 这里可以添加文件选择逻辑
  console.log('选择文件')
}

const clearFileSelection = () => {
  clearSelection()
}

onMounted(async () => {
  await loadAppConfig()
  await loadUserConfig()
  await loadRecentFiles()
  await updateMainWindowState()
})
</script>

<style scoped>
.main-view {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  background: var(--card-bg);
  border-bottom: 1px solid var(--border-color);
}

.header h1 {
  font-size: 20px;
  font-weight: 600;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.content {
  flex: 1;
  padding: 24px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.card {
  background: var(--card-bg);
  border-radius: 12px;
  padding: 20px;
  border: 1px solid var(--border-color);
}

.card h2 {
  font-size: 16px;
  margin-bottom: 16px;
  color: var(--primary-color);
}

.btn {
  padding: 8px 16px;
  border: 1px solid var(--border-color);
  background: var(--bg-color);
  color: var(--text-color);
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.2s;
}

.btn:hover {
  background: var(--hover-bg);
}

.btn-primary {
  background: var(--primary-color);
  color: white;
  border-color: var(--primary-color);
}

.btn-primary:hover {
  opacity: 0.9;
}

.window-controls {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.state-info {
  margin-top: 12px;
  padding: 12px;
  background: var(--bg-color);
  border-radius: 6px;
  font-size: 14px;
}

.file-controls {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
}

.folder-info {
  margin-top: 16px;
}

.folder-path {
  padding: 12px;
  background: var(--bg-color);
  border-radius: 6px;
  font-family: monospace;
  font-size: 13px;
  margin-bottom: 12px;
  word-break: break-all;
}

.file-list {
  max-height: 300px;
  overflow-y: auto;
}

.file-list table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}

.file-list th,
.file-list td {
  padding: 10px 12px;
  text-align: left;
  border-bottom: 1px solid var(--border-color);
}

.file-list th {
  font-weight: 600;
  background: var(--bg-color);
  position: sticky;
  top: 0;
}

.file-list tr.is-dir {
  background: rgba(74, 144, 217, 0.05);
}

.file-list tr:hover {
  background: var(--hover-bg);
}

.loading,
.empty {
  padding: 40px;
  text-align: center;
  color: #888;
}

.config-info {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 12px;
}

.config-info p {
  padding: 12px;
  background: var(--bg-color);
  border-radius: 6px;
}

.recent-files {
  margin-top: 16px;
}

.recent-files h3 {
  font-size: 14px;
  margin-bottom: 8px;
}

.recent-files ul {
  list-style: none;
  font-size: 13px;
}

.recent-files li {
  padding: 8px 12px;
  background: var(--bg-color);
  border-radius: 4px;
  margin-bottom: 4px;
  font-family: monospace;
}
</style>
