import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import * as questionsApi from '@/api/questions'

export const useQuestionStore = defineStore('question', () => {
  const questions = ref(new Map())
  const isLoading = ref(false)
  const error = ref(null)

  /**
   * Get question by ID (from cache or API)
   */
  const getQuestion = async (questionId, forceRefresh = false) => {
    if (!forceRefresh && questions.value.has(questionId)) {
      return questions.value.get(questionId)
    }

    try {
      isLoading.value = true
      error.value = null

      const question = await questionsApi.getQuestion(questionId)
      questions.value.set(questionId, question)

      return question
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      isLoading.value = false
    }
  }

  /**
   * Create a new question
   */
  const createQuestion = async (data) => {
    try {
      isLoading.value = true
      error.value = null

      const question = await questionsApi.createQuestion(data)
      questions.value.set(question.id, question)

      return question
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      isLoading.value = false
    }
  }

  /**
   * Update a question
   */
  const updateQuestion = async (questionId, data) => {
    try {
      isLoading.value = true
      error.value = null

      const question = await questionsApi.updateQuestion(questionId, data)
      questions.value.set(questionId, question)

      return question
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      isLoading.value = false
    }
  }

  /**
   * Delete a question
   */
  const deleteQuestion = async (questionId) => {
    try {
      isLoading.value = true
      error.value = null

      await questionsApi.deleteQuestion(questionId)
      questions.value.delete(questionId)
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      isLoading.value = false
    }
  }

  /**
   * Clear cache
   */
  const clearCache = () => {
    questions.value.clear()
  }

  return {
    // State
    questions,
    isLoading,
    error,

    // Actions
    getQuestion,
    createQuestion,
    updateQuestion,
    deleteQuestion,
    clearCache
  }
})
