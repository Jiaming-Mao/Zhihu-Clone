<template>
  <div class="home-page">
    <div class="container">
      <div class="feed-container">
        <!-- 主内容区 -->
        <div class="feed-main">
          <!-- 想法输入卡片 -->
          <div class="moment-input-card card">
            <div class="moment-input-header">
              <div class="moment-avatar"></div>
              <div class="moment-input" @click="showToast">
                分享此刻的想法...
              </div>
            </div>
          </div>

          <!-- Feed标签页 -->
          <div class="feed-tabs card">
            <button
              class="feed-tab"
              :class="{ active: activeTab === 'recommend' }"
              @click="switchTab('recommend')"
            >
              推荐
            </button>
            <button
              class="feed-tab"
              :class="{ active: activeTab === 'follow' }"
              @click="switchTab('follow')"
            >
              关注
            </button>
            <button
              class="feed-tab"
              :class="{ active: activeTab === 'hot' }"
              @click="switchTab('hot')"
            >
              热榜
            </button>
          </div>

          <!-- Feed列表 -->
          <div class="feed-list">
            <!-- 加载中 -->
            <SkeletonLoading v-if="isLoading" type="feed" :count="3" />

            <!-- 内容列表 -->
            <template v-else>
              <div v-if="feedItems.length > 0">
              <div v-for="item in feedItems" :key="item.id" class="feed-card card">
              <div class="feed-header">
                <div class="author-avatar" :style="{ backgroundImage: `url(${getAuthorAvatar(item)})` }"></div>
                <div class="author-info">
                  <div class="author-name">{{ getAuthorName(item) }}</div>
                  <div class="author-desc">{{ getAuthorDescription(item) }}</div>
                </div>
                <button
                  class="btn btn-outline"
                  :class="{ following: isAuthorFollowed(item) }"
                  @click="handleFollowAuthor(item)"
                >
                  {{ isAuthorFollowed(item) ? '已关注' : '关注' }}
                </button>
              </div>

              <h3 class="feed-title" @click="goToQuestion(item.id)">
                {{ item.title }}
              </h3>
              <p class="feed-content">{{ getQuestionExcerpt(item) }}</p>

              <!-- 图片(如果有) -->
              <div v-if="item.image" class="feed-image">
                <img :src="item.image" :alt="item.title" @click="goToQuestion(item.id)" />
              </div>

              <div class="feed-footer">
                <button
                  class="action-btn"
                  :class="{ active: isLiked(item.id) }"
                  @click="handleLike(item)"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z"/>
                  </svg>
                  <span>{{ formatNumber(getAgreeCount(item)) }} 赞同</span>
                </button>
                <button class="action-btn" @click="goToQuestion(item.id)">
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/>
                  </svg>
                  <span>{{ formatNumber(getAnswerCount(item)) }} 条回答</span>
                </button>
                <button class="action-btn" @click="handleShare(item)">
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z"/>
                  </svg>
                  <span>分享</span>
                </button>
                <button
                  class="action-btn"
                  :class="{ active: isCollected(item.id) }"
                  @click="handleCollect(item)"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17 3H7c-1.1 0-2 .9-2 2v16l7-3 7 3V5c0-1.1-.9-2-2-2z"/>
                  </svg>
                  <span>收藏</span>
                </button>
              </div>
            </div>

            <!-- 加载更多 -->
            <div v-if="isLoadingMore" style="margin-top: 20px;">
              <SkeletonLoading type="feed" :count="1" />
            </div>
          </div>

          <!-- 空状态 -->
          <EmptyState
            v-else
            type="no-data"
            title="暂无内容"
            description="当前没有推荐内容，试试切换到其他标签页"
            action-text="刷新"
            @action="handleRefresh"
          />
        </template>
      </div>
    </div>

        <!-- 侧边栏 -->
        <aside class="feed-sidebar">
          <!-- 创作中心 -->
          <div class="sidebar-card card">
            <h3 class="sidebar-title">创作中心</h3>
            <div class="stats">
              <div class="stat-item">
                <div class="stat-value">13</div>
                <div class="stat-label">今日阅读</div>
              </div>
              <div class="stat-item">
                <div class="stat-value">0</div>
                <div class="stat-label">今日赞同</div>
              </div>
            </div>
            <div class="links">
              <a href="#">草稿箱(14)</a>
              <a href="#">等你来答</a>
              <a href="#">进入创作中心</a>
            </div>
          </div>

          <!-- 推荐关注 -->
          <div class="sidebar-card card">
            <h3 class="sidebar-title">推荐关注</h3>
            <div v-if="recommendedUsers.length > 0" class="user-list">
              <div v-for="user in recommendedUsers" :key="user.id" class="user-item">
                <div class="user-avatar" :style="{ backgroundImage: `url(${user.avatar})` }"></div>
                <div class="user-info">
                  <div class="user-name">{{ user.name }}</div>
                  <div class="user-tag">{{ user.tagline }}</div>
                </div>
                <button
                  class="btn btn-outline btn-sm"
                  :class="{ following: user.isFollowing }"
                  @click="handleFollowUser(user)"
                >
                  {{ user.isFollowing ? '已关注' : '关注' }}
                </button>
              </div>
            </div>
            <div v-else class="user-empty">暂无可推荐的用户</div>
          </div>
        </aside>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, inject, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useFeedStore } from '@/stores/feed'
import { useUserStore } from '@/stores/user'
import SkeletonLoading from '@/components/SkeletonLoading.vue'
import EmptyState from '@/components/EmptyState.vue'
import * as usersApi from '@/api/users'

const router = useRouter()
const toast = inject('toast')
const openShareModal = inject('openShareModal')
const feedStore = useFeedStore()
const userStore = useUserStore()
const { user: currentUser } = storeToRefs(userStore)

// 当前激活的标签页
const activeTab = ref('recommend')

// 加载状态
const isLoading = ref(false)
const isLoadingMore = ref(false)

// 用户互动状态
const userInteractions = ref({})

// 根据当前标签页获取Feed数据
const feedItems = computed(() => {
  if (activeTab.value === 'recommend') {
    return feedStore.recommendFeed
  } else if (activeTab.value === 'following') {
    return feedStore.followingFeed
  } else {
    return []
  }
})

// 加载Feed数据
const loadFeed = async (refresh = false) => {
  if (isLoading.value || isLoadingMore.value) return

  try {
    if (refresh) {
      isLoading.value = true
    } else {
      isLoadingMore.value = true
    }

    const offset = refresh ? 0 : feedItems.value.length

    if (activeTab.value === 'recommend') {
      await feedStore.loadRecommendFeed(offset)
    } else if (activeTab.value === 'following') {
      await feedStore.loadFollowingFeed(offset)
    }
  } catch (error) {
    console.error('加载Feed失败:', error)
    toast?.error('加载失败，请重试')
  } finally {
    isLoading.value = false
    isLoadingMore.value = false
  }
}

// 切换标签页
const handleTabChange = async (tab) => {
  if (activeTab.value === tab) return
  activeTab.value = tab
  await loadFeed(true)
}

// 推荐用户（基于当前 Feed 作者）
const recommendedUsers = ref([])

const refreshRecommendedUsers = () => {
  const uniqueAuthors = new Map()
  const currentUserId = currentUser.value?.id

  feedItems.value.forEach((item) => {
    const info = getAuthorInfo(item)
    if (!info.id || uniqueAuthors.has(info.id)) {
      return
    }
    if (info.id === currentUserId) {
      return
    }
    uniqueAuthors.set(info.id, {
      id: info.id,
      name: info.name,
      tagline: info.bio,
      avatar: info.avatar,
      isFollowing: false
    })
  })

  recommendedUsers.value = Array.from(uniqueAuthors.values()).slice(0, 4)
}

// 切换标签页
const switchTab = async (tab) => {
  if (tab === 'hot') {
    router.push({ name: 'hot' })
  } else {
    await handleTabChange(tab)
  }
}

// 格式化数字
const formatNumber = (num = 0) => {
  const value = Number(num) || 0
  if (value >= 10000) {
    return (value / 10000).toFixed(1) + 'w'
  }
  return value
}

const ensureInteractionRecord = (itemId) => {
  if (!userInteractions.value[itemId]) {
    userInteractions.value[itemId] = { liked: false, collected: false, followed: false }
  }
  return userInteractions.value[itemId]
}

const ensureNumericField = (target, field) => {
  if (typeof target[field] !== 'number') {
    const parsed = Number(target[field])
    target[field] = Number.isNaN(parsed) ? 0 : parsed
  }
}

const getAgreeCount = (item) => {
  ensureNumericField(item, 'agreeCount')
  return item.agreeCount
}

const getAnswerCount = (item) => {
  ensureNumericField(item, 'answerCount')
  return item.answerCount
}

// 点赞
const handleLike = (item) => {
  const interaction = ensureInteractionRecord(item.id)
  interaction.liked = !interaction.liked

  const current = getAgreeCount(item)
  const delta = interaction.liked ? 1 : -1
  item.agreeCount = Math.max(0, current + delta)

  if (interaction.liked) {
    toast?.success('已赞同')
  } else {
    toast?.info('已取消赞同')
  }
}

// 收藏
const handleCollect = (item) => {
  const interaction = ensureInteractionRecord(item.id)
  interaction.collected = !interaction.collected

  ensureNumericField(item, 'collects')
  const delta = interaction.collected ? 1 : -1
  item.collects = Math.max(0, item.collects + delta)

  if (interaction.collected) {
    toast?.success('已收藏')
  } else {
    toast?.info('已取消收藏')
  }
}

// 跳转到问题详情
const goToQuestion = (questionId) => {
  router.push({ name: 'question', params: { id: questionId } })
}

const DEFAULT_AVATAR = 'https://static.zhihu.com/heifetz/assets/default_avatar.png'

const getAuthorInfo = (item) => {
  if (!item) {
    return {
      id: null,
      name: '知乎用户',
      avatar: DEFAULT_AVATAR,
      bio: '暂无简介'
    }
  }

  const rawAuthor = item.author

  if (rawAuthor && typeof rawAuthor === 'object') {
    return {
      id: rawAuthor.id || rawAuthor.userId || null,
      name: rawAuthor.displayName || rawAuthor.name || '知乎用户',
      avatar: rawAuthor.avatarUrl || item.authorAvatar || DEFAULT_AVATAR,
      bio: rawAuthor.bio || item.description || '暂无简介'
    }
  }

  const fallbackName = typeof rawAuthor === 'string' ? rawAuthor : item.authorName

  return {
    id: item.authorId || null,
    name: fallbackName || '知乎用户',
    avatar: item.authorAvatar || DEFAULT_AVATAR,
    bio: item.description || '暂无简介'
  }
}

const getAuthorName = (item) => getAuthorInfo(item).name
const getAuthorAvatar = (item) => getAuthorInfo(item).avatar
const getAuthorDescription = (item) => getAuthorInfo(item).bio

const getQuestionExcerpt = (item) => {
  const text = item.excerpt || item.body || item.content || ''
  if (!text) {
    return '提问者暂未提供描述'
  }
  return text.length > 120 ? `${text.slice(0, 120)}...` : text
}

const isCurrentUserAuthor = (item) => {
  const { id, name } = getAuthorInfo(item)
  const loggedInUser = currentUser.value

  if (!loggedInUser) {
    return false
  }

  if (id && loggedInUser.id) {
    return id === loggedInUser.id
  }

  const currentName = loggedInUser.displayName || loggedInUser.name
  if (currentName && name) {
    return currentName === name
  }

  return false
}

const isAuthorFollowed = (item) => {
  return ensureInteractionRecord(item.id).followed
}

watch(feedItems, () => {
  refreshRecommendedUsers()
}, { deep: true, immediate: true })

watch(currentUser, () => {
  refreshRecommendedUsers()
})

// 关注作者
const handleFollowAuthor = async (item) => {
  if (isCurrentUserAuthor(item)) {
    toast?.info('不能关注自己')
    return
  }

  const { id, name } = getAuthorInfo(item)
  if (!id) {
    toast?.error('无法获取作者信息')
    return
  }

  const interaction = ensureInteractionRecord(item.id)

  try {
    if (interaction.followed) {
      await usersApi.unfollowUser(id)
      interaction.followed = false
      toast?.info(`已取消关注 ${name}`)
    } else {
      await usersApi.followUser(id)
      interaction.followed = true
      toast?.success(`已关注 ${name}`)
    }
  } catch (error) {
    console.error('关注作者失败:', error)
    toast?.error(error.message || '操作失败，请重试')
  }

  console.log('关注作者:', { id, name, followed: interaction.followed })
}

// 关注推荐用户
const handleFollowUser = async (user) => {
  if (!user.id) {
    toast?.error('无法获取用户信息')
    return
  }

  try {
    if (user.isFollowing) {
      await usersApi.unfollowUser(user.id)
      user.isFollowing = false
      toast?.info(`已取消关注 ${user.name}`)
    } else {
      await usersApi.followUser(user.id)
      user.isFollowing = true
      toast?.success(`已关注 ${user.name}`)
    }
  } catch (error) {
    console.error('关注用户失败:', error)
    toast?.error(error.message || '操作失败，请重试')
  }
}

// 分享
const handleShare = (item) => {
  openShareModal?.({
    title: item.title,
    description: getQuestionExcerpt(item),
    targetType: 'question',
    targetId: item.id
  })
}

// 打开想法编辑器 (通过事件发射)
const showToast = () => {
  toast?.info('请点击顶部导航栏的"创作"按钮，然后选择"发想法"')
}

// 刷新
const handleRefresh = async () => {
  isLoading.value = true
  await new Promise(resolve => setTimeout(resolve, 800))
  isLoading.value = false
  toast?.success('刷新成功')
}

// 检查是否已点赞
const isLiked = (itemId) => {
  return ensureInteractionRecord(itemId).liked
}

// 检查是否已收藏
const isCollected = (itemId) => {
  return ensureInteractionRecord(itemId).collected
}

// 初始加载
onMounted(async () => {
  await loadFeed(true)
})
</script>

<style scoped>
.home-page {
  min-height: calc(100vh - 60px);
  background: #f6f6f6;
}

.container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 20px;
}

.feed-container {
  display: flex;
  gap: 20px;
}

.feed-main {
  flex: 1;
  max-width: 700px;
}

.feed-sidebar {
  width: 300px;
  flex-shrink: 0;
}

.card {
  background: white;
  border-radius: 4px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

/* 想法输入卡片 */
.moment-input-card {
  padding: 16px;
  margin-bottom: 16px;
}

.moment-input-header {
  display: flex;
  align-items: center;
  gap: 12px;
}

.moment-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.moment-input {
  flex: 1;
  padding: 10px 16px;
  border: 1px solid #e1e4e8;
  border-radius: 4px;
  color: #8590a6;
  cursor: pointer;
  transition: all 0.2s;
}

.moment-input:hover {
  border-color: #0066ff;
  background: #f7f8fa;
}

/* Feed标签 */
.feed-tabs {
  display: flex;
  gap: 24px;
  padding: 16px 20px;
  margin-bottom: 16px;
}

.feed-tab {
  background: none;
  border: none;
  color: #646464;
  font-size: 15px;
  cursor: pointer;
  padding: 8px 0;
  position: relative;
}

.feed-tab:hover {
  color: #1a1a1a;
}

.feed-tab.active {
  color: #0066ff;
  font-weight: 500;
}

.feed-tab.active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: #0066ff;
}

/* Feed卡片 */
.feed-card {
  padding: 20px;
  margin-bottom: 16px;
}

.feed-header {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 16px;
}

.author-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: linear-gradient(135deg, #ff6b6b 0%, #ff8787 100%);
  background-size: cover;
  background-position: center;
}

.author-info {
  flex: 1;
}

.author-name {
  font-weight: 500;
  margin-bottom: 4px;
  color: #1a1a1a;
}

.author-desc {
  font-size: 13px;
  color: #8590a6;
}

.feed-title {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 12px;
  color: #1a1a1a;
  cursor: pointer;
  transition: color 0.2s;
}

.feed-title:hover {
  color: #0066ff;
}

.feed-content {
  color: #1a1a1a;
  line-height: 1.8;
  margin-bottom: 16px;
}

.feed-image {
  margin-bottom: 16px;
  border-radius: 6px;
  overflow: hidden;
  cursor: pointer;
}

.feed-image img {
  width: 100%;
  display: block;
  transition: transform 0.2s;
}

.feed-image:hover img {
  transform: scale(1.02);
}

.feed-footer {
  display: flex;
  gap: 16px;
  padding-top: 12px;
  border-top: 1px solid #f0f0f0;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  background: none;
  border: none;
  color: #8590a6;
  font-size: 14px;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 4px;
  transition: all 0.2s;
}

.action-btn:hover {
  background: #f0f2f5;
  color: #1a1a1a;
}

.action-btn.active {
  color: #0066ff;
}

.action-btn svg {
  width: 16px;
  height: 16px;
}

/* 侧边栏 */
.sidebar-card {
  padding: 20px;
  margin-bottom: 16px;
}

.sidebar-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 16px;
}

.stats {
  display: flex;
  justify-content: space-around;
  margin-bottom: 16px;
  padding-bottom: 16px;
  border-bottom: 1px solid #f0f0f0;
}

.stat-item {
  text-align: center;
}

.stat-value {
  font-size: 20px;
  font-weight: 600;
  color: #1a1a1a;
}

.stat-label {
  font-size: 13px;
  color: #8590a6;
  margin-top: 4px;
}

.links {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.links a {
  color: #0066ff;
  font-size: 14px;
  text-decoration: none;
}

.links a:hover {
  text-decoration: underline;
}

.user-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.user-item {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
  background-size: cover;
  background-position: center;
}

.user-info {
  flex: 1;
  min-width: 0;
}

.user-name {
  font-weight: 500;
  font-size: 14px;
}

.user-tag {
  font-size: 13px;
  color: #8590a6;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.btn-sm {
  padding: 4px 12px;
  font-size: 13px;
}

.btn-outline.following {
  background-color: #f6f6f6;
  color: #646464;
  border-color: #e1e4e8;
  cursor: default;
}

.btn-outline.following:hover {
  background-color: #f6f6f6;
  color: #646464;
  border-color: #e1e4e8;
}

.user-empty {
  text-align: center;
  color: #8590a6;
  font-size: 13px;
}

@media (max-width: 1024px) {
  .feed-container {
    flex-direction: column;
  }

  .feed-main {
    max-width: 100%;
  }

  .feed-sidebar {
    width: 100%;
  }
}
</style>
