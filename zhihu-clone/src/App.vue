<template>
  <div id="app" class="app-container">
    <!-- 导航栏 -->
    <AppHeader @open-moment-editor="handleOpenMomentEditor" />

    <!-- 主内容区 -->
    <main class="app-main">
      <RouterView />
    </main>

    <!-- 底部 -->
    <AppFooter />

    <!-- 返回顶部按钮 -->
    <BackToTop />

    <!-- 想法编辑器 -->
    <MomentEditor
      v-model:visible="isMomentEditorVisible"
      @published="handleMomentPublished"
    />

    <!-- 图片预览 -->
    <ImagePreview
      v-model:visible="isImagePreviewVisible"
      :images="previewImages"
      :initial-index="previewInitialIndex"
    />

    <!-- 分享弹窗 -->
    <ShareModal
      v-model:visible="isShareModalVisible"
      :title="shareData.title"
      :description="shareData.description"
      :url="shareData.url"
      :target-type="shareData.targetType"
      :target-id="shareData.targetId"
      @shared="handleShared"
    />

    <!-- Toast 通知 -->
    <Toast ref="toastRef" />
  </div>
</template>

<script setup>
import { ref, onMounted, provide } from 'vue'
import AppHeader from '@/components/AppHeader.vue'
import AppFooter from '@/components/AppFooter.vue'
import BackToTop from '@/components/BackToTop.vue'
import MomentEditor from '@/components/MomentEditor.vue'
import ImagePreview from '@/components/ImagePreview.vue'
import ShareModal from '@/components/ShareModal.vue'
import Toast from '@/components/Toast.vue'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()

// Toast 引用
const toastRef = ref(null)

// 想法编辑器状态
const isMomentEditorVisible = ref(false)

// 图片预览状态
const isImagePreviewVisible = ref(false)
const previewImages = ref([])
const previewInitialIndex = ref(0)

// 打开想法编辑器
const handleOpenMomentEditor = () => {
  isMomentEditorVisible.value = true
}

// 想法发布成功
const handleMomentPublished = (moment) => {
  console.log('想法已发布:', moment)
  showToast.success('想法发布成功！')
  // TODO: 可以在这里刷新Feed流
}

// 打开图片预览
const openImagePreview = (images, initialIndex = 0) => {
  previewImages.value = Array.isArray(images) ? images : [images]
  previewInitialIndex.value = initialIndex
  isImagePreviewVisible.value = true
}

// 提供图片预览方法给所有子组件
provide('openImagePreview', openImagePreview)

// 提供 Toast 方法给所有子组件
const showToast = {
  success: (message, title, duration) => toastRef.value?.success(message, title, duration),
  error: (message, title, duration) => toastRef.value?.error(message, title, duration),
  warning: (message, title, duration) => toastRef.value?.warning(message, title, duration),
  info: (message, title, duration) => toastRef.value?.info(message, title, duration)
}
provide('toast', showToast)

// 分享弹窗状态
const isShareModalVisible = ref(false)
const shareData = ref({
  title: '',
  description: '',
  url: '',
  targetType: '',
  targetId: ''
})

// 打开分享弹窗
const openShareModal = (data) => {
  shareData.value = {
    title: data.title || '',
    description: data.description || '',
    url: data.url || '',
    targetType: data.targetType || '',
    targetId: data.targetId || ''
  }
  isShareModalVisible.value = true
}

// 提供分享方法给所有子组件
provide('openShareModal', openShareModal)

// 分享成功回调
const handleShared = (platform) => {
  console.log('分享成功:', platform)
  showToast.success('分享成功！')
  // TODO: 可以在这里记录分析数据
}

onMounted(async () => {
  // 初始化用户状态
  try {
    await userStore.checkAuth()
  } catch (error) {
    console.error('Failed to check auth:', error)
  }
})
</script>

<style scoped>
.app-container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.app-main {
  flex: 1;
  padding-top: 60px; /* Header height */
}
</style>
