import { defineStore } from 'pinia'
import { ref } from 'vue'
import * as answersApi from '@/api/answers'

export const useAnswerStore = defineStore('answer', () => {
  const answers = ref(new Map()) // answerId -> answer
  const questionAnswers = ref(new Map()) // questionId -> answerIds[]
  const isLoading = ref(false)
  const error = ref(null)

  /**
   * Load answers for a question
   */
  const loadAnswers = async (questionId, offset = 0) => {
    try {
      isLoading.value = true
      error.value = null

      const response = await answersApi.listAnswers(questionId, {
        offset,
        limit: 20
      })

      // Store answers
      response.data.forEach(answer => {
        answers.value.set(answer.id, answer)
      })

      // Update question answers list
      const existingIds = questionAnswers.value.get(questionId) || []
      const newIds = response.data.map(a => a.id)
      questionAnswers.value.set(questionId, offset === 0 ? newIds : [...existingIds, ...newIds])

      return response
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      isLoading.value = false
    }
  }

  /**
   * Create an answer
   */
  const createAnswer = async (questionId, data) => {
    try {
      isLoading.value = true
      error.value = null

      const answer = await answersApi.createAnswer(questionId, data)

      // Store answer
      answers.value.set(answer.id, answer)

      // Add to question answers list
      const existingIds = questionAnswers.value.get(questionId) || []
      questionAnswers.value.set(questionId, [answer.id, ...existingIds])

      return answer
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      isLoading.value = false
    }
  }

  /**
   * Update an answer
   */
  const updateAnswer = async (answerId, data) => {
    try {
      isLoading.value = true
      error.value = null

      const answer = await answersApi.updateAnswer(answerId, data)
      answers.value.set(answerId, answer)

      return answer
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      isLoading.value = false
    }
  }

  /**
   * Delete an answer
   */
  const deleteAnswer = async (answerId, questionId) => {
    try {
      isLoading.value = true
      error.value = null

      await answersApi.deleteAnswer(answerId)

      // Remove from cache
      answers.value.delete(answerId)

      // Remove from question answers list
      if (questionId) {
        const existingIds = questionAnswers.value.get(questionId) || []
        questionAnswers.value.set(
          questionId,
          existingIds.filter(id => id !== answerId)
        )
      }
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      isLoading.value = false
    }
  }

  /**
   * Toggle agree with answer
   */
  const toggleAgree = async (answerId, currentlyAgreed) => {
    try {
      const answer = answers.value.get(answerId)
      if (!answer) return

      if (currentlyAgreed) {
        await answersApi.removeAgreeFromAnswer(answerId)
        answer.agreeCount = Math.max(0, answer.agreeCount - 1)
        answer.hasAgreed = false
      } else {
        await answersApi.agreeWithAnswer(answerId)
        answer.agreeCount += 1
        answer.hasAgreed = true
      }

      answers.value.set(answerId, { ...answer })
    } catch (err) {
      error.value = err.message
      throw err
    }
  }

  /**
   * Get answers for a question
   */
  const getQuestionAnswers = (questionId) => {
    const answerIds = questionAnswers.value.get(questionId) || []
    return answerIds.map(id => answers.value.get(id)).filter(Boolean)
  }

  return {
    // State
    answers,
    questionAnswers,
    isLoading,
    error,

    // Actions
    loadAnswers,
    createAnswer,
    updateAnswer,
    deleteAnswer,
    toggleAgree,
    getQuestionAnswers
  }
})
