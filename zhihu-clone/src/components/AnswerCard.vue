<template>
  <div class="answer-card">
    <!-- 作者信息 -->
    <div class="answer-header">
      <div class="author-info">
        <div class="author-avatar" :style="{ backgroundImage: `url(${answer.author.avatar})` }"></div>
        <div class="author-details">
          <div class="author-name">{{ answer.author.name }}</div>
          <div class="author-bio">{{ answer.author.bio }}</div>
        </div>
      </div>
      <button
        class="btn btn-outline btn-sm"
        :class="{ following: isFollowing }"
        @click="handleFollow"
      >
        {{ isFollowing ? '已关注' : '关注' }}
      </button>
    </div>

    <!-- 回答内容 -->
    <div class="answer-content" v-html="answer.content"></div>

    <!-- 图片(如果有) -->
    <div v-if="answer.images && answer.images.length > 0" class="answer-images">
      <img
        v-for="(image, index) in answer.images"
        :key="index"
        :src="image"
        :alt="`图片${index + 1}`"
        class="answer-image"
        @click="handleImageClick(index)"
      />
    </div>

    <!-- 视频(如果有) -->
    <div v-if="answer.video" class="answer-video">
      <video :src="answer.video" controls></video>
    </div>

    <!-- 操作栏 -->
    <div class="answer-actions">
      <div class="action-left">
        <button
          class="action-btn"
          :class="{ active: answer.userInteraction.liked }"
          @click="handleLike"
        >
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z"/>
          </svg>
          <span>{{ formatNumber(answer.stats.likes) }}</span>
          <span class="action-text">赞同</span>
        </button>
        <button
          class="action-btn"
          :class="{ active: answer.userInteraction.disliked }"
          @click="handleDislike"
        >
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M15 3H6c-.83 0-1.54.5-1.84 1.22l-3.02 7.05c-.09.23-.14.47-.14.73v2c0 1.1.9 2 2 2h6.31l-.95 4.57-.03.32c0 .41.17.79.44 1.06L9.83 23l6.59-6.59c.36-.36.58-.86.58-1.41V5c0-1.1-.9-2-2-2zm4 0v12h4V3h-4z"/>
          </svg>
        </button>
        <button class="action-btn" @click="handleComment">
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/>
          </svg>
          <span>{{ formatNumber(answer.stats.comments) }}</span>
          <span class="action-text">条评论</span>
        </button>
      </div>
      <div class="action-right">
        <button class="action-btn" @click="handleShare">
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z"/>
          </svg>
          <span class="action-text">分享</span>
        </button>
        <button
          class="action-btn"
          :class="{ active: answer.userInteraction.collected }"
          @click="handleCollect"
        >
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M17 3H7c-1.1 0-2 .9-2 2v16l7-3 7 3V5c0-1.1-.9-2-2-2z"/>
          </svg>
          <span class="action-text">收藏</span>
        </button>
        <button class="action-btn">
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
          </svg>
        </button>
      </div>
    </div>

    <!-- 发布时间 -->
    <div class="answer-meta">
      <span class="publish-time">编辑于 {{ formatTime(answer.updatedAt || answer.createdAt) }}</span>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
  answer: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['like', 'dislike', 'comment', 'share', 'collect', 'follow'])

const isFollowing = ref(props.answer.author.isFollowing || false)

// 格式化数字
const formatNumber = (num) => {
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + 'w'
  }
  return num
}

// 格式化时间
const formatTime = (timestamp) => {
  const date = new Date(timestamp)
  const now = new Date()
  const diff = now - date
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))

  if (days === 0) {
    const hours = Math.floor(diff / (1000 * 60 * 60))
    if (hours === 0) {
      const minutes = Math.floor(diff / (1000 * 60))
      return `${minutes}分钟前`
    }
    return `${hours}小时前`
  } else if (days < 7) {
    return `${days}天前`
  } else {
    return date.toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' })
  }
}

// 点赞
const handleLike = () => {
  emit('like', props.answer.id)
}

// 点踩
const handleDislike = () => {
  emit('dislike', props.answer.id)
}

// 评论
const handleComment = () => {
  emit('comment', props.answer.id)
}

// 分享
const handleShare = () => {
  emit('share', props.answer.id)
}

// 收藏
const handleCollect = () => {
  emit('collect', props.answer.id)
}

// 关注作者
const handleFollow = () => {
  isFollowing.value = !isFollowing.value
  emit('follow', props.answer.author.id, isFollowing.value)
}

// 点击图片
const handleImageClick = (index) => {
  // TODO: 实现图片预览
  console.log('查看图片:', index)
}
</script>

<style scoped>
.answer-card {
  background: white;
  border-radius: 4px;
  padding: 24px;
  margin-bottom: 16px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

/* 作者信息 */
.answer-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.author-info {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;
}

.author-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: #f0f0f0;
  background-size: cover;
  background-position: center;
  flex-shrink: 0;
}

.author-details {
  flex: 1;
  min-width: 0;
}

.author-name {
  font-size: 15px;
  font-weight: 500;
  color: #1a1a1a;
  margin-bottom: 2px;
}

.author-bio {
  font-size: 13px;
  color: #8590a6;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 回答内容 */
.answer-content {
  font-size: 15px;
  line-height: 1.8;
  color: #1a1a1a;
  margin-bottom: 16px;
}

.answer-content :deep(p) {
  margin-bottom: 16px;
}

.answer-content :deep(img) {
  max-width: 100%;
  border-radius: 4px;
  margin: 16px 0;
}

.answer-content :deep(a) {
  color: #0066ff;
  text-decoration: none;
}

.answer-content :deep(a:hover) {
  text-decoration: underline;
}

/* 图片 */
.answer-images {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 8px;
  margin-bottom: 16px;
}

.answer-image {
  width: 100%;
  border-radius: 6px;
  cursor: pointer;
  transition: transform 0.2s;
}

.answer-image:hover {
  transform: scale(1.02);
}

/* 视频 */
.answer-video {
  margin-bottom: 16px;
}

.answer-video video {
  width: 100%;
  max-height: 500px;
  border-radius: 6px;
}

/* 操作栏 */
.answer-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 0;
  border-top: 1px solid #f0f0f0;
  border-bottom: 1px solid #f0f0f0;
}

.action-left,
.action-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  background: transparent;
  border: none;
  border-radius: 4px;
  color: #8590a6;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
}

.action-btn:hover {
  background-color: #f6f6f6;
  color: #1a1a1a;
}

.action-btn.active {
  color: #0066ff;
  background-color: #e8f4ff;
}

.action-btn svg {
  width: 18px;
  height: 18px;
}

.action-text {
  font-size: 14px;
}

/* 元信息 */
.answer-meta {
  margin-top: 12px;
  font-size: 13px;
  color: #8590a6;
}

.publish-time {
  cursor: pointer;
}

.publish-time:hover {
  color: #646464;
}

/* 按钮样式 */
.btn-sm {
  padding: 6px 16px;
  font-size: 14px;
}

.btn.following {
  background-color: #f6f6f6;
  color: #646464;
  border-color: #e1e4e8;
}

.btn.following:hover {
  background-color: #ffe8e8;
  color: #ff4d4f;
  border-color: #ff4d4f;
}

@media (max-width: 768px) {
  .answer-card {
    padding: 16px;
  }

  .answer-actions {
    flex-direction: column;
    gap: 8px;
  }

  .action-left,
  .action-right {
    width: 100%;
    justify-content: space-between;
  }

  .action-text {
    display: none;
  }
}
</style>
