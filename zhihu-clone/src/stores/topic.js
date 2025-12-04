import { defineStore } from 'pinia'
import { ref } from 'vue'
import * as topicsApi from '@/api/topics'

export const useTopicStore = defineStore('topic', () => {
  const topics = ref([])
  const topicsMap = ref(new Map())
  const isLoading = ref(false)
  const error = ref(null)
  const total = ref(0)

  /**
   * Load all topics
   */
  const loadTopics = async (offset = 0, limit = 100) => {
    try {
      isLoading.value = true
      error.value = null

      const response = await topicsApi.listTopics({ offset, limit })

      if (offset === 0) {
        topics.value = response.data
      } else {
        topics.value = [...topics.value, ...response.data]
      }

      // Update map
      response.data.forEach(topic => {
        topicsMap.value.set(topic.id, topic)
      })

      total.value = response.total

      return response
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      isLoading.value = false
    }
  }

  /**
   * Get topic by ID
   */
  const getTopic = async (topicId) => {
    if (topicsMap.value.has(topicId)) {
      return topicsMap.value.get(topicId)
    }

    try {
      const topic = await topicsApi.getTopic(topicId)
      topicsMap.value.set(topicId, topic)
      return topic
    } catch (err) {
      error.value = err.message
      throw err
    }
  }

  /**
   * Create a new topic
   */
  const createTopic = async (data) => {
    try {
      isLoading.value = true
      error.value = null

      const topic = await topicsApi.createTopic(data)

      topics.value.unshift(topic)
      topicsMap.value.set(topic.id, topic)
      total.value += 1

      return topic
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      isLoading.value = false
    }
  }

  /**
   * Search topics by name
   */
  const searchTopics = (query) => {
    const lowerQuery = query.toLowerCase()
    return topics.value.filter(topic =>
      topic.name.toLowerCase().includes(lowerQuery)
    )
  }

  return {
    // State
    topics,
    topicsMap,
    isLoading,
    error,
    total,

    // Actions
    loadTopics,
    getTopic,
    createTopic,
    searchTopics
  }
})
