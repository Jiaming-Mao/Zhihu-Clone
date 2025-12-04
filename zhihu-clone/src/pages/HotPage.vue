<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

// 热榜数据 - 基于Chrome DevTools MCP爬取的真实数据结构
const hotList = ref([])
const loading = ref(true)

// 模拟加载热榜数据（实际应调用后端API）
const loadHotList = async () => {
  loading.value = true
  try {
    // TODO: 调用后端API /v1/hot
    // const response = await fetch('/v1/hot')
    // hotList.value = await response.json()

    // 使用爬取到的真实数据结构作为模拟数据
    await new Promise(resolve => setTimeout(resolve, 300))
    hotList.value = [
      {
        id: '1972998743373607962',
        ranking: 1,
        title: '全运会乒乓球男单半决赛,樊振东 4-2 王楚钦,晋级决赛,如何评价本场比赛?',
        heat: '7643 万热度',
        heatValue: 76430000,
        description: '11 月 15 日,全运会乒乓球男单半决赛,樊振东 4-2 战胜王楚钦晋级决赛。',
        imageUrl: 'https://pica.zhimg.com/80/v2-974d2986b9970dc1a60e955ed6fb272e_400x224.webp',
        isNew: false
      },
      {
        id: '1972998819555336227',
        ranking: 2,
        title: '演员张磊吐槽上海一商店文具贵,老板回应称其言论已严重侵犯名誉权,将走法律途径,如何从法律角度解读?',
        heat: '343 万热度',
        heatValue: 3430000,
        description: '近日,演员张磊发视频吐槽上海一商店文具贵。对此,该商店老板回应称,其言论已严重侵犯名誉权,将走法律途径。',
        imageUrl: 'https://picx.zhimg.com/80/v2-8af0b50db3ee479a13dccf1ce9d2cd13_400x224.webp',
        isNew: false
      },
      {
        id: '1972998819555336228',
        ranking: 3,
        title: '如何看待影视飓风 TIM 在最新一期节目中提到的"AI 写脚本"?',
        heat: '336 万热度',
        heatValue: 3360000,
        description: '',
        imageUrl: 'https://picx.zhimg.com/80/v2-5fa0d6a3e63e4c0f4b3a8f4f8e4f8f4f_400x224.webp',
        isNew: true
      },
      {
        id: '1972998819555336229',
        ranking: 4,
        title: '2025 年有哪些值得推荐的笔记本电脑?',
        heat: '289 万热度',
        heatValue: 2890000,
        description: '',
        imageUrl: '',
        isNew: false
      },
      {
        id: '1972998819555336230',
        ranking: 5,
        title: '如何评价《新闻女王》第二季?',
        heat: '267 万热度',
        heatValue: 2670000,
        description: '',
        imageUrl: 'https://pic1.zhimg.com/80/v2-1234567890abcdef_400x224.webp',
        isNew: false
      }
    ]
  } catch (error) {
    console.error('加载热榜失败:', error)
  } finally {
    loading.value = false
  }
}

// 格式化热度值
const formatHeat = (heat) => {
  return heat
}

// 点击问题跳转到问题详情页
const handleQuestionClick = (questionId) => {
  router.push({ name: 'question', params: { id: questionId } })
}

// 分享问题
const handleShare = (item, event) => {
  event.stopPropagation()
  // TODO: 实现分享功能
  console.log('分享问题:', item.title)
}

onMounted(() => {
  loadHotList()
})
</script>

<template>
  <div class="hot-page">
    <div class="hot-container">
      <!-- 头部标题 -->
      <div class="hot-header">
        <h1 class="hot-title">知乎热榜</h1>
        <p class="hot-subtitle">发现热门话题</p>
      </div>

      <!-- 加载状态 -->
      <div v-if="loading" class="loading-container">
        <div class="loading-spinner"></div>
        <p>加载中...</p>
      </div>

      <!-- 热榜列表 -->
      <div v-else class="hot-list">
        <div
          v-for="item in hotList"
          :key="item.id"
          class="hot-item"
          @click="handleQuestionClick(item.id)"
        >
          <!-- 排名 -->
          <div class="ranking" :class="{ 'top-three': item.ranking <= 3 }">
            {{ item.ranking }}
          </div>

          <!-- 内容区域 -->
          <div class="content">
            <!-- 标题和描述 -->
            <div class="text-content">
              <h2 class="question-title">
                {{ item.title }}
                <span v-if="item.isNew" class="badge-new">新</span>
              </h2>
              <p v-if="item.description" class="question-description">
                {{ item.description }}
              </p>
            </div>

            <!-- 热度值 -->
            <div class="heat-info">
              <svg class="heat-icon" viewBox="0 0 24 24" fill="currentColor">
                <path d="M13.5.67s.74 2.65.74 4.8c0 2.06-1.35 3.73-3.41 3.73-2.07 0-3.63-1.67-3.63-3.73l.03-.36C5.21 7.51 4 10.62 4 14c0 4.42 3.58 8 8 8s8-3.58 8-8C20 8.61 17.41 3.8 13.5.67zM11.71 19c-1.78 0-3.22-1.4-3.22-3.14 0-1.62 1.05-2.76 2.81-3.12 1.77-.36 3.6-1.21 4.62-2.58.39 1.29.59 2.65.59 4.04 0 2.65-2.15 4.8-4.8 4.8z"/>
              </svg>
              <span class="heat-text">{{ formatHeat(item.heat) }}</span>
            </div>
          </div>

          <!-- 封面图（如果有） -->
          <div v-if="item.imageUrl" class="cover-image">
            <img :src="item.imageUrl" :alt="item.title" />
          </div>

          <!-- 分享按钮 -->
          <button class="share-btn" @click="handleShare(item, $event)" title="分享">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z"/>
            </svg>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.hot-page {
  min-height: calc(100vh - 60px);
  background-color: #f6f6f6;
  padding: 20px 0;
}

.hot-container {
  max-width: 1000px;
  margin: 0 auto;
  padding: 0 20px;
}

/* 头部 */
.hot-header {
  background: linear-gradient(135deg, #0084ff 0%, #0066cc 100%);
  color: white;
  padding: 40px 30px;
  border-radius: 8px;
  margin-bottom: 20px;
  text-align: center;
}

.hot-title {
  font-size: 32px;
  font-weight: 600;
  margin: 0 0 10px 0;
}

.hot-subtitle {
  font-size: 16px;
  margin: 0;
  opacity: 0.9;
}

/* 加载状态 */
.loading-container {
  text-align: center;
  padding: 60px 20px;
  color: #8590a6;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  margin: 0 auto 20px;
  border: 3px solid #f0f0f0;
  border-top-color: #0084ff;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* 热榜列表 */
.hot-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.hot-item {
  background: white;
  border-radius: 8px;
  padding: 20px;
  display: flex;
  align-items: flex-start;
  gap: 16px;
  cursor: pointer;
  transition: all 0.2s;
  position: relative;
}

.hot-item:hover {
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  transform: translateY(-2px);
}

/* 排名 */
.ranking {
  flex-shrink: 0;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  font-weight: 600;
  color: #8590a6;
  background-color: #f6f6f6;
  border-radius: 4px;
}

.ranking.top-three {
  background: linear-gradient(135deg, #ff6b6b 0%, #ff5252 100%);
  color: white;
  font-size: 20px;
}

/* 内容区域 */
.content {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.text-content {
  flex: 1;
}

.question-title {
  font-size: 18px;
  font-weight: 500;
  line-height: 1.6;
  color: #1a1a1a;
  margin: 0 0 8px 0;
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.badge-new {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  background-color: #ff6b6b;
  color: white;
  font-size: 12px;
  font-weight: 500;
  border-radius: 4px;
}

.question-description {
  font-size: 14px;
  line-height: 1.6;
  color: #646464;
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* 热度信息 */
.heat-info {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #ff6b6b;
  font-size: 14px;
  font-weight: 500;
}

.heat-icon {
  width: 16px;
  height: 16px;
}

.heat-text {
  color: #ff6b6b;
}

/* 封面图 */
.cover-image {
  flex-shrink: 0;
  width: 120px;
  height: 80px;
  border-radius: 6px;
  overflow: hidden;
  background-color: #f6f6f6;
}

.cover-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* 分享按钮 */
.share-btn {
  position: absolute;
  top: 20px;
  right: 20px;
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

.share-btn:hover {
  background-color: #f6f6f6;
  color: #0084ff;
}

.share-btn svg {
  width: 18px;
  height: 18px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .hot-header {
    padding: 30px 20px;
  }

  .hot-title {
    font-size: 24px;
  }

  .hot-subtitle {
    font-size: 14px;
  }

  .hot-item {
    padding: 16px;
    gap: 12px;
  }

  .ranking {
    width: 32px;
    height: 32px;
    font-size: 16px;
  }

  .question-title {
    font-size: 16px;
  }

  .cover-image {
    width: 100px;
    height: 67px;
  }

  .share-btn {
    width: 28px;
    height: 28px;
  }

  .share-btn svg {
    width: 16px;
    height: 16px;
  }
}

@media (max-width: 480px) {
  .hot-container {
    padding: 0 12px;
  }

  .hot-item {
    flex-wrap: wrap;
  }

  .content {
    order: 2;
    width: 100%;
  }

  .cover-image {
    order: 3;
    width: 100%;
    height: 200px;
  }
}
</style>
