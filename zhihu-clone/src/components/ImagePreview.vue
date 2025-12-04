<template>
  <Teleport to="body">
    <Transition name="preview">
      <div v-if="visible" class="image-preview-overlay" @click.self="handleClose">
        <div class="image-preview-container">
          <!-- 关闭按钮 -->
          <button class="preview-close-btn" @click="handleClose" title="关闭 (ESC)">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
            </svg>
          </button>

          <!-- 图片计数 -->
          <div v-if="images.length > 1" class="preview-counter">
            {{ currentIndex + 1 }} / {{ images.length }}
          </div>

          <!-- 主图片 -->
          <div class="preview-image-wrapper">
            <img
              ref="imageRef"
              :src="currentImage"
              :alt="`图片 ${currentIndex + 1}`"
              class="preview-image"
              :style="imageStyle"
              @click.stop
              @mousedown="handleMouseDown"
            />
          </div>

          <!-- 导航按钮 -->
          <button
            v-if="images.length > 1 && currentIndex > 0"
            class="preview-nav-btn preview-prev-btn"
            @click="handlePrev"
            title="上一张 (←)"
          >
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z"/>
            </svg>
          </button>

          <button
            v-if="images.length > 1 && currentIndex < images.length - 1"
            class="preview-nav-btn preview-next-btn"
            @click="handleNext"
            title="下一张 (→)"
          >
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/>
            </svg>
          </button>

          <!-- 工具栏 -->
          <div class="preview-toolbar">
            <button class="toolbar-btn" @click="handleZoomIn" title="放大 (+)">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/><path d="M12 10h-2v2H9v-2H7V9h2V7h1v2h2v1z"/>
              </svg>
            </button>
            <button class="toolbar-btn" @click="handleZoomOut" title="缩小 (-)">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14zM7 9h5v1H7z"/>
              </svg>
            </button>
            <button class="toolbar-btn" @click="handleReset" title="重置">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 5V1L7 6l5 5V7c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6H4c0 4.42 3.58 8 8 8s8-3.58 8-8-3.58-8-8-8z"/>
              </svg>
            </button>
            <button class="toolbar-btn" @click="handleRotate" title="旋转">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M15.55 5.55L11 1v3.07C7.06 4.56 4 7.92 4 12s3.05 7.44 7 7.93v-2.02c-2.84-.48-5-2.94-5-5.91s2.16-5.43 5-5.91V10l4.55-4.45zM19.93 11c-.17-1.39-.72-2.73-1.62-3.89l-1.42 1.42c.54.75.88 1.6 1.02 2.47h2.02zM13 17.9v2.02c1.39-.17 2.74-.71 3.9-1.61l-1.44-1.44c-.75.54-1.59.89-2.46 1.03zm3.89-2.42l1.42 1.41c.9-1.16 1.45-2.5 1.62-3.89h-2.02c-.14.87-.48 1.72-1.02 2.48z"/>
              </svg>
            </button>
            <button class="toolbar-btn" @click="handleDownload" title="下载">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M19 12v7H5v-7H3v7c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2v-7h-2zm-6 .67l2.59-2.58L17 11.5l-5 5-5-5 1.41-1.41L11 12.67V3h2z"/>
              </svg>
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  images: {
    type: Array,
    required: true,
    default: () => []
  },
  initialIndex: {
    type: Number,
    default: 0
  }
})

const emit = defineEmits(['update:visible', 'change'])

// 当前图片索引
const currentIndex = ref(props.initialIndex)

// 图片缩放和旋转
const scale = ref(1)
const rotate = ref(0)
const translateX = ref(0)
const translateY = ref(0)

// 图片引用
const imageRef = ref(null)

// 拖拽状态
const isDragging = ref(false)
const dragStartX = ref(0)
const dragStartY = ref(0)

// 当前图片URL
const currentImage = computed(() => {
  return props.images[currentIndex.value] || ''
})

// 图片样式
const imageStyle = computed(() => {
  return {
    transform: `translate(${translateX.value}px, ${translateY.value}px) scale(${scale.value}) rotate(${rotate.value}deg)`,
    transition: isDragging.value ? 'none' : 'transform 0.3s ease'
  }
})

// 上一张
const handlePrev = () => {
  if (currentIndex.value > 0) {
    currentIndex.value--
    resetTransform()
    emit('change', currentIndex.value)
  }
}

// 下一张
const handleNext = () => {
  if (currentIndex.value < props.images.length - 1) {
    currentIndex.value++
    resetTransform()
    emit('change', currentIndex.value)
  }
}

// 放大
const handleZoomIn = () => {
  scale.value = Math.min(scale.value + 0.2, 3)
}

// 缩小
const handleZoomOut = () => {
  scale.value = Math.max(scale.value - 0.2, 0.5)
}

// 旋转
const handleRotate = () => {
  rotate.value = (rotate.value + 90) % 360
}

// 重置
const handleReset = () => {
  resetTransform()
}

// 下载
const handleDownload = () => {
  const link = document.createElement('a')
  link.href = currentImage.value
  link.download = `image-${currentIndex.value + 1}`
  link.click()
}

// 关闭
const handleClose = () => {
  emit('update:visible', false)
}

// 重置变换
const resetTransform = () => {
  scale.value = 1
  rotate.value = 0
  translateX.value = 0
  translateY.value = 0
}

// 鼠标按下
const handleMouseDown = (e) => {
  if (scale.value > 1) {
    isDragging.value = true
    dragStartX.value = e.clientX - translateX.value
    dragStartY.value = e.clientY - translateY.value
    e.preventDefault()
  }
}

// 鼠标移动
const handleMouseMove = (e) => {
  if (isDragging.value) {
    translateX.value = e.clientX - dragStartX.value
    translateY.value = e.clientY - dragStartY.value
  }
}

// 鼠标释放
const handleMouseUp = () => {
  isDragging.value = false
}

// 键盘事件
const handleKeyDown = (e) => {
  if (!props.visible) return

  switch (e.key) {
    case 'Escape':
      handleClose()
      break
    case 'ArrowLeft':
      handlePrev()
      break
    case 'ArrowRight':
      handleNext()
      break
    case '+':
    case '=':
      handleZoomIn()
      break
    case '-':
    case '_':
      handleZoomOut()
      break
  }
}

// 滚轮缩放
const handleWheel = (e) => {
  if (!props.visible) return
  e.preventDefault()

  if (e.deltaY < 0) {
    handleZoomIn()
  } else {
    handleZoomOut()
  }
}

// 监听visible变化
watch(() => props.visible, (newVal) => {
  if (newVal) {
    currentIndex.value = props.initialIndex
    resetTransform()
    document.body.style.overflow = 'hidden'
  } else {
    document.body.style.overflow = ''
  }
})

// 监听索引变化
watch(() => props.initialIndex, (newVal) => {
  currentIndex.value = newVal
})

onMounted(() => {
  document.addEventListener('keydown', handleKeyDown)
  document.addEventListener('mousemove', handleMouseMove)
  document.addEventListener('mouseup', handleMouseUp)
  document.addEventListener('wheel', handleWheel, { passive: false })
})

onUnmounted(() => {
  document.removeEventListener('keydown', handleKeyDown)
  document.removeEventListener('mousemove', handleMouseMove)
  document.removeEventListener('mouseup', handleMouseUp)
  document.removeEventListener('wheel', handleWheel)
  document.body.style.overflow = ''
})
</script>

<style scoped>
.image-preview-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.95);
  z-index: 10000;
  display: flex;
  align-items: center;
  justify-content: center;
}

.image-preview-container {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* 关闭按钮 */
.preview-close-btn {
  position: absolute;
  top: 20px;
  right: 20px;
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.1);
  border: none;
  border-radius: 50%;
  color: white;
  cursor: pointer;
  transition: all 0.2s;
  z-index: 10;
}

.preview-close-btn:hover {
  background: rgba(255, 255, 255, 0.2);
  transform: scale(1.1);
}

.preview-close-btn svg {
  width: 24px;
  height: 24px;
}

/* 图片计数 */
.preview-counter {
  position: absolute;
  top: 24px;
  left: 50%;
  transform: translateX(-50%);
  padding: 8px 16px;
  background: rgba(0, 0, 0, 0.6);
  color: white;
  border-radius: 20px;
  font-size: 14px;
  z-index: 10;
}

/* 图片容器 */
.preview-image-wrapper {
  max-width: 90vw;
  max-height: 90vh;
  display: flex;
  align-items: center;
  justify-content: center;
}

.preview-image {
  max-width: 100%;
  max-height: 90vh;
  object-fit: contain;
  user-select: none;
  -webkit-user-drag: none;
}

/* 导航按钮 */
.preview-nav-btn {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 56px;
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.1);
  border: none;
  border-radius: 50%;
  color: white;
  cursor: pointer;
  transition: all 0.2s;
  z-index: 10;
}

.preview-nav-btn:hover {
  background: rgba(255, 255, 255, 0.2);
  transform: translateY(-50%) scale(1.1);
}

.preview-nav-btn svg {
  width: 32px;
  height: 32px;
}

.preview-prev-btn {
  left: 20px;
}

.preview-next-btn {
  right: 20px;
}

/* 工具栏 */
.preview-toolbar {
  position: absolute;
  bottom: 32px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 8px;
  padding: 8px;
  background: rgba(0, 0, 0, 0.6);
  border-radius: 28px;
  z-index: 10;
}

.toolbar-btn {
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: none;
  border-radius: 50%;
  color: white;
  cursor: pointer;
  transition: all 0.2s;
}

.toolbar-btn:hover {
  background: rgba(255, 255, 255, 0.2);
  transform: scale(1.1);
}

.toolbar-btn svg {
  width: 24px;
  height: 24px;
}

/* 过渡动画 */
.preview-enter-active,
.preview-leave-active {
  transition: opacity 0.3s ease;
}

.preview-enter-from,
.preview-leave-to {
  opacity: 0;
}

@media (max-width: 768px) {
  .preview-close-btn,
  .preview-nav-btn,
  .toolbar-btn {
    width: 40px;
    height: 40px;
  }

  .preview-nav-btn svg {
    width: 24px;
    height: 24px;
  }

  .toolbar-btn svg {
    width: 20px;
    height: 20px;
  }

  .preview-toolbar {
    bottom: 20px;
  }

  .preview-counter {
    top: 16px;
    font-size: 12px;
  }
}
</style>
