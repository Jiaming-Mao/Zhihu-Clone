<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="visible" class="moment-editor-overlay" @click.self="closeEditor">
        <div class="moment-editor-modal">
          <!-- 头部 -->
          <div class="editor-header">
            <h3 class="editor-title">分享想法</h3>
            <button class="close-btn" @click="closeEditor">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
              </svg>
            </button>
          </div>

          <!-- 编辑区 -->
          <div class="editor-body">
            <!-- 用户信息 -->
            <div class="editor-user">
              <div class="user-avatar" :style="{ backgroundImage: `url(${currentUser.avatar})` }"></div>
              <div class="user-info">
                <div class="user-name">{{ currentUser.name }}</div>
                <select v-model="moment.visibility" class="visibility-select">
                  <option value="public">公开</option>
                  <option value="followers">仅关注的人可见</option>
                  <option value="private">仅自己可见</option>
                </select>
              </div>
            </div>

            <!-- 内容输入 -->
            <div class="editor-content">
              <textarea
                ref="contentTextarea"
                v-model="moment.content"
                class="content-textarea"
                placeholder="分享此刻的想法..."
                rows="6"
                maxlength="1000"
                @input="handleContentInput"
                @keydown="handleKeydown"
              ></textarea>

              <!-- 字符计数 -->
              <div class="char-counter" :class="{ warning: moment.content.length > 900 }">
                {{ moment.content.length }}/1000
              </div>
            </div>

            <!-- 已上传的图片 -->
            <div v-if="moment.images.length > 0" class="uploaded-images">
              <div
                v-for="(image, index) in moment.images"
                :key="index"
                class="image-item"
              >
                <img :src="image.url" :alt="`图片 ${index + 1}`" />
                <button class="image-remove" @click="removeImage(index)">
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
                  </svg>
                </button>
              </div>
            </div>

            <!-- 视频预览 -->
            <div v-if="moment.video" class="uploaded-video">
              <video :src="moment.video.url" controls></video>
              <button class="video-remove" @click="removeVideo">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
                </svg>
              </button>
            </div>

            <!-- 工具栏 -->
            <div class="editor-toolbar">
              <div class="toolbar-left">
                <button
                  class="toolbar-btn"
                  :disabled="moment.video || moment.images.length >= 9"
                  @click="uploadImages"
                  title="添加图片（最多9张）"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/>
                  </svg>
                  <span>图片</span>
                  <span v-if="moment.images.length > 0" class="badge">{{ moment.images.length }}</span>
                </button>

                <button
                  class="toolbar-btn"
                  :disabled="moment.images.length > 0 || moment.video"
                  @click="uploadVideo"
                  title="添加视频"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z"/>
                  </svg>
                  <span>视频</span>
                </button>

                <button class="toolbar-btn" @click="insertMention" title="@提到">
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10h5v-2h-5c-4.34 0-8-3.66-8-8s3.66-8 8-8 8 3.66 8 8v1.43c0 .79-.71 1.57-1.5 1.57s-1.5-.78-1.5-1.57V12c0-2.76-2.24-5-5-5s-5 2.24-5 5 2.24 5 5 5c1.38 0 2.64-.56 3.54-1.47.65.89 1.77 1.47 2.96 1.47 1.97 0 3.5-1.6 3.5-3.57V12c0-5.52-4.48-10-10-10zm0 13c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3z"/>
                  </svg>
                  <span>@</span>
                </button>

                <button class="toolbar-btn" @click="insertHashtag" title="添加话题">
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M20 10V8h-4V4h-2v4h-4V4H8v4H4v2h4v4H4v2h4v4h2v-4h4v4h2v-4h4v-2h-4v-4h4zm-6 4h-4v-4h4v4z"/>
                  </svg>
                  <span>#</span>
                </button>
              </div>

              <div class="toolbar-right">
                <label class="sync-checkbox">
                  <input type="checkbox" v-model="moment.syncToCircle" />
                  <span>同步到圈子</span>
                </label>
              </div>
            </div>
          </div>

          <!-- 底部按钮 -->
          <div class="editor-footer">
            <button class="btn btn-cancel" @click="closeEditor">
              取消
            </button>
            <button
              class="btn btn-publish"
              :disabled="!canPublish"
              @click="publishMoment"
            >
              {{ publishing ? '发布中...' : '发布' }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { ref, computed, watch, nextTick } from 'vue'

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  initialType: {
    type: String, // 'text' | 'image' | 'video'
    default: 'text'
  }
})

const emit = defineEmits(['update:visible', 'published'])

// 当前用户
const currentUser = ref({
  id: 'user-1',
  name: 'mnn',
  avatar: 'https://picx.zhimg.com/v2-abed1a8c04700ba7d72b45195223e0ff_l.jpg'
})

// 想法数据
const moment = ref({
  content: '',
  images: [], // [{ url, file }]
  video: null, // { url, file }
  visibility: 'public', // 'public' | 'followers' | 'private'
  syncToCircle: false
})

// 发布状态
const publishing = ref(false)

// 内容输入框引用
const contentTextarea = ref(null)

// 是否可以发布
const canPublish = computed(() => {
  const hasContent = moment.value.content.trim().length >= 5
  const hasMedia = moment.value.images.length > 0 || moment.value.video
  return hasContent || hasMedia
})

// 关闭编辑器
const closeEditor = () => {
  if (moment.value.content || moment.value.images.length > 0 || moment.value.video) {
    if (confirm('内容尚未发布，确定要关闭吗？')) {
      resetMoment()
      emit('update:visible', false)
    }
  } else {
    resetMoment()
    emit('update:visible', false)
  }
}

// 重置想法数据
const resetMoment = () => {
  moment.value = {
    content: '',
    images: [],
    video: null,
    visibility: 'public',
    syncToCircle: false
  }
}

// 处理内容输入
const handleContentInput = () => {
  // 自动调整textarea高度
  if (contentTextarea.value) {
    contentTextarea.value.style.height = 'auto'
    contentTextarea.value.style.height = contentTextarea.value.scrollHeight + 'px'
  }
}

// 处理键盘事件
const handleKeydown = (e) => {
  // Ctrl/Cmd + Enter 发布
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
    e.preventDefault()
    if (canPublish.value) {
      publishMoment()
    }
  }

  // @ 触发提及
  if (e.key === '@') {
    // TODO: 显示用户搜索下拉框
    console.log('Trigger mention')
  }

  // # 触发话题
  if (e.key === '#') {
    // TODO: 显示话题搜索下拉框
    console.log('Trigger hashtag')
  }
}

// 上传图片
const uploadImages = () => {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = 'image/*'
  input.multiple = true

  input.onchange = async (e) => {
    const files = Array.from(e.target.files)
    const remainingSlots = 9 - moment.value.images.length

    if (files.length > remainingSlots) {
      alert(`最多只能上传 ${remainingSlots} 张图片`)
      return
    }

    for (const file of files) {
      // 检查文件大小（最大10MB）
      if (file.size > 10 * 1024 * 1024) {
        alert('图片大小不能超过10MB')
        continue
      }

      // 创建预览URL
      const url = URL.createObjectURL(file)

      // TODO: 上传到服务器并获取真实URL
      // const uploadedUrl = await uploadFile(file)

      moment.value.images.push({
        url,
        file
      })
    }
  }

  input.click()
}

// 移除图片
const removeImage = (index) => {
  const image = moment.value.images[index]
  URL.revokeObjectURL(image.url)
  moment.value.images.splice(index, 1)
}

// 上传视频
const uploadVideo = () => {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = 'video/*'

  input.onchange = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    // 检查文件大小（最大500MB）
    if (file.size > 500 * 1024 * 1024) {
      alert('视频大小不能超过500MB')
      return
    }

    // 创建预览URL
    const url = URL.createObjectURL(file)

    // TODO: 上传到服务器并获取真实URL
    // const uploadedUrl = await uploadFile(file)

    moment.value.video = {
      url,
      file
    }
  }

  input.click()
}

// 移除视频
const removeVideo = () => {
  if (moment.value.video) {
    URL.revokeObjectURL(moment.value.video.url)
    moment.value.video = null
  }
}

// 插入@提及
const insertMention = () => {
  const textarea = contentTextarea.value
  const start = textarea.selectionStart
  const end = textarea.selectionEnd
  const text = moment.value.content

  moment.value.content = text.substring(0, start) + '@' + text.substring(end)

  nextTick(() => {
    textarea.focus()
    textarea.setSelectionRange(start + 1, start + 1)
  })

  // TODO: 显示用户搜索下拉框
}

// 插入#话题
const insertHashtag = () => {
  const textarea = contentTextarea.value
  const start = textarea.selectionStart
  const end = textarea.selectionEnd
  const text = moment.value.content

  moment.value.content = text.substring(0, start) + '#' + text.substring(end)

  nextTick(() => {
    textarea.focus()
    textarea.setSelectionRange(start + 1, start + 1)
  })

  // TODO: 显示话题搜索下拉框
}

// 发布想法
const publishMoment = async () => {
  if (!canPublish.value || publishing.value) return

  publishing.value = true

  try {
    console.log('发布想法:', moment.value)

    // TODO: 上传图片/视频到服务器
    // const imageUrls = await uploadImages(moment.value.images)
    // const videoUrl = await uploadVideo(moment.value.video)

    // TODO: 调用后端API /v1/moments
    // const response = await createMoment({
    //   content: moment.value.content,
    //   images: imageUrls,
    //   video: videoUrl,
    //   visibility: moment.value.visibility
    // })

    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 1000))

    alert('想法发布成功！')
    emit('published', moment.value)
    resetMoment()
    emit('update:visible', false)
  } catch (error) {
    console.error('发布失败:', error)
    alert('发布失败，请重试')
  } finally {
    publishing.value = false
  }
}

// 监听visible变化
watch(() => props.visible, (newVal) => {
  if (newVal) {
    // 根据initialType自动触发相应操作
    nextTick(() => {
      if (props.initialType === 'image') {
        uploadImages()
      } else if (props.initialType === 'video') {
        uploadVideo()
      }
      contentTextarea.value?.focus()
    })
  }
})

// 清理对象URL
watch(() => moment.value.images, (newImages, oldImages) => {
  if (oldImages) {
    oldImages.forEach(image => {
      if (!newImages.includes(image)) {
        URL.revokeObjectURL(image.url)
      }
    })
  }
})
</script>

<style scoped>
.moment-editor-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  padding: 20px;
}

.moment-editor-modal {
  background: white;
  border-radius: 8px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
  width: 100%;
  max-width: 600px;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
}

/* 头部 */
.editor-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid #f0f0f0;
}

.editor-title {
  font-size: 18px;
  font-weight: 600;
  margin: 0;
  color: #1a1a1a;
}

.close-btn {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: none;
  border: none;
  border-radius: 50%;
  color: #646464;
  cursor: pointer;
  transition: all 0.2s;
}

.close-btn:hover {
  background: #f6f6f6;
  color: #1a1a1a;
}

.close-btn svg {
  width: 20px;
  height: 20px;
}

/* 编辑区 */
.editor-body {
  flex: 1;
  overflow-y: auto;
  padding: 24px;
}

.editor-user {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}

.user-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background-color: #f0f0f0;
  background-size: cover;
  background-position: center;
  flex-shrink: 0;
}

.user-info {
  flex: 1;
}

.user-name {
  font-size: 15px;
  font-weight: 500;
  color: #1a1a1a;
  margin-bottom: 4px;
}

.visibility-select {
  padding: 4px 8px;
  font-size: 13px;
  color: #646464;
  border: 1px solid #e1e4e8;
  border-radius: 4px;
  background: white;
  cursor: pointer;
}

.visibility-select:focus {
  outline: none;
  border-color: #0066ff;
}

/* 内容输入 */
.editor-content {
  position: relative;
  margin-bottom: 16px;
}

.content-textarea {
  width: 100%;
  padding: 12px;
  font-size: 15px;
  line-height: 1.6;
  border: 1px solid #e1e4e8;
  border-radius: 4px;
  resize: none;
  min-height: 120px;
  max-height: 300px;
  font-family: inherit;
}

.content-textarea:focus {
  outline: none;
  border-color: #0066ff;
  box-shadow: 0 0 0 3px rgba(0, 102, 255, 0.1);
}

.char-counter {
  position: absolute;
  bottom: 8px;
  right: 12px;
  font-size: 12px;
  color: #8590a6;
  pointer-events: none;
}

.char-counter.warning {
  color: #ff8800;
}

/* 已上传的图片 */
.uploaded-images {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  margin-bottom: 16px;
}

.image-item {
  position: relative;
  aspect-ratio: 1;
  border-radius: 4px;
  overflow: hidden;
  background: #f0f0f0;
}

.image-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.image-remove,
.video-remove {
  position: absolute;
  top: 8px;
  right: 8px;
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.6);
  border: none;
  border-radius: 50%;
  color: white;
  cursor: pointer;
  transition: background 0.2s;
}

.image-remove:hover,
.video-remove:hover {
  background: rgba(0, 0, 0, 0.8);
}

.image-remove svg,
.video-remove svg {
  width: 16px;
  height: 16px;
}

/* 视频预览 */
.uploaded-video {
  position: relative;
  margin-bottom: 16px;
  border-radius: 4px;
  overflow: hidden;
  background: #000;
}

.uploaded-video video {
  width: 100%;
  max-height: 300px;
}

/* 工具栏 */
.editor-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-top: 1px solid #f0f0f0;
}

.toolbar-left {
  display: flex;
  gap: 4px;
}

.toolbar-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  background: white;
  border: 1px solid #e1e4e8;
  border-radius: 4px;
  color: #646464;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
  position: relative;
}

.toolbar-btn:hover:not(:disabled) {
  background: #e8f4ff;
  border-color: #0066ff;
  color: #0066ff;
}

.toolbar-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.toolbar-btn svg {
  width: 18px;
  height: 18px;
}

.toolbar-btn .badge {
  position: absolute;
  top: -6px;
  right: -6px;
  min-width: 18px;
  height: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 5px;
  background: #0066ff;
  color: white;
  font-size: 11px;
  border-radius: 9px;
}

.toolbar-right {
  display: flex;
  align-items: center;
}

.sync-checkbox {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: #646464;
  cursor: pointer;
  user-select: none;
}

.sync-checkbox input[type="checkbox"] {
  width: 16px;
  height: 16px;
  cursor: pointer;
}

/* 底部按钮 */
.editor-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 16px 24px;
  border-top: 1px solid #f0f0f0;
}

.btn {
  padding: 10px 24px;
  font-size: 14px;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
  border: none;
  font-weight: 500;
}

.btn-cancel {
  background: white;
  color: #646464;
  border: 1px solid #e1e4e8;
}

.btn-cancel:hover {
  background: #f6f6f6;
  border-color: #c0c0c0;
}

.btn-publish {
  background: #0066ff;
  color: white;
}

.btn-publish:hover:not(:disabled) {
  background: #0052cc;
}

.btn-publish:disabled {
  background: #e1e4e8;
  color: #8590a6;
  cursor: not-allowed;
}

/* 过渡动画 */
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.3s ease;
}

.modal-enter-active .moment-editor-modal,
.modal-leave-active .moment-editor-modal {
  transition: transform 0.3s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from .moment-editor-modal,
.modal-leave-to .moment-editor-modal {
  transform: scale(0.95);
}

@media (max-width: 768px) {
  .moment-editor-modal {
    max-width: 100%;
    max-height: 100vh;
    border-radius: 0;
  }

  .uploaded-images {
    grid-template-columns: repeat(2, 1fr);
  }

  .toolbar-btn span {
    display: none;
  }

  .toolbar-btn {
    padding: 8px;
    min-width: 36px;
    justify-content: center;
  }
}
</style>
