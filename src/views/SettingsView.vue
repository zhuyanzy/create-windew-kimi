<template>
  <div class="settings-view">
    <header class="header">
      <h1>设置</h1>
    </header>

    <main class="content">
      <section class="card">
        <h2>外观设置</h2>
        <div class="form-group">
          <label>主题</label>
          <select v-model="theme" @change="handleThemeChange">
            <option value="light">浅色</option>
            <option value="dark">深色</option>
            <option value="system">跟随系统</option>
          </select>
        </div>
        <div class="form-group">
          <label>语言</label>
          <select v-model="language" @change="handleLanguageChange">
            <option value="zh-CN">简体中文</option>
            <option value="en-US">English</option>
          </select>
        </div>
      </section>

      <section class="card">
        <h2>用户设置</h2>
        <div class="form-group">
          <label>用户名</label>
          <input 
            v-model="userName" 
            type="text" 
            placeholder="请输入用户名"
            @blur="handleUserNameChange"
          />
        </div>
      </section>

      <section class="card">
        <h2>数据管理</h2>
        <div class="data-actions">
          <button class="btn btn-danger" @click="handleClearData">清除所有数据</button>
        </div>
        <div v-if="saveMessage" class="message" :class="{ success: saveSuccess }">
          {{ saveMessage }}
        </div>
      </section>

      <section class="card">
        <h2>关于</h2>
        <div class="about-info">
          <p><strong>应用名称:</strong> Electron Vue App</p>
          <p><strong>版本:</strong> 1.0.0</p>
          <p><strong>技术栈:</strong> Electron + Vue 3 + TypeScript + Vite</p>
        </div>
      </section>
    </main>

    <footer class="footer">
      <button class="btn" @click="closeSettings">关闭</button>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useAppStore } from '../composables/useAppStore'
import { useWindow } from '../composables/useWindow'

const { appState, userState, loadAppConfig, loadUserConfig, setTheme, setLanguage, setUserName, clearAllData } = useAppStore()
const { closeWindow } = useWindow()

const theme = ref<'light' | 'dark' | 'system'>('system')
const language = ref('zh-CN')
const userName = ref('')
const saveMessage = ref('')
const saveSuccess = ref(false)

const loadSettings = async () => {
  await loadAppConfig()
  await loadUserConfig()
  theme.value = appState.value.theme
  language.value = appState.value.language
  userName.value = userState.value.name
}

const showMessage = (message: string, success: boolean = true) => {
  saveMessage.value = message
  saveSuccess.value = success
  setTimeout(() => {
    saveMessage.value = ''
  }, 3000)
}

const handleThemeChange = async () => {
  const success = await setTheme(theme.value)
  showMessage(success ? '主题已保存' : '保存失败', success)
}

const handleLanguageChange = async () => {
  const success = await setLanguage(language.value)
  showMessage(success ? '语言已保存' : '保存失败', success)
}

const handleUserNameChange = async () => {
  const success = await setUserName(userName.value)
  showMessage(success ? '用户名已保存' : '保存失败', success)
}

const handleClearData = async () => {
  if (confirm('确定要清除所有数据吗？此操作不可恢复。')) {
    const success = await clearAllData()
    if (success) {
      theme.value = 'system'
      language.value = 'zh-CN'
      userName.value = ''
    }
    showMessage(success ? '数据已清除' : '清除失败', success)
  }
}

const closeSettings = async () => {
  await closeWindow('settings')
}

onMounted(() => {
  loadSettings()
})
</script>

<style scoped>
.settings-view {
  display: flex;
  flex-direction: column;
  height: 100%;
  max-width: 600px;
  margin: 0 auto;
}

.header {
  padding: 20px 24px;
  background: var(--card-bg);
  border-bottom: 1px solid var(--border-color);
}

.header h1 {
  font-size: 18px;
  font-weight: 600;
}

.content {
  flex: 1;
  padding: 20px 24px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.card {
  background: var(--card-bg);
  border-radius: 10px;
  padding: 16px 20px;
  border: 1px solid var(--border-color);
}

.card h2 {
  font-size: 14px;
  margin-bottom: 16px;
  color: var(--primary-color);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.form-group {
  margin-bottom: 16px;
}

.form-group:last-child {
  margin-bottom: 0;
}

.form-group label {
  display: block;
  font-size: 13px;
  font-weight: 500;
  margin-bottom: 6px;
  color: var(--text-color);
}

.form-group select,
.form-group input {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid var(--border-color);
  border-radius: 6px;
  background: var(--bg-color);
  color: var(--text-color);
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s;
}

.form-group select:focus,
.form-group input:focus {
  border-color: var(--primary-color);
}

.data-actions {
  display: flex;
  gap: 12px;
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

.btn-danger {
  background: #dc3545;
  color: white;
  border-color: #dc3545;
}

.btn-danger:hover {
  background: #c82333;
}

.message {
  margin-top: 12px;
  padding: 10px 12px;
  border-radius: 6px;
  font-size: 13px;
  background: #f8d7da;
  color: #721c24;
}

.message.success {
  background: #d4edda;
  color: #155724;
}

.about-info {
  font-size: 13px;
  line-height: 1.8;
}

.about-info p {
  margin-bottom: 4px;
}

.footer {
  padding: 16px 24px;
  background: var(--card-bg);
  border-top: 1px solid var(--border-color);
  display: flex;
  justify-content: flex-end;
}
</style>
