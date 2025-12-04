<template>
  <div class="follow-page">
    <div class="container">
      <div class="follow-container">
        <!-- 主内容区 -->
        <div class="follow-main">
          <!-- 标签页 -->
          <div class="follow-tabs card">
            <button
              class="tab-btn"
              :class="{ active: activeTab === 'question' }"
              @click="switchTab('question')"
            >
              关注的问题
              <span v-if="followedQuestions.length > 0" class="tab-count">{{ followedQuestions.length }}</span>
            </button>
            <button
              class="tab-btn"
              :class="{ active: activeTab === 'user' }"
              @click="switchTab('user')"
            >
              关注的用户
              <span v-if="followedUsers.length > 0" class="tab-count">{{ followedUsers.length }}</span>
            </button>
            <button
              class="tab-btn"
              :class="{ active: activeTab === 'topic' }"
              @click="switchTab('topic')"
            >
              关注的话题
              <span v-if="followedTopics.length > 0" class="tab-count">{{ followedTopics.length }}</span>
            </button>
          </div>

          <!-- 关注的问题 -->
          <div v-if="activeTab === 'question'" class="content-list">
            <div v-for="question in followedQuestions" :key="question.id" class="question-item card">
              <div class="question-header">
                <h3 class="question-title" @click="goToQuestion(question.id)">
                  {{ question.title }}
                </h3>
                <button class="unfollow-btn" @click="unfollowQuestion(question.id)">
                  取消关注
                </button>
              </div>
              <p v-if="question.description" class="question-desc">{{ question.description }}</p>
              <div class="question-stats">
                <span class="stat-item">{{ question.answerCount }} 个回答</span>
                <span class="stat-separator">·</span>
                <span class="stat-item">{{ formatNumber(question.followers) }} 人关注</span>
                <span class="stat-separator">·</span>
                <span class="stat-item">{{ formatNumber(question.views) }} 次浏览</span>
              </div>
              <div v-if="question.latestAnswer" class="latest-answer">
                <div class="answer-author">
                  <div class="author-avatar" :style="{ backgroundImage: `url(${question.latestAnswer.author.avatar})` }"></div>
                  <span class="author-name">{{ question.latestAnswer.author.name }}</span>
                  <span class="answer-time">{{ formatTime(question.latestAnswer.createdAt) }}</span>
                </div>
                <p class="answer-excerpt">{{ question.latestAnswer.excerpt }}</p>
              </div>
            </div>

            <!-- 空状态 -->
            <div v-if="followedQuestions.length === 0" class="empty-state">
              <svg class="empty-icon" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
              </svg>
              <p class="empty-text">还没有关注的问题</p>
              <p class="empty-hint">去首页发现感兴趣的问题吧</p>
            </div>
          </div>

          <!-- 关注的用户 -->
          <div v-if="activeTab === 'user'" class="content-list">
            <div v-for="user in followedUsers" :key="user.id" class="user-item card">
              <div class="user-avatar" :style="{ backgroundImage: `url(${user.avatar})` }"></div>
              <div class="user-info">
                <div class="user-name">{{ user.name }}</div>
                <div class="user-bio">{{ user.bio }}</div>
                <div class="user-stats">
                  <span class="stat-item">{{ formatNumber(user.followers) }} 关注者</span>
                  <span class="stat-separator">·</span>
                  <span class="stat-item">{{ user.answerCount }} 回答</span>
                  <span class="stat-separator">·</span>
                  <span class="stat-item">{{ user.articleCount }} 文章</span>
                </div>
              </div>
              <button class="btn btn-outline btn-sm unfollow-btn" @click="unfollowUser(user.id)">
                已关注
              </button>
            </div>

            <!-- 空状态 -->
            <div v-if="followedUsers.length === 0" class="empty-state">
              <svg class="empty-icon" viewBox="0 0 24 24" fill="currentColor">
                <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/>
              </svg>
              <p class="empty-text">还没有关注的用户</p>
              <p class="empty-hint">关注优质内容创作者,发现更多精彩</p>
            </div>
          </div>

          <!-- 关注的话题 -->
          <div v-if="activeTab === 'topic'" class="content-list">
            <div v-for="topic in followedTopics" :key="topic.id" class="topic-item card">
              <div class="topic-icon" :style="{ backgroundImage: `url(${topic.icon})` }"></div>
              <div class="topic-info">
                <div class="topic-name">{{ topic.name }}</div>
                <div class="topic-desc">{{ topic.description }}</div>
                <div class="topic-stats">
                  <span class="stat-item">{{ formatNumber(topic.followers) }} 关注者</span>
                  <span class="stat-separator">·</span>
                  <span class="stat-item">{{ formatNumber(topic.questionCount) }} 个问题</span>
                </div>
              </div>
              <button class="btn btn-outline btn-sm unfollow-btn" @click="unfollowTopic(topic.id)">
                已关注
              </button>
            </div>

            <!-- 空状态 -->
            <div v-if="followedTopics.length === 0" class="empty-state">
              <svg class="empty-icon" viewBox="0 0 24 24" fill="currentColor">
                <path d="M20 6h-2.18c.11-.31.18-.65.18-1 0-1.66-1.34-3-3-3-1.05 0-1.96.54-2.5 1.35l-.5.67-.5-.68C10.96 2.54 10.05 2 9 2 7.34 2 6 3.34 6 5c0 .35.07.69.18 1H4c-1.11 0-1.99.89-1.99 2L2 19c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2zm-5-2c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zM9 4c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm11 15H4v-2h16v2zm0-5H4V8h5.08L7 10.83 8.62 12 11 8.76l1-1.36 1 1.36L15.38 12 17 10.83 14.92 8H20v6z"/>
              </svg>
              <p class="empty-text">还没有关注的话题</p>
              <p class="empty-hint">关注感兴趣的话题,获取相关推荐</p>
            </div>
          </div>

          <!-- 加载更多 -->
          <div v-if="hasMore" class="load-more">
            <button class="btn btn-outline" @click="loadMore">加载更多</button>
          </div>
        </div>

        <!-- 侧边栏 -->
        <aside class="follow-sidebar">
          <!-- 推荐用户 -->
          <div class="sidebar-card card">
            <h3 class="sidebar-title">推荐关注</h3>
            <div class="recommend-list">
              <div v-for="user in recommendedUsers" :key="user.id" class="recommend-item">
                <div class="recommend-avatar" :style="{ backgroundImage: `url(${user.avatar})` }"></div>
                <div class="recommend-info">
                  <div class="recommend-name">{{ user.name }}</div>
                  <div class="recommend-tag">{{ user.tag }}</div>
                </div>
                <button class="btn btn-outline btn-sm" @click="followUser(user.id)">
                  关注
                </button>
              </div>
            </div>
          </div>

          <!-- 统计数据 -->
          <div class="sidebar-card card">
            <h3 class="sidebar-title">我的关注</h3>
            <div class="stats-grid">
              <div class="stat-box">
                <div class="stat-value">{{ followedQuestions.length }}</div>
                <div class="stat-label">问题</div>
              </div>
              <div class="stat-box">
                <div class="stat-value">{{ followedUsers.length }}</div>
                <div class="stat-label">用户</div>
              </div>
              <div class="stat-box">
                <div class="stat-value">{{ followedTopics.length }}</div>
                <div class="stat-label">话题</div>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const activeTab = ref('question')  // 'question' | 'user' | 'topic'
const hasMore = ref(false)

// 关注的问题
const followedQuestions = ref([])

// 关注的用户
const followedUsers = ref([])

// 关注的话题
const followedTopics = ref([])

// 推荐用户
const recommendedUsers = ref([
  {
    id: 'user1',
    name: '完全ok',
    tag: '你看过 TA',
    avatar: 'https://picx.zhimg.com/v2-abed1a8c04700ba7d72b45195223e0ff_l.jpg'
  },
  {
    id: 'user2',
    name: '独木舟上岸',
    tag: '「高校教育」领域答主',
    avatar: 'https://picx.zhimg.com/v2-abed1a8c04700ba7d72b45195223e0ff_l.jpg'
  },
  {
    id: 'user3',
    name: '还行吧',
    tag: '你看过 TA',
    avatar: 'https://picx.zhimg.com/v2-abed1a8c04700ba7d72b45195223e0ff_l.jpg'
  }
])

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
  const hours = Math.floor(diff / (1000 * 60 * 60))
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))

  if (hours < 1) return '刚刚'
  if (hours < 24) return `${hours}小时前`
  if (days < 7) return `${days}天前`

  return date.toLocaleDateString('zh-CN', { month: '2-digit', day: '2-digit' })
}

// 切换标签页
const switchTab = (tab) => {
  activeTab.value = tab
}

// 跳转到问题
const goToQuestion = (questionId) => {
  router.push({ name: 'question', params: { id: questionId } })
}

// 取消关注问题
const unfollowQuestion = (questionId) => {
  const index = followedQuestions.value.findIndex(q => q.id === questionId)
  if (index > -1) {
    followedQuestions.value.splice(index, 1)
  }
  // TODO: 调用后端API
}

// 取消关注用户
const unfollowUser = (userId) => {
  const index = followedUsers.value.findIndex(u => u.id === userId)
  if (index > -1) {
    followedUsers.value.splice(index, 1)
  }
  // TODO: 调用后端API
}

// 取消关注话题
const unfollowTopic = (topicId) => {
  const index = followedTopics.value.findIndex(t => t.id === topicId)
  if (index > -1) {
    followedTopics.value.splice(index, 1)
  }
  // TODO: 调用后端API
}

// 关注用户
const followUser = (userId) => {
  // TODO: 调用后端API
  console.log('关注用户:', userId)
}

// 加载更多
const loadMore = () => {
  // TODO: 调用后端API加载更多
  console.log('加载更多')
}

// 加载关注数据
const loadFollowedData = async () => {
  // TODO: 调用后端API /v1/follows
  // 模拟数据
  followedQuestions.value = [
    {
      id: 'q1',
      title: '美国的 BBQ 和中国的烧烤有什么本质上的区别?',
      description: '在美国吃过正宗的BBQ,也在中国撸过无数次串,总感觉两者有很大不同...',
      answerCount: 156,
      followers: 2341,
      views: 456789,
      latestAnswer: {
        author: {
          name: 'KuKu SMA',
          avatar: 'https://picx.zhimg.com/v2-abed1a8c04700ba7d72b45195223e0ff_l.jpg'
        },
        excerpt: '中国烧烤的原理是通过快速加热小肉串的表面,在肉串表面形成焦化层...',
        createdAt: '2025-11-14T10:00:00Z'
      }
    }
  ]

  followedUsers.value = [
    {
      id: 'u1',
      name: 'KuKu SMA',
      bio: '美食爱好者 · 烹饪达人',
      avatar: 'https://picx.zhimg.com/v2-abed1a8c04700ba7d72b45195223e0ff_l.jpg',
      followers: 12345,
      answerCount: 567,
      articleCount: 89
    },
    {
      id: 'u2',
      name: '卢诗翰',
      bio: '国际关系观察者 · 政治分析师',
      avatar: 'https://picx.zhimg.com/v2-abed1a8c04700ba7d72b45195223e0ff_l.jpg',
      followers: 23456,
      answerCount: 789,
      articleCount: 123
    }
  ]

  followedTopics.value = [
    {
      id: 't1',
      name: '前端开发',
      description: '关于前端开发的技术讨论',
      icon: 'https://picx.zhimg.com/v2-abed1a8c04700ba7d72b45195223e0ff_l.jpg',
      followers: 123456,
      questionCount: 45678
    },
    {
      id: 't2',
      name: 'Vue.js',
      description: 'Vue.js 框架相关话题',
      icon: 'https://picx.zhimg.com/v2-abed1a8c04700ba7d72b45195223e0ff_l.jpg',
      followers: 56789,
      questionCount: 12345
    }
  ]
}

onMounted(() => {
  loadFollowedData()
})
</script>

<style scoped>
.follow-page {
  min-height: calc(100vh - 60px);
  background: #f6f6f6;
  padding: 20px 0;
}

.container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 20px;
}

.follow-container {
  display: flex;
  gap: 20px;
}

.follow-main {
  flex: 1;
  max-width: 800px;
}

.follow-sidebar {
  width: 300px;
  flex-shrink: 0;
}

.card {
  background: white;
  border-radius: 4px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

/* 标签页 */
.follow-tabs {
  display: flex;
  gap: 24px;
  padding: 16px 20px;
  margin-bottom: 16px;
}

.tab-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 0;
  background: none;
  border: none;
  color: #646464;
  font-size: 15px;
  cursor: pointer;
  position: relative;
  transition: color 0.2s;
}

.tab-btn:hover {
  color: #1a1a1a;
}

.tab-btn.active {
  color: #0066ff;
  font-weight: 500;
}

.tab-btn.active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: #0066ff;
}

.tab-count {
  font-size: 13px;
  color: #8590a6;
}

/* 内容列表 */
.content-list {
  margin-bottom: 16px;
}

/* 问题项 */
.question-item {
  padding: 20px;
  margin-bottom: 16px;
}

.question-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 12px;
}

.question-title {
  flex: 1;
  font-size: 18px;
  font-weight: 500;
  color: #1a1a1a;
  margin: 0;
  cursor: pointer;
  line-height: 1.5;
}

.question-title:hover {
  color: #0066ff;
}

.question-desc {
  font-size: 14px;
  color: #646464;
  line-height: 1.6;
  margin: 0 0 12px 0;
}

.question-stats {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #8590a6;
  margin-bottom: 16px;
}

.stat-item {
  display: flex;
  align-items: center;
}

.stat-separator {
  color: #d9d9d9;
}

.latest-answer {
  padding: 16px;
  background-color: #f6f6f6;
  border-radius: 4px;
  margin-top: 12px;
}

.answer-author {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.author-avatar {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background-color: #e1e4e8;
  background-size: cover;
  background-position: center;
}

.author-name {
  font-size: 13px;
  font-weight: 500;
  color: #1a1a1a;
}

.answer-time {
  font-size: 12px;
  color: #8590a6;
  margin-left: auto;
}

.answer-excerpt {
  font-size: 14px;
  line-height: 1.6;
  color: #646464;
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* 用户项 */
.user-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
  margin-bottom: 16px;
}

.user-avatar {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background-color: #f0f0f0;
  background-size: cover;
  background-position: center;
  flex-shrink: 0;
}

.user-info {
  flex: 1;
  min-width: 0;
}

.user-name {
  font-size: 16px;
  font-weight: 500;
  color: #1a1a1a;
  margin-bottom: 6px;
}

.user-bio {
  font-size: 14px;
  color: #646464;
  margin-bottom: 8px;
}

.user-stats {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #8590a6;
}

/* 话题项 */
.topic-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
  margin-bottom: 16px;
}

.topic-icon {
  width: 60px;
  height: 60px;
  border-radius: 8px;
  background-color: #f0f0f0;
  background-size: cover;
  background-position: center;
  flex-shrink: 0;
}

.topic-info {
  flex: 1;
  min-width: 0;
}

.topic-name {
  font-size: 16px;
  font-weight: 500;
  color: #1a1a1a;
  margin-bottom: 6px;
}

.topic-desc {
  font-size: 14px;
  color: #646464;
  margin-bottom: 8px;
}

.topic-stats {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #8590a6;
}

/* 取消关注按钮 */
.unfollow-btn {
  flex-shrink: 0;
  background-color: #f6f6f6;
  color: #646464;
  border-color: #e1e4e8;
  transition: all 0.2s;
}

.unfollow-btn:hover {
  background-color: #ffe8e8;
  color: #ff4d4f;
  border-color: #ff4d4f;
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 80px 20px;
}

.empty-icon {
  width: 64px;
  height: 64px;
  color: #d9d9d9;
  margin-bottom: 16px;
}

.empty-text {
  font-size: 16px;
  color: #8590a6;
  margin: 0 0 8px 0;
}

.empty-hint {
  font-size: 14px;
  color: #b3b3b3;
  margin: 0;
}

/* 加载更多 */
.load-more {
  text-align: center;
  margin-top: 24px;
}

/* 侧边栏 */
.sidebar-card {
  padding: 20px;
  margin-bottom: 16px;
}

.sidebar-title {
  font-size: 16px;
  font-weight: 600;
  margin: 0 0 16px 0;
}

.recommend-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.recommend-item {
  display: flex;
  align-items: center;
  gap: 12px;
}

.recommend-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: #f0f0f0;
  background-size: cover;
  background-position: center;
  flex-shrink: 0;
}

.recommend-info {
  flex: 1;
  min-width: 0;
}

.recommend-name {
  font-size: 14px;
  font-weight: 500;
  color: #1a1a1a;
  margin-bottom: 2px;
}

.recommend-tag {
  font-size: 13px;
  color: #8590a6;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.stat-box {
  text-align: center;
  padding: 16px 12px;
  background-color: #f6f6f6;
  border-radius: 4px;
}

.stat-value {
  font-size: 20px;
  font-weight: 600;
  color: #1a1a1a;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 13px;
  color: #8590a6;
}

@media (max-width: 1024px) {
  .follow-container {
    flex-direction: column;
  }

  .follow-main {
    max-width: 100%;
  }

  .follow-sidebar {
    width: 100%;
  }
}

@media (max-width: 768px) {
  .question-header,
  .user-item,
  .topic-item {
    flex-wrap: wrap;
  }

  .unfollow-btn {
    width: 100%;
  }

  .stats-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}
</style>
