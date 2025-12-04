<template>
  <div class="article-page">
    <div class="container">
      <div class="article-container">
        <!-- 主内容区 -->
        <div class="article-main">
          <!-- 文章头部 -->
          <article class="article-content card">
            <!-- 文章标题 -->
            <h1 class="article-title">{{ article.title }}</h1>

            <!-- 作者信息 -->
            <div class="article-author">
              <RouterLink :to="`/people/${article.author.id}`" class="author-avatar-link">
                <div class="author-avatar" :style="{ backgroundImage: `url(${article.author.avatar})` }"></div>
              </RouterLink>
              <div class="author-info">
                <div class="author-top">
                  <RouterLink :to="`/people/${article.author.id}`" class="author-name">
                    {{ article.author.name }}
                  </RouterLink>
                  <button
                    class="btn btn-primary btn-sm follow-btn"
                    :class="{ following: article.author.isFollowing }"
                    @click="handleFollowAuthor"
                  >
                    {{ article.author.isFollowing ? '已关注' : '关注' }}
                  </button>
                </div>
                <div class="author-bio">{{ article.author.bio }}</div>
                <div class="article-meta">
                  <span class="meta-item">{{ formatTime(article.createdAt) }}</span>
                  <span class="meta-separator">·</span>
                  <span class="meta-item">阅读 {{ formatNumber(article.views) }}</span>
                  <span v-if="article.column" class="meta-separator">·</span>
                  <RouterLink v-if="article.column" :to="`/column/${article.column.id}`" class="meta-column">
                    {{ article.column.name }}
                  </RouterLink>
                </div>
              </div>
            </div>

            <!-- 文章内容 -->
            <div class="article-body" v-html="article.content"></div>

            <!-- 文章标签 -->
            <div v-if="article.tags && article.tags.length > 0" class="article-tags">
              <RouterLink
                v-for="tag in article.tags"
                :key="tag.id"
                :to="`/topic/${tag.id}`"
                class="article-tag"
              >
                {{ tag.name }}
              </RouterLink>
            </div>

            <!-- 版权声明 -->
            <div class="article-copyright">
              <p class="copyright-text">
                本文著作权归作者所有，任何形式的转载都请联系作者获得授权并注明出处。
              </p>
            </div>

            <!-- 互动按钮 -->
            <div class="article-actions">
              <button
                class="action-btn action-btn-large"
                :class="{ active: article.liked }"
                @click="handleLike"
              >
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z"/>
                </svg>
                <span>赞同 {{ formatNumber(article.likes) }}</span>
              </button>
              <button class="action-btn action-btn-large">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M15 3H6c-.83 0-1.54.5-1.84 1.22l-3.02 7.05c-.09.23-.14.47-.14.73v2c0 1.1.9 2 2 2h6.31l-.95 4.57-.03.32c0 .41.17.79.44 1.06L9.83 23l6.59-6.59c.36-.36.58-.86.58-1.41V5c0-1.1-.9-2-2-2zm4 0v12h4V3h-4z"/>
                </svg>
                <span>反对</span>
              </button>
              <button class="action-btn action-btn-large" @click="scrollToComments">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/>
                </svg>
                <span>{{ article.comments }} 条评论</span>
              </button>
              <button class="action-btn action-btn-large" @click="handleShare">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z"/>
                </svg>
                <span>分享</span>
              </button>
              <button
                class="action-btn action-btn-large"
                :class="{ active: article.collected }"
                @click="handleCollect"
              >
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M17 3H7c-1.1 0-2 .9-2 2v16l7-3 7 3V5c0-1.1-.9-2-2-2z"/>
                </svg>
                <span>收藏</span>
              </button>
            </div>
          </article>

          <!-- 评论区 -->
          <div ref="commentsSection" class="comments-wrapper">
            <CommentSection
              target-type="article"
              :target-id="article.id"
              :comment-count="article.comments"
            />
          </div>

          <!-- 相关推荐 -->
          <div v-if="relatedArticles.length > 0" class="related-articles">
            <h3 class="related-title">相关推荐</h3>
            <div class="related-list">
              <div v-for="item in relatedArticles" :key="item.id" class="related-item card">
                <RouterLink :to="`/p/${item.id}`" class="related-link">
                  <div v-if="item.cover" class="related-cover">
                    <img :src="item.cover" :alt="item.title" />
                  </div>
                  <div class="related-content">
                    <h4 class="related-item-title">{{ item.title }}</h4>
                    <div class="related-meta">
                      <span class="related-author">{{ item.author.name }}</span>
                      <span class="meta-separator">·</span>
                      <span class="related-stats">{{ formatNumber(item.likes) }} 赞同</span>
                    </div>
                  </div>
                </RouterLink>
              </div>
            </div>
          </div>
        </div>

        <!-- 侧边栏 -->
        <aside class="article-sidebar">
          <!-- 作者卡片 -->
          <div class="sidebar-card card">
            <div class="author-card-header">
              <RouterLink :to="`/people/${article.author.id}`" class="author-card-avatar">
                <div class="avatar-img" :style="{ backgroundImage: `url(${article.author.avatar})` }"></div>
              </RouterLink>
              <div class="author-card-info">
                <RouterLink :to="`/people/${article.author.id}`" class="author-card-name">
                  {{ article.author.name }}
                </RouterLink>
                <div class="author-card-bio">{{ article.author.bio }}</div>
              </div>
            </div>
            <div class="author-card-stats">
              <div class="stat-item">
                <div class="stat-value">{{ formatNumber(article.author.followers) }}</div>
                <div class="stat-label">关注者</div>
              </div>
              <div class="stat-item">
                <div class="stat-value">{{ article.author.articles }}</div>
                <div class="stat-label">文章</div>
              </div>
            </div>
            <button
              class="btn btn-primary btn-block"
              :class="{ 'btn-outline': article.author.isFollowing }"
              @click="handleFollowAuthor"
            >
              {{ article.author.isFollowing ? '已关注' : '关注' }}
            </button>
          </div>

          <!-- 专栏信息 -->
          <div v-if="article.column" class="sidebar-card card">
            <h3 class="sidebar-title">专栏</h3>
            <RouterLink :to="`/column/${article.column.id}`" class="column-link">
              <div v-if="article.column.cover" class="column-cover">
                <img :src="article.column.cover" :alt="article.column.name" />
              </div>
              <div class="column-info">
                <div class="column-name">{{ article.column.name }}</div>
                <div class="column-desc">{{ article.column.description }}</div>
                <div class="column-stats">
                  {{ article.column.articles }} 篇文章 · {{ formatNumber(article.column.followers) }} 人关注
                </div>
              </div>
            </RouterLink>
          </div>

          <!-- 推荐阅读 -->
          <div v-if="recommendedArticles.length > 0" class="sidebar-card card">
            <h3 class="sidebar-title">推荐阅读</h3>
            <div class="recommended-list">
              <RouterLink
                v-for="item in recommendedArticles"
                :key="item.id"
                :to="`/p/${item.id}`"
                class="recommended-item"
              >
                <div class="recommended-title">{{ item.title }}</div>
                <div class="recommended-meta">
                  {{ formatNumber(item.likes) }} 赞 · {{ item.comments }} 评论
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
import CommentSection from '@/components/CommentSection.vue'

const route = useRoute()
const router = useRouter()

const commentsSection = ref(null)

// 文章数据
const article = ref({
  id: '',
  title: '',
  content: '',
  author: {
    id: '',
    name: '',
    avatar: '',
    bio: '',
    followers: 0,
    articles: 0,
    isFollowing: false
  },
  column: null,
  tags: [],
  likes: 0,
  comments: 0,
  views: 0,
  liked: false,
  collected: false,
  createdAt: ''
})

// 相关文章
const relatedArticles = ref([])

// 推荐阅读
const recommendedArticles = ref([])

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

// 关注作者
const handleFollowAuthor = () => {
  article.value.author.isFollowing = !article.value.author.isFollowing
  // TODO: 调用后端API
}

// 点赞
const handleLike = () => {
  article.value.liked = !article.value.liked
  article.value.likes += article.value.liked ? 1 : -1
  // TODO: 调用后端API
}

// 收藏
const handleCollect = () => {
  article.value.collected = !article.value.collected
  // TODO: 调用后端API
}

// 分享
const handleShare = () => {
  // TODO: 打开分享弹窗
  console.log('分享文章')
}

// 滚动到评论区
const scrollToComments = () => {
  commentsSection.value?.scrollIntoView({ behavior: 'smooth' })
}

// 加载文章数据
const loadArticleData = async () => {
  const articleId = route.params.id

  // TODO: 调用后端API /v1/articles/:id
  // 模拟数据
  article.value = {
    id: articleId,
    title: 'Vue 3.6 Vapor 模式深度解析：编译时优化的革命性突破',
    content: `
      <p>Vue 3.6 引入的 Vapor 模式是一个令人兴奋的编译时优化框架，它从根本上改变了 Vue 组件的渲染方式。</p>
      <h2>什么是 Vapor 模式？</h2>
      <p>Vapor 模式是 Vue 3.6 的一个实验性特性，它通过编译时优化来减少运行时开销...</p>
      <h2>核心优势</h2>
      <ul>
        <li>更小的 bundle size</li>
        <li>更快的渲染速度</li>
        <li>更高效的响应式更新</li>
      </ul>
      <p>通过 Vapor 模式，Vue 组件可以被编译成更接近原生 JavaScript 的代码...</p>
    `,
    author: {
      id: 'vue-expert',
      name: 'Vue.js 技术专家',
      avatar: 'https://picx.zhimg.com/v2-abed1a8c04700ba7d72b45195223e0ff_l.jpg',
      bio: '专注前端技术研究，Vue.js 核心贡献者',
      followers: 125000,
      articles: 89,
      isFollowing: false
    },
    column: {
      id: 'vue-advanced',
      name: 'Vue.js 进阶',
      description: '深入探讨 Vue.js 高级特性和最佳实践',
      cover: 'https://picx.zhimg.com/v2-abed1a8c04700ba7d72b45195223e0ff_l.jpg',
      articles: 45,
      followers: 23400
    },
    tags: [
      { id: 't1', name: 'Vue.js' },
      { id: 't2', name: '前端开发' },
      { id: 't3', name: 'Vite' }
    ],
    likes: 3520,
    comments: 156,
    views: 45600,
    liked: false,
    collected: false,
    createdAt: '2025-11-10T10:00:00Z'
  }

  // 加载相关文章
  relatedArticles.value = [
    {
      id: 'a2',
      title: 'Vue 3 Composition API 最佳实践',
      author: { name: 'Vue.js 技术专家' },
      cover: 'https://picx.zhimg.com/80/v2-974d2986b9970dc1a60e955ed6fb272e_400x224.webp',
      likes: 2340
    },
    {
      id: 'a3',
      title: 'Vite 4.0 性能优化指南',
      author: { name: '前端架构师' },
      cover: null,
      likes: 1890
    }
  ]

  // 加载推荐阅读
  recommendedArticles.value = [
    {
      id: 'r1',
      title: 'React vs Vue：2024年该选择哪个框架？',
      likes: 5600,
      comments: 234
    },
    {
      id: 'r2',
      title: 'TypeScript 5.0 新特性详解',
      likes: 4200,
      comments: 189
    },
    {
      id: 'r3',
      title: '前端性能优化：从入门到精通',
      likes: 7800,
      comments: 345
    }
  ]
}

onMounted(() => {
  loadArticleData()
})
</script>

<style scoped>
.article-page {
  min-height: calc(100vh - 60px);
  background: #f6f6f6;
  padding: 20px 0;
}

.container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 20px;
}

.article-container {
  display: flex;
  gap: 20px;
}

.article-main {
  flex: 1;
  max-width: 800px;
}

.article-sidebar {
  width: 300px;
  flex-shrink: 0;
}

.card {
  background: white;
  border-radius: 4px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

/* 文章内容卡片 */
.article-content {
  padding: 40px;
  margin-bottom: 20px;
}

.article-title {
  font-size: 32px;
  font-weight: 600;
  color: #1a1a1a;
  line-height: 1.4;
  margin: 0 0 24px 0;
}

/* 作者信息 */
.article-author {
  display: flex;
  gap: 12px;
  margin-bottom: 32px;
  padding-bottom: 24px;
  border-bottom: 1px solid #f0f0f0;
}

.author-avatar-link {
  flex-shrink: 0;
}

.author-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background-color: #f0f0f0;
  background-size: cover;
  background-position: center;
}

.author-info {
  flex: 1;
  min-width: 0;
}

.author-top {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 6px;
}

.author-name {
  font-size: 16px;
  font-weight: 500;
  color: #1a1a1a;
  text-decoration: none;
}

.author-name:hover {
  color: #0066ff;
}

.follow-btn {
  flex-shrink: 0;
}

.btn.following {
  background-color: #f6f6f6;
  color: #646464;
  border-color: #e1e4e8;
}

.author-bio {
  font-size: 14px;
  color: #646464;
  margin-bottom: 6px;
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

.meta-column {
  color: #0066ff;
  text-decoration: none;
}

.meta-column:hover {
  text-decoration: underline;
}

/* 文章正文 */
.article-body {
  font-size: 16px;
  line-height: 1.8;
  color: #1a1a1a;
  margin-bottom: 32px;
}

.article-body :deep(h2) {
  font-size: 24px;
  font-weight: 600;
  margin: 32px 0 16px;
}

.article-body :deep(h3) {
  font-size: 20px;
  font-weight: 600;
  margin: 24px 0 12px;
}

.article-body :deep(p) {
  margin: 16px 0;
}

.article-body :deep(ul),
.article-body :deep(ol) {
  margin: 16px 0;
  padding-left: 32px;
}

.article-body :deep(li) {
  margin: 8px 0;
}

.article-body :deep(code) {
  background-color: #f6f6f6;
  padding: 2px 6px;
  border-radius: 3px;
  font-family: 'Monaco', 'Courier New', monospace;
  font-size: 14px;
}

.article-body :deep(pre) {
  background-color: #f6f6f6;
  padding: 16px;
  border-radius: 4px;
  overflow-x: auto;
  margin: 16px 0;
}

/* 文章标签 */
.article-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 24px;
}

.article-tag {
  padding: 6px 12px;
  background-color: #f6f6f6;
  color: #0066ff;
  font-size: 13px;
  text-decoration: none;
  border-radius: 4px;
  transition: all 0.2s;
}

.article-tag:hover {
  background-color: #e8f4ff;
}

/* 版权声明 */
.article-copyright {
  padding: 16px;
  background-color: #f6f6f6;
  border-radius: 4px;
  margin-bottom: 24px;
}

.copyright-text {
  font-size: 13px;
  color: #8590a6;
  margin: 0;
  line-height: 1.6;
}

/* 互动按钮 */
.article-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  padding-top: 24px;
  border-top: 1px solid #f0f0f0;
}

.action-btn-large {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 16px;
  background: none;
  border: 1px solid #e1e4e8;
  color: #646464;
  font-size: 14px;
  cursor: pointer;
  border-radius: 4px;
  transition: all 0.2s;
}

.action-btn-large:hover {
  background-color: #f6f6f6;
  border-color: #d1d5da;
}

.action-btn-large.active {
  color: #0066ff;
  border-color: #0066ff;
  background-color: #e8f4ff;
}

.action-btn-large svg {
  width: 18px;
  height: 18px;
}

/* 评论区 */
.comments-wrapper {
  margin-bottom: 20px;
}

/* 相关推荐 */
.related-articles {
  margin-bottom: 20px;
}

.related-title {
  font-size: 18px;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0 0 16px 0;
}

.related-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.related-item {
  overflow: hidden;
}

.related-link {
  display: flex;
  gap: 16px;
  padding: 16px;
  text-decoration: none;
  transition: background-color 0.2s;
}

.related-link:hover {
  background-color: #f6f6f6;
}

.related-cover {
  width: 120px;
  height: 80px;
  flex-shrink: 0;
  border-radius: 4px;
  overflow: hidden;
}

.related-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.related-content {
  flex: 1;
  min-width: 0;
}

.related-item-title {
  font-size: 16px;
  font-weight: 500;
  color: #1a1a1a;
  margin: 0 0 8px 0;
  line-height: 1.5;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.related-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #8590a6;
}

.related-author {
  font-weight: 500;
}

.related-stats {
  color: #8590a6;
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

/* 作者卡片 */
.author-card-header {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
}

.author-card-avatar {
  flex-shrink: 0;
}

.avatar-img {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background-color: #f0f0f0;
  background-size: cover;
  background-position: center;
}

.author-card-info {
  flex: 1;
  min-width: 0;
}

.author-card-name {
  font-size: 16px;
  font-weight: 500;
  color: #1a1a1a;
  text-decoration: none;
  display: block;
  margin-bottom: 4px;
}

.author-card-name:hover {
  color: #0066ff;
}

.author-card-bio {
  font-size: 13px;
  color: #8590a6;
  line-height: 1.5;
}

.author-card-stats {
  display: flex;
  gap: 24px;
  margin-bottom: 16px;
  padding-bottom: 16px;
  border-bottom: 1px solid #f0f0f0;
}

.stat-item {
  text-align: center;
}

.stat-value {
  font-size: 18px;
  font-weight: 600;
  color: #1a1a1a;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 13px;
  color: #8590a6;
}

.btn-block {
  width: 100%;
}

/* 专栏信息 */
.column-link {
  display: block;
  text-decoration: none;
  transition: background-color 0.2s;
  border-radius: 4px;
  overflow: hidden;
}

.column-link:hover {
  background-color: #f6f6f6;
}

.column-cover {
  width: 100%;
  height: 120px;
  margin-bottom: 12px;
}

.column-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.column-info {
  padding: 0 4px;
}

.column-name {
  font-size: 16px;
  font-weight: 500;
  color: #1a1a1a;
  margin-bottom: 6px;
}

.column-desc {
  font-size: 13px;
  color: #646464;
  line-height: 1.5;
  margin-bottom: 8px;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.column-stats {
  font-size: 12px;
  color: #8590a6;
}

/* 推荐阅读 */
.recommended-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.recommended-item {
  display: block;
  text-decoration: none;
  padding: 12px;
  border-radius: 4px;
  transition: background-color 0.2s;
}

.recommended-item:hover {
  background-color: #f6f6f6;
}

.recommended-title {
  font-size: 14px;
  font-weight: 500;
  color: #1a1a1a;
  line-height: 1.5;
  margin-bottom: 6px;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.recommended-meta {
  font-size: 12px;
  color: #8590a6;
}

@media (max-width: 1024px) {
  .article-container {
    flex-direction: column;
  }

  .article-main {
    max-width: 100%;
  }

  .article-sidebar {
    width: 100%;
  }
}

@media (max-width: 768px) {
  .article-content {
    padding: 24px 20px;
  }

  .article-title {
    font-size: 24px;
  }

  .article-actions {
    flex-wrap: wrap;
  }

  .action-btn-large {
    flex: 1;
    min-width: calc(50% - 6px);
    justify-content: center;
  }
}
</style>
