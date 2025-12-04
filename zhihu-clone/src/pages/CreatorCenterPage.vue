<template>
  <div class="creator-center-page">
    <div class="creator-container">
      <!-- 侧边导航栏 -->
      <aside class="creator-sidebar">
        <!-- 用户信息 -->
        <div class="creator-user-info">
          <div class="user-avatar" :style="{ backgroundImage: `url(${user.avatar})` }"></div>
          <div class="user-name">{{ user.name }}</div>
          <div class="user-stats">
            <RouterLink to="/creator/account/rights" class="user-stat-item">
              Lv {{ user.level }}
            </RouterLink>
            <RouterLink to="/creator/account/growth-level" class="user-stat-item">
              创作分 {{ formatNumber(user.creatorScore) }}
            </RouterLink>
          </div>
        </div>

        <!-- 导航菜单 -->
        <nav class="creator-nav">
          <div class="nav-section">
            <div class="nav-section-title">发布内容</div>
            <RouterLink to="/creator" class="nav-item" :class="{ active: currentPath === '/creator' }">
              创作主页
            </RouterLink>
            <RouterLink to="/creator/featured-question/invited" class="nav-item">
              等你来答
            </RouterLink>
          </div>

          <div class="nav-section">
            <div class="nav-section-title">内容管理</div>
            <RouterLink to="/creator/manage/creation" class="nav-item">
              内容管理
            </RouterLink>
            <RouterLink to="/creator/manage/comment" class="nav-item">
              评论管理
            </RouterLink>
          </div>

          <div class="nav-section">
            <div class="nav-section-title">数据分析</div>
            <RouterLink to="/creator/analytics" class="nav-item">
              内容分析
            </RouterLink>
            <RouterLink to="/creator/followers" class="nav-item">
              关注者分析
            </RouterLink>
          </div>

          <div class="nav-section">
            <div class="nav-section-title">收益变现</div>
            <RouterLink to="/creator/income-analysis" class="nav-item">
              收益分析
            </RouterLink>
            <RouterLink to="/creator/mcn" class="nav-item">
              好物推荐
            </RouterLink>
            <a href="https://cheese.zhihu.com/" class="nav-item" target="_blank">
              芝士平台
            </a>
            <RouterLink to="/creator-salt/welfare" class="nav-item">
              盐选合作
            </RouterLink>
            <RouterLink to="/creator/activity" class="nav-item">
              活动中心
            </RouterLink>
          </div>

          <div class="nav-section">
            <div class="nav-section-title">创作成长</div>
            <RouterLink to="/creator/sea-salt" class="nav-item">
              海盐计划
            </RouterLink>
            <RouterLink to="/creator/school" class="nav-item">
              创作者学院
            </RouterLink>
            <RouterLink to="/creator/recommend" class="nav-item">
              内容自荐
            </RouterLink>
            <RouterLink to="/creator/copyright" class="nav-item">
              版权服务
            </RouterLink>
            <RouterLink to="/creator/creative-list" class="nav-item">
              创作榜单
            </RouterLink>
          </div>

          <div class="nav-section">
            <div class="nav-section-title">个人中心</div>
            <RouterLink to="/creator/editor-setting" class="nav-item">
              创作设置
            </RouterLink>
            <RouterLink to="/creator/account/settings" class="nav-item">
              账号信息
            </RouterLink>
            <RouterLink to="/creator/account/associated-account" class="nav-item">
              关联与同步
            </RouterLink>
            <RouterLink to="/creator/mcn-manage" class="nav-item">
              MCN 管理
            </RouterLink>
            <RouterLink to="/creator/explore/academy" class="nav-item">
              常见问题
            </RouterLink>
            <RouterLink to="/creator/explore/wall-e" class="nav-item">
              瓦力保镖
            </RouterLink>
          </div>
        </nav>
      </aside>

      <!-- 主内容区 -->
      <main class="creator-main">
        <!-- 创作区域 -->
        <div class="creator-compose card">
          <div class="compose-header">
            <h2 class="compose-title">开始创作</h2>
            <RouterLink to="/creator/drafts" class="drafts-link">
              草稿箱 ({{ draftCount }})
            </RouterLink>
          </div>

          <!-- 想法输入区 -->
          <div class="moment-input-area">
            <RouterLink :to="`/people/${user.id}`" class="user-avatar-link">
              <div class="avatar-small" :style="{ backgroundImage: `url(${user.avatar})` }"></div>
            </RouterLink>
            <div class="moment-input" @click="showMomentEditor">
              分享此刻的想法...
            </div>
          </div>

          <div class="moment-actions">
            <button class="moment-btn" @click="showMomentEditor('image')">
              <svg viewBox="0 0 24 24" fill="currentColor"><path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/></svg>
            </button>
            <button class="moment-btn" @click="showMomentEditor('video')">
              <svg viewBox="0 0 24 24" fill="currentColor"><path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z"/></svg>
            </button>
            <button class="moment-btn">
              <svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z"/></svg>
            </button>
            <button class="moment-btn">
              <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>
            </button>
            <label class="sync-checkbox">
              <input type="checkbox" v-model="syncToCircle" />
              <span>同步到圈子</span>
            </label>
            <button class="moment-submit-btn" @click="publishMoment">
              发想法
            </button>
          </div>

          <!-- 快捷创作按钮 -->
          <div class="quick-create">
            <button class="quick-btn" @click="createQuestion">
              <svg viewBox="0 0 24 24" fill="currentColor"><path d="M11 18h2v-2h-2v2zm1-16C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm0-14c-2.21 0-4 1.79-4 4h2c0-1.1.9-2 2-2s2 .9 2 2c0 2-3 1.75-3 5h2c0-2.25 3-2.5 3-5 0-2.21-1.79-4-4-4z"/></svg>
              提问题
            </button>
            <button class="quick-btn" @click="writeAnswer">
              <svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>
              写回答
            </button>
            <button class="quick-btn" @click="writeArticle">
              <svg viewBox="0 0 24 24" fill="currentColor"><path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z"/></svg>
              写文章
            </button>
            <button class="quick-btn" @click="publishVideo">
              <svg viewBox="0 0 24 24" fill="currentColor"><path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z"/></svg>
              发视频
            </button>
          </div>

          <!-- 工具栏 -->
          <div class="creator-tools">
            <button class="tool-btn">
              <span class="tool-label">关联同步账号</span>
              <span class="tool-badge">三方平台</span>
            </button>
            <button class="tool-btn">
              <span class="tool-label">导入文档</span>
              <span class="tool-badge">MD</span>
            </button>
            <button class="tool-btn">
              <span class="tool-label">播客转文章</span>
              <span class="tool-badge">AI</span>
            </button>
          </div>
        </div>

        <!-- 等级提升卡片 -->
        <div class="level-upgrade card">
          <div class="upgrade-header">
            <h3 class="upgrade-title">提等级</h3>
          </div>
          <RouterLink to="/creator/account/growth-level" class="upgrade-progress">
            距下个等级仅需 {{ scoreToNextLevel }} 创作分
          </RouterLink>
          <RouterLink to="/creator/account/rights" class="upgrade-cta">
            升级解锁更多权益 →
          </RouterLink>
        </div>

        <!-- 数据统计卡片 -->
        <div class="stats-cards">
          <RouterLink to="/creator/analytics/work/all" class="stat-card card">
            <div class="stat-label">近 7 日阅读(播放)</div>
            <div class="stat-value">{{ stats.reads7d }}</div>
            <div class="stat-today">今日 {{ stats.readsToday }}</div>
          </RouterLink>

          <RouterLink to="/creator/analytics/work/all" class="stat-card card">
            <div class="stat-label">近 7 日赞同</div>
            <div class="stat-value">{{ stats.likes7d }}</div>
            <div class="stat-today">今日 {{ stats.likesToday }}</div>
          </RouterLink>

          <RouterLink to="/creator/followers" class="stat-card card">
            <div class="stat-label">关注者总数</div>
            <div class="stat-value">{{ stats.followers }}</div>
            <div class="stat-today">昨日 {{ stats.followersYesterday }}</div>
          </RouterLink>
        </div>

        <!-- 最新作品 -->
        <RouterLink to="/creator/manage/creation/all" class="latest-work card">
          <div class="work-label">最新作品：</div>
          <div class="work-type">{{ latestWork.type }}</div>
          <div class="work-stats">{{ latestWork.reads }} 阅读，{{ latestWork.likes }} 赞同</div>
          <div class="work-action">查看详情</div>
        </RouterLink>

        <!-- 任务列表 -->
        <div class="tasks-section">
          <div class="tasks-header">
            <h3 class="tasks-title">完成任务加速提升等级</h3>
            <div class="tasks-subtitle">获得额外创作分</div>
          </div>

          <div class="task-list">
            <div v-for="task in tasks" :key="task.id" class="task-item card">
              <div class="task-content">
                <div class="task-title">{{ task.title }}</div>
                <div class="task-reward">+{{ task.reward }}</div>
                <div class="task-desc">{{ task.description }}</div>
              </div>
              <button class="task-btn" @click="goToTask(task)">
                去完成
              </button>
              <div v-if="task.suggestions.length > 0" class="task-suggestions">
                <RouterLink
                  v-for="(suggestion, index) in task.suggestions"
                  :key="index"
                  :to="suggestion.url"
                  class="suggestion-item"
                >
                  {{ suggestion.title }}
                </RouterLink>
              </div>
            </div>
          </div>
        </div>

        <!-- 圆桌推荐 -->
        <div class="roundtable-section">
          <div class="section-header">
            <h3 class="section-title">圆桌</h3>
            <RouterLink to="/roundtable" class="section-more">查看更多 →</RouterLink>
          </div>
          <div class="roundtable-list">
            <RouterLink
              v-for="roundtable in roundtables"
              :key="roundtable.id"
              :to="roundtable.url"
              class="roundtable-item"
            >
              {{ roundtable.title }}
            </RouterLink>
          </div>
        </div>
      </main>

      <!-- 右侧边栏 -->
      <aside class="creator-right-sidebar">
        <!-- 公告栏 -->
        <div class="announcements card">
          <div class="card-header">
            <h3 class="card-title">公告栏</h3>
            <RouterLink to="/creator/announcement" class="card-more">查看更多 →</RouterLink>
          </div>
          <div class="announcement-list">
            <div v-for="announcement in announcements" :key="announcement.id" class="announcement-item">
              <div class="announcement-date">{{ announcement.date }}</div>
              <RouterLink :to="announcement.url" class="announcement-title">
                {{ announcement.title }}
              </RouterLink>
            </div>
          </div>
        </div>

        <!-- 轮播广告 -->
        <div class="carousel-ads card">
          <div class="carousel-container">
            <div
              v-for="(ad, index) in carouselAds"
              :key="ad.id"
              class="carousel-slide"
              :class="{ active: currentSlide === index }"
            >
              <a :href="ad.url" target="_blank">
                <img :src="ad.image" :alt="ad.title" />
              </a>
            </div>
          </div>
          <div class="carousel-dots">
            <button
              v-for="(ad, index) in carouselAds"
              :key="index"
              class="carousel-dot"
              :class="{ active: currentSlide === index }"
              @click="currentSlide = index"
            ></button>
          </div>
        </div>

        <!-- 热点问题 -->
        <div class="hot-questions card">
          <div class="card-header">
            <h3 class="card-title">热点问题</h3>
            <RouterLink to="/creator/hot-question/hot/0/hour" class="card-more">查看更多 →</RouterLink>
          </div>
          <div class="hot-question-list">
            <div v-for="(question, index) in hotQuestions" :key="question.id" class="hot-question-item">
              <div class="question-rank">{{ index + 1 }}</div>
              <div class="question-content">
                <RouterLink :to="`/question/${question.id}`" class="question-title">
                  {{ question.title }}
                </RouterLink>
                <div class="question-stats">
                  {{ question.answerCount }} 回答 · {{ question.followerCount }} 关注
                </div>
                <RouterLink :to="`/question/${question.id}#write`" class="question-answer-btn">
                  写回答
                </RouterLink>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </div>

    <!-- 常见问题和专属小管家浮动按钮 -->
    <div class="floating-help">
      <button class="help-btn" @click="showFAQ">
        常见<br>问题
      </button>
      <button class="help-btn" @click="showAssistant">
        专属<br>小管家
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

const currentPath = ref(route.path)

// 用户信息
const user = ref({
  id: 'mnn-10',
  name: 'mnn',
  avatar: 'https://picx.zhimg.com/v2-abed1a8c04700ba7d72b45195223e0ff_l.jpg',
  level: 4,
  creatorScore: 7720
})

// 草稿箱数量
const draftCount = ref(14)

// 距离下个等级所需创作分
const scoreToNextLevel = ref(1780)

// 数据统计
const stats = ref({
  reads7d: 75,
  readsToday: 2,
  likes7d: 2,
  likesToday: 0,
  followers: 31,
  followersYesterday: 0
})

// 最新作品
const latestWork = ref({
  type: '回答',
  reads: 69,
  likes: 1
})

// 想法同步到圈子
const syncToCircle = ref(false)

// 轮播当前索引
const currentSlide = ref(0)

// 任务列表
const tasks = ref([
  {
    id: 1,
    title: '发布回答',
    reward: 5,
    description: '发布 1 篇 100 字以上的回答',
    actionUrl: '/creator/featured-question/recommend',
    suggestions: [
      { title: '如何评价纳尔逊·洛克菲勒（Nelson Rockefeller）?', url: '/question/1973034904037107329' },
      { title: '如何评价老乡鸡官号在评论区直接使用原神黑梗?', url: '/question/1973360383252255685' },
      { title: '11 月 16 日 UFC322，张伟丽放弃腰带升重挑战蝇量级冠军舍甫琴科失败，如何评价这场比赛？', url: '/question/1973351581995988701' }
    ]
  },
  {
    id: 2,
    title: '发布想法',
    reward: 5,
    description: '发布 1 条 20 字以上带 3 图的想法',
    actionUrl: '/creator',
    suggestions: [
      { title: '和知友们一起讨论 #每日躺平 吧', url: '/topic/23576366' },
      { title: '有 8.3 万知友正在讨论 #游戏从业者', url: '/topic/19920507' },
      { title: '分享一下关于 #传统戏曲 的看法吧', url: '/topic/19785517' }
    ]
  },
  {
    id: 3,
    title: '送出赞同',
    reward: 3,
    description: '赞同 1 篇认可的内容',
    actionUrl: '/follow',
    suggestions: []
  },
  {
    id: 4,
    title: '关注知友',
    reward: 3,
    description: '关注 1 位感兴趣的知友',
    actionUrl: '/follow',
    suggestions: []
  }
])

// 圆桌列表
const roundtables = ref([
  { id: 1, title: '2025 电 Club 新知技术大会', url: '/roundtable/2025evclub' },
  { id: 2, title: '养宠养娃清洁难？ 追觅实测 1 台搞定全屋卫生', url: '/roundtable/zhuimi2025' },
  { id: 3, title: '不惧男题，爱有品质', url: '/roundtable/bujunantiaiyoupinzh' },
  { id: 4, title: '「匠心游戏」第三季：星河再启', url: '/roundtable/2025game' }
])

// 公告列表
const announcements = ref([
  { id: 1, date: '05-06', title: '医疗行业小蓝标认证流程更新说明', url: '/creator/announcement/all/333' },
  { id: 2, date: '01-04', title: '📢 点亮「活跃领域」和开通「致知计划」解锁条件降至 Lv4 创作等级啦', url: '/creator/announcement/all/327' },
  { id: 3, date: '11-09', title: '🔔「创作后页面」全新改版更多功能等你体验', url: '/creator/announcement/all/325' }
])

// 轮播广告
const carouselAds = ref([
  { id: 1, title: '广告1', image: 'https://picx.zhimg.com/v2-abed1a8c04700ba7d72b45195223e0ff_l.jpg', url: 'https://s.zhihu.com/2_4ascTU' },
  { id: 2, title: '广告2', image: 'https://picx.zhimg.com/v2-abed1a8c04700ba7d72b45195223e0ff_l.jpg', url: 'https://www.zhihu.com/campaign/excellent-respondent-new/2025_09' }
])

// 热点问题列表
const hotQuestions = ref([
  { id: '1972826450810910650', title: '11.14外交部深夜发布提醒:"中国公民近期避免前往日本"，这会是什么信号?', answerCount: 2142, followerCount: 3253 },
  { id: '1972672056941364162', title: '如何评价美国网红假扮婴儿妈妈，因断粮向多家基督白人教堂求助但遭到拒绝？', answerCount: 1014, followerCount: 2688 },
  { id: '1972803046628148630', title: '外交部提醒中国公民近期避免前往日本，哪些信息值得关注？', answerCount: 1289, followerCount: 2239 }
])

// 格式化数字
const formatNumber = (num) => {
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + 'w'
  }
  return num
}

// 显示想法编辑器
const showMomentEditor = (type) => {
  console.log('显示想法编辑器', type)
  // TODO: 打开想法编辑器弹窗
}

// 发布想法
const publishMoment = () => {
  console.log('发布想法')
  // TODO: 调用后端API发布想法
}

// 创建问题
const createQuestion = () => {
  router.push('/question/create')
}

// 写回答
const writeAnswer = () => {
  router.push('/creator/featured-question/recommend')
}

// 写文章
const writeArticle = () => {
  router.push('/write')
}

// 发布视频
const publishVideo = () => {
  console.log('发布视频')
  // TODO: 打开视频发布页面
}

// 前往任务
const goToTask = (task) => {
  router.push(task.actionUrl)
}

// 显示常见问题
const showFAQ = () => {
  router.push('/creator/explore/academy')
}

// 显示专属小管家
const showAssistant = () => {
  console.log('显示专属小管家')
  // TODO: 打开客服对话
}

// 轮播自动播放
onMounted(() => {
  // TODO: 调用后端API /v1/creator/stats 获取数据

  // 轮播自动切换
  setInterval(() => {
    currentSlide.value = (currentSlide.value + 1) % carouselAds.value.length
  }, 5000)
})
</script>

<style scoped>
.creator-center-page {
  min-height: calc(100vh - 60px);
  background: #f6f6f6;
}

.creator-container {
  display: flex;
  gap: 20px;
  max-width: 1600px;
  margin: 0 auto;
  padding: 20px;
}

.card {
  background: white;
  border-radius: 4px;
  padding: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

/* 左侧边栏 */
.creator-sidebar {
  width: 200px;
  flex-shrink: 0;
}

.creator-user-info {
  text-align: center;
  padding: 20px 0;
}

.user-avatar {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background-color: #f0f0f0;
  background-size: cover;
  background-position: center;
  margin: 0 auto 12px;
}

.user-name {
  font-size: 16px;
  font-weight: 600;
  color: #1a1a1a;
  margin-bottom: 8px;
}

.user-stats {
  display: flex;
  justify-content: center;
  gap: 12px;
  font-size: 13px;
}

.user-stat-item {
  color: #0066ff;
  text-decoration: none;
}

.user-stat-item:hover {
  text-decoration: underline;
}

/* 导航菜单 */
.creator-nav {
  margin-top: 20px;
}

.nav-section {
  margin-bottom: 20px;
}

.nav-section-title {
  font-size: 12px;
  color: #8590a6;
  padding: 8px 0;
  font-weight: 600;
}

.nav-item {
  display: block;
  padding: 10px 12px;
  color: #1a1a1a;
  text-decoration: none;
  font-size: 14px;
  border-radius: 4px;
  transition: all 0.2s;
}

.nav-item:hover {
  background-color: #f6f6f6;
  color: #0066ff;
}

.nav-item.active {
  background-color: #e8f4ff;
  color: #0066ff;
  font-weight: 500;
}

/* 主内容区 */
.creator-main {
  flex: 1;
  max-width: 700px;
}

/* 创作区域 */
.creator-compose {
  margin-bottom: 20px;
}

.compose-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.compose-title {
  font-size: 18px;
  font-weight: 600;
  margin: 0;
}

.drafts-link {
  font-size: 14px;
  color: #0066ff;
  text-decoration: none;
}

.drafts-link:hover {
  text-decoration: underline;
}

/* 想法输入 */
.moment-input-area {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.user-avatar-link {
  flex-shrink: 0;
}

.avatar-small {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: #f0f0f0;
  background-size: cover;
  background-position: center;
}

.moment-input {
  flex: 1;
  padding: 12px 16px;
  background: #f6f6f6;
  border-radius: 20px;
  color: #8590a6;
  cursor: pointer;
  transition: background-color 0.2s;
}

.moment-input:hover {
  background: #e8e8e8;
}

.moment-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
  margin-bottom: 16px;
}

.moment-btn {
  width: 32px;
  height: 32px;
  padding: 6px;
  background: none;
  border: 1px solid #e1e4e8;
  border-radius: 4px;
  color: #646464;
  cursor: pointer;
  transition: all 0.2s;
}

.moment-btn:hover {
  background: #f6f6f6;
  border-color: #0066ff;
  color: #0066ff;
}

.moment-btn svg {
  width: 100%;
  height: 100%;
}

.sync-checkbox {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: #646464;
  margin-left: auto;
  cursor: pointer;
}

.sync-checkbox input[type="checkbox"] {
  width: 16px;
  height: 16px;
  cursor: pointer;
}

.moment-submit-btn {
  padding: 8px 24px;
  background: #0066ff;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.moment-submit-btn:hover {
  background: #0052cc;
}

/* 快捷创作按钮 */
.quick-create {
  display: flex;
  gap: 12px;
  padding: 16px 0;
  border-bottom: 1px solid #f0f0f0;
  margin-bottom: 16px;
}

.quick-btn {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 16px 12px;
  background: white;
  border: 1px solid #e1e4e8;
  border-radius: 4px;
  font-size: 13px;
  color: #1a1a1a;
  cursor: pointer;
  transition: all 0.2s;
}

.quick-btn:hover {
  background: #f6f6f6;
  border-color: #0066ff;
  color: #0066ff;
}

.quick-btn svg {
  width: 24px;
  height: 24px;
}

/* 工具栏 */
.creator-tools {
  display: flex;
  gap: 12px;
}

.tool-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 10px 12px;
  background: white;
  border: 1px solid #e1e4e8;
  border-radius: 4px;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
}

.tool-btn:hover {
  background: #f6f6f6;
  border-color: #0066ff;
}

.tool-label {
  color: #1a1a1a;
}

.tool-badge {
  padding: 2px 6px;
  background: #e8f4ff;
  color: #0066ff;
  border-radius: 3px;
  font-size: 11px;
  font-weight: 600;
}

/* 等级提升卡片 */
.level-upgrade {
  margin-bottom: 20px;
}

.upgrade-header {
  margin-bottom: 12px;
}

.upgrade-title {
  font-size: 16px;
  font-weight: 600;
  margin: 0;
}

.upgrade-progress {
  display: block;
  font-size: 14px;
  color: #1a1a1a;
  margin-bottom: 8px;
  text-decoration: none;
}

.upgrade-cta {
  display: inline-block;
  font-size: 13px;
  color: #0066ff;
  text-decoration: none;
}

.upgrade-cta:hover {
  text-decoration: underline;
}

/* 数据统计卡片 */
.stats-cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin-bottom: 20px;
}

.stat-card {
  text-align: center;
  text-decoration: none;
  transition: transform 0.2s;
}

.stat-card:hover {
  transform: translateY(-2px);
}

.stat-label {
  font-size: 12px;
  color: #8590a6;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 24px;
  font-weight: 600;
  color: #1a1a1a;
  margin-bottom: 4px;
}

.stat-today {
  font-size: 12px;
  color: #646464;
}

/* 最新作品 */
.latest-work {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 20px;
  text-decoration: none;
  transition: background-color 0.2s;
}

.latest-work:hover {
  background-color: #f6f6f6;
}

.work-label {
  font-size: 14px;
  color: #8590a6;
}

.work-type {
  font-size: 14px;
  color: #1a1a1a;
  font-weight: 500;
}

.work-stats {
  font-size: 14px;
  color: #646464;
  margin-left: auto;
}

.work-action {
  font-size: 13px;
  color: #0066ff;
}

/* 任务列表 */
.tasks-section {
  margin-bottom: 20px;
}

.tasks-header {
  margin-bottom: 16px;
}

.tasks-title {
  font-size: 16px;
  font-weight: 600;
  margin: 0 0 4px 0;
}

.tasks-subtitle {
  font-size: 13px;
  color: #8590a6;
}

.task-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.task-item {
  position: relative;
}

.task-content {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.task-title {
  font-size: 15px;
  font-weight: 500;
  color: #1a1a1a;
}

.task-reward {
  padding: 2px 8px;
  background: #fff7e6;
  color: #ff8800;
  border-radius: 3px;
  font-size: 13px;
  font-weight: 600;
}

.task-desc {
  font-size: 13px;
  color: #646464;
  margin-left: auto;
}

.task-btn {
  padding: 8px 20px;
  background: #0066ff;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 13px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.task-btn:hover {
  background: #0052cc;
}

.task-suggestions {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid #f0f0f0;
}

.suggestion-item {
  font-size: 13px;
  color: #1a1a1a;
  text-decoration: none;
  padding: 8px 12px;
  background: #f6f6f6;
  border-radius: 4px;
  transition: background-color 0.2s;
}

.suggestion-item:hover {
  background: #e8f4ff;
  color: #0066ff;
}

/* 圆桌推荐 */
.roundtable-section {
  margin-bottom: 20px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  margin: 0;
}

.section-more {
  font-size: 13px;
  color: #0066ff;
  text-decoration: none;
}

.section-more:hover {
  text-decoration: underline;
}

.roundtable-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.roundtable-item {
  font-size: 14px;
  color: #1a1a1a;
  text-decoration: none;
  padding: 12px;
  background: white;
  border-radius: 4px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  transition: all 0.2s;
}

.roundtable-item:hover {
  background: #f6f6f6;
  color: #0066ff;
}

/* 右侧边栏 */
.creator-right-sidebar {
  width: 320px;
  flex-shrink: 0;
}

/* 公告栏 */
.announcements {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  margin: 0;
}

.card-more {
  font-size: 13px;
  color: #0066ff;
  text-decoration: none;
}

.card-more:hover {
  text-decoration: underline;
}

.announcement-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.announcement-item {
  display: flex;
  gap: 12px;
  align-items: flex-start;
}

.announcement-date {
  font-size: 12px;
  color: #8590a6;
  flex-shrink: 0;
}

.announcement-title {
  font-size: 13px;
  color: #1a1a1a;
  text-decoration: none;
  line-height: 1.5;
}

.announcement-title:hover {
  color: #0066ff;
}

/* 轮播广告 */
.carousel-ads {
  margin-bottom: 20px;
  padding: 0;
  overflow: hidden;
}

.carousel-container {
  position: relative;
  width: 100%;
  height: 200px;
}

.carousel-slide {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  transition: opacity 0.5s;
}

.carousel-slide.active {
  opacity: 1;
}

.carousel-slide img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.carousel-dots {
  display: flex;
  justify-content: center;
  gap: 8px;
  padding: 12px;
  background: white;
}

.carousel-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #e1e4e8;
  border: none;
  cursor: pointer;
  transition: background-color 0.2s;
}

.carousel-dot.active {
  background: #0066ff;
}

/* 热点问题 */
.hot-questions {
}

.hot-question-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.hot-question-item {
  display: flex;
  gap: 12px;
}

.question-rank {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 600;
  color: #8590a6;
  flex-shrink: 0;
}

.hot-question-item:nth-child(1) .question-rank,
.hot-question-item:nth-child(2) .question-rank,
.hot-question-item:nth-child(3) .question-rank {
  color: #ff6b6b;
}

.question-content {
  flex: 1;
  min-width: 0;
}

.question-title {
  font-size: 14px;
  color: #1a1a1a;
  text-decoration: none;
  line-height: 1.6;
  display: block;
  margin-bottom: 6px;
}

.question-title:hover {
  color: #0066ff;
}

.question-stats {
  font-size: 12px;
  color: #8590a6;
  margin-bottom: 6px;
}

.question-answer-btn {
  font-size: 13px;
  color: #0066ff;
  text-decoration: none;
}

.question-answer-btn:hover {
  text-decoration: underline;
}

/* 浮动帮助按钮 */
.floating-help {
  position: fixed;
  right: 20px;
  bottom: 80px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  z-index: 100;
}

.help-btn {
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: white;
  border: 1px solid #e1e4e8;
  border-radius: 50%;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  font-size: 12px;
  line-height: 1.3;
  color: #1a1a1a;
  cursor: pointer;
  transition: all 0.2s;
}

.help-btn:hover {
  background: #0066ff;
  color: white;
  transform: scale(1.05);
}

@media (max-width: 1400px) {
  .creator-right-sidebar {
    display: none;
  }
}

@media (max-width: 1024px) {
  .creator-sidebar {
    display: none;
  }

  .creator-main {
    max-width: 100%;
  }
}

@media (max-width: 768px) {
  .stats-cards {
    grid-template-columns: 1fr;
  }

  .quick-create {
    flex-wrap: wrap;
  }

  .quick-btn {
    flex: 1 1 calc(50% - 6px);
  }

  .creator-tools {
    flex-direction: column;
  }
}
</style>
