<template>
  <div class="question-page">
    <div class="container">
      <div class="question-container">
        <!-- 主内容区 -->
        <div class="question-main">
          <!-- 问题卡片 -->
          <div class="question-card card">
            <!-- 问题标题 -->
            <h1 class="question-title">{{ question.title }}</h1>

            <!-- 问题元信息 -->
            <div class="question-meta">
              <button class="meta-btn">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                </svg>
                <span>邀请回答</span>
              </button>
              <button class="meta-btn">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
                </svg>
                <span>好问题</span>
                <span v-if="question.stats.goodQuestion > 0">{{ question.stats.goodQuestion }}</span>
              </button>
              <button class="meta-btn">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/>
                </svg>
                <span>{{ question.stats.comments }} 条评论</span>
              </button>
              <button class="meta-btn">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z"/>
                </svg>
                <span>分享</span>
              </button>
            </div>

            <!-- 问题描述 -->
            <div v-if="question.description" class="question-description" v-html="question.description"></div>

            <!-- 关注和浏览信息 -->
            <div class="question-stats">
              <span class="stat-item">{{ question.stats.followers }} 人关注该问题</span>
              <span class="stat-separator">·</span>
              <span class="stat-item">{{ formatNumber(question.stats.views) }} 次浏览</span>
            </div>

            <!-- 关注问题按钮 -->
            <div class="question-actions">
              <button
                class="btn btn-primary"
                :class="{ following: question.userInteraction.followed }"
                @click="handleFollowQuestion"
              >
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path v-if="!question.userInteraction.followed" d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>
                  <path v-else d="M9 16.2L4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4L9 16.2z"/>
                </svg>
                {{ question.userInteraction.followed ? '已关注问题' : '关注问题' }}
              </button>
              <button class="btn btn-outline" @click="handleWriteAnswer">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>
                </svg>
                写回答
              </button>
            </div>
          </div>

          <!-- 回答编辑器 -->
          <div v-if="showAnswerEditor" class="answer-editor card">
            <h3 class="editor-title">写回答</h3>
            <textarea
              v-model="answerContent"
              class="answer-textarea"
              placeholder="请输入你的回答（至少10个字）..."
              rows="8"
            ></textarea>
            <div class="editor-footer">
              <span class="char-count">{{ answerContent.length }} 字</span>
              <div class="editor-actions">
                <button class="btn btn-outline" @click="cancelAnswer">取消</button>
                <button
                  class="btn btn-primary"
                  :disabled="answerContent.trim().length < 10"
                  @click="submitAnswer"
                >
                  发布回答
                </button>
              </div>
            </div>
          </div>

          <!-- 回答排序 -->
          <div class="answer-sort card">
            <span class="sort-label">{{ question.stats.answers }} 个回答</span>
            <div class="sort-buttons">
              <button
                class="sort-btn"
                :class="{ active: sortType === 'default' }"
                @click="sortType = 'default'"
              >
                默认排序
              </button>
              <button
                class="sort-btn"
                :class="{ active: sortType === 'time' }"
                @click="sortType = 'time'"
              >
                时间排序
              </button>
            </div>
          </div>

          <!-- 回答列表 -->
          <div class="answer-list">
            <div v-for="answer in sortedAnswers" :key="answer.id" class="answer-item">
              <AnswerCard
                :answer="answer"
                @like="handleLikeAnswer"
                @dislike="handleDislikeAnswer"
                @comment="handleCommentAnswer"
                @share="handleShareAnswer"
                @collect="handleCollectAnswer"
                @follow="handleFollowAuthor"
              />

              <!-- 评论区 -->
              <CommentSection
                v-if="showComments[answer.id]"
                :target-id="answer.id"
                target-type="answer"
                :comments="answerComments[answer.id] || []"
                :has-more="false"
                @submit="handleSubmitComment"
                @reply="handleReplyComment"
                @like="handleLikeComment"
                @load-more="handleLoadMoreComments"
              />
            </div>
          </div>

          <!-- 加载更多 -->
          <div v-if="hasMoreAnswers" class="load-more">
            <button class="btn btn-outline" @click="loadMoreAnswers">
              加载更多回答
            </button>
          </div>
        </div>

        <!-- 侧边栏 -->
        <aside class="question-sidebar">
          <!-- 相关问题 -->
          <div class="sidebar-card card">
            <h3 class="sidebar-title">相关问题</h3>
            <div class="related-questions">
              <a
                v-for="related in relatedQuestions"
                :key="related.id"
                :href="`/question/${related.id}`"
                class="related-item"
              >
                <div class="related-title">{{ related.title }}</div>
                <div class="related-stats">
                  {{ related.answerCount }} 个回答 · {{ formatNumber(related.followers) }} 人关注
                </div>
              </a>
            </div>
          </div>

          <!-- 问题标签 -->
          <div v-if="question.topics && question.topics.length > 0" class="sidebar-card card">
            <h3 class="sidebar-title">问题标签</h3>
            <div class="topic-tags">
              <a
                v-for="topic in question.topics"
                :key="topic.id"
                :href="`/topic/${topic.id}`"
                class="topic-tag"
              >
                {{ topic.name }}
              </a>
            </div>
          </div>
        </aside>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, inject } from 'vue'
import { useRoute } from 'vue-router'
import { useQuestionStore } from '@/stores/question'
import { useAnswerStore } from '@/stores/answer'
import AnswerCard from '@/components/AnswerCard.vue'
import CommentSection from '@/components/CommentSection.vue'
import * as commentsApi from '@/api/comments'

const route = useRoute()
const questionStore = useQuestionStore()
const answerStore = useAnswerStore()
const toast = inject('toast')

// 问题数据
const question = ref({
  id: '',
  title: '',
  description: '',
  topics: [],
  stats: {
    answers: 0,
    comments: 0,
    followers: 0,
    views: 0,
    goodQuestion: 0
  },
  userInteraction: {
    followed: false
  },
  createdAt: '',
  updatedAt: ''
})

// 回答列表
const answers = ref([])
const hasMoreAnswers = ref(false)
const sortType = ref('default')  // 'default' | 'time'

// 相关问题
const relatedQuestions = ref([])

// 评论相关
const showComments = ref({}) // { answerId: boolean }
const answerComments = ref({}) // { answerId: [comments] }
const commentCounts = ref({}) // { answerId: number }

// 排序后的回答
const sortedAnswers = computed(() => {
  const list = [...answers.value]
  if (sortType.value === 'time') {
    return list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  }
  return list  // 默认排序由后端决定
})

// 加载问题数据
const loadQuestion = async () => {
  const questionId = route.params.id

  try {
    // Load question from API
    const questionData = await questionStore.getQuestion(questionId)

    // Map API response to local format
    question.value = {
      id: questionData.id,
      title: questionData.title,
      description: questionData.body,
      topics: questionData.topics ? questionData.topics.map((name, index) => ({
        id: `t${index}`,
        name: name
      })) : [],
      stats: {
        answers: questionData.answerCount || 0,
        comments: 0, // Not provided by API
        followers: 0, // Not provided by API
        views: 0, // Not provided by API
        goodQuestion: questionData.agreeCount || 0
      },
      userInteraction: {
        followed: false
      },
      createdAt: questionData.createdAt,
      updatedAt: questionData.updatedAt
    }

    // Load answers
    await loadAnswers()

    // Load related questions
    await loadRelatedQuestions()
  } catch (error) {
    console.error('加载问题失败:', error)
    toast?.error('加载问题失败，请重试')
  }
}

// 加载回答列表
const loadAnswers = async () => {
  const questionId = route.params.id

  try {
    // Load answers from API
    await answerStore.loadAnswers(questionId, 0)
    const answersData = answerStore.getQuestionAnswers(questionId)

    // Map API data to component format
    answers.value = (answersData || []).map(answer => ({
      id: answer.id,
      author: {
        id: answer.author.id,
        name: answer.author.displayName,
        avatar: answer.author.avatarUrl,
        bio: answer.author.bio || ''
      },
      content: answer.body,
      images: [],
      video: null,
      stats: {
        likes: answer.agreeCount || 0,
        dislikes: 0,
        comments: answer.commentCount || 0,
        collects: 0
      },
      userInteraction: {
        liked: answer.hasAgreed || false,
        disliked: false,
        collected: false
      },
      createdAt: answer.createdAt,
      updatedAt: answer.updatedAt
    }))

    hasMoreAnswers.value = answersData && answersData.length >= 20
  } catch (error) {
    console.error('加载回答失败:', error)
    answers.value = []
    hasMoreAnswers.value = false
  }
}

// 加载相关问题
const loadRelatedQuestions = async () => {
  // TODO: 调用后端API /v1/questions/:id/related
  relatedQuestions.value = [
    {
      id: 'q1',
      title: '为什么美国人那么喜欢BBQ?',
      answerCount: 89,
      followers: 1234
    },
    {
      id: 'q2',
      title: '中国烧烤有哪些地域特色?',
      answerCount: 156,
      followers: 3456
    },
    {
      id: 'q3',
      title: '如何在家做出正宗的美式BBQ?',
      answerCount: 234,
      followers: 5678
    }
  ]
}

// 格式化数字
const formatNumber = (num) => {
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + 'w'
  }
  return num
}

// 关注问题
const handleFollowQuestion = () => {
  question.value.userInteraction.followed = !question.value.userInteraction.followed
  // TODO: 调用后端API
}

// 写回答
const showAnswerEditor = ref(false)
const answerContent = ref('')

const handleWriteAnswer = () => {
  showAnswerEditor.value = true
}

const submitAnswer = async () => {
  if (!answerContent.value.trim() || answerContent.value.trim().length < 10) {
    toast?.error('回答内容不能少于10个字')
    return
  }

  try {
    const newAnswer = await answerStore.createAnswer(route.params.id, {
      body: answerContent.value.trim()
    })

    toast?.success('回答发布成功！')

    // Reload answers to show the new answer
    await loadAnswers()

    // Close editor and clear content
    showAnswerEditor.value = false
    answerContent.value = ''
  } catch (error) {
    console.error('发布回答失败:', error)
    toast?.error(error.message || '发布失败，请重试')
  }
}

const cancelAnswer = () => {
  showAnswerEditor.value = false
  answerContent.value = ''
}

// 点赞回答
const handleLikeAnswer = async (answerId) => {
  const answer = answers.value.find(a => a.id === answerId)
  if (!answer) return

  const wasLiked = answer.userInteraction.liked

  try {
    await answerStore.toggleAgree(answerId, wasLiked)

    // Update local state
    answer.userInteraction.liked = !wasLiked
    if (!wasLiked) {
      answer.stats.likes++
      if (answer.userInteraction.disliked) {
        answer.userInteraction.disliked = false
        answer.stats.dislikes--
      }
    } else {
      answer.stats.likes = Math.max(0, answer.stats.likes - 1)
    }

    toast?.success(wasLiked ? '已取消赞同' : '已赞同')
  } catch (error) {
    console.error('点赞失败:', error)
    toast?.error('操作失败，请重试')
  }
}

// 踩回答
const handleDislikeAnswer = (answerId) => {
  const answer = answers.value.find(a => a.id === answerId)
  if (answer) {
    answer.userInteraction.disliked = !answer.userInteraction.disliked
    if (answer.userInteraction.disliked) {
      answer.stats.dislikes++
      if (answer.userInteraction.liked) {
        answer.userInteraction.liked = false
        answer.stats.likes--
      }
    } else {
      answer.stats.dislikes--
    }
  }
  // TODO: 调用后端API
}

// 评论回答
const handleCommentAnswer = async (answerId) => {
  // Toggle comment section visibility
  showComments.value[answerId] = !showComments.value[answerId]

  // Load comments if showing and not already loaded
  if (showComments.value[answerId] && !answerComments.value[answerId]) {
    try {
      const response = await commentsApi.listComments(answerId, { offset: 0, limit: 20 })
      answerComments.value[answerId] = response.data || []
      commentCounts.value[answerId] = response.total || 0
    } catch (error) {
      console.error('加载评论失败:', error)
      toast?.error('加载评论失败，请重试')
    }
  }
}

// 提交评论
const handleSubmitComment = async ({ targetId, content }) => {
  if (!content || content.trim().length === 0) {
    toast?.error('评论内容不能为空')
    return
  }

  try {
    const newComment = await commentsApi.createComment(targetId, {
      body: content.trim()
    })

    // Add new comment to the list
    if (!answerComments.value[targetId]) {
      answerComments.value[targetId] = []
    }
    answerComments.value[targetId].unshift(newComment)
    commentCounts.value[targetId] = (commentCounts.value[targetId] || 0) + 1

    // Update answer comment count in UI
    const answer = answers.value.find(a => a.id === targetId)
    if (answer) {
      answer.stats.comments++
    }

    toast?.success('评论发布成功')
  } catch (error) {
    console.error('发布评论失败:', error)
    toast?.error(error.message || '发布评论失败，请重试')
  }
}

// 回复评论
const handleReplyComment = async ({ commentId, content }) => {
  // TODO: 实现回复评论功能
  console.log('回复评论:', commentId, content)
}

// 点赞评论
const handleLikeComment = async (commentId) => {
  // TODO: 实现点赞评论功能
  console.log('点赞评论:', commentId)
}

// 加载更多评论
const handleLoadMoreComments = async (answerId) => {
  // TODO: 实现加载更多评论
  console.log('加载更多评论:', answerId)
}

// 分享回答
const handleShareAnswer = (answerId) => {
  // TODO: 打开分享弹窗
  console.log('分享回答:', answerId)
}

// 收藏回答
const handleCollectAnswer = (answerId) => {
  const answer = answers.value.find(a => a.id === answerId)
  if (answer) {
    answer.userInteraction.collected = !answer.userInteraction.collected
    if (answer.userInteraction.collected) {
      answer.stats.collects++
    } else {
      answer.stats.collects--
    }
  }
  // TODO: 调用后端API
}

// 关注作者
const handleFollowAuthor = (authorId, isFollowing) => {
  // TODO: 调用后端API
  console.log('关注作者:', authorId, isFollowing)
}

// 加载更多回答
const loadMoreAnswers = async () => {
  // TODO: 调用后端API加载更多
  console.log('加载更多回答')
}

onMounted(() => {
  loadQuestion()
})
</script>

<style scoped>
.question-page {
  min-height: calc(100vh - 60px);
  background: #f6f6f6;
  padding: 20px 0;
}

.container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 20px;
}

.question-container {
  display: flex;
  gap: 20px;
}

.question-main {
  flex: 1;
  max-width: 800px;
}

.question-sidebar {
  width: 300px;
  flex-shrink: 0;
}

.card {
  background: white;
  border-radius: 4px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

/* 问题卡片 */
.question-card {
  padding: 24px;
  margin-bottom: 16px;
}

.question-title {
  font-size: 24px;
  font-weight: 600;
  line-height: 1.4;
  color: #1a1a1a;
  margin: 0 0 16px 0;
}

.question-meta {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid #f0f0f0;
}

.meta-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  background: transparent;
  border: none;
  border-radius: 4px;
  color: #8590a6;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
}

.meta-btn:hover {
  background-color: #f6f6f6;
  color: #1a1a1a;
}

.meta-btn svg {
  width: 16px;
  height: 16px;
}

.question-description {
  font-size: 15px;
  line-height: 1.8;
  color: #1a1a1a;
  margin-bottom: 16px;
}

.question-description :deep(p) {
  margin-bottom: 12px;
}

.question-stats {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #8590a6;
  margin-bottom: 16px;
}

.stat-separator {
  color: #e1e4e8;
}

.question-actions {
  display: flex;
  gap: 12px;
}

.question-actions .btn {
  display: flex;
  align-items: center;
  gap: 6px;
}

.question-actions .btn svg {
  width: 16px;
  height: 16px;
}

.btn.following {
  background-color: #f6f6f6;
  color: #646464;
  border-color: #e1e4e8;
}

/* 回答排序 */
.answer-sort {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 24px;
  margin-bottom: 16px;
}

.sort-label {
  font-size: 16px;
  font-weight: 600;
  color: #1a1a1a;
}

.sort-buttons {
  display: flex;
  gap: 16px;
}

.sort-btn {
  background: none;
  border: none;
  color: #8590a6;
  font-size: 14px;
  cursor: pointer;
  padding: 4px 0;
  position: relative;
}

.sort-btn:hover {
  color: #1a1a1a;
}

.sort-btn.active {
  color: #0066ff;
  font-weight: 500;
}

.sort-btn.active::after {
  content: '';
  position: absolute;
  bottom: -2px;
  left: 0;
  right: 0;
  height: 2px;
  background: #0066ff;
}

/* 回答列表 */
.answer-list {
  margin-bottom: 16px;
}

.answer-item {
  margin-bottom: 16px;
}

/* 加载更多 */
.load-more {
  text-align: center;
  margin-top: 24px;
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

/* 相关问题 */
.related-questions {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.related-item {
  display: block;
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
  text-decoration: none;
  transition: background-color 0.2s;
}

.related-item:last-child {
  border-bottom: none;
}

.related-item:hover {
  background-color: #f6f6f6;
}

.related-title {
  font-size: 14px;
  color: #1a1a1a;
  margin-bottom: 6px;
  line-height: 1.5;
}

.related-stats {
  font-size: 13px;
  color: #8590a6;
}

/* 话题标签 */
.topic-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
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

/* 回答编辑器 */
.answer-editor {
  padding: 24px;
  margin-bottom: 16px;
}

.editor-title {
  font-size: 18px;
  font-weight: 600;
  margin: 0 0 16px 0;
  color: #1a1a1a;
}

.answer-textarea {
  width: 100%;
  padding: 12px 16px;
  font-size: 15px;
  line-height: 1.8;
  border: 1px solid #e1e4e8;
  border-radius: 4px;
  resize: vertical;
  font-family: inherit;
  margin-bottom: 12px;
}

.answer-textarea:focus {
  outline: none;
  border-color: #0066ff;
  box-shadow: 0 0 0 3px rgba(0, 102, 255, 0.1);
}

.editor-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.char-count {
  font-size: 13px;
  color: #8590a6;
}

.editor-actions {
  display: flex;
  gap: 12px;
}

@media (max-width: 1024px) {
  .question-container {
    flex-direction: column;
  }

  .question-main {
    max-width: 100%;
  }

  .question-sidebar {
    width: 100%;
  }
}

@media (max-width: 768px) {
  .question-card {
    padding: 16px;
  }

  .question-title {
    font-size: 20px;
  }

  .question-meta {
    flex-wrap: wrap;
  }

  .answer-sort {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
}
</style>
