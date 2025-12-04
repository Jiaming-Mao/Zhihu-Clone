<template>
  <div class="column-page">
    <div class="container">
      <!-- 专栏头部 -->
      <div class="column-header card">
        <div v-if="column.cover" class="column-cover" :style="{ backgroundImage: `url(${column.cover})` }"></div>
        <div class="column-info-wrapper">
          <div class="column-basic-info">
            <h1 class="column-title">{{ column.name }}</h1>
            <p class="column-description">{{ column.description }}</p>
            <div class="column-stats">
              <span class="stat-item">{{ column.articles }} 篇文章</span>
              <span class="stat-separator">·</span>
              <span class="stat-item">{{ formatNumber(column.followers) }} 人关注</span>
            </div>
          </div>
          <div class="column-actions">
            <button
              class="btn btn-primary"
              :class="{ following: column.isFollowing }"
              @click="handleFollowColumn"
            >
              {{ column.isFollowing ? '已关注' : '关注专栏' }}
            </button>
          </div>
        </div>

        <!-- 专栏作者 -->
        <div class="column-author">
          <span class="author-label">主编</span>
          <RouterLink :to="`/people/${column.author.id}`" class="author-link">
            <div class="author-avatar" :style="{ backgroundImage: `url(${column.author.avatar})` }"></div>
            <span class="author-name">{{ column.author.name }}</span>
          </RouterLink>
        </div>
      </div>

      <div class="column-container">
        <!-- 主内容区 -->
        <div class="column-main">
          <!-- 排序选项 -->
          <div class="column-sort card">
            <button
              class="sort-btn"
              :class="{ active: sortType === 'time' }"
              @click="switchSort('time')"
            >
              最新
            </button>
            <button
              class="sort-btn"
              :class="{ active: sortType === 'hot' }"
              @click="switchSort('hot')"
            >
              热门
            </button>
          </div>

          <!-- 文章列表 -->
          <div class="article-list">
            <div v-for="article in articles" :key="article.id" class="article-item card">
              <RouterLink :to="`/p/${article.id}`" class="article-link">
                <div class="article-content-wrapper">
                  <div class="article-main-content">
                    <h3 class="article-item-title">{{ article.title }}</h3>
                    <p class="article-excerpt">{{ article.excerpt }}</p>
                    <div class="article-meta">
                      <span class="meta-item">{{ formatTime(article.createdAt) }}</span>
                      <span class="meta-separator">·</span>
                      <span class="meta-item">{{ formatNumber(article.likes) }} 赞</span>
                      <span class="meta-separator">·</span>
                      <span class="meta-item">{{ article.comments }} 评论</span>
                    </div>
                  </div>
                  <div v-if="article.cover" class="article-cover">
                    <img :src="article.cover" :alt="article.title" />
                  </div>
                </div>
              </RouterLink>
            </div>

            <!-- 加载更多 -->
            <div v-if="hasMore" class="load-more">
              <button class="btn btn-outline" @click="loadMore">加载更多</button>
            </div>

            <!-- 空状态 -->
            <div v-if="articles.length === 0" class="empty-state">
              <p class="empty-text">暂无文章</p>
            </div>
          </div>
        </div>

        <!-- 侧边栏 -->
        <aside class="column-sidebar">
          <!-- 专栏详细信息 -->
          <div class="sidebar-card card">
            <h3 class="sidebar-title">关于专栏</h3>
            <div class="column-details">
              <div class="detail-item">
                <span class="detail-label">文章</span>
                <span class="detail-value">{{ column.articles }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">关注者</span>
                <span class="detail-value">{{ formatNumber(column.followers) }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">创建时间</span>
                <span class="detail-value">{{ formatTime(column.createdAt) }}</span>
              </div>
            </div>
          </div>

          <!-- 推荐专栏 -->
          <div v-if="recommendedColumns.length > 0" class="sidebar-card card">
            <h3 class="sidebar-title">推荐专栏</h3>
            <div class="recommended-columns">
              <RouterLink
                v-for="col in recommendedColumns"
                :key="col.id"
                :to="`/column/${col.id}`"
                class="recommended-column-item"
              >
                <div v-if="col.cover" class="recommended-column-cover">
                  <img :src="col.cover" :alt="col.name" />
                </div>
                <div class="recommended-column-info">
                  <div class="recommended-column-name">{{ col.name }}</div>
                  <div class="recommended-column-stats">
                    {{ col.articles }} 篇 · {{ formatNumber(col.followers) }} 关注
                  </div>
                </div>
              </RouterLink>
            </div>
          </div>
        </aside>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

// 专栏数据
const column = ref({
  id: '',
  name: '',
  description: '',
  cover: '',
  articles: 0,
  followers: 0,
  createdAt: '',
  isFollowing: false,
  author: {
    id: '',
    name: '',
    avatar: ''
  }
})

// 排序类型
const sortType = ref('time') // 'time' | 'hot'

// 文章列表
const articles = ref([])
const hasMore = ref(false)

// 推荐专栏
const recommendedColumns = ref([])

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
  return date.toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' })
}

// 切换排序
const switchSort = (type) => {
  sortType.value = type
  // TODO: 重新加载文章列表
}

// 关注专栏
const handleFollowColumn = () => {
  column.value.isFollowing = !column.value.isFollowing
  // TODO: 调用后端API
}

// 加载更多
const loadMore = () => {
  // TODO: 调用后端API加载更多
  console.log('加载更多文章')
}

// 加载专栏数据
const loadColumnData = async () => {
  const columnId = route.params.id

  // TODO: 调用后端API /v1/columns/:id
  // 模拟数据
  column.value = {
    id: columnId,
    name: 'Vue.js 进阶',
    description: '深入探讨 Vue.js 高级特性和最佳实践，帮助开发者从入门到精通。涵盖 Composition API、性能优化、状态管理、TypeScript 集成等核心主题。',
    cover: 'https://picx.zhimg.com/v2-abed1a8c04700ba7d72b45195223e0ff_l.jpg',
    articles: 45,
    followers: 23400,
    createdAt: '2023-01-15T10:00:00Z',
    isFollowing: false,
    author: {
      id: 'vue-expert',
      name: 'Vue.js 技术专家',
      avatar: 'https://picx.zhimg.com/v2-abed1a8c04700ba7d72b45195223e0ff_l.jpg'
    }
  }

  // 加载文章列表
  await loadArticles()

  // 加载推荐专栏
  await loadRecommendedColumns()
}

// 加载文章列表
const loadArticles = async () => {
  // TODO: 调用后端API /v1/columns/:id/articles
  articles.value = [
    {
      id: 'a1',
      title: 'Vue 3.6 Vapor 模式深度解析：编译时优化的革命性突破',
      excerpt: 'Vue 3.6 引入的 Vapor 模式是一个令人兴奋的编译时优化框架，它从根本上改变了 Vue 组件的渲染方式...',
      cover: 'https://picx.zhimg.com/80/v2-974d2986b9970dc1a60e955ed6fb272e_400x224.webp',
      likes: 3520,
      comments: 156,
      createdAt: '2025-11-10T10:00:00Z'
    },
    {
      id: 'a2',
      title: 'Vue 3 Composition API 最佳实践',
      excerpt: 'Composition API 是 Vue 3 最重要的特性之一，它提供了一种更灵活、更可组合的方式来组织组件逻辑...',
      cover: null,
      likes: 2340,
      comments: 89,
      createdAt: '2025-11-08T10:00:00Z'
    },
    {
      id: 'a3',
      title: 'Vue 3 性能优化完全指南',
      excerpt: '性能优化是前端开发中永恒的话题。本文将深入探讨 Vue 3 应用的性能优化策略，从虚拟 DOM 到编译时优化...',
      cover: 'https://picx.zhimg.com/80/v2-974d2986b9970dc1a60e955ed6fb272e_400x224.webp',
      likes: 4560,
      comments: 234,
      createdAt: '2025-11-05T10:00:00Z'
    },
    {
      id: 'a4',
      title: 'Pinia 状态管理深入理解',
      excerpt: 'Pinia 是 Vue 3 的官方状态管理库，它提供了更简洁、更符合直觉的 API，相比 Vuex 有很多改进...',
      cover: null,
      likes: 1890,
      comments: 67,
      createdAt: '2025-11-02T10:00:00Z'
    }
  ]

  hasMore.value = true
}

// 加载推荐专栏
const loadRecommendedColumns = async () => {
  // TODO: 调用后端API /v1/columns/recommended
  recommendedColumns.value = [
    {
      id: 'col2',
      name: 'React 技术栈',
      cover: 'https://picx.zhimg.com/v2-abed1a8c04700ba7d72b45195223e0ff_l.jpg',
      articles: 67,
      followers: 34500
    },
    {
      id: 'col3',
      name: '前端工程化实践',
      cover: 'https://picx.zhimg.com/v2-abed1a8c04700ba7d72b45195223e0ff_l.jpg',
      articles: 52,
      followers: 28900
    },
    {
      id: 'col4',
      name: 'TypeScript 从入门到精通',
      cover: null,
      articles: 38,
      followers: 19800
    }
  ]
}

onMounted(() => {
  loadColumnData()
})
</script>

<style scoped>
.column-page {
  min-height: calc(100vh - 60px);
  background: #f6f6f6;
  padding: 20px 0;
}

.container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 20px;
}

.card {
  background: white;
  border-radius: 4px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

/* 专栏头部 */
.column-header {
  padding: 32px;
  margin-bottom: 20px;
}

.column-cover {
  width: 100%;
  height: 200px;
  background-color: #f0f0f0;
  background-size: cover;
  background-position: center;
  border-radius: 8px;
  margin-bottom: 24px;
}

.column-info-wrapper {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 24px;
  margin-bottom: 24px;
}

.column-basic-info {
  flex: 1;
  min-width: 0;
}

.column-title {
  font-size: 32px;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0 0 12px 0;
  line-height: 1.4;
}

.column-description {
  font-size: 16px;
  color: #646464;
  line-height: 1.8;
  margin: 0 0 16px 0;
}

.column-stats {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #8590a6;
}

.stat-item {
  display: flex;
  align-items: center;
}

.stat-separator {
  color: #d9d9d9;
}

.column-actions {
  flex-shrink: 0;
}

.btn.following {
  background-color: #f6f6f6;
  color: #646464;
  border-color: #e1e4e8;
}

/* 专栏作者 */
.column-author {
  display: flex;
  align-items: center;
  gap: 12px;
  padding-top: 24px;
  border-top: 1px solid #f0f0f0;
}

.author-label {
  font-size: 14px;
  color: #8590a6;
}

.author-link {
  display: flex;
  align-items: center;
  gap: 8px;
  text-decoration: none;
  transition: opacity 0.2s;
}

.author-link:hover {
  opacity: 0.8;
}

.author-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background-color: #f0f0f0;
  background-size: cover;
  background-position: center;
}

.author-name {
  font-size: 15px;
  font-weight: 500;
  color: #1a1a1a;
}

/* 主容器 */
.column-container {
  display: flex;
  gap: 20px;
}

.column-main {
  flex: 1;
  max-width: 800px;
}

.column-sidebar {
  width: 300px;
  flex-shrink: 0;
}

/* 排序选项 */
.column-sort {
  display: flex;
  gap: 24px;
  padding: 16px 20px;
  margin-bottom: 16px;
}

.sort-btn {
  padding: 8px 0;
  background: none;
  border: none;
  color: #646464;
  font-size: 15px;
  cursor: pointer;
  position: relative;
  transition: color 0.2s;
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
  bottom: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: #0066ff;
}

/* 文章列表 */
.article-list {
  margin-bottom: 16px;
}

.article-item {
  margin-bottom: 16px;
}

.article-link {
  display: block;
  padding: 20px;
  text-decoration: none;
  transition: background-color 0.2s;
}

.article-link:hover {
  background-color: #f6f6f6;
}

.article-content-wrapper {
  display: flex;
  gap: 20px;
}

.article-main-content {
  flex: 1;
  min-width: 0;
}

.article-item-title {
  font-size: 18px;
  font-weight: 500;
  color: #1a1a1a;
  margin: 0 0 12px 0;
  line-height: 1.5;
}

.article-excerpt {
  font-size: 14px;
  color: #646464;
  line-height: 1.8;
  margin: 0 0 12px 0;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.article-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #8590a6;
}

.meta-item {
  display: flex;
  align-items: center;
}

.meta-separator {
  color: #d9d9d9;
}

.article-cover {
  width: 160px;
  height: 106px;
  flex-shrink: 0;
  border-radius: 4px;
  overflow: hidden;
}

.article-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* 加载更多 */
.load-more {
  text-align: center;
  margin-top: 24px;
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 80px 20px;
}

.empty-text {
  font-size: 16px;
  color: #8590a6;
  margin: 0;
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

/* 专栏详细信息 */
.column-details {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.detail-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
}

.detail-item:last-child {
  border-bottom: none;
}

.detail-label {
  font-size: 14px;
  color: #8590a6;
}

.detail-value {
  font-size: 14px;
  font-weight: 500;
  color: #1a1a1a;
}

/* 推荐专栏 */
.recommended-columns {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.recommended-column-item {
  display: flex;
  gap: 12px;
  text-decoration: none;
  padding: 12px;
  border-radius: 4px;
  transition: background-color 0.2s;
}

.recommended-column-item:hover {
  background-color: #f6f6f6;
}

.recommended-column-cover {
  width: 60px;
  height: 60px;
  flex-shrink: 0;
  border-radius: 4px;
  overflow: hidden;
}

.recommended-column-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.recommended-column-info {
  flex: 1;
  min-width: 0;
}

.recommended-column-name {
  font-size: 14px;
  font-weight: 500;
  color: #1a1a1a;
  margin-bottom: 6px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.recommended-column-stats {
  font-size: 12px;
  color: #8590a6;
}

@media (max-width: 1024px) {
  .column-container {
    flex-direction: column;
  }

  .column-main {
    max-width: 100%;
  }

  .column-sidebar {
    width: 100%;
  }
}

@media (max-width: 768px) {
  .column-header {
    padding: 20px;
  }

  .column-title {
    font-size: 24px;
  }

  .column-info-wrapper {
    flex-direction: column;
  }

  .column-actions {
    width: 100%;
  }

  .column-actions .btn {
    width: 100%;
  }

  .article-content-wrapper {
    flex-direction: column-reverse;
  }

  .article-cover {
    width: 100%;
    height: 200px;
  }
}
</style>
