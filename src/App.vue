<template>
  <div class="app" :class="themeClass">
    <router-view />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useAppStore } from './composables/useAppStore'

const { appState, loadAppConfig } = useAppStore()

const themeClass = computed(() => {
  const theme = appState.value.theme
  if (theme === 'system') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  }
  return theme
})

onMounted(() => {
  loadAppConfig()
})
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body, #app, .app {
  height: 100%;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}

.app {
  background: var(--bg-color);
  color: var(--text-color);
  transition: background 0.3s, color 0.3s;
}

.app.light {
  --bg-color: #f5f5f5;
  --text-color: #333;
  --card-bg: #fff;
  --border-color: #ddd;
  --primary-color: #4a90d9;
  --hover-bg: #e8e8e8;
}

.app.dark {
  --bg-color: #1a1a1a;
  --text-color: #e0e0e0;
  --card-bg: #2a2a2a;
  --border-color: #444;
  --primary-color: #5aa0e9;
  --hover-bg: #3a3a3a;
}

button {
  font-family: inherit;
}
</style>
