<template>
  <div class="upload-video-page">
    <div class="upload-container">
      <!-- 头部 -->
      <div class="upload-header">
        <h1 class="page-title">上传视频</h1>
        <div class="header-actions">
          <button class="btn btn-cancel" @click="handleCancel">
            取消
          </button>
          <button
            class="btn btn-primary"
            :disabled="!canPublish || isPublishing"
            @click="handlePublish"
          >
            {{ isPublishing ? '发布中...' : '发布' }}
          </button>
        </div>
      </div>

      <!-- 主内容区 -->
      <div class="upload-body">
        <!-- 左侧编辑区 -->
        <div class="upload-main">
          <!-- 视频上传区域 -->
          <div class="video-upload-section">
            <div v-if="!videoFile" class="upload-area" @click="selectVideo">
              <div class="upload-icon">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19 7v2.99s-1.99.01-2 0V7h-3s.01-1.99 0-2h3V2h2v3h3v2h-3zm-3 4V8h-3V5H5c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2v-8h-3zM5 19l3-4 2 3 3-4 4 5H5z"/>
                </svg>
              </div>
              <p class="upload-text">点击上传视频</p>
              <p class="upload-hint">支持格式：MP4, MOV, AVI (最大500MB)</p>
              <input
                ref="videoInput"
                type="file"
                accept="video/*"
                style="display: none"
                @change="handleVideoSelect"
              />
            </div>

            <!-- 视频预览 -->
            <div v-else class="video-preview">
              <video
                ref="videoPreview"
                :src="videoUrl"
                controls
                class="preview-video"
              ></video>
              <div class="video-info">
                <p class="video-name">{{ videoFile.name }}</p>
                <p class="video-size">{{ formatFileSize(videoFile.size) }}</p>
              </div>
              <button class="btn-remove-video" @click="removeVideo" title="移除视频">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
                </svg>
                移除
              </button>
            </div>
          </div>

          <!-- 封面上传 -->
          <div class="form-group">
            <label class="form-label">视频封面</label>
            <div class="cover-upload">
              <div v-if="!coverImage" class="cover-placeholder" @click="selectCover">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/>
                </svg>
                <span>添加封面</span>
                <input
                  ref="coverInput"
                  type="file"
                  accept="image/*"
                  style="display: none"
                  @change="handleCoverSelect"
                />
              </div>
              <div v-else class="cover-preview">
                <img :src="coverUrl" alt="封面" />
                <button class="btn-remove-cover" @click="removeCover">
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
                  </svg>
                </button>
              </div>
            </div>
          </div>

          <!-- 标题 -->
          <div class="form-group">
            <label class="form-label required">视频标题</label>
            <input
              v-model="formData.title"
              type="text"
              class="form-input"
              :class="{ error: errors.title }"
              placeholder="请输入视频标题（5-100字）"
              maxlength="100"
              @blur="validateTitle"
            />
            <div class="form-footer">
              <span v-if="errors.title" class="error-message">{{ errors.title }}</span>
              <span class="char-count" :class="{ warning: formData.title.length > 90 }">
                {{ formData.title.length }}/100
              </span>
            </div>
          </div>

          <!-- 简介 -->
          <div class="form-group">
            <label class="form-label">视频简介</label>
            <textarea
              v-model="formData.description"
              class="form-textarea"
              placeholder="简单介绍一下视频内容..."
              rows="4"
              maxlength="500"
            ></textarea>
            <div class="form-footer">
              <span class="char-count">{{ formData.description.length }}/500</span>
            </div>
          </div>

          <!-- 话题选择 -->
          <div class="form-group">
            <label class="form-label required">添加话题</label>
            <div class="topics-input">
              <div class="selected-topics">
                <span
                  v-for="topic in selectedTopics"
                  :key="topic.id"
                  class="topic-tag"
                >
                  {{ topic.name }}
                  <button class="remove-topic" @click="removeTopic(topic.id)">×</button>
                </span>
              </div>
              <input
                v-model="topicSearch"
                type="text"
                class="topic-search"
                placeholder="搜索话题（最多5个）"
                :disabled="selectedTopics.length >= 5"
                @input="searchTopics"
                @focus="showTopicSuggestions = true"
              />
            </div>
            <span v-if="errors.topics" class="error-message">{{ errors.topics }}</span>

            <!-- 话题建议列表 -->
            <div v-if="showTopicSuggestions && topicSuggestions.length > 0" class="topic-suggestions">
              <div
                v-for="topic in topicSuggestions"
                :key="topic.id"
                class="topic-suggestion"
                @click="addTopic(topic)"
              >
                <span class="topic-name">{{ topic.name }}</span>
                <span class="topic-count">{{ topic.followers }} 关注</span>
              </div>
            </div>
          </div>

          <!-- 可见性设置 -->
          <div class="form-group">
            <label class="form-label">可见性</label>
            <select v-model="formData.visibility" class="form-select">
              <option value="public">公开</option>
              <option value="followers">仅关注者可见</option>
              <option value="private">仅自己可见</option>
            </select>
          </div>
        </div>

        <!-- 右侧提示区 -->
        <div class="upload-sidebar">
          <div class="sidebar-card">
            <h3 class="sidebar-title">上传建议</h3>
            <ul class="tip-list">
              <li>视频格式建议：MP4（H.264编码）</li>
              <li>分辨率建议：1080P或更高</li>
              <li>时长建议：1-10分钟</li>
              <li>添加精美封面可提高播放量</li>
              <li>选择合适的话题标签</li>
              <li>清晰的标题能吸引更多观众</li>
            </ul>
          </div>

          <div class="sidebar-card">
            <h3 class="sidebar-title">社区规范</h3>
            <ul class="tip-list">
              <li>不得上传违法违规内容</li>
              <li>不得侵犯他人版权</li>
              <li>不得包含虚假信息</li>
              <li>尊重他人，文明交流</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

// 表单数据
const formData = ref({
  title: '',
  description: '',
  visibility: 'public'
})

// 视频文件
const videoFile = ref(null)
const videoUrl = ref('')
const videoInput = ref(null)
const videoPreview = ref(null)

// 封面文件
const coverImage = ref(null)
const coverUrl = ref('')
const coverInput = ref(null)

// 话题相关
const selectedTopics = ref([])
const topicSearch = ref('')
const topicSuggestions = ref([])
const showTopicSuggestions = ref(false)

// 错误信息
const errors = ref({
  title: '',
  topics: ''
})

// 发布状态
const isPublishing = ref(false)

// 是否可以发布
const canPublish = computed(() => {
  return (
    videoFile.value &&
    formData.value.title.trim().length >= 5 &&
    selectedTopics.value.length > 0
  )
})

// 选择视频
const selectVideo = () => {
  videoInput.value?.click()
}

// 处理视频选择
const handleVideoSelect = (event) => {
  const file = event.target.files[0]
  if (!file) return

  // 检查文件大小（500MB）
  if (file.size > 500 * 1024 * 1024) {
    alert('视频文件不能超过500MB')
    return
  }

  // 检查文件类型
  if (!file.type.startsWith('video/')) {
    alert('请选择视频文件')
    return
  }

  videoFile.value = file
  videoUrl.value = URL.createObjectURL(file)
}

// 移除视频
const removeVideo = () => {
  if (videoUrl.value) {
    URL.revokeObjectURL(videoUrl.value)
  }
  videoFile.value = null
  videoUrl.value = ''
  if (videoInput.value) {
    videoInput.value.value = ''
  }
}

// 选择封面
const selectCover = () => {
  coverInput.value?.click()
}

// 处理封面选择
const handleCoverSelect = (event) => {
  const file = event.target.files[0]
  if (!file) return

  // 检查文件大小（10MB）
  if (file.size > 10 * 1024 * 1024) {
    alert('封面图片不能超过10MB')
    return
  }

  coverImage.value = file
  coverUrl.value = URL.createObjectURL(file)
}

// 移除封面
const removeCover = () => {
  if (coverUrl.value) {
    URL.revokeObjectURL(coverUrl.value)
  }
  coverImage.value = null
  coverUrl.value = ''
  if (coverInput.value) {
    coverInput.value.value = ''
  }
}

// 格式化文件大小
const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
}

// 验证标题
const validateTitle = () => {
  errors.value.title = ''
  const title = formData.value.title.trim()

  if (!title) {
    errors.value.title = '请输入视频标题'
    return false
  }

  if (title.length < 5) {
    errors.value.title = '标题至少需要5个字符'
    return false
  }

  if (title.length > 100) {
    errors.value.title = '标题不能超过100个字符'
    return false
  }

  return true
}

// 搜索话题
const searchTopics = () => {
  if (!topicSearch.value.trim()) {
    topicSuggestions.value = []
    return
  }

  // TODO: 调用后端API /v1/topics/search
  // 模拟数据
  topicSuggestions.value = [
    { id: 't1', name: 'Vue.js', followers: 234000 },
    { id: 't2', name: '前端开发', followers: 567000 },
    { id: 't3', name: 'JavaScript', followers: 890000 },
    { id: 't4', name: 'Web开发', followers: 456000 }
  ].filter(topic =>
    topic.name.toLowerCase().includes(topicSearch.value.toLowerCase()) &&
    !selectedTopics.value.find(t => t.id === topic.id)
  )
}

// 添加话题
const addTopic = (topic) => {
  if (selectedTopics.value.length >= 5) {
    alert('最多只能添加5个话题')
    return
  }

  if (!selectedTopics.value.find(t => t.id === topic.id)) {
    selectedTopics.value.push(topic)
    topicSearch.value = ''
    topicSuggestions.value = []
    showTopicSuggestions.value = false
    errors.value.topics = ''
  }
}

// 移除话题
const removeTopic = (topicId) => {
  selectedTopics.value = selectedTopics.value.filter(t => t.id !== topicId)
}

// 取消
const handleCancel = () => {
  if (videoFile.value || formData.value.title || formData.value.description) {
    if (confirm('确定要取消吗？已填写的内容将不会保存。')) {
      router.back()
    }
  } else {
    router.back()
  }
}

// 发布视频
const handlePublish = async () => {
  if (!canPublish.value || isPublishing.value) return

  // 验证
  if (!validateTitle()) return

  if (selectedTopics.value.length === 0) {
    errors.value.topics = '请至少选择一个话题'
    return
  }

  isPublishing.value = true

  try {
    console.log('发布视频:', {
      video: videoFile.value,
      cover: coverImage.value,
      ...formData.value,
      topics: selectedTopics.value
    })

    // TODO: 1. 上传视频文件到服务器
    // const videoUploadResult = await uploadVideo(videoFile.value)

    // TODO: 2. 上传封面图片（如果有）
    // const coverUploadResult = coverImage.value ? await uploadImage(coverImage.value) : null

    // TODO: 3. 调用后端API /v1/videos 创建视频记录
    // const response = await createVideo({
    //   title: formData.value.title,
    //   description: formData.value.description,
    //   videoUrl: videoUploadResult.url,
    //   coverUrl: coverUploadResult?.url,
    //   topicIds: selectedTopics.value.map(t => t.id),
    //   visibility: formData.value.visibility
    // })

    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 2000))

    alert('视频发布成功！')
    router.push('/')
  } catch (error) {
    console.error('发布失败:', error)
    alert('发布失败，请重试')
  } finally {
    isPublishing.value = false
  }
}

// 清理
const cleanup = () => {
  if (videoUrl.value) {
    URL.revokeObjectURL(videoUrl.value)
  }
  if (coverUrl.value) {
    URL.revokeObjectURL(coverUrl.value)
  }
}

// 组件卸载时清理
import { onUnmounted } from 'vue'
onUnmounted(() => {
  cleanup()
})
</script>

<style scoped>
.upload-video-page {
  min-height: calc(100vh - 60px);
  background: #f6f6f6;
  padding: 24px 0;
}

.upload-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

/* 头部 */
.upload-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding: 20px 24px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.page-title {
  font-size: 24px;
  font-weight: 600;
  margin: 0;
  color: #1a1a1a;
}

.header-actions {
  display: flex;
  gap: 12px;
}

/* 主体 */
.upload-body {
  display: grid;
  grid-template-columns: 1fr 320px;
  gap: 24px;
}

.upload-main {
  background: white;
  border-radius: 8px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

/* 视频上传区 */
.video-upload-section {
  margin-bottom: 24px;
}

.upload-area {
  border: 2px dashed #e1e4e8;
  border-radius: 8px;
  padding: 48px 24px;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s;
}

.upload-area:hover {
  border-color: #0066ff;
  background: #f8f9fa;
}

.upload-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 64px;
  height: 64px;
  background: #e8f4ff;
  border-radius: 50%;
  color: #0066ff;
  margin-bottom: 16px;
}

.upload-icon svg {
  width: 32px;
  height: 32px;
}

.upload-text {
  font-size: 16px;
  font-weight: 500;
  color: #1a1a1a;
  margin: 0 0 8px 0;
}

.upload-hint {
  font-size: 14px;
  color: #8590a6;
  margin: 0;
}

/* 视频预览 */
.video-preview {
  position: relative;
  border-radius: 8px;
  overflow: hidden;
  background: #000;
}

.preview-video {
  width: 100%;
  max-height: 400px;
}

.video-info {
  padding: 12px;
  background: white;
}

.video-name {
  font-size: 14px;
  font-weight: 500;
  color: #1a1a1a;
  margin: 0 0 4px 0;
}

.video-size {
  font-size: 13px;
  color: #8590a6;
  margin: 0;
}

.btn-remove-video {
  position: absolute;
  top: 12px;
  right: 12px;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  background: rgba(0, 0, 0, 0.6);
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  transition: background 0.2s;
}

.btn-remove-video:hover {
  background: rgba(0, 0, 0, 0.8);
}

.btn-remove-video svg {
  width: 16px;
  height: 16px;
}

/* 封面上传 */
.cover-upload {
  margin-top: 8px;
}

.cover-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 200px;
  height: 112px;
  border: 2px dashed #e1e4e8;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
}

.cover-placeholder:hover {
  border-color: #0066ff;
  background: #f8f9fa;
}

.cover-placeholder svg {
  width: 32px;
  height: 32px;
  color: #8590a6;
}

.cover-placeholder span {
  font-size: 14px;
  color: #646464;
}

.cover-preview {
  position: relative;
  width: 200px;
  height: 112px;
  border-radius: 4px;
  overflow: hidden;
}

.cover-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.btn-remove-cover {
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

.btn-remove-cover:hover {
  background: rgba(0, 0, 0, 0.8);
}

.btn-remove-cover svg {
  width: 16px;
  height: 16px;
}

/* 表单 */
.form-group {
  margin-bottom: 24px;
}

.form-label {
  display: block;
  font-size: 15px;
  font-weight: 500;
  color: #1a1a1a;
  margin-bottom: 8px;
}

.form-label.required::after {
  content: ' *';
  color: #ff6b6b;
}

.form-input,
.form-textarea,
.form-select {
  width: 100%;
  padding: 12px;
  font-size: 15px;
  line-height: 1.6;
  border: 1px solid #e1e4e8;
  border-radius: 4px;
  transition: all 0.2s;
  font-family: inherit;
}

.form-input:focus,
.form-textarea:focus,
.form-select:focus {
  outline: none;
  border-color: #0066ff;
  box-shadow: 0 0 0 3px rgba(0, 102, 255, 0.1);
}

.form-input.error,
.form-textarea.error {
  border-color: #ff6b6b;
}

.form-textarea {
  resize: vertical;
  min-height: 100px;
}

.form-select {
  cursor: pointer;
}

.form-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 6px;
}

.error-message {
  font-size: 13px;
  color: #ff6b6b;
}

.char-count {
  font-size: 13px;
  color: #8590a6;
}

.char-count.warning {
  color: #ff8800;
}

/* 话题选择 */
.topics-input {
  border: 1px solid #e1e4e8;
  border-radius: 4px;
  padding: 8px;
  min-height: 42px;
  cursor: text;
}

.selected-topics {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 8px;
}

.topic-tag {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 8px;
  background: #e8f4ff;
  color: #0066ff;
  border-radius: 4px;
  font-size: 13px;
}

.remove-topic {
  background: none;
  border: none;
  color: #0066ff;
  font-size: 18px;
  line-height: 1;
  cursor: pointer;
  padding: 0;
}

.remove-topic:hover {
  color: #ff6b6b;
}

.topic-search {
  width: 100%;
  border: none;
  padding: 4px;
  font-size: 15px;
  outline: none;
}

.topic-suggestions {
  margin-top: 8px;
  border: 1px solid #e1e4e8;
  border-radius: 4px;
  background: white;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  max-height: 200px;
  overflow-y: auto;
}

.topic-suggestion {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  cursor: pointer;
  transition: background 0.2s;
}

.topic-suggestion:hover {
  background: #f6f6f6;
}

.topic-name {
  font-size: 14px;
  color: #1a1a1a;
}

.topic-count {
  font-size: 13px;
  color: #8590a6;
}

/* 侧边栏 */
.upload-sidebar {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.sidebar-card {
  background: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.sidebar-title {
  font-size: 16px;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0 0 16px 0;
}

.tip-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.tip-list li {
  font-size: 14px;
  color: #646464;
  line-height: 1.8;
  padding-left: 16px;
  position: relative;
}

.tip-list li::before {
  content: '•';
  position: absolute;
  left: 0;
  color: #0066ff;
}

@media (max-width: 1024px) {
  .upload-body {
    grid-template-columns: 1fr;
  }

  .upload-sidebar {
    display: none;
  }
}

@media (max-width: 768px) {
  .upload-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }

  .header-actions {
    width: 100%;
    justify-content: flex-end;
  }

  .page-title {
    font-size: 20px;
  }

  .upload-main {
    padding: 16px;
  }
}
</style>
