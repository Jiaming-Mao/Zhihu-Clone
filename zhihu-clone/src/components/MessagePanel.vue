<script setup>
import { ref } from 'vue'

// 定义props
defineProps({
  messageCount: {
    type: Number,
    default: 0
  }
})

// 定义emits
const emit = defineEmits(['close'])

// 模拟私信数据 - 基于Chrome DevTools MCP爬取的真实数据结构
const messages = ref([
  {
    id: 1,
    type: 'invitation',
    user: '知乎用户A',
    avatar: 'https://picx.zhimg.com/v2-abed1a8c04700ba7d72b45195223e0ff_l.jpg',
    content: '邀请你回答',
    questionTitle: '如何评价 Vue 3.6 Vapor 模式?',
    time: '2025-11-15 21:41',
    isRead: false
  },
  {
    id: 2,
    type: 'invitation',
    user: '知乎用户B',
    avatar: 'https://picx.zhimg.com/v2-abed1a8c04700ba7d72b45195223e0ff_l.jpg',
    content: '邀请你回答',
    questionTitle: 'TypeScript 5.0 有哪些新特性?',
    time: '2025-11-15 20:15',
    isRead: false
  },
  {
    id: 3,
    type: 'message',
    user: '知乎用户C',
    avatar: 'https://picx.zhimg.com/v2-abed1a8c04700ba7d72b45195223e0ff_l.jpg',
    content: '你好,请问有空帮忙看看这个问题吗?',
    time: '2025-11-15 18:30',
    isRead: false
  },
  {
    id: 4,
    type: 'invitation',
    user: '知乎用户D',
    avatar: 'https://picx.zhimg.com/v2-abed1a8c04700ba7d72b45195223e0ff_l.jpg',
    content: '邀请你回答',
    questionTitle: 'React 和 Vue 该如何选择?',
    time: '2025-11-15 16:20',
    isRead: true
  },
  {
    id: 5,
    type: 'message',
    user: '知乎用户E',
    avatar: 'https://picx.zhimg.com/v2-abed1a8c04700ba7d72b45195223e0ff_l.jpg',
    content: '感谢你的回答,对我帮助很大!',
    time: '2025-11-15 14:10',
    isRead: true
  }
])

// 点击消息
const handleMessageClick = (message) => {
  message.isRead = true
  if (message.type === 'invitation') {
    // TODO: 跳转到问题页面
    console.log('打开问题:', message.questionTitle)
  } else {
    // TODO: 打开对话页面
    console.log('打开对话:', message.user)
  }
}

// 我的私信 - uid=4_647
const handleMyMessages = () => {
  // TODO: 跳转到私信列表页面
  console.log('打开我的私信')
  emit('close')
}

// 写新私信 - uid=4_648
const handleNewMessage = () => {
  // TODO: 打开写私信对话框
  console.log('写新私信')
  emit('close')
}

// 查看全部私信 - uid=4_649
const handleViewAll = () => {
  // TODO: 跳转到私信页面
  console.log('查看全部私信')
  emit('close')
}

// 格式化时间
const formatTime = (time) => {
  return time
}
</script>

<template>
  <div class="message-panel">
    <!-- 头部操作按钮 -->
    <div class="panel-header">
      <h3 class="header-title">私信</h3>
      <div class="header-actions">
        <button class="action-btn" @click="handleMyMessages" title="我的私信">
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M20 2H4c-1.1 0-1.99.9-1.99 2L2 22l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-2 12H6v-2h12v2zm0-3H6V9h12v2zm0-3H6V6h12v2z"/>
          </svg>
          <span>我的私信</span>
        </button>
        <button class="action-btn primary" @click="handleNewMessage" title="写新私信">
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>
          </svg>
          <span>写新私信</span>
        </button>
      </div>
    </div>

    <!-- 消息列表 -->
    <div class="panel-content">
      <div class="message-list">
        <div
          v-for="message in messages"
          :key="message.id"
          class="message-item"
          :class="{ unread: !message.isRead }"
          @click="handleMessageClick(message)"
        >
          <img :src="message.avatar" :alt="message.user" class="avatar" />
          <div class="content">
            <div class="header-row">
              <span class="user">{{ message.user }}</span>
              <span class="time">{{ formatTime(message.time) }}</span>
            </div>
            <p v-if="message.type === 'invitation'" class="text invitation">
              <svg class="invitation-icon" viewBox="0 0 24 24" fill="currentColor">
                <path d="M7.5 5.6L5 7l1.4-2.5L5 2l2.5 1.4L10 2 8.6 4.5 10 7 7.5 5.6zm12 9.8L22 14l-1.4 2.5L22 19l-2.5-1.4L17 19l1.4-2.5L17 14l2.5 1.4zM22 2l-1.4 2.5L22 7l-2.5-1.4L17 7l1.4-2.5L17 2l2.5 1.4L22 2zm-7.63 5.29c-.39-.39-1.02-.39-1.41 0L1.29 18.96c-.39.39-.39 1.02 0 1.41l2.34 2.34c.39.39 1.02.39 1.41 0L16.7 11.05c.39-.39.39-1.02 0-1.41l-2.33-2.35zm-1.03 5.49l-2.12-2.12 2.44-2.44 2.12 2.12-2.44 2.44z"/>
              </svg>
              <span>{{ message.content }}</span>
            </p>
            <p class="question">{{ message.questionTitle || message.content }}</p>
          </div>
          <div v-if="!message.isRead" class="unread-dot"></div>
        </div>
        <div v-if="messages.length === 0" class="empty-state">
          <svg class="empty-icon" viewBox="0 0 24 24" fill="currentColor">
            <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/>
          </svg>
          <p>暂无私信</p>
        </div>
      </div>
    </div>

    <!-- 底部操作 -->
    <div class="panel-footer">
      <button class="view-all-btn" @click="handleViewAll">
        查看全部私信
      </button>
    </div>
  </div>
</template>

<style scoped>
.message-panel {
  width: 400px;
  max-height: 600px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* 头部 */
.panel-header {
  padding: 16px 20px;
  border-bottom: 1px solid #f0f0f0;
}

.header-title {
  margin: 0 0 12px 0;
  font-size: 16px;
  font-weight: 500;
  color: #1a1a1a;
}

.header-actions {
  display: flex;
  gap: 8px;
}

.action-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 10px 16px;
  background-color: #f6f6f6;
  border: none;
  border-radius: 4px;
  color: #646464;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
}

.action-btn:hover {
  background-color: #e8e8e8;
}

.action-btn.primary {
  background-color: #0084ff;
  color: white;
}

.action-btn.primary:hover {
  background-color: #0066cc;
}

.action-btn svg {
  width: 16px;
  height: 16px;
}

/* 内容区域 */
.panel-content {
  flex: 1;
  overflow-y: auto;
  min-height: 200px;
  max-height: 450px;
}

.message-list {
  padding: 0;
}

.message-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 16px 20px;
  cursor: pointer;
  transition: background-color 0.2s;
  position: relative;
}

.message-item:hover {
  background-color: #f6f6f6;
}

.message-item.unread {
  background-color: #f8fbff;
}

.message-item.unread:hover {
  background-color: #eef6ff;
}

.avatar {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  flex-shrink: 0;
  object-fit: cover;
}

.content {
  flex: 1;
  min-width: 0;
}

.header-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 6px;
}

.user {
  font-size: 14px;
  font-weight: 500;
  color: #1a1a1a;
}

.time {
  font-size: 12px;
  color: #8590a6;
  flex-shrink: 0;
  margin-left: 8px;
}

.text {
  margin: 0 0 6px 0;
  font-size: 13px;
  color: #646464;
  display: flex;
  align-items: center;
  gap: 4px;
}

.text.invitation {
  color: #0084ff;
}

.invitation-icon {
  width: 14px;
  height: 14px;
  flex-shrink: 0;
}

.question {
  margin: 0;
  font-size: 14px;
  color: #1a1a1a;
  line-height: 1.6;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.unread-dot {
  width: 8px;
  height: 8px;
  background-color: #0084ff;
  border-radius: 50%;
  flex-shrink: 0;
  margin-top: 8px;
}

/* 空状态 */
.empty-state {
  padding: 80px 20px;
  text-align: center;
  color: #8590a6;
}

.empty-icon {
  width: 64px;
  height: 64px;
  margin: 0 auto 16px;
  opacity: 0.3;
}

.empty-state p {
  margin: 0;
  font-size: 14px;
}

/* 底部 */
.panel-footer {
  border-top: 1px solid #f0f0f0;
  padding: 12px 20px;
}

.view-all-btn {
  width: 100%;
  padding: 10px;
  background: transparent;
  border: none;
  color: #0084ff;
  font-size: 14px;
  cursor: pointer;
  border-radius: 4px;
  transition: all 0.2s;
}

.view-all-btn:hover {
  background-color: #f6f6f6;
}

/* 滚动条样式 */
.panel-content::-webkit-scrollbar {
  width: 6px;
}

.panel-content::-webkit-scrollbar-track {
  background: transparent;
}

.panel-content::-webkit-scrollbar-thumb {
  background: #d9d9d9;
  border-radius: 3px;
}

.panel-content::-webkit-scrollbar-thumb:hover {
  background: #bfbfbf;
}

/* 响应式设计 */
@media (max-width: 480px) {
  .message-panel {
    width: 100vw;
    max-width: 100vw;
    border-radius: 0;
  }

  .panel-header {
    padding: 12px 16px;
  }

  .header-actions {
    flex-direction: column;
  }

  .action-btn {
    padding: 12px 16px;
  }

  .message-item {
    padding: 12px 16px;
  }

  .avatar {
    width: 40px;
    height: 40px;
  }
}
</style>
