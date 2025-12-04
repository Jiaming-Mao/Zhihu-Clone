import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import * as feedApi from '@/api/feed'
import * as questionsApi from '@/api/questions'

export const useFeedStore = defineStore('feed', () => {
  const feedItems = ref([])
  const isLoading = ref(false)
  const error = ref(null)
  const nextCursor = ref(null)
  const hasMore = ref(true)

  // For tab-based feed
  const recommendFeed = ref([])
  const followingFeed = ref([])
  const hotFeed = ref([])

  /**
   * Load feed with cursor-based pagination
   */
  const loadFeed = async (refresh = false) => {
    if (isLoading.value) return
    if (!refresh && !hasMore.value) return

    try {
      isLoading.value = true
      error.value = null

      const params = {
        limit: 20
      }

      if (!refresh && nextCursor.value) {
        params.cursor = nextCursor.value
      }

      const response = await feedApi.getFeed(params)

      if (refresh) {
        feedItems.value = response.data
      } else {
        feedItems.value = [...feedItems.value, ...response.data]
      }

      nextCursor.value = response.nextCursor
      hasMore.value = response.hasMore
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      isLoading.value = false
    }
  }

  /**
   * Load recommend feed (offset-based)
   */
  const loadRecommendFeed = async (offset = 0) => {
    try {
      isLoading.value = true
      error.value = null

      const response = await questionsApi.listQuestions({
        offset,
        limit: 20
      })

      if (offset === 0) {
        recommendFeed.value = response.data
      } else {
        recommendFeed.value = [...recommendFeed.value, ...response.data]
      }

      return response
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      isLoading.value = false
    }
  }

  /**
   * Load following feed
   */
  const loadFollowingFeed = async (offset = 0) => {
    try {
      isLoading.value = true
      error.value = null

      const response = await questionsApi.listQuestions({
        offset,
        limit: 20,
        following: true
      })

      if (offset === 0) {
        followingFeed.value = response.data
      } else {
        followingFeed.value = [...followingFeed.value, ...response.data]
      }

      return response
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      isLoading.value = false
    }
  }

  /**
   * Refresh feed
   */
  const refresh = async () => {
    nextCursor.value = null
    hasMore.value = true
    await loadFeed(true)
  }

  /**
   * Clear feed
   */
  const clearFeed = () => {
    feedItems.value = []
    nextCursor.value = null
    hasMore.value = true
    error.value = null
  }

  return {
    // State
    feedItems,
    isLoading,
    error,
    hasMore,
    recommendFeed,
    followingFeed,
    hotFeed,

    // Actions
    loadFeed,
    loadRecommendFeed,
    loadFollowingFeed,
    refresh,
    clearFeed
  }
})
