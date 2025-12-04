<template>
  <div class="ask-question-page">
    <div class="ask-container">
      <div class="ask-main">
        <!-- 页面标题 -->
        <div class="page-header">
          <h1 class="page-title">提问</h1>
          <RouterLink to="/creator" class="back-link">← 返回创作中心</RouterLink>
        </div>

        <!-- 问题编辑器 -->
        <div class="question-editor card">
          <!-- 问题标题 -->
          <div class="form-group">
            <label class="form-label">
              问题标题
              <span class="required">*</span>
            </label>
            <input
              v-model="question.title"
              type="text"
              class="title-input"
              :class="{ error: titleError }"
              placeholder="请用一句话提出你的问题，标题长度不少于10个字"
              maxlength="100"
              @input="validateTitle"
            />
            <div class="input-footer">
              <span v-if="titleError" class="error-text">{{ titleError }}</span>
              <span class="char-count" :class="{ warning: question.title.length > 90 }">
                {{ question.title.length }}/100
              </span>
            </div>
          </div>

          <!-- 问题描述 -->
          <div class="form-group">
            <label class="form-label">
              问题描述
              <span class="optional">（可选）</span>
            </label>
            <div class="editor-toolbar">
              <button
                v-for="tool in editorTools"
                :key="tool.id"
                class="toolbar-btn"
                :class="{ active: tool.active }"
                :title="tool.title"
                @click="applyFormat(tool.id)"
              >
                {{ tool.icon }}
              </button>
            </div>
            <textarea
              v-model="question.description"
              class="description-textarea"
              placeholder="添加问题的背景、条件等详细信息，让回答者更准确地解答你的问题（可选，200字以上将会被推荐）"
              rows="8"
              @input="updateCharCount"
            ></textarea>
            <div class="input-footer">
              <span class="char-count">{{ question.description.length }} 字</span>
            </div>
          </div>

          <!-- 话题选择 -->
          <div class="form-group">
            <label class="form-label">
              添加话题
              <span class="required">*</span>
            </label>
            <div class="topics-container">
              <!-- 已选话题 -->
              <div v-if="selectedTopics.length > 0" class="selected-topics">
                <div v-for="topic in selectedTopics" :key="topic.id" class="topic-tag">
                  <RouterLink :to="`/topic/${topic.id}`" class="topic-name">
                    {{ topic.name }}
                  </RouterLink>
                  <button class="topic-remove" @click="removeTopic(topic.id)">
                    <svg viewBox="0 0 24 24" fill="currentColor">
                      <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
                    </svg>
                  </button>
                </div>
              </div>

              <!-- 话题搜索 -->
              <div class="topic-search">
                <input
                  v-model="topicSearchQuery"
                  type="text"
                  class="topic-input"
                  :class="{ error: topicError }"
                  placeholder="请输入话题关键词进行搜索"
                  @input="searchTopics"
                  @focus="showTopicSuggestions = true"
                />

                <!-- 话题建议列表 -->
                <div v-if="showTopicSuggestions && topicSuggestions.length > 0" class="topic-suggestions">
                  <div
                    v-for="topic in topicSuggestions"
                    :key="topic.id"
                    class="topic-suggestion-item"
                    @click="selectTopic(topic)"
                  >
                    <div class="topic-icon" :style="{ backgroundImage: `url(${topic.icon})` }"></div>
                    <div class="topic-info">
                      <div class="topic-suggestion-name">{{ topic.name }}</div>
                      <div class="topic-stats">{{ formatNumber(topic.followers) }} 人关注 · {{ topic.questions }} 个问题</div>
                    </div>
                  </div>
                </div>
              </div>

              <div v-if="topicError" class="error-text">{{ topicError }}</div>
            </div>
          </div>

          <!-- 发布选项 -->
          <div class="publish-options">
            <label class="option-checkbox">
              <input type="checkbox" v-model="question.anonymous" />
              <span>匿名发布</span>
              <span class="option-tip">（匿名发布后，其他用户将看不到你的个人信息）</span>
            </label>
          </div>

          <!-- 提交按钮 -->
          <div class="submit-section">
            <button class="btn btn-outline" @click="saveDraft">
              保存草稿
            </button>
            <button
              class="btn btn-primary"
              :disabled="!canPublish"
              @click="publishQuestion"
            >
              发布问题
            </button>
          </div>
        </div>

        <!-- 提问指南 -->
        <div class="question-guide card">
          <h3 class="guide-title">📝 提问指南</h3>
          <ul class="guide-list">
            <li>标题应清晰简洁，便于他人理解问题核心</li>
            <li>建议添加问题背景和条件，帮助获得更准确的回答</li>
            <li>选择合适的话题，让问题被更多相关领域的用户看到</li>
            <li>遵守社区规范，不发布违法违规、人身攻击等内容</li>
            <li>问题发布后可以继续编辑和补充</li>
          </ul>
        </div>
      </div>

      <!-- 右侧边栏 -->
      <aside class="ask-sidebar">
        <!-- 推荐话题 -->
        <div class="sidebar-card card">
          <h3 class="sidebar-title">热门话题推荐</h3>
          <div class="recommended-topics">
            <div
              v-for="topic in recommendedTopics"
              :key="topic.id"
              class="recommended-topic"
              @click="selectTopic(topic)"
            >
              <div class="topic-icon-small" :style="{ backgroundImage: `url(${topic.icon})` }"></div>
              <div class="recommended-topic-info">
                <div class="recommended-topic-name">{{ topic.name }}</div>
                <div class="recommended-topic-followers">{{ formatNumber(topic.followers) }} 关注</div>
              </div>
            </div>
          </div>
        </div>

        <!-- 提问建议 -->
        <div class="sidebar-card card">
          <h3 class="sidebar-title">💡 提问建议</h3>
          <div class="tips-list">
            <div class="tip-item">
              <div class="tip-icon">✓</div>
              <div class="tip-text">问题标题长度至少10个字</div>
            </div>
            <div class="tip-item">
              <div class="tip-icon">✓</div>
              <div class="tip-text">至少选择一个相关话题</div>
            </div>
            <div class="tip-item">
              <div class="tip-icon">✓</div>
              <div class="tip-text">描述超过200字更易被推荐</div>
            </div>
          </div>
        </div>

        <!-- 相似问题 -->
        <div v-if="similarQuestions.length > 0" class="sidebar-card card">
          <h3 class="sidebar-title">可能相关的问题</h3>
          <div class="similar-questions">
            <RouterLink
              v-for="q in similarQuestions"
              :key="q.id"
              :to="`/question/${q.id}`"
              class="similar-question"
            >
              <div class="similar-question-title">{{ q.title }}</div>
              <div class="similar-question-stats">{{ q.answerCount }} 个回答</div>
            </RouterLink>
          </div>
        </div>
      </aside>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, inject, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useQuestionStore } from '@/stores/question'
import { useTopicStore } from '@/stores/topic'

const router = useRouter()
const questionStore = useQuestionStore()
const topicStore = useTopicStore()
const toast = inject('toast')

// 问题数据
const question = ref({
  title: '',
  description: '',
  topicIds: [],
  anonymous: false
})

// 表单验证错误
const titleError = ref('')
const topicError = ref('')

// 已选话题
const selectedTopics = ref([])

// 话题搜索
const topicSearchQuery = ref('')
const showTopicSuggestions = ref(false)
const topicSuggestions = ref([])
const topicsLoaded = ref(false)
let topicsInitPromise = null

const ensureTopicsLoaded = async () => {
  if (topicsLoaded.value) {
    return
  }

  if (!topicsInitPromise) {
    topicsInitPromise = topicStore.loadTopics(0, 100)
      .then(() => {
        topicsLoaded.value = true
      })
      .catch((error) => {
        console.error('加载话题失败:', error)
        toast?.error('话题加载失败，请稍后重试')
        throw error
      })
      .finally(() => {
        topicsInitPromise = null
      })
  }

  return topicsInitPromise
}

onMounted(() => {
  ensureTopicsLoaded().catch(() => {})
})

// 推荐话题
const recommendedTopics = ref([
  { id: 't1', name: '前端开发', icon: 'https://picx.zhimg.com/v2-abed1a8c04700ba7d72b45195223e0ff_l.jpg', followers: 234000, questions: 12000 },
  { id: 't2', name: 'Vue.js', icon: 'https://picx.zhimg.com/v2-abed1a8c04700ba7d72b45195223e0ff_l.jpg', followers: 156000, questions: 8900 },
  { id: 't3', name: 'JavaScript', icon: 'https://picx.zhimg.com/v2-abed1a8c04700ba7d72b45195223e0ff_l.jpg', followers: 567000, questions: 34000 },
  { id: 't4', name: 'React', icon: 'https://picx.zhimg.com/v2-abed1a8c04700ba7d72b45195223e0ff_l.jpg', followers: 298000, questions: 15000 }
])

// 相似问题
const similarQuestions = ref([])

// 编辑器工具栏
const editorTools = ref([
  { id: 'bold', title: '加粗', icon: 'B', active: false },
  { id: 'italic', title: '斜体', icon: 'I', active: false },
  { id: 'link', title: '插入链接', icon: '🔗', active: false },
  { id: 'image', title: '插入图片', icon: '🖼️', active: false },
  { id: 'code', title: '插入代码', icon: '</>', active: false }
])

// 验证标题
const validateTitle = () => {
  titleError.value = ''
  if (question.value.title.length > 0 && question.value.title.length < 10) {
    titleError.value = '标题长度不能少于10个字'
  }
}

// 验证话题
const validateTopics = () => {
  topicError.value = ''
  if (selectedTopics.value.length === 0) {
    topicError.value = '请至少选择一个话题'
  }
}

// 更新字符计数
const updateCharCount = () => {
  // 可以在这里添加额外逻辑
}

// 格式化数字
const formatNumber = (num) => {
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + 'w'
  }
  return num
}

// 搜索话题
const searchTopics = async () => {
  const query = topicSearchQuery.value.trim()
  if (query.length === 0) {
    topicSuggestions.value = []
    return
  }

  try {
    await ensureTopicsLoaded()

    // Use topicStore to search topics
    const results = topicStore.searchTopics(query)
    topicSuggestions.value = results
  } catch (error) {
    console.error('搜索话题失败:', error)
    // Fallback to hardcoded data if API fails
    topicSuggestions.value = recommendedTopics.value.filter(t =>
      t.name.includes(query)
    )
  }
}

// 选择话题
const selectTopic = (topic) => {
  if (selectedTopics.value.find(t => t.id === topic.id)) {
    return // 已经选择过
  }
  if (selectedTopics.value.length >= 5) {
    topicError.value = '最多只能选择5个话题'
    return
  }
  selectedTopics.value.push(topic)
  question.value.topicIds.push(topic.id)
  topicSearchQuery.value = ''
  topicSuggestions.value = []
  showTopicSuggestions.value = false
  topicError.value = ''
}

// 移除话题
const removeTopic = (topicId) => {
  selectedTopics.value = selectedTopics.value.filter(t => t.id !== topicId)
  question.value.topicIds = question.value.topicIds.filter(id => id !== topicId)
  validateTopics()
}

// 应用格式
const applyFormat = (format) => {
  console.log('应用格式:', format)
  // TODO: 实现富文本编辑功能
}

// 是否可以发布
const canPublish = computed(() => {
  return question.value.title.length >= 10 && selectedTopics.value.length > 0
})

// 保存草稿
const saveDraft = () => {
  console.log('保存草稿')
  // TODO: 调用后端API /v1/drafts
  alert('草稿已保存')
}

// 发布问题
const publishQuestion = async () => {
  validateTitle()
  validateTopics()

  if (titleError.value || topicError.value) {
    return
  }

  try {
    // Create question using questionStore
    // Backend expects: { title, body, topics: [topic names] }
    const newQuestion = await questionStore.createQuestion({
      title: question.value.title,
      body: question.value.description || '提问者暂未提供详细描述。',
      topics: selectedTopics.value.map(t => t.name) // Use topic names, not IDs
    })

    toast?.success('问题发布成功！')

    // Navigate to the newly created question
    router.push(`/question/${newQuestion.id}`)
  } catch (error) {
    console.error('发布问题失败:', error)
    toast?.error(error.message || '发布失败，请重试')
  }
}

// 监听标题变化，搜索相似问题
watch(() => question.value.title, (newTitle) => {
  if (newTitle.length >= 5) {
    // TODO: 调用后端API搜索相似问题
    // 模拟相似问题
    similarQuestions.value = [
      { id: 'q1', title: 'Vue 3 和 Vue 2 有什么区别？', answerCount: 234 },
      { id: 'q2', title: '如何学习前端开发？', answerCount: 567 }
    ]
  } else {
    similarQuestions.value = []
  }
}, { debounce: 500 })

// 点击外部关闭话题建议
document.addEventListener('click', (e) => {
  if (!e.target.closest('.topic-search')) {
    showTopicSuggestions.value = false
  }
})
</script>

<style scoped>
.ask-question-page {
  min-height: calc(100vh - 60px);
  background: #f6f6f6;
  padding: 20px 0;
}

.ask-container {
  display: flex;
  gap: 20px;
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

.ask-main {
  flex: 1;
  max-width: 800px;
}

.card {
  background: white;
  border-radius: 4px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
}

/* 页面头部 */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.page-title {
  font-size: 28px;
  font-weight: 600;
  margin: 0;
}

.back-link {
  font-size: 14px;
  color: #0066ff;
  text-decoration: none;
}

.back-link:hover {
  text-decoration: underline;
}

/* 问题编辑器 */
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

.required {
  color: #ff6b6b;
}

.optional {
  font-size: 13px;
  color: #8590a6;
  font-weight: normal;
}

.title-input {
  width: 100%;
  padding: 12px 16px;
  font-size: 16px;
  border: 1px solid #e1e4e8;
  border-radius: 4px;
  transition: all 0.2s;
}

.title-input:focus {
  outline: none;
  border-color: #0066ff;
  box-shadow: 0 0 0 3px rgba(0, 102, 255, 0.1);
}

.title-input.error {
  border-color: #ff6b6b;
}

.input-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 6px;
  font-size: 13px;
}

.error-text {
  color: #ff6b6b;
}

.char-count {
  color: #8590a6;
}

.char-count.warning {
  color: #ff8800;
}

/* 编辑器工具栏 */
.editor-toolbar {
  display: flex;
  gap: 4px;
  padding: 8px;
  background: #f6f6f6;
  border: 1px solid #e1e4e8;
  border-bottom: none;
  border-radius: 4px 4px 0 0;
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

.description-textarea {
  width: 100%;
  padding: 12px 16px;
  font-size: 15px;
  line-height: 1.8;
  border: 1px solid #e1e4e8;
  border-radius: 0 0 4px 4px;
  resize: vertical;
  font-family: inherit;
}

.description-textarea:focus {
  outline: none;
  border-color: #0066ff;
  box-shadow: 0 0 0 3px rgba(0, 102, 255, 0.1);
}

/* 话题选择 */
.topics-container {
  position: relative;
}

.selected-topics {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
}

.topic-tag {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  background: #e8f4ff;
  border-radius: 16px;
}

.topic-name {
  font-size: 13px;
  color: #0066ff;
  text-decoration: none;
}

.topic-name:hover {
  text-decoration: underline;
}

.topic-remove {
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

.topic-remove:hover {
  opacity: 1;
}

.topic-remove svg {
  width: 100%;
  height: 100%;
}

.topic-search {
  position: relative;
}

.topic-input {
  width: 100%;
  padding: 12px 16px;
  font-size: 14px;
  border: 1px solid #e1e4e8;
  border-radius: 4px;
  transition: all 0.2s;
}

.topic-input:focus {
  outline: none;
  border-color: #0066ff;
  box-shadow: 0 0 0 3px rgba(0, 102, 255, 0.1);
}

.topic-input.error {
  border-color: #ff6b6b;
}

.topic-suggestions {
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

.topic-suggestion-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.topic-suggestion-item:hover {
  background: #f6f6f6;
}

.topic-icon {
  width: 40px;
  height: 40px;
  border-radius: 4px;
  background-color: #f0f0f0;
  background-size: cover;
  background-position: center;
  flex-shrink: 0;
}

.topic-info {
  flex: 1;
  min-width: 0;
}

.topic-suggestion-name {
  font-size: 14px;
  font-weight: 500;
  color: #1a1a1a;
  margin-bottom: 4px;
}

.topic-stats {
  font-size: 12px;
  color: #8590a6;
}

/* 发布选项 */
.publish-options {
  padding: 16px 0;
  border-top: 1px solid #f0f0f0;
  border-bottom: 1px solid #f0f0f0;
  margin-bottom: 24px;
}

.option-checkbox {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #1a1a1a;
  cursor: pointer;
}

.option-checkbox input[type="checkbox"] {
  width: 18px;
  height: 18px;
  cursor: pointer;
}

.option-tip {
  font-size: 13px;
  color: #8590a6;
  margin-left: 4px;
}

/* 提交按钮 */
.submit-section {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}

.btn {
  padding: 10px 24px;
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

/* 提问指南 */
.guide-title {
  font-size: 16px;
  font-weight: 600;
  margin: 0 0 16px 0;
}

.guide-list {
  margin: 0;
  padding-left: 20px;
  line-height: 1.8;
  color: #646464;
  font-size: 14px;
}

.guide-list li {
  margin-bottom: 8px;
}

/* 侧边栏 */
.ask-sidebar {
  width: 300px;
  flex-shrink: 0;
}

.sidebar-card {
  margin-bottom: 16px;
}

.sidebar-title {
  font-size: 16px;
  font-weight: 600;
  margin: 0 0 16px 0;
}

/* 推荐话题 */
.recommended-topics {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.recommended-topic {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px;
  border-radius: 4px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.recommended-topic:hover {
  background: #f6f6f6;
}

.topic-icon-small {
  width: 32px;
  height: 32px;
  border-radius: 4px;
  background-color: #f0f0f0;
  background-size: cover;
  background-position: center;
  flex-shrink: 0;
}

.recommended-topic-info {
  flex: 1;
  min-width: 0;
}

.recommended-topic-name {
  font-size: 14px;
  font-weight: 500;
  color: #1a1a1a;
  margin-bottom: 4px;
}

.recommended-topic-followers {
  font-size: 12px;
  color: #8590a6;
}

/* 提问建议 */
.tips-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.tip-item {
  display: flex;
  align-items: flex-start;
  gap: 8px;
}

.tip-icon {
  width: 18px;
  height: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #e8f4ff;
  color: #0066ff;
  border-radius: 50%;
  font-size: 12px;
  flex-shrink: 0;
  margin-top: 2px;
}

.tip-text {
  font-size: 13px;
  color: #646464;
  line-height: 1.6;
}

/* 相似问题 */
.similar-questions {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.similar-question {
  padding: 12px;
  background: #f6f6f6;
  border-radius: 4px;
  text-decoration: none;
  transition: background-color 0.2s;
}

.similar-question:hover {
  background: #e8f4ff;
}

.similar-question-title {
  font-size: 14px;
  color: #1a1a1a;
  line-height: 1.5;
  margin-bottom: 6px;
}

.similar-question-stats {
  font-size: 12px;
  color: #8590a6;
}

@media (max-width: 1024px) {
  .ask-sidebar {
    display: none;
  }

  .ask-main {
    max-width: 100%;
  }
}

@media (max-width: 768px) {
  .ask-container {
    padding: 0 12px;
  }

  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .submit-section {
    flex-direction: column;
  }

  .submit-section .btn {
    width: 100%;
  }
}
</style>
