<template>
  <div class="search-page">
    <div class="container">
      <!-- 搜索头部 -->
      <div class="search-header card">
        <div class="search-bar">
          <svg class="search-icon" viewBox="0 0 24 24" fill="currentColor">
            <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
          </svg>
          <input
            v-model="searchQuery"
            type="search"
            class="search-input"
            placeholder="搜索你感兴趣的内容"
            @keyup.enter="handleSearch"
          />
          <button v-if="searchQuery" class="clear-btn" @click="clearSearch">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
            </svg>
          </button>
        </div>
      </div>

      <!-- 搜索结果 -->
      <div v-if="hasSearched" class="search-results">
        <!-- 结果标签页 -->
        <div class="result-tabs card">
          <button
            v-for="tab in tabs"
            :key="tab.id"
            class="tab-btn"
            :class="{ active: activeTab === tab.id }"
            @click="switchTab(tab.id)"
          >
            {{ tab.label }}
            <span v-if="tab.count > 0" class="tab-count">{{ formatNumber(tab.count) }}</span>
          </button>
        </div>

        <!-- 排序和筛选 -->
        <div class="result-filters card">
          <div class="filter-group">
            <span class="filter-label">排序:</span>
            <button
              v-for="sort in sortOptions"
              :key="sort.value"
              class="filter-btn"
              :class="{ active: sortType === sort.value }"
              @click="sortType = sort.value"
            >
              {{ sort.label }}
            </button>
          </div>
        </div>

        <!-- 结果列表 -->
        <div class="result-list">
          <!-- 综合结果 -->
          <template v-if="activeTab === 'all'">
            <div v-for="item in filteredResults" :key="item.id" class="result-item card">
              <div class="result-content">
                <div class="result-type-badge">{{ getTypeBadge(item.type) }}</div>
                <h3 class="result-title" @click="goToDetail(item)">{{ item.title }}</h3>
                <p v-if="item.excerpt" class="result-excerpt" v-html="highlightKeyword(item.excerpt)"></p>
                <div v-if="item.author" class="result-author">
                  <span class="author-name">{{ item.author.name }}</span>
                  <span v-if="item.author.bio" class="author-bio">{{ item.author.bio }}</span>
                </div>
                <div class="result-stats">
                  <span v-if="item.stats.answers" class="stat-item">{{ item.stats.answers }} 个回答</span>
                  <span v-if="item.stats.followers" class="stat-item">{{ formatNumber(item.stats.followers) }} 人关注</span>
                  <span v-if="item.stats.views" class="stat-item">{{ formatNumber(item.stats.views) }} 次浏览</span>
                </div>
              </div>
              <div v-if="item.image" class="result-image">
                <img :src="item.image" :alt="item.title" />
              </div>
            </div>
          </template>

          <!-- 问题结果 -->
          <template v-else-if="activeTab === 'question'">
            <div v-for="item in questionResults" :key="item.id" class="result-item card">
              <div class="result-content">
                <h3 class="result-title" @click="goToDetail(item)">{{ item.title }}</h3>
                <p v-if="item.excerpt" class="result-excerpt" v-html="highlightKeyword(item.excerpt)"></p>
                <div class="result-stats">
                  <span class="stat-item">{{ item.stats.answers }} 个回答</span>
                  <span class="stat-item">{{ formatNumber(item.stats.followers) }} 人关注</span>
                </div>
              </div>
            </div>
          </template>

          <!-- 用户结果 -->
          <template v-else-if="activeTab === 'user'">
            <div v-for="item in userResults" :key="item.id" class="user-item card">
              <div class="user-avatar" :style="{ backgroundImage: `url(${item.avatar})` }"></div>
              <div class="user-info">
                <div class="user-name">{{ item.name }}</div>
                <div class="user-bio">{{ item.bio }}</div>
                <div class="user-stats">
                  <span class="stat-item">{{ formatNumber(item.followers) }} 关注者</span>
                  <span class="stat-item">{{ item.answerCount }} 回答</span>
                </div>
              </div>
              <button
                class="btn btn-outline btn-sm"
                :class="{ following: item.isFollowing }"
                @click="handleFollow(item)"
              >
                {{ item.isFollowing ? '已关注' : '关注' }}
              </button>
            </div>
          </template>

          <!-- 空状态 -->
          <div v-if="filteredResults.length === 0" class="empty-state">
            <svg class="empty-icon" viewBox="0 0 24 24" fill="currentColor">
              <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
            </svg>
            <p class="empty-text">没有找到相关结果</p>
            <p class="empty-hint">试试其他关键词或筛选条件</p>
          </div>

          <!-- 加载更多 -->
          <div v-if="hasMore && filteredResults.length > 0" class="load-more">
            <button class="btn btn-outline" @click="loadMore">加载更多结果</button>
          </div>
        </div>
      </div>

      <!-- 搜索建议(未搜索时) -->
      <div v-else class="search-suggestions">
        <div class="suggestion-section card">
          <h3 class="section-title">热门搜索</h3>
          <div class="hot-keywords">
            <button
              v-for="keyword in hotKeywords"
              :key="keyword"
              class="keyword-tag"
              @click="searchKeyword(keyword)"
            >
              {{ keyword }}
            </button>
          </div>
        </div>

        <div class="suggestion-section card">
          <h3 class="section-title">搜索历史</h3>
          <div v-if="searchHistory.length > 0" class="history-list">
            <div v-for="(item, index) in searchHistory" :key="index" class="history-item">
              <svg class="history-icon" viewBox="0 0 24 24" fill="currentColor">
                <path d="M13 3c-4.97 0-9 4.03-9 9H1l3.89 3.89.07.14L9 12H6c0-3.87 3.13-7 7-7s7 3.13 7 7-3.13 7-7 7c-1.93 0-3.68-.79-4.94-2.06l-1.42 1.42C8.27 19.99 10.51 21 13 21c4.97 0 9-4.03 9-9s-4.03-9-9-9zm-1 5v5l4.28 2.54.72-1.21-3.5-2.08V8H12z"/>
              </svg>
              <span class="history-text" @click="searchKeyword(item)">{{ item }}</span>
              <button class="history-delete" @click="deleteHistory(index)">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
                </svg>
              </button>
            </div>
          </div>
          <div v-else class="empty-history">
            <p>暂无搜索历史</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

const searchQuery = ref('')
const hasSearched = ref(false)
const activeTab = ref('all')
const sortType = ref('relevance')  // 'relevance' | 'time' | 'hot'

// 搜索结果
const allResults = ref([])
const hasMore = ref(false)

// 标签页配置
const tabs = ref([
  { id: 'all', label: '综合', count: 0 },
  { id: 'question', label: '问题', count: 0 },
  { id: 'article', label: '文章', count: 0 },
  { id: 'user', label: '用户', count: 0 },
  { id: 'topic', label: '话题', count: 0 }
])

// 排序选项
const sortOptions = [
  { value: 'relevance', label: '综合排序' },
  { value: 'time', label: '时间排序' },
  { value: 'hot', label: '热度排序' }
]

// 热门关键词
const hotKeywords = ref([
  'Vue 3.6 Vapor',
  '人工智能',
  '前端开发',
  '机器学习',
  'TypeScript',
  'React',
  'Node.js',
  '算法',
  '设计模式',
  '微服务'
])

// 搜索历史
const searchHistory = ref([])

// 过滤后的结果
const filteredResults = computed(() => {
  if (activeTab.value === 'all') {
    return allResults.value
  }
  return allResults.value.filter(item => item.type === activeTab.value)
})

// 问题结果
const questionResults = computed(() => {
  return allResults.value.filter(item => item.type === 'question')
})

// 用户结果
const userResults = computed(() => {
  return allResults.value.filter(item => item.type === 'user')
})

// 格式化数字
const formatNumber = (num) => {
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + 'w'
  }
  return num
}

// 获取类型徽章
const getTypeBadge = (type) => {
  const badges = {
    question: '问题',
    article: '文章',
    user: '用户',
    topic: '话题'
  }
  return badges[type] || ''
}

// 高亮关键词
const highlightKeyword = (text) => {
  if (!searchQuery.value) return text
  const regex = new RegExp(`(${searchQuery.value})`, 'gi')
  return text.replace(regex, '<mark>$1</mark>')
}

// 切换标签页
const switchTab = (tabId) => {
  activeTab.value = tabId
}

// 执行搜索
const handleSearch = async () => {
  if (!searchQuery.value.trim()) return

  hasSearched.value = true

  // 添加到搜索历史
  if (!searchHistory.value.includes(searchQuery.value)) {
    searchHistory.value.unshift(searchQuery.value)
    if (searchHistory.value.length > 10) {
      searchHistory.value = searchHistory.value.slice(0, 10)
    }
    localStorage.setItem('searchHistory', JSON.stringify(searchHistory.value))
  }

  // TODO: 调用后端API /v1/search
  // 模拟数据
  await new Promise(resolve => setTimeout(resolve, 500))
  allResults.value = [
    {
      id: 'q1',
      type: 'question',
      title: '如何评价 Vue 3.6 Vapor 模式?',
      excerpt: 'Vue 3.6 引入的 Vapor 模式是一个编译时优化框架,它可以将 Vue 组件编译成更高效的渲染函数...',
      stats: {
        answers: 156,
        followers: 2341,
        views: 456789
      }
    },
    {
      id: 'q2',
      type: 'question',
      title: 'TypeScript 和 JavaScript 的区别是什么?',
      excerpt: 'TypeScript 是 JavaScript 的超集,增加了静态类型系统...',
      stats: {
        answers: 234,
        followers: 5678,
        views: 890123
      }
    },
    {
      id: 'u1',
      type: 'user',
      name: '前端开发者',
      bio: 'Vue.js 核心团队成员',
      avatar: 'https://picx.zhimg.com/v2-abed1a8c04700ba7d72b45195223e0ff_l.jpg',
      followers: 12345,
      answerCount: 567,
      isFollowing: false
    }
  ]

  // 更新标签页计数
  tabs.value[0].count = allResults.value.length
  tabs.value[1].count = allResults.value.filter(r => r.type === 'question').length
  tabs.value[2].count = allResults.value.filter(r => r.type === 'article').length
  tabs.value[3].count = allResults.value.filter(r => r.type === 'user').length
  tabs.value[4].count = allResults.value.filter(r => r.type === 'topic').length

  hasMore.value = true
}

// 清空搜索
const clearSearch = () => {
  searchQuery.value = ''
}

// 搜索关键词
const searchKeyword = (keyword) => {
  searchQuery.value = keyword
  handleSearch()
}

// 删除历史记录
const deleteHistory = (index) => {
  searchHistory.value.splice(index, 1)
  localStorage.setItem('searchHistory', JSON.stringify(searchHistory.value))
}

// 跳转到详情
const goToDetail = (item) => {
  if (item.type === 'question') {
    router.push({ name: 'question', params: { id: item.id } })
  } else if (item.type === 'user') {
    // TODO: 跳转到用户主页
    console.log('跳转到用户主页:', item.id)
  }
}

// 关注用户
const handleFollow = (user) => {
  user.isFollowing = !user.isFollowing
  // TODO: 调用后端API
}

// 加载更多
const loadMore = async () => {
  // TODO: 调用后端API加载更多
  console.log('加载更多结果')
}

onMounted(() => {
  // 从URL获取搜索词
  if (route.query.q) {
    searchQuery.value = route.query.q
    handleSearch()
  }

  // 加载搜索历史
  const history = localStorage.getItem('searchHistory')
  if (history) {
    searchHistory.value = JSON.parse(history)
  }
})
</script>

<style scoped>
.search-page {
  min-height: calc(100vh - 60px);
  background: #f6f6f6;
  padding: 20px 0;
}

.container {
  max-width: 1000px;
  margin: 0 auto;
  padding: 0 20px;
}

.card {
  background: white;
  border-radius: 4px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

/* 搜索头部 */
.search-header {
  padding: 20px;
  margin-bottom: 20px;
}

.search-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border: 2px solid #0066ff;
  border-radius: 24px;
  background: white;
}

.search-icon {
  width: 20px;
  height: 20px;
  color: #8590a6;
  flex-shrink: 0;
}

.search-input {
  flex: 1;
  border: none;
  outline: none;
  font-size: 15px;
  color: #1a1a1a;
}

.clear-btn {
  width: 20px;
  height: 20px;
  padding: 0;
  border: none;
  background: none;
  color: #8590a6;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.clear-btn:hover {
  color: #1a1a1a;
}

.clear-btn svg {
  width: 18px;
  height: 18px;
}

/* 结果标签页 */
.result-tabs {
  display: flex;
  gap: 24px;
  padding: 16px 20px;
  margin-bottom: 16px;
  overflow-x: auto;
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
  white-space: nowrap;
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

/* 筛选器 */
.result-filters {
  padding: 16px 20px;
  margin-bottom: 16px;
}

.filter-group {
  display: flex;
  align-items: center;
  gap: 12px;
}

.filter-label {
  font-size: 14px;
  color: #8590a6;
}

.filter-btn {
  padding: 6px 12px;
  background: transparent;
  border: none;
  border-radius: 4px;
  color: #646464;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
}

.filter-btn:hover {
  background-color: #f6f6f6;
}

.filter-btn.active {
  background-color: #e8f4ff;
  color: #0066ff;
}

/* 结果列表 */
.result-list {
  margin-bottom: 16px;
}

.result-item {
  display: flex;
  gap: 16px;
  padding: 20px;
  margin-bottom: 16px;
  cursor: pointer;
  transition: box-shadow 0.2s;
}

.result-item:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.result-content {
  flex: 1;
  min-width: 0;
}

.result-type-badge {
  display: inline-block;
  padding: 2px 8px;
  background-color: #e8f4ff;
  color: #0066ff;
  font-size: 12px;
  border-radius: 3px;
  margin-bottom: 8px;
}

.result-title {
  font-size: 18px;
  font-weight: 500;
  color: #1a1a1a;
  margin: 0 0 12px 0;
  line-height: 1.5;
}

.result-title:hover {
  color: #0066ff;
}

.result-excerpt {
  font-size: 14px;
  line-height: 1.8;
  color: #646464;
  margin-bottom: 12px;
}

.result-excerpt :deep(mark) {
  background-color: #fff5cc;
  padding: 2px 4px;
  border-radius: 2px;
}

.result-author {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  font-size: 14px;
}

.author-name {
  color: #1a1a1a;
  font-weight: 500;
}

.author-bio {
  color: #8590a6;
}

.result-stats {
  display: flex;
  align-items: center;
  gap: 16px;
  font-size: 13px;
  color: #8590a6;
}

.stat-item {
  display: flex;
  align-items: center;
}

.result-image {
  width: 120px;
  height: 80px;
  flex-shrink: 0;
  border-radius: 6px;
  overflow: hidden;
}

.result-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* 用户结果 */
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
  gap: 16px;
  font-size: 13px;
  color: #8590a6;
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

/* 搜索建议 */
.search-suggestions {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.suggestion-section {
  padding: 20px;
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  margin: 0 0 16px 0;
}

.hot-keywords {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.keyword-tag {
  padding: 8px 16px;
  background-color: #f6f6f6;
  border: none;
  border-radius: 20px;
  color: #646464;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
}

.keyword-tag:hover {
  background-color: #e8f4ff;
  color: #0066ff;
}

.history-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.history-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 0;
}

.history-icon {
  width: 18px;
  height: 18px;
  color: #8590a6;
  flex-shrink: 0;
}

.history-text {
  flex: 1;
  font-size: 14px;
  color: #1a1a1a;
  cursor: pointer;
}

.history-text:hover {
  color: #0066ff;
}

.history-delete {
  width: 20px;
  height: 20px;
  padding: 0;
  border: none;
  background: none;
  color: #8590a6;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.history-delete:hover {
  color: #ff4d4f;
}

.history-delete svg {
  width: 16px;
  height: 16px;
}

.empty-history {
  text-align: center;
  padding: 40px 20px;
  color: #8590a6;
  font-size: 14px;
}

@media (max-width: 768px) {
  .result-item {
    flex-direction: column;
  }

  .result-image {
    width: 100%;
    height: 200px;
  }

  .user-item {
    flex-wrap: wrap;
  }
}
</style>
