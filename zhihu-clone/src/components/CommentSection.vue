<template>
  <div class="comment-section">
    <!-- 评论输入框 -->
    <div class="comment-input-area">
      <div class="user-avatar"></div>
      <div class="input-wrapper">
        <textarea
          v-model="commentText"
          class="comment-input"
          :placeholder="placeholder"
          rows="3"
          @focus="isInputFocused = true"
        ></textarea>
        <div v-if="isInputFocused" class="input-actions">
          <button class="btn btn-outline btn-sm" @click="handleCancel">取消</button>
          <button
            class="btn btn-primary btn-sm"
            :disabled="!commentText.trim()"
            @click="handleSubmit"
          >
            发布
          </button>
        </div>
      </div>
    </div>

    <!-- 评论列表 -->
    <div class="comment-list">
      <div class="comment-header">
        <h3 class="comment-title">{{ comments.length }} 条评论</h3>
        <div class="comment-sort">
          <button
            class="sort-btn"
            :class="{ active: sortType === 'hot' }"
            @click="sortType = 'hot'"
          >
            热门
          </button>
          <button
            class="sort-btn"
            :class="{ active: sortType === 'time' }"
            @click="sortType = 'time'"
          >
            时间
          </button>
        </div>
      </div>

      <div v-for="comment in sortedComments" :key="comment.id" class="comment-item">
        <!-- 评论内容 -->
        <div class="comment-avatar" :style="{ backgroundImage: `url(${comment.author.avatar})` }"></div>
        <div class="comment-content-wrapper">
          <div class="comment-author">
            <span class="author-name">{{ comment.author.name }}</span>
            <span v-if="comment.author.badge" class="author-badge">{{ comment.author.badge }}</span>
          </div>
          <div class="comment-text">{{ comment.content }}</div>

          <!-- 评论操作 -->
          <div class="comment-actions">
            <span class="comment-time">{{ formatTime(comment.createdAt) }}</span>
            <button
              class="comment-action-btn"
              :class="{ active: comment.userInteraction?.liked }"
              @click="handleLikeComment(comment.id)"
            >
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z"/>
              </svg>
              <span v-if="comment.likes > 0">{{ comment.likes }}</span>
            </button>
            <button class="comment-action-btn" @click="handleReply(comment)">
              回复
            </button>
          </div>

          <!-- 子评论 -->
          <div v-if="comment.replies && comment.replies.length > 0" class="reply-list">
            <div v-for="reply in comment.replies" :key="reply.id" class="reply-item">
              <div class="reply-author">
                <span class="author-name">{{ reply.author.name }}</span>
                <span v-if="reply.replyTo" class="reply-to">
                  回复
                  <span class="reply-to-name">{{ reply.replyTo.name }}</span>
                </span>
              </div>
              <div class="reply-text">{{ reply.content }}</div>
              <div class="reply-actions">
                <span class="reply-time">{{ formatTime(reply.createdAt) }}</span>
                <button
                  class="comment-action-btn"
                  :class="{ active: reply.userInteraction?.liked }"
                  @click="handleLikeReply(reply.id)"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z"/>
                  </svg>
                  <span v-if="reply.likes > 0">{{ reply.likes }}</span>
                </button>
                <button class="comment-action-btn" @click="handleReply(comment, reply)">
                  回复
                </button>
              </div>
            </div>

            <!-- 查看更多回复 -->
            <button v-if="comment.replyCount > comment.replies.length" class="load-more-replies">
              展开剩余 {{ comment.replyCount - comment.replies.length }} 条回复
            </button>
          </div>

          <!-- 回复输入框 -->
          <div v-if="replyingTo === comment.id" class="reply-input-area">
            <textarea
              v-model="replyText"
              class="reply-input"
              :placeholder="`回复 ${comment.author.name}:`"
              rows="2"
              autofocus
            ></textarea>
            <div class="reply-input-actions">
              <button class="btn btn-outline btn-sm" @click="cancelReply">取消</button>
              <button
                class="btn btn-primary btn-sm"
                :disabled="!replyText.trim()"
                @click="submitReply(comment.id)"
              >
                回复
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- 加载更多 -->
      <div v-if="hasMore" class="load-more">
        <button class="btn btn-outline" @click="loadMore">加载更多评论</button>
      </div>

      <!-- 空状态 -->
      <div v-if="comments.length === 0" class="empty-comments">
        <p>暂无评论,快来发表你的观点吧~</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
  targetId: {
    type: String,
    required: true
  },
  targetType: {
    type: String,
    default: 'answer'  // 'answer' | 'article' | 'moment'
  },
  comments: {
    type: Array,
    default: () => []
  },
  hasMore: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['submit', 'reply', 'like', 'load-more'])

const commentText = ref('')
const replyText = ref('')
const isInputFocused = ref(false)
const replyingTo = ref(null)
const sortType = ref('hot')  // 'hot' | 'time'

const placeholder = computed(() => {
  return '写下你的评论...'
})

// 排序后的评论
const sortedComments = computed(() => {
  const list = [...props.comments]
  if (sortType.value === 'hot') {
    return list.sort((a, b) => b.likes - a.likes)
  } else {
    return list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  }
})

// 格式化时间
const formatTime = (timestamp) => {
  const date = new Date(timestamp)
  const now = new Date()
  const diff = now - date
  const minutes = Math.floor(diff / (1000 * 60))
  const hours = Math.floor(diff / (1000 * 60 * 60))
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))

  if (minutes < 1) return '刚刚'
  if (minutes < 60) return `${minutes}分钟前`
  if (hours < 24) return `${hours}小时前`
  if (days < 7) return `${days}天前`

  return date.toLocaleDateString('zh-CN', { month: '2-digit', day: '2-digit' })
}

// 提交评论
const handleSubmit = () => {
  if (!commentText.value.trim()) return

  emit('submit', {
    content: commentText.value,
    targetId: props.targetId,
    targetType: props.targetType
  })

  commentText.value = ''
  isInputFocused.value = false
}

// 取消评论
const handleCancel = () => {
  commentText.value = ''
  isInputFocused.value = false
}

// 回复评论
const handleReply = (comment, reply = null) => {
  replyingTo.value = comment.id
  replyText.value = ''
}

// 取消回复
const cancelReply = () => {
  replyingTo.value = null
  replyText.value = ''
}

// 提交回复
const submitReply = (commentId) => {
  if (!replyText.value.trim()) return

  emit('reply', {
    content: replyText.value,
    commentId: commentId,
    targetId: props.targetId
  })

  replyText.value = ''
  replyingTo.value = null
}

// 点赞评论
const handleLikeComment = (commentId) => {
  emit('like', {
    type: 'comment',
    id: commentId
  })
}

// 点赞回复
const handleLikeReply = (replyId) => {
  emit('like', {
    type: 'reply',
    id: replyId
  })
}

// 加载更多
const loadMore = () => {
  emit('load-more')
}
</script>

<style scoped>
.comment-section {
  margin-top: 24px;
}

/* 评论输入 */
.comment-input-area {
  display: flex;
  gap: 12px;
  margin-bottom: 24px;
  padding: 20px;
  background: #f6f6f6;
  border-radius: 8px;
}

.user-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  flex-shrink: 0;
}

.input-wrapper {
  flex: 1;
}

.comment-input {
  width: 100%;
  padding: 12px;
  border: 1px solid #e1e4e8;
  border-radius: 4px;
  font-size: 14px;
  line-height: 1.6;
  resize: vertical;
  background: white;
  transition: border-color 0.2s;
}

.comment-input:focus {
  border-color: #0066ff;
  outline: none;
}

.input-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 8px;
}

/* 评论列表 */
.comment-list {
  margin-top: 24px;
}

.comment-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #f0f0f0;
}

.comment-title {
  font-size: 16px;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0;
}

.comment-sort {
  display: flex;
  gap: 16px;
}

.sort-btn {
  background: none;
  border: none;
  color: #8590a6;
  font-size: 14px;
  cursor: pointer;
  padding: 4px 0;
  position: relative;
}

.sort-btn:hover {
  color: #1a1a1a;
}

.sort-btn.active {
  color: #0066ff;
  font-weight: 500;
}

.sort-btn.active::after {
  content: '';
  position: absolute;
  bottom: -2px;
  left: 0;
  right: 0;
  height: 2px;
  background: #0066ff;
}

/* 评论项 */
.comment-item {
  display: flex;
  gap: 12px;
  padding: 16px 0;
  border-bottom: 1px solid #f0f0f0;
}

.comment-item:last-child {
  border-bottom: none;
}

.comment-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background-color: #f0f0f0;
  background-size: cover;
  background-position: center;
  flex-shrink: 0;
}

.comment-content-wrapper {
  flex: 1;
  min-width: 0;
}

.comment-author {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
}

.author-name {
  font-size: 14px;
  font-weight: 500;
  color: #1a1a1a;
}

.author-badge {
  font-size: 12px;
  color: #0066ff;
  padding: 2px 6px;
  background: #e8f4ff;
  border-radius: 3px;
}

.comment-text {
  font-size: 14px;
  line-height: 1.6;
  color: #1a1a1a;
  margin-bottom: 8px;
}

.comment-actions {
  display: flex;
  align-items: center;
  gap: 16px;
}

.comment-time {
  font-size: 13px;
  color: #8590a6;
}

.comment-action-btn {
  display: flex;
  align-items: center;
  gap: 4px;
  background: none;
  border: none;
  color: #8590a6;
  font-size: 13px;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  transition: all 0.2s;
}

.comment-action-btn:hover {
  background-color: #f6f6f6;
  color: #1a1a1a;
}

.comment-action-btn.active {
  color: #0066ff;
}

.comment-action-btn svg {
  width: 14px;
  height: 14px;
}

/* 回复列表 */
.reply-list {
  margin-top: 12px;
  padding-left: 16px;
  border-left: 2px solid #f0f0f0;
}

.reply-item {
  padding: 12px 0 12px 12px;
}

.reply-author {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 6px;
  font-size: 13px;
}

.reply-to {
  color: #8590a6;
}

.reply-to-name {
  color: #0066ff;
}

.reply-text {
  font-size: 14px;
  line-height: 1.6;
  color: #1a1a1a;
  margin-bottom: 6px;
}

.reply-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.reply-time {
  font-size: 12px;
  color: #8590a6;
}

.load-more-replies {
  background: none;
  border: none;
  color: #0066ff;
  font-size: 13px;
  cursor: pointer;
  padding: 8px 12px;
  margin-top: 8px;
}

.load-more-replies:hover {
  text-decoration: underline;
}

/* 回复输入 */
.reply-input-area {
  margin-top: 12px;
}

.reply-input {
  width: 100%;
  padding: 10px;
  border: 1px solid #e1e4e8;
  border-radius: 4px;
  font-size: 14px;
  line-height: 1.6;
  resize: vertical;
}

.reply-input:focus {
  border-color: #0066ff;
  outline: none;
}

.reply-input-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 8px;
}

/* 加载更多 */
.load-more {
  text-align: center;
  margin-top: 24px;
  padding-top: 16px;
  border-top: 1px solid #f0f0f0;
}

/* 空状态 */
.empty-comments {
  text-align: center;
  padding: 60px 20px;
  color: #8590a6;
}

.empty-comments p {
  margin: 0;
  font-size: 14px;
}

@media (max-width: 768px) {
  .comment-input-area {
    padding: 12px;
  }

  .comment-avatar {
    width: 32px;
    height: 32px;
  }
}
</style>
