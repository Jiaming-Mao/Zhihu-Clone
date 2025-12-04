<script setup>
import { ref } from 'vue'

// 定义props
defineProps({
  notificationCount: {
    type: Number,
    default: 0
  }
})

// 定义emits
const emit = defineEmits(['close'])

// 当前激活的标签页 - 基于Chrome DevTools MCP爬取的3个标签
const activeTab = ref('messages')

// 标签页配置
const tabs = [
  { id: 'messages', label: '消息' },      // uid=3_549
  { id: 'users', label: '用户' },         // uid=3_550
  { id: 'likes', label: '赞同和喜欢' }    // uid=3_551
]

// 模拟通知数据
const notifications = ref({
  messages: [
    {
      id: 1,
      type: 'comment',
      user: '张三',
      avatar: 'https://picx.zhimg.com/v2-abed1a8c04700ba7d72b45195223e0ff_l.jpg',
      content: '评论了你的回答',
      questionTitle: '如何评价Vue 3.0的Composition API?',
      time: '2小时前',
      isRead: false
    },
    {
      id: 2,
      type: 'reply',
      user: '李四',
      avatar: 'https://picx.zhimg.com/v2-abed1a8c04700ba7d72b45195223e0ff_l.jpg',
      content: '回复了你的评论',
      questionTitle: 'TypeScript有哪些实用技巧?',
      time: '5小时前',
      isRead: false
    },
    {
      id: 3,
      type: 'mention',
      user: '王五',
      avatar: 'https://picx.zhimg.com/v2-abed1a8c04700ba7d72b45195223e0ff_l.jpg',
      content: '在回答中提到了你',
      questionTitle: '前端开发者应该掌握哪些技能?',
      time: '1天前',
      isRead: true
    }
  ],
  users: [
    {
      id: 1,
      user: '赵六',
      avatar: 'https://picx.zhimg.com/v2-abed1a8c04700ba7d72b45195223e0ff_l.jpg',
      action: '关注了你',
      time: '3小时前',
      isRead: false,
      isFollowing: false
    },
    {
      id: 2,
      user: '钱七',
      avatar: 'https://picx.zhimg.com/v2-abed1a8c04700ba7d72b45195223e0ff_l.jpg',
      action: '关注了你',
      time: '1天前',
      isRead: true,
      isFollowing: true
    }
  ],
  likes: [
    {
      id: 1,
      user: '孙八',
      avatar: 'https://picx.zhimg.com/v2-abed1a8c04700ba7d72b45195223e0ff_l.jpg',
      action: '赞同了你的回答',
      questionTitle: 'React和Vue该如何选择?',
      time: '1小时前',
      isRead: false
    },
    {
      id: 2,
      user: '周九',
      avatar: 'https://picx.zhimg.com/v2-abed1a8c04700ba7d72b45195223e0ff_l.jpg',
      action: '喜欢了你的回答',
      questionTitle: '如何学习前端开发?',
      time: '4小时前',
      isRead: false
    }
  ]
})

// 切换标签页
const switchTab = (tabId) => {
  activeTab.value = tabId
}

// 处理通知点击
const handleNotificationClick = (notification) => {
  notification.isRead = true
  // TODO: 跳转到对应的问题页面
  console.log('点击通知:', notification)
}

// 关注用户
const handleFollow = (user) => {
  user.isFollowing = !user.isFollowing
  // TODO: 调用后端API
  console.log('关注用户:', user)
}

// 打开设置
const handleSettings = () => {
  // TODO: 跳转到设置页面
  console.log('打开设置')
  emit('close')
}

// 查看全部通知
const handleViewAll = () => {
  // TODO: 跳转到通知页面
  console.log('查看全部通知')
  emit('close')
}

// 格式化时间
const formatTime = (time) => {
  return time
}
</script>

<template>
  <div class="notification-panel">
    <!-- 头部标签页 -->
    <div class="panel-header">
      <div class="tabs">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          class="tab-btn"
          :class="{ active: activeTab === tab.id }"
          @click="switchTab(tab.id)"
        >
          {{ tab.label }}
        </button>
      </div>
      <button class="settings-btn" @click="handleSettings" title="设置">
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M19.14,12.94c0.04-0.3,0.06-0.61,0.06-0.94c0-0.32-0.02-0.64-0.07-0.94l2.03-1.58c0.18-0.14,0.23-0.41,0.12-0.61 l-1.92-3.32c-0.12-0.22-0.37-0.29-0.59-0.22l-2.39,0.96c-0.5-0.38-1.03-0.7-1.62-0.94L14.4,2.81c-0.04-0.24-0.24-0.41-0.48-0.41 h-3.84c-0.24,0-0.43,0.17-0.47,0.41L9.25,5.35C8.66,5.59,8.12,5.92,7.63,6.29L5.24,5.33c-0.22-0.08-0.47,0-0.59,0.22L2.74,8.87 C2.62,9.08,2.66,9.34,2.86,9.48l2.03,1.58C4.84,11.36,4.8,11.69,4.8,12s0.02,0.64,0.07,0.94l-2.03,1.58 c-0.18,0.14-0.23,0.41-0.12,0.61l1.92,3.32c0.12,0.22,0.37,0.29,0.59,0.22l2.39-0.96c0.5,0.38,1.03,0.7,1.62,0.94l0.36,2.54 c0.05,0.24,0.24,0.41,0.48,0.41h3.84c0.24,0,0.44-0.17,0.47-0.41l0.36-2.54c0.59-0.24,1.13-0.56,1.62-0.94l2.39,0.96 c0.22,0.08,0.47,0,0.59-0.22l1.92-3.32c0.12-0.22,0.07-0.47-0.12-0.61L19.14,12.94z M12,15.6c-1.98,0-3.6-1.62-3.6-3.6 s1.62-3.6,3.6-3.6s3.6,1.62,3.6,3.6S13.98,15.6,12,15.6z"/>
        </svg>
      </button>
    </div>

    <!-- 通知列表 -->
    <div class="panel-content">
      <!-- 消息标签页 -->
      <div v-if="activeTab === 'messages'" class="notification-list">
        <div
          v-for="item in notifications.messages"
          :key="item.id"
          class="notification-item"
          :class="{ unread: !item.isRead }"
          @click="handleNotificationClick(item)"
        >
          <img :src="item.avatar" :alt="item.user" class="avatar" />
          <div class="content">
            <p class="text">
              <span class="user">{{ item.user }}</span>
              {{ item.content }}
            </p>
            <p class="question">{{ item.questionTitle }}</p>
            <p class="time">{{ formatTime(item.time) }}</p>
          </div>
          <div v-if="!item.isRead" class="unread-dot"></div>
        </div>
        <div v-if="notifications.messages.length === 0" class="empty-state">
          <p>暂无消息通知</p>
        </div>
      </div>

      <!-- 用户标签页 -->
      <div v-if="activeTab === 'users'" class="notification-list">
        <div
          v-for="item in notifications.users"
          :key="item.id"
          class="notification-item"
          :class="{ unread: !item.isRead }"
        >
          <img :src="item.avatar" :alt="item.user" class="avatar" />
          <div class="content">
            <p class="text">
              <span class="user">{{ item.user }}</span>
              {{ item.action }}
            </p>
            <p class="time">{{ formatTime(item.time) }}</p>
          </div>
          <button
            class="follow-btn"
            :class="{ following: item.isFollowing }"
            @click="handleFollow(item)"
          >
            {{ item.isFollowing ? '已关注' : '关注' }}
          </button>
        </div>
        <div v-if="notifications.users.length === 0" class="empty-state">
          <p>暂无用户通知</p>
        </div>
      </div>

      <!-- 赞同和喜欢标签页 -->
      <div v-if="activeTab === 'likes'" class="notification-list">
        <div
          v-for="item in notifications.likes"
          :key="item.id"
          class="notification-item"
          :class="{ unread: !item.isRead }"
          @click="handleNotificationClick(item)"
        >
          <img :src="item.avatar" :alt="item.user" class="avatar" />
          <div class="content">
            <p class="text">
              <span class="user">{{ item.user }}</span>
              {{ item.action }}
            </p>
            <p class="question">{{ item.questionTitle }}</p>
            <p class="time">{{ formatTime(item.time) }}</p>
          </div>
          <div v-if="!item.isRead" class="unread-dot"></div>
        </div>
        <div v-if="notifications.likes.length === 0" class="empty-state">
          <p>暂无赞同和喜欢</p>
        </div>
      </div>
    </div>

    <!-- 底部操作 -->
    <div class="panel-footer">
      <button class="view-all-btn" @click="handleViewAll">
        查看全部通知
      </button>
    </div>
  </div>
</template>

<style scoped>
.notification-panel {
  width: 400px;
  max-height: 600px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* 头部标签页 */
.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #f0f0f0;
}

.tabs {
  display: flex;
  gap: 4px;
}

.tab-btn {
  padding: 8px 16px;
  background: transparent;
  border: none;
  color: #646464;
  font-size: 15px;
  cursor: pointer;
  border-radius: 4px;
  transition: all 0.2s;
}

.tab-btn:hover {
  background-color: #f6f6f6;
}

.tab-btn.active {
  background-color: #e8f4ff;
  color: #0084ff;
  font-weight: 500;
}

.settings-btn {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  color: #8590a6;
  transition: all 0.2s;
}

.settings-btn:hover {
  background-color: #f6f6f6;
  color: #0084ff;
}

.settings-btn svg {
  width: 18px;
  height: 18px;
}

/* 内容区域 */
.panel-content {
  flex: 1;
  overflow-y: auto;
  min-height: 200px;
  max-height: 450px;
}

.notification-list {
  padding: 0;
}

.notification-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 16px 20px;
  cursor: pointer;
  transition: background-color 0.2s;
  position: relative;
}

.notification-item:hover {
  background-color: #f6f6f6;
}

.notification-item.unread {
  background-color: #f8fbff;
}

.notification-item.unread:hover {
  background-color: #eef6ff;
}

.avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  flex-shrink: 0;
  object-fit: cover;
}

.content {
  flex: 1;
  min-width: 0;
}

.text {
  margin: 0 0 4px 0;
  font-size: 14px;
  line-height: 1.6;
  color: #1a1a1a;
}

.user {
  font-weight: 500;
  color: #0084ff;
}

.question {
  margin: 4px 0;
  font-size: 13px;
  color: #646464;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.time {
  margin: 4px 0 0 0;
  font-size: 12px;
  color: #8590a6;
}

.unread-dot {
  width: 8px;
  height: 8px;
  background-color: #0084ff;
  border-radius: 50%;
  flex-shrink: 0;
  margin-top: 6px;
}

/* 关注按钮 */
.follow-btn {
  padding: 6px 16px;
  background-color: #0084ff;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
  flex-shrink: 0;
}

.follow-btn:hover {
  background-color: #0066cc;
}

.follow-btn.following {
  background-color: #f6f6f6;
  color: #646464;
}

.follow-btn.following:hover {
  background-color: #ffe8e8;
  color: #ff4d4f;
}

/* 空状态 */
.empty-state {
  padding: 60px 20px;
  text-align: center;
  color: #8590a6;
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
  .notification-panel {
    width: 100vw;
    max-width: 100vw;
    border-radius: 0;
  }

  .panel-header {
    padding: 12px 16px;
  }

  .tab-btn {
    padding: 6px 12px;
    font-size: 14px;
  }

  .notification-item {
    padding: 12px 16px;
  }

  .avatar {
    width: 36px;
    height: 36px;
  }
}
</style>
