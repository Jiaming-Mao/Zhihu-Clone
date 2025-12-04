<template>
  <header class="app-header">
    <div class="header-container">
      <!-- Logo -->
      <RouterLink to="/" class="header-logo">
        <span class="logo-text">知乎</span>
      </RouterLink>

      <!-- 导航链接 -->
      <nav class="header-nav">
        <RouterLink to="/follow" class="nav-link">关注</RouterLink>
        <RouterLink to="/" class="nav-link">推荐</RouterLink>
        <RouterLink to="/hot" class="nav-link">热榜</RouterLink>
        <a href="#" class="nav-link">专栏</a>
        <a href="#" class="nav-link">
          圈子
          <span class="badge-new">New</span>
        </a>
        <a href="#" class="nav-link">付费咨询</a>
        <a href="#" class="nav-link">知学堂</a>
      </nav>

      <!-- 搜索框 -->
      <div class="header-search">
        <div class="search-bar">
          <input
            v-model="searchQuery"
            type="search"
            class="search-input"
            placeholder="搜索"
            @keyup.enter="handleSearch"
          />
          <button class="search-button" @click="handleSearch">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
              <path d="M8 2a6 6 0 104.32 10.06l4.81 4.81 1.41-1.41-4.81-4.81A6 6 0 008 2zm0 2a4 4 0 110 8 4 4 0 010-8z"/>
            </svg>
          </button>
        </div>
        <a href="#" class="zhida-link">直答</a>
      </div>

      <!-- 操作按钮 -->
      <div class="header-actions">
        <!-- 创作下拉菜单 -->
        <div class="dropdown" ref="createDropdownRef">
          <button class="btn btn-outline" @click="toggleCreateDropdown">
            创作
          </button>
          <div v-if="isCreateDropdownOpen" class="dropdown-menu">
            <a href="#" class="dropdown-item" @click="handleCreateQuestion">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                <path d="M10 2a8 8 0 100 16 8 8 0 000-16zm1 11H9v-2h2v2zm0-4H9V5h2v4z"/>
              </svg>
              提问题
            </a>
            <a href="#" class="dropdown-item" @click="handleWriteAnswer">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                <path d="M2 10l2 2 8-8-2-2-8 8zM1 14h3l9-9-3-3-9 9v3z"/>
              </svg>
              写回答
            </a>
            <a href="#" class="dropdown-item" @click="handleCreateMoment">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                <path d="M10 2a8 8 0 100 16 8 8 0 000-16zm1 11H9v-2h2v2zm0-4H9V5h2v4z"/>
              </svg>
              发想法
            </a>
            <a href="#" class="dropdown-item" @click="handleWriteArticle">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                <path d="M3 2h14v16H3V2zm2 2v12h10V4H5zm2 2h6v2H7V6zm0 4h6v2H7v-2z"/>
              </svg>
              写文章
            </a>
            <a href="#" class="dropdown-item" @click="handleUploadVideo">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                <path d="M2 4v12h12V4H2zm10 10H4V6h8v8zm2-8v8l4-4-4-4z"/>
              </svg>
              发视频
            </a>
          </div>
        </div>

        <!-- 通知按钮 - 80条 -->
        <div class="dropdown" ref="notificationDropdownRef">
          <button class="icon-btn" @click="toggleNotifications" title="通知">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
              <path d="M10 2a6 6 0 016 6v4l2 2v1H2v-1l2-2V8a6 6 0 016-6zm0 16a2 2 0 01-2-2h4a2 2 0 01-2 2z"/>
            </svg>
            <span class="badge">{{ notificationCount }}</span>
          </button>
          <div v-if="isNotificationPanelOpen" class="panel-dropdown">
            <NotificationPanel
              :notification-count="notificationCount"
              @close="closeNotificationPanel"
            />
          </div>
        </div>

        <!-- 私信按钮 - 229条 -->
        <div class="dropdown" ref="messageDropdownRef">
          <button class="icon-btn" @click="toggleMessages" title="私信">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
              <path d="M2 2h16v12H6l-4 4V2z"/>
            </svg>
            <span class="badge">{{ messageCount }}</span>
          </button>
          <div v-if="isMessagePanelOpen" class="panel-dropdown">
            <MessagePanel
              :message-count="messageCount"
              @close="closeMessagePanel"
            />
          </div>
        </div>

        <!-- 创作中心 -->
        <RouterLink to="/creator" class="creator-link">创作中心</RouterLink>

        <!-- 用户菜单 -->
        <div v-if="isAuthenticated" class="dropdown user-dropdown" ref="userDropdownRef">
          <button class="user-btn" @click="toggleUserDropdown">
            <div class="user-avatar"></div>
          </button>
          <div v-if="isUserDropdownOpen" class="dropdown-menu dropdown-menu-right">
            <a href="#" class="dropdown-item">我的主页</a>
            <a href="#" class="dropdown-item">设置</a>
            <div class="dropdown-divider"></div>
            <a href="#" class="dropdown-item" @click="handleLogout">退出登录</a>
          </div>
        </div>
        <button v-else class="btn btn-primary" @click="handleLogin">
          登录/注册
        </button>
      </div>
    </div>
  </header>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { storeToRefs } from 'pinia'
import NotificationPanel from './NotificationPanel.vue'
import MessagePanel from './MessagePanel.vue'

const router = useRouter()
const userStore = useUserStore()
const { isAuthenticated } = storeToRefs(userStore)

// 定义事件
const emit = defineEmits(['open-moment-editor'])

// 搜索
const searchQuery = ref('')

// 下拉菜单状态
const isCreateDropdownOpen = ref(false)
const isUserDropdownOpen = ref(false)
const isNotificationPanelOpen = ref(false)
const isMessagePanelOpen = ref(false)
const createDropdownRef = ref(null)
const userDropdownRef = ref(null)
const notificationDropdownRef = ref(null)
const messageDropdownRef = ref(null)

// 通知和私信数量（从zhihu.com快照获取）
const notificationCount = ref(80)
const messageCount = ref(229)

// 搜索功能
const handleSearch = () => {
  if (searchQuery.value.trim()) {
    router.push({ name: 'search', query: { q: searchQuery.value } })
  }
}

// 切换创作下拉菜单
const toggleCreateDropdown = () => {
  isCreateDropdownOpen.value = !isCreateDropdownOpen.value
  isUserDropdownOpen.value = false
}

// 切换用户下拉菜单
const toggleUserDropdown = () => {
  isUserDropdownOpen.value = !isUserDropdownOpen.value
  isCreateDropdownOpen.value = false
}

// 创作功能
const handleCreateQuestion = (e) => {
  e.preventDefault()
  isCreateDropdownOpen.value = false
  router.push('/question/create')
}

const handleWriteAnswer = (e) => {
  e.preventDefault()
  isCreateDropdownOpen.value = false
  // 跳转到首页，用户可以在Feed流中找到问题进行回答
  router.push('/')
}

const handleCreateMoment = (e) => {
  e.preventDefault()
  isCreateDropdownOpen.value = false
  // 触发父组件打开想法编辑器
  emit('open-moment-editor')
}

const handleWriteArticle = (e) => {
  e.preventDefault()
  isCreateDropdownOpen.value = false
  router.push('/write')
}

const handleUploadVideo = (e) => {
  e.preventDefault()
  isCreateDropdownOpen.value = false
  // TODO: 路由到视频上传页面，需要先创建 UploadVideoPage.vue
  router.push('/upload-video')
}

// 通知和私信
const toggleNotifications = () => {
  isNotificationPanelOpen.value = !isNotificationPanelOpen.value
  isMessagePanelOpen.value = false
  isCreateDropdownOpen.value = false
  isUserDropdownOpen.value = false
}

const toggleMessages = () => {
  isMessagePanelOpen.value = !isMessagePanelOpen.value
  isNotificationPanelOpen.value = false
  isCreateDropdownOpen.value = false
  isUserDropdownOpen.value = false
}

const closeNotificationPanel = () => {
  isNotificationPanelOpen.value = false
}

const closeMessagePanel = () => {
  isMessagePanelOpen.value = false
}

// 登录登出
const handleLogin = () => {
  router.push('/login')
}

const handleLogout = (e) => {
  e.preventDefault()
  userStore.logout()
  isUserDropdownOpen.value = false
}

// 点击外部关闭下拉菜单
const handleClickOutside = (event) => {
  if (createDropdownRef.value && !createDropdownRef.value.contains(event.target)) {
    isCreateDropdownOpen.value = false
  }
  if (userDropdownRef.value && !userDropdownRef.value.contains(event.target)) {
    isUserDropdownOpen.value = false
  }
  if (notificationDropdownRef.value && !notificationDropdownRef.value.contains(event.target)) {
    isNotificationPanelOpen.value = false
  }
  if (messageDropdownRef.value && !messageDropdownRef.value.contains(event.target)) {
    isMessagePanelOpen.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<style scoped>
.app-header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 60px;
  background: #fff;
  border-bottom: 1px solid #e1e4e8;
  z-index: 1000;
}

.header-container {
  max-width: 1400px;
  margin: 0 auto;
  height: 100%;
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 0 20px;
}

.header-logo {
  flex-shrink: 0;
}

.logo-text {
  font-size: 24px;
  font-weight: bold;
  color: #1772f6;
}

.header-nav {
  display: flex;
  gap: 24px;
  flex: 1;
}

.nav-link {
  position: relative;
  color: #646464;
  font-size: 15px;
  text-decoration: none;
  transition: color 0.2s;
  white-space: nowrap;
}

.nav-link:hover {
  color: #1a1a1a;
}

.nav-link.router-link-active {
  color: #0066ff;
  font-weight: 500;
}

.badge-new {
  position: absolute;
  top: -8px;
  right: -28px;
  background: linear-gradient(90deg, #ff6b6b, #ff8787);
  color: #fff;
  font-size: 10px;
  padding: 2px 5px;
  border-radius: 3px;
}

.header-search {
  display: flex;
  align-items: center;
  gap: 16px;
}

.search-bar {
  position: relative;
  display: flex;
  align-items: center;
}

.search-input {
  width: 300px;
  height: 36px;
  padding: 0 40px 0 16px;
  border: 1px solid #e1e4e8;
  border-radius: 18px;
  font-size: 14px;
  transition: all 0.2s;
}

.search-input:focus {
  border-color: #0066ff;
  box-shadow: 0 0 0 2px rgba(0, 102, 255, 0.1);
}

.search-button {
  position: absolute;
  right: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  background: none;
  color: #8590a6;
  border-radius: 50%;
  transition: background-color 0.2s;
}

.search-button:hover {
  background-color: #f0f2f5;
}

.zhida-link {
  color: #0066ff;
  font-size: 14px;
  white-space: nowrap;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 16px;
}

.dropdown {
  position: relative;
}

.dropdown-menu {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  min-width: 200px;
  background: #fff;
  border-radius: 4px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  z-index: 1001;
}

.dropdown-menu-right {
  right: 0;
}

.panel-dropdown {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  z-index: 1001;
}

.dropdown-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  color: #1a1a1a;
  text-decoration: none;
  transition: background-color 0.2s;
  border-bottom: 1px solid #f0f0f0;
}

.dropdown-item:last-child {
  border-bottom: none;
}

.dropdown-item:hover {
  background-color: #f7f8fa;
}

.dropdown-item svg {
  color: #8590a6;
}

.dropdown-divider {
  height: 1px;
  background-color: #e1e4e8;
  margin: 4px 0;
}

.icon-btn {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  background: none;
  color: #646464;
  border-radius: 4px;
  transition: background-color 0.2s;
}

.icon-btn:hover {
  background-color: #f0f2f5;
}

.icon-btn .badge {
  position: absolute;
  top: 4px;
  right: 4px;
  background-color: #ff6b6b;
  color: #fff;
  font-size: 10px;
  padding: 2px 5px;
  border-radius: 10px;
  min-width: 16px;
  text-align: center;
}

.creator-link {
  color: #646464;
  font-size: 14px;
  white-space: nowrap;
}

.creator-link:hover {
  color: #0066ff;
}

.user-btn {
  display: flex;
  align-items: center;
  background: none;
}

.user-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

@media (max-width: 1024px) {
  .header-nav {
    display: none;
  }

  .search-input {
    width: 200px;
  }
}

@media (max-width: 768px) {
  .header-actions .creator-link {
    display: none;
  }

  .zhida-link {
    display: none;
  }
}
</style>
