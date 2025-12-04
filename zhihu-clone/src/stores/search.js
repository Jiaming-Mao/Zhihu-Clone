import { defineStore } from 'pinia'
import { ref } from 'vue'
import * as searchApi from '@/api/search'

export const useSearchStore = defineStore('search', () => {
  const searchResults = ref([])
  const searchHistory = ref([])
  const isLoading = ref(false)
  const error = ref(null)
  const total = ref(0)
  const currentQuery = ref('')

  // Load search history from localStorage
  const loadHistory = () => {
    try {
      const history = localStorage.getItem('searchHistory')
      if (history) {
        searchHistory.value = JSON.parse(history)
      }
    } catch (err) {
      console.error('Failed to load search history:', err)
    }
  }

  // Save search history to localStorage
  const saveHistory = () => {
    try {
      localStorage.setItem('searchHistory', JSON.stringify(searchHistory.value))
    } catch (err) {
      console.error('Failed to save search history:', err)
    }
  }

  /**
   * Search questions
   */
  const search = async (query, offset = 0) => {
    if (!query || !query.trim()) {
      searchResults.value = []
      return
    }

    try {
      isLoading.value = true
      error.value = null
      currentQuery.value = query

      const response = await searchApi.searchQuestions({
        query: query.trim(),
        offset,
        limit: 20
      })

      if (offset === 0) {
        searchResults.value = response.data
        // Add to search history (max 10 items)
        addToHistory(query.trim())
      } else {
        searchResults.value = [...searchResults.value, ...response.data]
      }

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
   * Add query to search history
   */
  const addToHistory = (query) => {
    // Remove if already exists
    searchHistory.value = searchHistory.value.filter(q => q !== query)

    // Add to beginning
    searchHistory.value.unshift(query)

    // Keep only last 10
    searchHistory.value = searchHistory.value.slice(0, 10)

    saveHistory()
  }

  /**
   * Remove item from search history
   */
  const removeFromHistory = (query) => {
    searchHistory.value = searchHistory.value.filter(q => q !== query)
    saveHistory()
  }

  /**
   * Clear search history
   */
  const clearHistory = () => {
    searchHistory.value = []
    saveHistory()
  }

  /**
   * Clear search results
   */
  const clearResults = () => {
    searchResults.value = []
    currentQuery.value = ''
    total.value = 0
    error.value = null
  }

  // Initialize
  loadHistory()

  return {
    // State
    searchResults,
    searchHistory,
    isLoading,
    error,
    total,
    currentQuery,

    // Actions
    search,
    addToHistory,
    removeFromHistory,
    clearHistory,
    clearResults
  }
})
