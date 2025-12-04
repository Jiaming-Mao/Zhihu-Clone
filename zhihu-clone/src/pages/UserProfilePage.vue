<template>
  <div class="user-profile-page">
    <div class="container">
      <!-- 用户头部 -->
      <div class="profile-header">
        <!-- 封面图 -->
        <div class="cover-image" :style="{ backgroundImage: `url(${user.coverImage})` }"></div>

        <!-- 用户信息 -->
        <div class="user-info-card">
          <div class="user-avatar" :style="{ backgroundImage: `url(${user.avatar})` }"></div>
          <div class="user-details">
            <div class="user-name-row">
              <h1 class="user-name">{{ user.name }}</h1>
              <div class="user-badges">
                <span v-if="user.verified" class="badge verified">已实名</span>
                <span v-if="user.location" class="badge location">IP 属地{{ user.location }}</span>
              </div>
            </div>
            <div v-if="user.bio" class="user-bio">{{ user.bio }}</div>
            <div class="user-actions">
              <button class="btn btn-outline btn-sm" @click="handleViewDetails">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
                </svg>
                查看详细资料
              </button>
              <button
                class="btn btn-primary btn-sm"
                :class="{ following: user.isFollowing }"
                @click="handleFollow"
              >
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path v-if="!user.isFollowing" d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>
                  <path v-else d="M9 16.2L4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4L9 16.2z"/>
                </svg>
                {{ user.isFollowing ? '已关注' : '关注他' }}
              </button>
              <button class="btn btn-outline btn-sm" @click="handleSendMessage">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/>
                </svg>
                发私信
              </button>
            </div>
          </div>
        </div>
      </div>

      <div class="profile-container">
        <!-- 主内容区 -->
        <div class="profile-main">
          <!-- 标签页导航 -->
          <div class="profile-tabs card">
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

          <!-- 动态列表 -->
          <div v-if="activeTab === 'activities'" class="content-section">
            <h4 class="section-title">{{ isOwnProfile ? '我的动态' : 'TA的动态' }}</h4>
            <div v-for="activity in activities" :key="activity.id" class="activity-item card">
              <div class="activity-header">
                <span class="activity-type">{{ getActivityTypeName(activity.type) }}</span>
                <span class="activity-time">{{ formatTime(activity.timestamp) }}</span>
              </div>
              <div class="activity-content">
                <h3 v-if="activity.questionTitle" class="activity-question" @click="goToQuestion(activity.questionId)">
                  {{ activity.questionTitle }}
                </h3>
                <div v-if="activity.type === 'answer' || activity.type === 'like_answer'" class="activity-answer">
                  <div class="answer-author">
                    <div class="author-avatar" :style="{ backgroundImage: `url(${activity.author.avatar})` }"></div>
                    <span class="author-name">{{ activity.author.name }}</span>
                    <span v-if="activity.author.badge" class="author-badge">{{ activity.author.badge }}</span>
                  </div>
                  <div class="answer-text" v-html="activity.excerpt"></div>
                  <button v-if="activity.hasMore" class="read-more-btn">阅读全文</button>
                </div>
              </div>
              <div class="activity-actions">
                <button class="action-btn" :class="{ active: activity.liked }">
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z"/>
                  </svg>
                  赞同 {{ activity.likes }}
                </button>
                <button class="action-btn">
                  反对
                </button>
                <button class="action-btn">
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/>
                  </svg>
                  {{ activity.comments > 0 ? `${activity.comments} 条评论` : '添加评论' }}
                </button>
                <button class="action-btn">
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z"/>
                  </svg>
                  分享
                </button>
                <button class="action-btn">
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17 3H7c-1.1 0-2 .9-2 2v16l7-3 7 3V5c0-1.1-.9-2-2-2z"/>
                  </svg>
                  收藏
                </button>
                <button class="action-btn">
                  喜欢
                </button>
                <button class="action-btn more-btn">
                  更多
                </button>
              </div>
            </div>

            <!-- 加载更多 -->
            <div v-if="hasMoreActivities" class="load-more">
              <button class="btn btn-outline" @click="loadMoreActivities">加载更多</button>
            </div>

            <!-- 空状态 -->
            <div v-if="activities.length === 0" class="empty-state">
              <p class="empty-text">暂无动态</p>
            </div>
          </div>

          <!-- 回答列表 -->
          <div v-if="activeTab === 'answers'" class="content-section">
            <p class="coming-soon">回答列表功能开发中...</p>
          </div>

          <!-- 其他标签页 -->
          <div v-if="['videos', 'questions', 'articles', 'columns', 'pins', 'collections', 'following'].includes(activeTab)" class="content-section">
            <p class="coming-soon">此功能正在开发中...</p>
          </div>
        </div>

        <!-- 侧边栏 -->
        <aside class="profile-sidebar">
          <!-- 个人成就 -->
          <div class="sidebar-card card">
            <h3 class="sidebar-title">个人成就</h3>
            <div class="achievements">
              <div v-if="user.achievements && user.achievements.title" class="achievement-item">
                <span class="achievement-icon">✨</span>
                <span class="achievement-text">{{ user.achievements.title }}</span>
              </div>
              <div v-if="user.achievements && user.achievements.topics.length > 0" class="achievement-topics">
                <a
                  v-for="(topic, index) in user.achievements.topics.slice(0, 3)"
                  :key="topic.id"
                  :href="`/topic/${topic.id}`"
                  class="topic-link"
                >
                  {{ topic.name }}
                </a>
                <button v-if="user.achievements.topics.length > 3" class="show-more-btn">
                  等 {{ user.achievements.topics.length }} 个
                </button>
                <span class="achievement-label">话题</span>
              </div>
              <div v-if="user.achievements && user.achievements.yearTitle" class="achievement-item">
                <span class="achievement-text">{{ user.achievements.yearTitle }}</span>
              </div>
              <div v-if="user.achievements && user.achievements.specialBadge" class="achievement-item">
                <span class="achievement-icon">🚢</span>
                <span class="achievement-text">{{ user.achievements.specialBadge }}</span>
              </div>
            </div>
          </div>

          <!-- 知乎收录 -->
          <div v-if="user.stats.includedAnswers > 0 || user.stats.includedArticles > 0" class="sidebar-card card">
            <h3 class="sidebar-title">知乎收录</h3>
            <div class="included-stats">
              <a v-if="user.stats.includedAnswers > 0" :href="`/people/${user.id}/answers/included`" class="included-item">
                {{ user.stats.includedAnswers }} 个回答
              </a>
              <span v-if="user.stats.includedAnswers > 0 && user.stats.includedArticles > 0">、</span>
              <a v-if="user.stats.includedArticles > 0" :href="`/people/${user.id}/posts/included`" class="included-item">
                {{ user.stats.includedArticles }} 篇文章
              </a>
            </div>
            <p class="included-desc">编辑推荐、知乎圆桌、知乎周刊和知乎日报收录</p>
          </div>

          <!-- 统计数据 -->
          <div class="sidebar-card card">
            <div class="stats-list">
              <div v-if="user.stats.totalLikes > 0" class="stat-item">
                <span class="stat-icon">👍</span>
                <span class="stat-text">获得 {{ formatNumber(user.stats.totalLikes) }} 次赞同</span>
              </div>
              <div v-if="user.stats.totalFavorites > 0 || user.stats.totalCollects > 0" class="stat-item">
                <span class="stat-text">
                  获得 {{ formatNumber(user.stats.totalFavorites) }} 次喜欢，{{ formatNumber(user.stats.totalCollects) }} 次收藏
                </span>
              </div>
              <div v-if="user.stats.publicEdits > 0" class="stat-item">
                <a :href="`/people/${user.id}/logs`" class="stat-link">
                  参与 {{ user.stats.publicEdits }} 次公共编辑
                </a>
              </div>
            </div>
          </div>

          <!-- 关注信息 -->
          <div class="sidebar-card card">
            <div class="follow-stats">
              <a :href="`/people/${user.id}/following`" class="follow-stat-item">
                <span class="follow-label">关注了</span>
                <span class="follow-count">{{ user.stats.following }}</span>
              </a>
              <a :href="`/people/${user.id}/followers`" class="follow-stat-item">
                <span class="follow-label">关注者</span>
                <span class="follow-count">{{ formatNumber(user.stats.followers) }}</span>
              </a>
            </div>
            <div v-if="user.mutualFollowers > 0" class="mutual-followers">
              <span class="mutual-text">
                我关注的人中有
                <a :href="`/people/${user.id}/mutuals`" class="mutual-link">
                  {{ user.mutualFollowers }} 人
                </a>
                最近关注了{{ isOwnProfile ? '我' : 'TA' }}
              </span>
            </div>
          </div>

          <!-- 最近关注的人 -->
          <div v-if="recentFollowers.length > 0" class="sidebar-card card">
            <div class="recent-followers">
              <a
                v-for="follower in recentFollowers"
                :key="follower.id"
                :href="`/people/${follower.id}`"
                class="follower-avatar"
                :style="{ backgroundImage: `url(${follower.avatar})` }"
              ></a>
            </div>
          </div>

          <!-- 关注的话题/专栏/问题/收藏夹 -->
          <div class="sidebar-card card">
            <div class="follow-items">
              <a :href="`/people/${user.id}/following/topics`" class="follow-item">
                <span class="follow-item-label">关注的话题</span>
                <span class="follow-item-count">{{ user.stats.followingTopics }}</span>
              </a>
              <a :href="`/people/${user.id}/following/columns`" class="follow-item">
                <span class="follow-item-label">关注的专栏</span>
                <span class="follow-item-count">{{ user.stats.followingColumns }}</span>
              </a>
              <a :href="`/people/${user.id}/following/questions`" class="follow-item">
                <span class="follow-item-label">关注的问题</span>
                <span class="follow-item-count">{{ formatNumber(user.stats.followingQuestions) }}</span>
              </a>
              <a :href="`/people/${user.id}/following/collections`" class="follow-item">
                <span class="follow-item-label">关注的收藏夹</span>
                <span class="follow-item-count">{{ user.stats.followingCollections }}</span>
              </a>
            </div>
          </div>

          <!-- 操作按钮 -->
          <div class="sidebar-card card">
            <div class="sidebar-actions">
              <button class="action-link">屏蔽用户</button>
              <span class="action-separator">·</span>
              <button class="action-link">举报用户</button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

// 是否是自己的主页
const isOwnProfile = ref(false)

// 用户数据
const user = ref({
  id: '',
  name: '',
  bio: '',
  avatar: '',
  coverImage: '',
  verified: false,
  location: '',
  isFollowing: false,
  achievements: {
    title: '',
    topics: [],
    yearTitle: '',
    specialBadge: ''
  },
  stats: {
    following: 0,
    followers: 0,
    answers: 0,
    videos: 0,
    questions: 0,
    articles: 0,
    columns: 0,
    pins: 0,
    collections: 0,
    followingTopics: 0,
    followingColumns: 0,
    followingQuestions: 0,
    followingCollections: 0,
    includedAnswers: 0,
    includedArticles: 0,
    totalLikes: 0,
    totalFavorites: 0,
    totalCollects: 0,
    publicEdits: 0
  },
  mutualFollowers: 0
})

// 标签页配置
const tabs = ref([
  { id: 'activities', label: '动态', count: 0 },
  { id: 'answers', label: '回答', count: 0 },
  { id: 'videos', label: '视频', count: 0 },
  { id: 'questions', label: '提问', count: 0 },
  { id: 'articles', label: '文章', count: 0 },
  { id: 'columns', label: '专栏', count: 0 },
  { id: 'pins', label: '想法', count: 0 },
  { id: 'collections', label: '收藏', count: 0 },
  { id: 'following', label: '关注订阅', count: 0 }
])

const activeTab = ref('activities')

// 动态列表
const activities = ref([])
const hasMoreActivities = ref(false)

// 最近关注的人
const recentFollowers = ref([])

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
  if (days < 30) return `${days}天前`

  return date.toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' })
}

// 获取活动类型名称
const getActivityTypeName = (type) => {
  const typeMap = {
    answer: '回答了问题',
    like_answer: '赞同了回答',
    article: '发表了文章',
    pin: '发布了想法',
    question: '提出了问题',
    follow_user: '关注了用户'
  }
  return typeMap[type] || '动态'
}

// 切换标签页
const switchTab = (tabId) => {
  activeTab.value = tabId
}

// 跳转到问题
const goToQuestion = (questionId) => {
  router.push({ name: 'question', params: { id: questionId } })
}

// 查看详细资料
const handleViewDetails = () => {
  // TODO: 打开详细资料弹窗
  console.log('查看详细资料')
}

// 关注/取消关注
const handleFollow = () => {
  user.value.isFollowing = !user.value.isFollowing
  // TODO: 调用后端API
}

// 发私信
const handleSendMessage = () => {
  // TODO: 打开私信对话框
  console.log('发私信')
}

// 加载更多动态
const loadMoreActivities = () => {
  // TODO: 调用后端API加载更多
  console.log('加载更多动态')
}

// 加载用户数据
const loadUserProfile = async () => {
  const userId = route.params.id

  // TODO: 调用后端API /v1/users/:id
  // 模拟数据
  user.value = {
    id: userId,
    name: '张佳玮',
    bio: '公号：张佳玮写字的地方',
    avatar: 'https://pic1.zhimg.com/v2-d626957872f9b38fa594394db2d2e6e7_l.jpg',
    coverImage: 'https://pic1.zhimg.com/v2-7b83d3b9bde245f3bd151aab695725d6_1440w.jpg',
    verified: true,
    location: '法国',
    isFollowing: false,
    achievements: {
      title: '优秀答主、年度新知答主',
      topics: [
        { id: 't1', name: '网球' },
        { id: 't2', name: '文学' },
        { id: 't3', name: '绘画' }
      ],
      yearTitle: '2023 年度新知答主',
      specialBadge: '航海家'
    },
    stats: {
      following: 142,
      followers: 3460000,
      answers: 5745,
      videos: 210,
      questions: 1,
      articles: 1467,
      columns: 1,
      pins: 1121,
      collections: 0,
      followingTopics: 0,
      followingColumns: 1,
      followingQuestions: 5600,
      followingCollections: 0,
      includedAnswers: 458,
      includedArticles: 160,
      totalLikes: 9934594,
      totalFavorites: 1717916,
      totalCollects: 2552372,
      publicEdits: 29
    },
    mutualFollowers: 112
  }

  // 更新标签页计数
  tabs.value[0].count = 0 // 动态无计数
  tabs.value[1].count = user.value.stats.answers
  tabs.value[2].count = user.value.stats.videos
  tabs.value[3].count = user.value.stats.questions
  tabs.value[4].count = user.value.stats.articles
  tabs.value[5].count = user.value.stats.columns
  tabs.value[6].count = user.value.stats.pins
  tabs.value[7].count = user.value.stats.collections
  tabs.value[8].count = 0 // 关注订阅无计数

  // 加载动态
  await loadActivities()

  // 加载最近关注的人
  await loadRecentFollowers()
}

// 加载动态列表
const loadActivities = async () => {
  // TODO: 调用后端API /v1/users/:id/activities
  // 模拟数据
  activities.value = [
    {
      id: 'a1',
      type: 'answer',
      timestamp: '2025-11-15T16:59:00Z',
      questionId: 'q1',
      questionTitle: '究竟是老人记忆错乱，还是中国以大米白面为主食的历史，是从1980年开始的？',
      author: {
        name: '张佳玮',
        avatar: 'https://pic1.zhimg.com/v2-d626957872f9b38fa594394db2d2e6e7_l.jpg',
        badge: '新知答主'
      },
      excerpt: '我觉得确切说法是： <strong>"大米白面长期是中国人主食中的一部分，1980年代之后完全统治了主食。"</strong> 中国人历史上讲五谷，"四体不勤五谷不分"是骂人话...',
      likes: 60,
      comments: 0,
      hasMore: true,
      liked: false
    },
    {
      id: 'a2',
      type: 'answer',
      timestamp: '2025-11-15T13:50:00Z',
      questionId: 'q2',
      questionTitle: '2526赛季NBA杯小组赛，库里狂砍49分，勇士 109:108 马刺，如何评价这场比赛？',
      author: {
        name: '张佳玮',
        avatar: 'https://pic1.zhimg.com/v2-d626957872f9b38fa594394db2d2e6e7_l.jpg',
        badge: '新知答主'
      },
      excerpt: '库里，赛季最高的46分后又创新高49分，双杀马刺，罚球绝杀。 文班亚马尽力了，但<strong>福克斯和卡斯尔双卫实实在在地输给库里，米奇教练被科尔教练上了堂教学课</strong>...',
      likes: 215,
      comments: 0,
      hasMore: true,
      liked: false
    }
  ]

  hasMoreActivities.value = true
}

// 加载最近关注的人
const loadRecentFollowers = async () => {
  // TODO: 调用后端API
  recentFollowers.value = [
    {
      id: 'u1',
      name: '马力',
      avatar: 'https://pic1.zhimg.com/v2-e693bfb207143fc54c153bfaeaa7106a_l.jpg'
    },
    {
      id: 'u2',
      name: '楠爷',
      avatar: 'https://pic1.zhimg.com/v2-fcd97749a249baf10cd07357b4b9fec1_l.jpg'
    },
    {
      id: 'u3',
      name: '许泽玮',
      avatar: 'https://picx.zhimg.com/v2-7a3ca7fa67746c6744de9a656c5167c4_l.jpg'
    },
    {
      id: 'u4',
      name: '欲三更',
      avatar: 'https://picx.zhimg.com/v2-a5215d96c32823f676230822c8042241_l.jpg'
    },
    {
      id: 'u5',
      name: '菠菜',
      avatar: 'https://picx.zhimg.com/02de5c14420471f22a02db0ae93635fb_l.jpg'
    },
    {
      id: 'u6',
      name: '陈柏龄',
      avatar: 'https://picx.zhimg.com/491960848_l.jpg'
    },
    {
      id: 'u7',
      name: '谢强byron',
      avatar: 'https://picx.zhimg.com/v2-158ada7f44ded2161bdfc5abf813b12a_l.jpg'
    },
    {
      id: 'u8',
      name: '郦橙 锦妖',
      avatar: 'https://picx.zhimg.com/v2-abed1a8c04700ba7d72b45195223e0ff_l.jpg'
    }
  ]
}

onMounted(() => {
  loadUserProfile()
})
</script>

<style scoped>
.user-profile-page {
  min-height: calc(100vh - 60px);
  background: #f6f6f6;
}

.container {
  max-width: 1400px;
  margin: 0 auto;
}

/* 用户头部 */
.profile-header {
  position: relative;
  background: white;
  margin-bottom: 20px;
}

.cover-image {
  width: 100%;
  height: 300px;
  background-color: #e1e4e8;
  background-size: cover;
  background-position: center;
}

.user-info-card {
  position: relative;
  padding: 0 40px 24px;
  margin-top: -80px;
}

.user-avatar {
  width: 160px;
  height: 160px;
  border-radius: 50%;
  background-color: #f0f0f0;
  background-size: cover;
  background-position: center;
  border: 4px solid white;
  margin-bottom: 16px;
}

.user-details {
  max-width: 800px;
}

.user-name-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
}

.user-name {
  font-size: 28px;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0;
}

.user-badges {
  display: flex;
  gap: 8px;
}

.badge {
  padding: 4px 8px;
  font-size: 12px;
  border-radius: 3px;
}

.badge.verified {
  background-color: #e8f4ff;
  color: #0066ff;
}

.badge.location {
  background-color: #f0f0f0;
  color: #646464;
}

.user-bio {
  font-size: 15px;
  color: #646464;
  margin-bottom: 16px;
}

.user-actions {
  display: flex;
  gap: 12px;
}

.user-actions .btn {
  display: flex;
  align-items: center;
  gap: 6px;
}

.user-actions .btn svg {
  width: 16px;
  height: 16px;
}

.btn.following {
  background-color: #f6f6f6;
  color: #646464;
  border-color: #e1e4e8;
}

/* 主容器 */
.profile-container {
  display: flex;
  gap: 20px;
  padding: 0 20px 20px;
}

.profile-main {
  flex: 1;
  max-width: 800px;
}

.profile-sidebar {
  width: 300px;
  flex-shrink: 0;
}

.card {
  background: white;
  border-radius: 4px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

/* 标签页 */
.profile-tabs {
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

/* 内容区 */
.content-section {
  margin-bottom: 16px;
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0 0 16px 0;
  padding: 0 20px;
}

/* 动态项 */
.activity-item {
  padding: 20px;
  margin-bottom: 16px;
}

.activity-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
  font-size: 14px;
}

.activity-type {
  color: #646464;
}

.activity-time {
  color: #8590a6;
}

.activity-question {
  font-size: 18px;
  font-weight: 500;
  color: #1a1a1a;
  margin: 0 0 12px 0;
  cursor: pointer;
  line-height: 1.5;
}

.activity-question:hover {
  color: #0066ff;
}

.activity-answer {
  margin-bottom: 12px;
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
  background-color: #f0f0f0;
  background-size: cover;
  background-position: center;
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

.answer-text {
  font-size: 14px;
  line-height: 1.8;
  color: #1a1a1a;
  margin-bottom: 8px;
}

.answer-text :deep(strong) {
  font-weight: 600;
}

.read-more-btn {
  background: none;
  border: none;
  color: #0066ff;
  font-size: 14px;
  cursor: pointer;
  padding: 0;
}

.read-more-btn:hover {
  text-decoration: underline;
}

.activity-actions {
  display: flex;
  align-items: center;
  gap: 16px;
  padding-top: 12px;
  border-top: 1px solid #f0f0f0;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  background: none;
  border: none;
  color: #8590a6;
  font-size: 13px;
  cursor: pointer;
  border-radius: 4px;
  transition: all 0.2s;
}

.action-btn:hover {
  background-color: #f6f6f6;
  color: #1a1a1a;
}

.action-btn.active {
  color: #0066ff;
}

.action-btn svg {
  width: 14px;
  height: 14px;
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

/* 即将推出 */
.coming-soon {
  text-align: center;
  padding: 60px 20px;
  color: #8590a6;
  font-size: 15px;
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

/* 个人成就 */
.achievements {
  display: flex;
  flex-direction: column;
  gap: 12px;
  font-size: 14px;
}

.achievement-item {
  display: flex;
  align-items: center;
  gap: 6px;
}

.achievement-icon {
  font-size: 16px;
}

.achievement-text {
  color: #1a1a1a;
}

.achievement-topics {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-wrap: wrap;
}

.topic-link {
  color: #0066ff;
  text-decoration: none;
}

.topic-link:hover {
  text-decoration: underline;
}

.topic-link::after {
  content: '、';
  color: #1a1a1a;
  margin-left: 4px;
}

.topic-link:last-of-type::after {
  display: none;
}

.show-more-btn {
  background: none;
  border: none;
  color: #0066ff;
  cursor: pointer;
  padding: 0;
  font-size: 14px;
}

.show-more-btn:hover {
  text-decoration: underline;
}

.achievement-label {
  color: #646464;
}

/* 知乎收录 */
.included-stats {
  font-size: 14px;
  margin-bottom: 8px;
}

.included-item {
  color: #0066ff;
  text-decoration: none;
}

.included-item:hover {
  text-decoration: underline;
}

.included-desc {
  font-size: 13px;
  color: #8590a6;
  margin: 0;
}

/* 统计列表 */
.stats-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  color: #1a1a1a;
}

.stat-icon {
  font-size: 16px;
}

.stat-link {
  color: #0066ff;
  text-decoration: none;
}

.stat-link:hover {
  text-decoration: underline;
}

/* 关注信息 */
.follow-stats {
  display: flex;
  gap: 24px;
  margin-bottom: 12px;
}

.follow-stat-item {
  display: flex;
  flex-direction: column;
  text-decoration: none;
  transition: color 0.2s;
}

.follow-stat-item:hover .follow-count {
  color: #0066ff;
}

.follow-label {
  font-size: 13px;
  color: #8590a6;
  margin-bottom: 4px;
}

.follow-count {
  font-size: 18px;
  font-weight: 600;
  color: #1a1a1a;
}

.mutual-followers {
  padding-top: 12px;
  border-top: 1px solid #f0f0f0;
  font-size: 13px;
  color: #646464;
}

.mutual-link {
  color: #0066ff;
  text-decoration: none;
}

.mutual-link:hover {
  text-decoration: underline;
}

/* 最近关注的人 */
.recent-followers {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.follower-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: #f0f0f0;
  background-size: cover;
  background-position: center;
  transition: transform 0.2s;
}

.follower-avatar:hover {
  transform: scale(1.1);
}

/* 关注项目 */
.follow-items {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.follow-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  text-decoration: none;
  transition: background-color 0.2s;
  padding: 4px 0;
}

.follow-item:hover {
  background-color: #f6f6f6;
}

.follow-item-label {
  font-size: 14px;
  color: #1a1a1a;
}

.follow-item-count {
  font-size: 14px;
  color: #8590a6;
}

/* 侧边栏操作 */
.sidebar-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
}

.action-link {
  background: none;
  border: none;
  color: #8590a6;
  cursor: pointer;
  padding: 0;
}

.action-link:hover {
  color: #1a1a1a;
  text-decoration: underline;
}

.action-separator {
  color: #d9d9d9;
}

@media (max-width: 1024px) {
  .profile-container {
    flex-direction: column;
  }

  .profile-main {
    max-width: 100%;
  }

  .profile-sidebar {
    width: 100%;
  }
}

@media (max-width: 768px) {
  .user-info-card {
    padding: 0 20px 24px;
  }

  .user-avatar {
    width: 120px;
    height: 120px;
    margin-top: -60px;
  }

  .user-name {
    font-size: 22px;
  }

  .user-actions {
    flex-wrap: wrap;
  }

  .user-actions .btn {
    flex: 1;
    min-width: 120px;
    justify-content: center;
  }

  .activity-actions {
    flex-wrap: wrap;
  }
}
</style>
