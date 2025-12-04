<template>
  <div class="topic-page">
    <div class="container">
      <div class="topic-container">
        <!-- 主内容区 -->
        <div class="topic-main">
          <!-- 话题头部 -->
          <div class="topic-header card">
            <h2 class="topic-name">{{ topic.name }}</h2>
            <p class="topic-description" :class="{ expanded: descExpanded }">
              {{ topic.description }}
            </p>
            <button v-if="topic.description && topic.description.length > 150" class="expand-btn" @click="descExpanded = !descExpanded">
              {{ descExpanded ? '收起' : '查看全部内容' }}
            </button>

            <div class="topic-actions">
              <button
                class="btn btn-primary btn-sm"
                :class="{ following: topic.isFollowing }"
                @click="handleFollowTopic"
              >
                {{ topic.isFollowing ? '已关注' : '关注话题' }}
              </button>
              <button class="btn btn-outline btn-sm">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
                </svg>
                管理
              </button>
              <button class="btn btn-outline btn-sm">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z"/>
                </svg>
                分享
              </button>
              <button class="btn btn-outline btn-sm more-btn">更多</button>
            </div>
          </div>

          <!-- 标签页导航 -->
          <div class="topic-tabs card">
            <button
              v-for="tab in tabs"
              :key="tab.id"
              class="tab-btn"
              :class="{ active: activeTab === tab.id }"
              @click="switchTab(tab.id)"
            >
              {{ tab.label }}
            </button>
            <div class="tabs-actions">
              <button class="sort-toggle-btn" @click="toggleSort">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M3 18h6v-2H3v2zM3 6v2h18V6H3zm0 7h12v-2H3v2z"/>
                </svg>
                {{ sortType === 'hot' ? '切换为时间排序' : '切换为热度排序' }}
              </button>
            </div>
          </div>

          <!-- 话题描述详情(讨论标签下显示) -->
          <div v-if="activeTab === 'discussion' && topic.fullDescription" class="topic-intro card">
            <p class="intro-text">{{ topic.fullDescription }}</p>
            <a :href="`/topic/${topic.id}/intro`" class="intro-link">查看更多简介</a>
          </div>

          <!-- 内容列表 -->
          <div class="content-list">
            <!-- 讨论/精华标签 - 问题列表 -->
            <div v-if="['discussion', 'essence'].includes(activeTab)">
              <div v-for="item in questionList" :key="item.id" class="question-item card">
                <h3 class="question-title" @click="goToQuestion(item.questionId)">
                  {{ item.questionTitle }}
                </h3>
                <div class="answer-preview">
                  <div class="answer-author">
                    <div class="author-avatar" :style="{ backgroundImage: `url(${item.author.avatar})` }"></div>
                    <span class="author-name">{{ item.author.name }}</span>
                    <span v-if="item.author.bio" class="author-bio">，{{ item.author.bio }}</span>
                  </div>
                  <div v-if="item.coverImage" class="answer-cover">
                    <img :src="item.coverImage" :alt="item.questionTitle" />
                  </div>
                  <p class="answer-excerpt">{{ item.excerpt }}</p>
                  <button v-if="item.hasMore" class="read-more-btn">阅读全文</button>
                </div>
                <div class="question-actions">
                  <button class="action-btn" :class="{ active: item.liked }">
                    <svg viewBox="0 0 24 24" fill="currentColor">
                      <path d="M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z"/>
                    </svg>
                    赞同 {{ formatNumber(item.likes) }}
                  </button>
                  <button class="action-btn">反对</button>
                  <button class="action-btn">
                    <svg viewBox="0 0 24 24" fill="currentColor">
                      <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/>
                    </svg>
                    {{ item.comments > 0 ? `${item.comments} 条评论` : '添加评论' }}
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
                  <button class="action-btn">喜欢</button>
                  <button class="action-btn more-btn">更多</button>
                </div>
              </div>
            </div>

            <!-- 百科标签 -->
            <div v-if="activeTab === 'intro'" class="topic-wiki">
              <p class="coming-soon">百科内容开发中...</p>
            </div>

            <!-- 等待回答标签 -->
            <div v-if="activeTab === 'unanswered'" class="unanswered-list">
              <p class="coming-soon">等待回答列表开发中...</p>
            </div>

            <!-- 加载更多 -->
            <div v-if="hasMore" class="load-more">
              <button class="btn btn-outline" @click="loadMore">加载更多</button>
            </div>

            <!-- 空状态 -->
            <div v-if="questionList.length === 0" class="empty-state">
              <p class="empty-text">暂无内容</p>
            </div>
          </div>
        </div>

        <!-- 侧边栏 -->
        <aside class="topic-sidebar">
          <!-- 统计数据 -->
          <div class="sidebar-card card">
            <div class="stat-item">
              <button class="stat-btn">
                <span class="stat-label">浏览量</span>
                <span class="stat-value">{{ formatNumber(topic.stats.views) }}</span>
              </button>
            </div>
            <div class="stat-item">
              <a :href="`/topic/${topic.id}/questions`" class="stat-btn">
                <span class="stat-label">讨论量</span>
                <span class="stat-value">{{ formatNumber(topic.stats.questions) }}</span>
              </a>
            </div>
          </div>

          <!-- 优秀答主 -->
          <div v-if="topWriters.length > 0" class="sidebar-card card">
            <div class="sidebar-header">
              <h3 class="sidebar-title">优秀答主</h3>
              <a :href="`/topic/${topic.id}/top-writer`" class="view-all-link">查看全部</a>
            </div>
            <div class="top-writers">
              <div v-for="writer in topWriters" :key="writer.id" class="writer-item">
                <a :href="`/people/${writer.id}`" class="writer-avatar" :style="{ backgroundImage: `url(${writer.avatar})` }"></a>
                <div class="writer-info">
                  <a :href="`/people/${writer.id}`" class="writer-name">{{ writer.name }}</a>
                  <div v-if="writer.badge" class="writer-badge">
                    <svg viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                    </svg>
                    {{ writer.badge }}
                  </div>
                  <a :href="`/people/${writer.id}/creations/${topic.id}`" class="writer-stats">
                    话题下 {{ writer.topicAnswers }} 回答, {{ formatNumber(writer.topicLikes) }} 赞同
                  </a>
                </div>
              </div>
            </div>
          </div>

          <!-- 父话题 -->
          <div v-if="topic.parentTopics && topic.parentTopics.length > 0" class="sidebar-card card">
            <h3 class="sidebar-title">父话题</h3>
            <div class="related-topics">
              <a
                v-for="parent in topic.parentTopics"
                :key="parent.id"
                :href="`/topic/${parent.id}`"
                class="topic-tag"
              >
                {{ parent.name }}
              </a>
            </div>
          </div>

          <!-- 子话题 -->
          <div v-if="topic.childTopics && topic.childTopics.length > 0" class="sidebar-card card">
            <h3 class="sidebar-title">子话题</h3>
            <div class="related-topics">
              <a
                v-for="child in topic.childTopics.slice(0, 10)"
                :key="child.id"
                :href="`/topic/${child.id}`"
                class="topic-tag"
              >
                {{ child.name }}
              </a>
            </div>
            <a v-if="topic.childTopics.length > 10" :href="`/topic/${topic.id}/organize/entire`" class="view-all-structure">
              查看全部话题结构
            </a>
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

// 话题数据
const topic = ref({
  id: '',
  name: '',
  description: '',
  fullDescription: '',
  isFollowing: false,
  stats: {
    views: 0,
    questions: 0,
    followers: 0
  },
  parentTopics: [],
  childTopics: []
})

// 描述是否展开
const descExpanded = ref(false)

// 标签页配置
const tabs = ref([
  { id: 'intro', label: '百科' },
  { id: 'discussion', label: '讨论' },
  { id: 'essence', label: '精华' },
  { id: 'unanswered', label: '等待回答' }
])

const activeTab = ref('discussion')
const sortType = ref('hot') // 'hot' | 'time'

// 问题列表
const questionList = ref([])
const hasMore = ref(false)

// 优秀答主
const topWriters = ref([])

// 格式化数字
const formatNumber = (num) => {
  if (num >= 100000000) {
    return (num / 100000000).toFixed(1) + '亿'
  }
  if (num >= 10000) {
    return (num / 10000).toFixed(0) + '万'
  }
  return num
}

// 切换标签页
const switchTab = (tabId) => {
  activeTab.value = tabId
  // TODO: 根据标签页加载不同内容
}

// 切换排序
const toggleSort = () => {
  sortType.value = sortType.value === 'hot' ? 'time' : 'hot'
  // TODO: 重新加载列表
}

// 跳转到问题
const goToQuestion = (questionId) => {
  router.push({ name: 'question', params: { id: questionId } })
}

// 关注话题
const handleFollowTopic = () => {
  topic.value.isFollowing = !topic.value.isFollowing
  // TODO: 调用后端API
}

// 加载更多
const loadMore = () => {
  // TODO: 调用后端API加载更多
  console.log('加载更多')
}

// 加载话题数据
const loadTopicData = async () => {
  const topicId = route.params.id

  // TODO: 调用后端API /v1/topics/:id
  // 模拟数据
  topic.value = {
    id: topicId,
    name: '互联网',
    description: '互联网（英语：internet），又称网际网路或音译因特网、英特网，是网络与网络之间所串连成的庞大网络，这些网络以一组通用的协定相连，形成逻辑上的单一巨大国际网络。这种将计算机网络互相联接在一起的...',
    fullDescription: '互联网（英语：internet），又称网际网路或音译因特网、英特网，是网络与网络之间所串连成的庞大网络，这些网络以一组通用的协定相连，形成逻辑上的单一巨大国际网络。这种将计算机网络互相联接在一起的方法可称作"网络互联"，在这基础上发展出覆盖全世界的全球性互联网络称"互联网"，即是"互相连接一起的网络"。',
    isFollowing: false,
    stats: {
      views: 52200000000,
      questions: 25400000,
      followers: 1234567
    },
    parentTopics: [
      { id: '19572894', name: '计算机网络' },
      { id: '19556498', name: '信息技术（IT）' }
    ],
    childTopics: [
      { id: '20921409', name: '中台' },
      { id: '19551766', name: '网络文学' },
      { id: '19554862', name: '产品体验' },
      { id: '20017083', name: '数字游戏发行平台' },
      { id: '19551787', name: '互联网用户' },
      { id: '19607121', name: 'WorkFlowy' },
      { id: '19591790', name: 'DDoS' },
      { id: '19554897', name: '互联网音乐' },
      { id: '19912621', name: '冷启动项目' },
      { id: '21303905', name: 'TASKCTL 问题解析' }
    ]
  }

  // 加载问题列表
  await loadQuestions()

  // 加载优秀答主
  await loadTopWriters()
}

// 加载问题列表
const loadQuestions = async () => {
  // TODO: 调用后端API /v1/topics/:id/questions
  questionList.value = [
    {
      id: 'q1',
      questionId: '586259184',
      questionTitle: '央行原行长周小川称「不要认为养老问题还有拖延的机会，以后再做选择会更艰难」，如何解读？透露了哪些信息？',
      author: {
        name: '曹小灵',
        avatar: 'https://pic1.zhimg.com/50/v2-942365af26ff3abd44f6c75c9899306e_l.jpg',
        bio: '公众号:曹小灵比比叨'
      },
      coverImage: 'https://pic1.zhimg.com/v2-b7a51a8da9c370020804bbdb8f0d8bf6_qhd.jpg',
      excerpt: '哎……说的好像问题需要周小川来说大家才知道一样的…… 其实十多年前，就有过很多媒体跳出来吼了，说要出事儿。 那年头，还有些头铁的媒体，比如中国经营报，敢直接这样怼...',
      likes: 5868,
      comments: 631,
      hasMore: true,
      liked: false
    },
    {
      id: 'q2',
      questionId: '589962453',
      questionTitle: '美政府要求字节跳动出售 TikTok 股票，否则将面临禁令，外交部回应，哪些信息值得关注？',
      author: {
        name: '任幻想',
        avatar: 'https://picx.zhimg.com/50/17af7ed7079b13e160b91101ee994d3c_l.jpg',
        bio: '客观理性不冲动 刨根究底入木深 共勉'
      },
      coverImage: null,
      excerpt: '谢邀 Tiktok已经在合规方面做到极限了，而美国算是把自己的底线彻底暴露了出来—不能允许一个中国公司的app在美国流行。 tiktok这两年一直在做备...',
      likes: 11000,
      comments: 1788,
      hasMore: true,
      liked: false
    },
    {
      id: 'q3',
      questionId: '433364644',
      questionTitle: '下班后可以做点什么副业赚钱呢？',
      author: {
        name: '柏小陌',
        avatar: 'https://picx.zhimg.com/50/v2-83824527642dd36161625e9e5b5da8cd_l.jpg',
        bio: '打工赚钱养小猫'
      },
      coverImage: 'https://picx.zhimg.com/v2-7aaf321b9bebb757de0637c4af120ca5_qhd.jpg',
      excerpt: '我下班做副业2年了，从最初0收入，到如今在3线城市工资，另外还有副业月入七八千，副业是打工人的暗牌。 在我发现打工是赚不到钱的之后，我就开始搞副业了。 关于副业，我说几句掏心窝子的经验...',
      likes: 32000,
      comments: 167,
      hasMore: true,
      liked: false
    }
  ]

  hasMore.value = true
}

// 加载优秀答主
const loadTopWriters = async () => {
  // TODO: 调用后端API /v1/topics/:id/top-writers
  topWriters.value = [
    {
      id: 'he-ming-ke',
      name: '何明科',
      avatar: 'https://pic1.zhimg.com/50/36b158fd8_l.jpg',
      badge: '创业等 7 个话题下的优秀答主',
      topicAnswers: 88,
      topicLikes: 32000
    },
    {
      id: 'raymond-wang',
      name: 'Raymond Wang',
      avatar: 'https://picx.zhimg.com/50/7e626246b_l.jpg',
      badge: '创业等 11 个话题下的优秀答主',
      topicAnswers: 43,
      topicLikes: 1405
    },
    {
      id: 'rouni',
      name: 'Ronnie X',
      avatar: 'https://pic1.zhimg.com/50/v2-fbd9b05aa0e2e351edf1b3c7c52e6630_l.jpg',
      badge: '电影产业等 9 个话题下的优秀答主',
      topicAnswers: 12,
      topicLikes: 5949
    }
  ]
}

onMounted(() => {
  loadTopicData()
})
</script>

<style scoped>
.topic-page {
  min-height: calc(100vh - 60px);
  background: #f6f6f6;
  padding: 20px 0;
}

.container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 20px;
}

.topic-container {
  display: flex;
  gap: 20px;
}

.topic-main {
  flex: 1;
  max-width: 800px;
}

.topic-sidebar {
  width: 300px;
  flex-shrink: 0;
}

.card {
  background: white;
  border-radius: 4px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

/* 话题头部 */
.topic-header {
  padding: 24px;
  margin-bottom: 16px;
}

.topic-name {
  font-size: 24px;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0 0 12px 0;
}

.topic-description {
  font-size: 14px;
  line-height: 1.8;
  color: #646464;
  margin: 0 0 12px 0;
  max-height: 72px;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 4;
  -webkit-box-orient: vertical;
}

.topic-description.expanded {
  max-height: none;
  -webkit-line-clamp: unset;
}

.expand-btn {
  background: none;
  border: none;
  color: #0066ff;
  font-size: 14px;
  cursor: pointer;
  padding: 0;
  margin-bottom: 16px;
}

.expand-btn:hover {
  text-decoration: underline;
}

.topic-actions {
  display: flex;
  gap: 12px;
}

.topic-actions .btn {
  display: flex;
  align-items: center;
  gap: 6px;
}

.topic-actions .btn svg {
  width: 16px;
  height: 16px;
}

.btn.following {
  background-color: #f6f6f6;
  color: #646464;
  border-color: #e1e4e8;
}

/* 标签页 */
.topic-tabs {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  margin-bottom: 16px;
}

.tab-btn {
  padding: 8px 16px;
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
  bottom: -16px;
  left: 0;
  right: 0;
  height: 2px;
  background: #0066ff;
}

.tabs-actions {
  display: flex;
  gap: 12px;
}

.sort-toggle-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  background: none;
  border: none;
  color: #0066ff;
  font-size: 14px;
  cursor: pointer;
  border-radius: 4px;
  transition: background-color 0.2s;
}

.sort-toggle-btn:hover {
  background-color: #e8f4ff;
}

.sort-toggle-btn svg {
  width: 16px;
  height: 16px;
}

/* 话题简介 */
.topic-intro {
  padding: 16px 20px;
  margin-bottom: 16px;
}

.intro-text {
  font-size: 14px;
  line-height: 1.8;
  color: #646464;
  margin: 0 0 8px 0;
}

.intro-link {
  color: #0066ff;
  font-size: 14px;
  text-decoration: none;
}

.intro-link:hover {
  text-decoration: underline;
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

.question-title {
  font-size: 18px;
  font-weight: 500;
  color: #1a1a1a;
  margin: 0 0 16px 0;
  cursor: pointer;
  line-height: 1.5;
}

.question-title:hover {
  color: #0066ff;
}

.answer-preview {
  margin-bottom: 16px;
}

.answer-author {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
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

.author-bio {
  font-size: 14px;
  color: #8590a6;
}

.answer-cover {
  width: 100%;
  margin-bottom: 12px;
  border-radius: 6px;
  overflow: hidden;
}

.answer-cover img {
  width: 100%;
  height: auto;
  display: block;
}

.answer-excerpt {
  font-size: 14px;
  line-height: 1.8;
  color: #1a1a1a;
  margin: 0 0 8px 0;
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

.question-actions {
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

/* 即将推出 */
.coming-soon {
  text-align: center;
  padding: 60px 20px;
  color: #8590a6;
  font-size: 15px;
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

.sidebar-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.sidebar-title {
  font-size: 16px;
  font-weight: 600;
  margin: 0;
}

.view-all-link {
  font-size: 13px;
  color: #0066ff;
  text-decoration: none;
}

.view-all-link:hover {
  text-decoration: underline;
}

/* 统计数据 */
.stat-item {
  border-bottom: 1px solid #f0f0f0;
}

.stat-item:last-child {
  border-bottom: none;
}

.stat-btn {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  background: none;
  border: none;
  text-decoration: none;
  color: inherit;
  cursor: pointer;
  transition: background-color 0.2s;
}

.stat-btn:hover {
  background-color: #f6f6f6;
}

.stat-label {
  font-size: 14px;
  color: #646464;
}

.stat-value {
  font-size: 16px;
  font-weight: 600;
  color: #1a1a1a;
}

/* 优秀答主 */
.top-writers {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.writer-item {
  display: flex;
  gap: 12px;
}

.writer-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: #f0f0f0;
  background-size: cover;
  background-position: center;
  flex-shrink: 0;
  transition: transform 0.2s;
}

.writer-avatar:hover {
  transform: scale(1.1);
}

.writer-info {
  flex: 1;
  min-width: 0;
}

.writer-name {
  font-size: 14px;
  font-weight: 500;
  color: #1a1a1a;
  text-decoration: none;
  display: block;
  margin-bottom: 4px;
}

.writer-name:hover {
  color: #0066ff;
}

.writer-badge {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #8590a6;
  margin-bottom: 4px;
}

.writer-badge svg {
  width: 14px;
  height: 14px;
}

.writer-stats {
  font-size: 13px;
  color: #8590a6;
  text-decoration: none;
  display: block;
}

.writer-stats:hover {
  color: #0066ff;
}

/* 相关话题 */
.related-topics {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
}

.topic-tag {
  padding: 6px 12px;
  background-color: #f6f6f6;
  color: #646464;
  font-size: 13px;
  text-decoration: none;
  border-radius: 4px;
  transition: all 0.2s;
}

.topic-tag:hover {
  background-color: #e8f4ff;
  color: #0066ff;
}

.view-all-structure {
  font-size: 13px;
  color: #0066ff;
  text-decoration: none;
  display: block;
}

.view-all-structure:hover {
  text-decoration: underline;
}

@media (max-width: 1024px) {
  .topic-container {
    flex-direction: column;
  }

  .topic-main {
    max-width: 100%;
  }

  .topic-sidebar {
    width: 100%;
  }
}

@media (max-width: 768px) {
  .topic-header {
    padding: 16px;
  }

  .topic-name {
    font-size: 20px;
  }

  .topic-actions {
    flex-wrap: wrap;
  }

  .topic-actions .btn {
    flex: 1;
    min-width: 100px;
    justify-content: center;
  }

  .topic-tabs {
    flex-wrap: wrap;
  }

  .tabs-actions {
    width: 100%;
    margin-top: 8px;
  }

  .question-actions {
    flex-wrap: wrap;
  }
}
</style>
