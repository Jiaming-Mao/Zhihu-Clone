<template>
  <div class="write-article-page">
    <div class="write-container">
      <!-- 主编辑区 -->
      <main class="write-main">
        <!-- 顶部工具栏 -->
        <div class="write-header">
          <RouterLink to="/creator" class="back-link">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/>
            </svg>
            返回
          </RouterLink>
          <div class="header-actions">
            <button class="btn btn-outline" @click="saveDraft">
              保存草稿
            </button>
            <button class="btn btn-outline" @click="showPreview = !showPreview">
              {{ showPreview ? '编辑' : '预览' }}
            </button>
            <button
              class="btn btn-primary"
              :disabled="!canPublish"
              @click="publishArticle"
            >
              发布文章
            </button>
          </div>
        </div>

        <!-- 编辑模式 -->
        <div v-if="!showPreview" class="editor-mode">
          <!-- 文章标题 -->
          <div class="title-section">
            <input
              v-model="article.title"
              type="text"
              class="article-title-input"
              :class="{ error: titleError }"
              placeholder="请输入文章标题..."
              maxlength="100"
              @input="validateTitle"
            />
            <div v-if="titleError" class="error-text">{{ titleError }}</div>
            <div class="char-count">{{ article.title.length }}/100</div>
          </div>

          <!-- 封面图设置 -->
          <div class="cover-section">
            <div v-if="article.cover" class="cover-preview">
              <img :src="article.cover" alt="封面图" />
              <button class="cover-remove" @click="article.cover = ''">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
                </svg>
              </button>
            </div>
            <button v-else class="cover-upload-btn" @click="uploadCover">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/>
              </svg>
              添加封面图
            </button>
          </div>

          <!-- 富文本编辑器 -->
          <div class="editor-section">
            <!-- 编辑器工具栏 -->
            <div class="editor-toolbar">
              <div class="toolbar-group">
                <button
                  v-for="tool in textTools"
                  :key="tool.id"
                  class="toolbar-btn"
                  :class="{ active: tool.active }"
                  :title="tool.title"
                  @click="applyFormat(tool.id)"
                >
                  <component :is="tool.icon" v-if="typeof tool.icon !== 'string'" />
                  <span v-else>{{ tool.icon }}</span>
                </button>
              </div>
              <div class="toolbar-divider"></div>
              <div class="toolbar-group">
                <button
                  v-for="tool in insertTools"
                  :key="tool.id"
                  class="toolbar-btn"
                  :title="tool.title"
                  @click="insertElement(tool.id)"
                >
                  {{ tool.icon }}
                </button>
              </div>
              <div class="toolbar-divider"></div>
              <div class="toolbar-group">
                <select v-model="currentHeading" class="heading-select" @change="applyHeading">
                  <option value="">正文</option>
                  <option value="h2">标题 1</option>
                  <option value="h3">标题 2</option>
                  <option value="h4">标题 3</option>
                </select>
              </div>
            </div>

            <!-- 编辑器内容区 -->
            <div
              ref="editorContent"
              class="editor-content"
              contenteditable="true"
              @input="updateContent"
              @paste="handlePaste"
            >
              <p class="placeholder" v-if="!article.content">请输入文章内容，支持 Markdown 语法...</p>
            </div>

            <div class="editor-footer">
              <span class="word-count">{{ wordCount }} 字</span>
            </div>
          </div>

          <!-- 文章摘要 -->
          <div class="summary-section">
            <label class="section-label">文章摘要（可选）</label>
            <textarea
              v-model="article.summary"
              class="summary-textarea"
              placeholder="为文章添加摘要，有助于读者快速了解文章内容..."
              rows="3"
              maxlength="200"
            ></textarea>
            <div class="char-count">{{ article.summary.length }}/200</div>
          </div>

          <!-- 专栏选择 -->
          <div class="column-section">
            <label class="section-label">
              发布到专栏
              <span class="optional">（可选）</span>
            </label>
            <select v-model="article.columnId" class="column-select">
              <option value="">不选择专栏</option>
              <option
                v-for="column in myColumns"
                :key="column.id"
                :value="column.id"
              >
                {{ column.name }} ({{ column.articles }} 篇文章)
              </option>
            </select>
          </div>

          <!-- 话题标签 -->
          <div class="tags-section">
            <label class="section-label">
              添加话题
              <span class="required">*</span>
            </label>

            <!-- 已选标签 -->
            <div v-if="selectedTags.length > 0" class="selected-tags">
              <div v-for="tag in selectedTags" :key="tag.id" class="tag-item">
                <RouterLink :to="`/topic/${tag.id}`" class="tag-name">
                  {{ tag.name }}
                </RouterLink>
                <button class="tag-remove" @click="removeTag(tag.id)">
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
                  </svg>
                </button>
              </div>
            </div>

            <!-- 标签搜索 -->
            <div class="tag-search">
              <input
                v-model="tagSearchQuery"
                type="text"
                class="tag-input"
                :class="{ error: tagError }"
                placeholder="搜索话题标签..."
                @input="searchTags"
                @focus="showTagSuggestions = true"
              />

              <!-- 标签建议列表 -->
              <div v-if="showTagSuggestions && tagSuggestions.length > 0" class="tag-suggestions">
                <div
                  v-for="tag in tagSuggestions"
                  :key="tag.id"
                  class="tag-suggestion-item"
                  @click="selectTag(tag)"
                >
                  <div class="tag-icon" :style="{ backgroundImage: `url(${tag.icon})` }"></div>
                  <div class="tag-info">
                    <div class="tag-suggestion-name">{{ tag.name }}</div>
                    <div class="tag-stats">{{ formatNumber(tag.followers) }} 关注</div>
                  </div>
                </div>
              </div>
            </div>

            <div v-if="tagError" class="error-text">{{ tagError }}</div>
          </div>

          <!-- 发布设置 -->
          <div class="publish-settings">
            <label class="setting-item">
              <input type="checkbox" v-model="article.allowComment" />
              <span>允许评论</span>
            </label>
            <label class="setting-item">
              <input type="checkbox" v-model="article.allowShare" />
              <span>允许分享</span>
            </label>
            <label class="setting-item">
              <input type="checkbox" v-model="article.original" />
              <span>声明原创</span>
            </label>
          </div>
        </div>

        <!-- 预览模式 -->
        <div v-else class="preview-mode">
          <div class="preview-header">
            <h1 class="preview-title">{{ article.title || '未命名文章' }}</h1>
            <div class="preview-meta">
              <div class="preview-author">
                <div class="author-avatar" :style="{ backgroundImage: `url(${currentUser.avatar})` }"></div>
                <div class="author-info">
                  <div class="author-name">{{ currentUser.name }}</div>
                  <div class="preview-time">刚刚</div>
                </div>
              </div>
            </div>
          </div>

          <div v-if="article.cover" class="preview-cover">
            <img :src="article.cover" alt="封面图" />
          </div>

          <div class="preview-content" v-html="article.content || '<p class=\'empty-preview\'>暂无内容</p>'"></div>

          <div v-if="selectedTags.length > 0" class="preview-tags">
            <div v-for="tag in selectedTags" :key="tag.id" class="preview-tag">
              {{ tag.name }}
            </div>
          </div>

          <div class="preview-footer">
            <div class="preview-stats">
              <span>{{ wordCount }} 字</span>
              <span>·</span>
              <span>阅读时间约 {{ readingTime }} 分钟</span>
            </div>
          </div>
        </div>
      </main>

      <!-- 右侧边栏 -->
      <aside class="write-sidebar">
        <!-- 写作建议 -->
        <div class="sidebar-card">
          <h3 class="sidebar-title">📝 写作建议</h3>
          <ul class="tips-list">
            <li>标题应简洁明了，准确概括文章主题</li>
            <li>文章长度建议在 800 字以上</li>
            <li>添加适当的标题层级，便于阅读</li>
            <li>配图能让文章更生动有趣</li>
            <li>选择合适的话题标签，增加曝光</li>
            <li>原创内容更受读者欢迎</li>
          </ul>
        </div>

        <!-- 快捷键提示 -->
        <div class="sidebar-card">
          <h3 class="sidebar-title">⌨️ 快捷键</h3>
          <div class="shortcuts-list">
            <div class="shortcut-item">
              <span class="shortcut-key">Ctrl + B</span>
              <span class="shortcut-desc">加粗</span>
            </div>
            <div class="shortcut-item">
              <span class="shortcut-key">Ctrl + I</span>
              <span class="shortcut-desc">斜体</span>
            </div>
            <div class="shortcut-item">
              <span class="shortcut-key">Ctrl + K</span>
              <span class="shortcut-desc">插入链接</span>
            </div>
            <div class="shortcut-item">
              <span class="shortcut-key">Ctrl + S</span>
              <span class="shortcut-desc">保存草稿</span>
            </div>
          </div>
        </div>

        <!-- 草稿自动保存提示 -->
        <div class="sidebar-card">
          <div class="auto-save-status">
            <svg viewBox="0 0 24 24" fill="currentColor" class="save-icon">
              <path d="M17 3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V7l-4-4zm-5 16c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3zm3-10H5V5h10v4z"/>
            </svg>
            <span>{{ autoSaveStatus }}</span>
          </div>
        </div>
      </aside>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

// 当前用户
const currentUser = ref({
  id: 'user-1',
  name: 'mnn',
  avatar: 'https://picx.zhimg.com/v2-abed1a8c04700ba7d72b45195223e0ff_l.jpg'
})

// 文章数据
const article = ref({
  title: '',
  content: '',
  summary: '',
  cover: '',
  columnId: '',
  tagIds: [],
  allowComment: true,
  allowShare: true,
  original: true
})

// 表单验证
const titleError = ref('')
const tagError = ref('')

// 预览模式
const showPreview = ref(false)

// 编辑器引用
const editorContent = ref(null)

// 当前标题级别
const currentHeading = ref('')

// 标签相关
const selectedTags = ref([])
const tagSearchQuery = ref('')
const showTagSuggestions = ref(false)
const tagSuggestions = ref([])

// 我的专栏列表
const myColumns = ref([
  { id: 'col1', name: 'Vue.js 进阶', articles: 12 },
  { id: 'col2', name: '前端开发笔记', articles: 8 },
  { id: 'col3', name: '技术分享', articles: 5 }
])

// 自动保存状态
const autoSaveStatus = ref('自动保存已开启')

// 编辑器工具栏 - 文本格式
const textTools = ref([
  { id: 'bold', title: '加粗 (Ctrl+B)', icon: 'B', active: false },
  { id: 'italic', title: '斜体 (Ctrl+I)', icon: 'I', active: false },
  { id: 'underline', title: '下划线 (Ctrl+U)', icon: 'U', active: false },
  { id: 'strikethrough', title: '删除线', icon: 'S', active: false }
])

// 编辑器工具栏 - 插入元素
const insertTools = ref([
  { id: 'link', title: '插入链接 (Ctrl+K)', icon: '🔗' },
  { id: 'image', title: '插入图片', icon: '🖼️' },
  { id: 'code', title: '插入代码块', icon: '</>' },
  { id: 'quote', title: '插入引用', icon: '❝' },
  { id: 'list', title: '无序列表', icon: '•' },
  { id: 'orderedList', title: '有序列表', icon: '1.' },
  { id: 'divider', title: '分割线', icon: '—' }
])

// 计算字数
const wordCount = computed(() => {
  const text = article.value.content.replace(/<[^>]+>/g, '').trim()
  return text.length
})

// 计算阅读时间（按每分钟300字计算）
const readingTime = computed(() => {
  return Math.ceil(wordCount.value / 300) || 1
})

// 是否可以发布
const canPublish = computed(() => {
  return article.value.title.trim().length >= 5 &&
         wordCount.value >= 100 &&
         selectedTags.value.length > 0
})

// 验证标题
const validateTitle = () => {
  titleError.value = ''
  if (article.value.title.length > 0 && article.value.title.length < 5) {
    titleError.value = '标题长度不能少于5个字'
  }
}

// 验证标签
const validateTags = () => {
  tagError.value = ''
  if (selectedTags.value.length === 0) {
    tagError.value = '请至少选择一个话题标签'
  }
}

// 更新内容
const updateContent = (e) => {
  article.value.content = e.target.innerHTML
  triggerAutoSave()
}

// 处理粘贴
const handlePaste = (e) => {
  e.preventDefault()
  const text = e.clipboardData.getData('text/plain')
  document.execCommand('insertText', false, text)
}

// 应用格式
const applyFormat = (format) => {
  document.execCommand(format, false, null)

  // 更新按钮状态
  const tool = textTools.value.find(t => t.id === format)
  if (tool) {
    tool.active = document.queryCommandState(format)
  }
}

// 应用标题级别
const applyHeading = () => {
  if (currentHeading.value) {
    document.execCommand('formatBlock', false, currentHeading.value)
  } else {
    document.execCommand('formatBlock', false, 'p')
  }
}

// 插入元素
const insertElement = (type) => {
  switch (type) {
    case 'link':
      const url = prompt('请输入链接地址:')
      if (url) {
        document.execCommand('createLink', false, url)
      }
      break
    case 'image':
      uploadImage()
      break
    case 'code':
      document.execCommand('formatBlock', false, 'pre')
      break
    case 'quote':
      document.execCommand('formatBlock', false, 'blockquote')
      break
    case 'list':
      document.execCommand('insertUnorderedList', false, null)
      break
    case 'orderedList':
      document.execCommand('insertOrderedList', false, null)
      break
    case 'divider':
      document.execCommand('insertHorizontalRule', false, null)
      break
  }
}

// 上传封面
const uploadCover = () => {
  // TODO: 实现图片上传
  console.log('上传封面图')
  // 模拟上传成功
  article.value.cover = 'https://picx.zhimg.com/80/v2-974d2986b9970dc1a60e955ed6fb272e_400x224.webp'
}

// 上传图片
const uploadImage = () => {
  // TODO: 实现图片上传
  console.log('上传图片到内容')
  const imageUrl = 'https://picx.zhimg.com/80/v2-974d2986b9970dc1a60e955ed6fb272e_400x224.webp'
  document.execCommand('insertImage', false, imageUrl)
}

// 搜索标签
const searchTags = () => {
  if (tagSearchQuery.value.trim().length === 0) {
    tagSuggestions.value = []
    return
  }

  // TODO: 调用后端API /v1/topics/search
  // 模拟搜索结果
  tagSuggestions.value = [
    { id: 't1', name: 'Vue.js', icon: 'https://picx.zhimg.com/v2-abed1a8c04700ba7d72b45195223e0ff_l.jpg', followers: 234000 },
    { id: 't2', name: '前端开发', icon: 'https://picx.zhimg.com/v2-abed1a8c04700ba7d72b45195223e0ff_l.jpg', followers: 456000 },
    { id: 't3', name: 'JavaScript', icon: 'https://picx.zhimg.com/v2-abed1a8c04700ba7d72b45195223e0ff_l.jpg', followers: 567000 }
  ].filter(t => t.name.toLowerCase().includes(tagSearchQuery.value.toLowerCase()))
}

// 选择标签
const selectTag = (tag) => {
  if (selectedTags.value.find(t => t.id === tag.id)) {
    return // 已经选择过
  }
  if (selectedTags.value.length >= 5) {
    tagError.value = '最多只能选择5个标签'
    return
  }
  selectedTags.value.push(tag)
  article.value.tagIds.push(tag.id)
  tagSearchQuery.value = ''
  tagSuggestions.value = []
  showTagSuggestions.value = false
  tagError.value = ''
}

// 移除标签
const removeTag = (tagId) => {
  selectedTags.value = selectedTags.value.filter(t => t.id !== tagId)
  article.value.tagIds = article.value.tagIds.filter(id => id !== tagId)
  validateTags()
}

// 格式化数字
const formatNumber = (num) => {
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + 'w'
  }
  return num
}

// 自动保存
let autoSaveTimer = null
const triggerAutoSave = () => {
  clearTimeout(autoSaveTimer)
  autoSaveStatus.value = '正在保存...'

  autoSaveTimer = setTimeout(() => {
    saveDraft(true)
  }, 3000)
}

// 保存草稿
const saveDraft = (auto = false) => {
  console.log('保存草稿:', article.value)
  // TODO: 调用后端API /v1/drafts

  if (auto) {
    autoSaveStatus.value = '已自动保存'
  } else {
    alert('草稿已保存')
  }

  setTimeout(() => {
    if (autoSaveStatus.value === '已自动保存') {
      autoSaveStatus.value = '自动保存已开启'
    }
  }, 2000)
}

// 发布文章
const publishArticle = () => {
  validateTitle()
  validateTags()

  if (titleError.value || tagError.value) {
    return
  }

  if (wordCount.value < 100) {
    alert('文章内容不能少于100字')
    return
  }

  console.log('发布文章:', article.value)
  // TODO: 调用后端API /v1/articles
  alert('文章发布成功！')
  router.push('/creator')
}

// 键盘快捷键
const handleKeydown = (e) => {
  if (e.ctrlKey || e.metaKey) {
    switch (e.key.toLowerCase()) {
      case 'b':
        e.preventDefault()
        applyFormat('bold')
        break
      case 'i':
        e.preventDefault()
        applyFormat('italic')
        break
      case 'u':
        e.preventDefault()
        applyFormat('underline')
        break
      case 'k':
        e.preventDefault()
        insertElement('link')
        break
      case 's':
        e.preventDefault()
        saveDraft()
        break
    }
  }
}

// 点击外部关闭标签建议
const handleClickOutside = (e) => {
  if (!e.target.closest('.tag-search')) {
    showTagSuggestions.value = false
  }
}

onMounted(() => {
  document.addEventListener('keydown', handleKeydown)
  document.addEventListener('click', handleClickOutside)

  // 加载草稿
  // TODO: 调用后端API /v1/drafts/:id 如果是编辑模式
})

onUnmounted(() => {
  document.removeEventListener('keydown', handleKeydown)
  document.removeEventListener('click', handleClickOutside)
  clearTimeout(autoSaveTimer)
})
</script>

<style scoped>
.write-article-page {
  min-height: calc(100vh - 60px);
  background: #f6f6f6;
}

.write-container {
  display: flex;
  gap: 20px;
  max-width: 1400px;
  margin: 0 auto;
  padding: 20px;
}

.write-main {
  flex: 1;
  max-width: 900px;
}

/* 顶部工具栏 */
.write-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  background: white;
  border-radius: 4px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
}

.back-link {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #646464;
  text-decoration: none;
  font-size: 14px;
  transition: color 0.2s;
}

.back-link:hover {
  color: #0066ff;
}

.back-link svg {
  width: 20px;
  height: 20px;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.btn {
  padding: 8px 20px;
  font-size: 14px;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
  border: none;
}

.btn-outline {
  background: white;
  color: #0066ff;
  border: 1px solid #0066ff;
}

.btn-outline:hover {
  background: #e8f4ff;
}

.btn-primary {
  background: #0066ff;
  color: white;
}

.btn-primary:hover {
  background: #0052cc;
}

.btn-primary:disabled {
  background: #e1e4e8;
  color: #8590a6;
  cursor: not-allowed;
}

/* 编辑模式 */
.editor-mode {
  background: white;
  border-radius: 4px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  padding: 32px;
}

/* 标题区域 */
.title-section {
  margin-bottom: 24px;
}

.article-title-input {
  width: 100%;
  padding: 16px 0;
  font-size: 32px;
  font-weight: 600;
  border: none;
  border-bottom: 2px solid #f0f0f0;
  outline: none;
  transition: border-color 0.2s;
}

.article-title-input:focus {
  border-bottom-color: #0066ff;
}

.article-title-input.error {
  border-bottom-color: #ff6b6b;
}

.article-title-input::placeholder {
  color: #c0c0c0;
}

.error-text {
  color: #ff6b6b;
  font-size: 13px;
  margin-top: 6px;
}

.char-count {
  text-align: right;
  font-size: 13px;
  color: #8590a6;
  margin-top: 6px;
}

/* 封面图 */
.cover-section {
  margin-bottom: 24px;
}

.cover-preview {
  position: relative;
  width: 100%;
  max-width: 600px;
  margin-bottom: 16px;
}

.cover-preview img {
  width: 100%;
  border-radius: 4px;
}

.cover-remove {
  position: absolute;
  top: 8px;
  right: 8px;
  width: 32px;
  height: 32px;
  background: rgba(0, 0, 0, 0.6);
  border: none;
  border-radius: 50%;
  color: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.2s;
}

.cover-remove:hover {
  background: rgba(0, 0, 0, 0.8);
}

.cover-remove svg {
  width: 20px;
  height: 20px;
}

.cover-upload-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  background: #f6f6f6;
  border: 1px dashed #e1e4e8;
  border-radius: 4px;
  color: #646464;
  cursor: pointer;
  transition: all 0.2s;
}

.cover-upload-btn:hover {
  background: #e8f4ff;
  border-color: #0066ff;
  color: #0066ff;
}

.cover-upload-btn svg {
  width: 20px;
  height: 20px;
}

/* 编辑器 */
.editor-section {
  margin-bottom: 24px;
}

.editor-toolbar {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 8px;
  background: #f6f6f6;
  border: 1px solid #e1e4e8;
  border-bottom: none;
  border-radius: 4px 4px 0 0;
}

.toolbar-group {
  display: flex;
  gap: 4px;
}

.toolbar-divider {
  width: 1px;
  height: 24px;
  background: #e1e4e8;
  margin: 0 8px;
}

.toolbar-btn {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: white;
  border: 1px solid #e1e4e8;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 600;
  color: #646464;
  cursor: pointer;
  transition: all 0.2s;
}

.toolbar-btn:hover {
  background: #e8f4ff;
  border-color: #0066ff;
  color: #0066ff;
}

.toolbar-btn.active {
  background: #0066ff;
  border-color: #0066ff;
  color: white;
}

.heading-select {
  padding: 6px 12px;
  border: 1px solid #e1e4e8;
  border-radius: 4px;
  font-size: 13px;
  background: white;
  cursor: pointer;
}

.editor-content {
  min-height: 500px;
  padding: 20px;
  font-size: 16px;
  line-height: 1.8;
  border: 1px solid #e1e4e8;
  border-radius: 0 0 4px 4px;
  outline: none;
}

.editor-content:focus {
  border-color: #0066ff;
}

.editor-content .placeholder {
  color: #c0c0c0;
  pointer-events: none;
}

.editor-content:deep(h2) {
  font-size: 24px;
  font-weight: 600;
  margin: 24px 0 16px;
}

.editor-content:deep(h3) {
  font-size: 20px;
  font-weight: 600;
  margin: 20px 0 12px;
}

.editor-content:deep(h4) {
  font-size: 18px;
  font-weight: 600;
  margin: 16px 0 10px;
}

.editor-content:deep(blockquote) {
  border-left: 4px solid #0066ff;
  padding-left: 16px;
  margin: 16px 0;
  color: #646464;
}

.editor-content:deep(pre) {
  background: #f6f6f6;
  padding: 16px;
  border-radius: 4px;
  overflow-x: auto;
  font-family: 'Monaco', 'Menlo', monospace;
  font-size: 14px;
}

.editor-content:deep(img) {
  max-width: 100%;
  border-radius: 4px;
  margin: 16px 0;
}

.editor-footer {
  text-align: right;
  margin-top: 8px;
}

.word-count {
  font-size: 13px;
  color: #8590a6;
}

/* 摘要区域 */
.summary-section {
  margin-bottom: 24px;
}

.section-label {
  display: block;
  font-size: 15px;
  font-weight: 500;
  color: #1a1a1a;
  margin-bottom: 8px;
}

.required {
  color: #ff6b6b;
}

.optional {
  font-size: 13px;
  color: #8590a6;
  font-weight: normal;
}

.summary-textarea {
  width: 100%;
  padding: 12px 16px;
  font-size: 14px;
  line-height: 1.6;
  border: 1px solid #e1e4e8;
  border-radius: 4px;
  resize: vertical;
  font-family: inherit;
}

.summary-textarea:focus {
  outline: none;
  border-color: #0066ff;
  box-shadow: 0 0 0 3px rgba(0, 102, 255, 0.1);
}

/* 专栏选择 */
.column-section {
  margin-bottom: 24px;
}

.column-select {
  width: 100%;
  padding: 12px 16px;
  font-size: 14px;
  border: 1px solid #e1e4e8;
  border-radius: 4px;
  background: white;
  cursor: pointer;
}

.column-select:focus {
  outline: none;
  border-color: #0066ff;
  box-shadow: 0 0 0 3px rgba(0, 102, 255, 0.1);
}

/* 标签区域 */
.tags-section {
  margin-bottom: 24px;
}

.selected-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
}

.tag-item {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  background: #e8f4ff;
  border-radius: 16px;
}

.tag-name {
  font-size: 13px;
  color: #0066ff;
  text-decoration: none;
}

.tag-name:hover {
  text-decoration: underline;
}

.tag-remove {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  padding: 0;
  background: none;
  border: none;
  color: #0066ff;
  cursor: pointer;
  opacity: 0.6;
  transition: opacity 0.2s;
}

.tag-remove:hover {
  opacity: 1;
}

.tag-remove svg {
  width: 100%;
  height: 100%;
}

.tag-search {
  position: relative;
}

.tag-input {
  width: 100%;
  padding: 12px 16px;
  font-size: 14px;
  border: 1px solid #e1e4e8;
  border-radius: 4px;
  transition: all 0.2s;
}

.tag-input:focus {
  outline: none;
  border-color: #0066ff;
  box-shadow: 0 0 0 3px rgba(0, 102, 255, 0.1);
}

.tag-input.error {
  border-color: #ff6b6b;
}

.tag-suggestions {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: white;
  border: 1px solid #e1e4e8;
  border-top: none;
  border-radius: 0 0 4px 4px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  max-height: 300px;
  overflow-y: auto;
  z-index: 10;
}

.tag-suggestion-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.tag-suggestion-item:hover {
  background: #f6f6f6;
}

.tag-icon {
  width: 32px;
  height: 32px;
  border-radius: 4px;
  background-color: #f0f0f0;
  background-size: cover;
  background-position: center;
  flex-shrink: 0;
}

.tag-info {
  flex: 1;
  min-width: 0;
}

.tag-suggestion-name {
  font-size: 14px;
  font-weight: 500;
  color: #1a1a1a;
  margin-bottom: 4px;
}

.tag-stats {
  font-size: 12px;
  color: #8590a6;
}

/* 发布设置 */
.publish-settings {
  display: flex;
  gap: 24px;
  padding: 16px 0;
  border-top: 1px solid #f0f0f0;
}

.setting-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #1a1a1a;
  cursor: pointer;
}

.setting-item input[type="checkbox"] {
  width: 18px;
  height: 18px;
  cursor: pointer;
}

/* 预览模式 */
.preview-mode {
  background: white;
  border-radius: 4px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  padding: 48px;
}

.preview-header {
  margin-bottom: 32px;
}

.preview-title {
  font-size: 32px;
  font-weight: 600;
  line-height: 1.4;
  margin: 0 0 24px 0;
}

.preview-meta {
  display: flex;
  align-items: center;
  gap: 16px;
}

.preview-author {
  display: flex;
  align-items: center;
  gap: 12px;
}

.author-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: #f0f0f0;
  background-size: cover;
  background-position: center;
}

.author-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.author-name {
  font-size: 15px;
  font-weight: 500;
  color: #1a1a1a;
}

.preview-time {
  font-size: 13px;
  color: #8590a6;
}

.preview-cover {
  margin-bottom: 32px;
}

.preview-cover img {
  width: 100%;
  border-radius: 4px;
}

.preview-content {
  font-size: 16px;
  line-height: 1.8;
  color: #1a1a1a;
  margin-bottom: 32px;
}

.preview-content :deep(h2) {
  font-size: 24px;
  font-weight: 600;
  margin: 32px 0 16px;
}

.preview-content :deep(h3) {
  font-size: 20px;
  font-weight: 600;
  margin: 24px 0 12px;
}

.preview-content :deep(img) {
  max-width: 100%;
  border-radius: 4px;
  margin: 16px 0;
}

.empty-preview {
  color: #c0c0c0;
  text-align: center;
  padding: 60px 0;
}

.preview-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 24px;
}

.preview-tag {
  padding: 6px 12px;
  background: #e8f4ff;
  color: #0066ff;
  border-radius: 16px;
  font-size: 13px;
}

.preview-footer {
  padding-top: 24px;
  border-top: 1px solid #f0f0f0;
}

.preview-stats {
  display: flex;
  gap: 8px;
  font-size: 13px;
  color: #8590a6;
}

/* 侧边栏 */
.write-sidebar {
  width: 320px;
  flex-shrink: 0;
}

.sidebar-card {
  background: white;
  border-radius: 4px;
  padding: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  margin-bottom: 16px;
}

.sidebar-title {
  font-size: 16px;
  font-weight: 600;
  margin: 0 0 16px 0;
}

.tips-list {
  margin: 0;
  padding-left: 20px;
  line-height: 1.8;
  color: #646464;
  font-size: 14px;
}

.tips-list li {
  margin-bottom: 8px;
}

.shortcuts-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.shortcut-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 13px;
}

.shortcut-key {
  padding: 4px 8px;
  background: #f6f6f6;
  border-radius: 4px;
  font-family: monospace;
  color: #646464;
}

.shortcut-desc {
  color: #1a1a1a;
}

.auto-save-status {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #646464;
}

.save-icon {
  width: 16px;
  height: 16px;
  color: #0066ff;
}

@media (max-width: 1024px) {
  .write-sidebar {
    display: none;
  }

  .write-main {
    max-width: 100%;
  }
}

@media (max-width: 768px) {
  .write-container {
    padding: 12px;
  }

  .editor-mode,
  .preview-mode {
    padding: 20px;
  }

  .article-title-input {
    font-size: 24px;
  }

  .preview-title {
    font-size: 24px;
  }

  .header-actions {
    flex-wrap: wrap;
  }

  .btn {
    flex: 1;
    min-width: 80px;
  }
}
</style>
