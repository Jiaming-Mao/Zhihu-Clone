import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import * as authApi from '@/api/auth'
import * as usersApi from '@/api/users'

export const useUserStore = defineStore('user', () => {
  const isAuthenticated = ref(false)
  const user = ref(null)
  const isLoading = ref(false)
  const error = ref(null)

  // Computed
  const userId = computed(() => user.value?.id)
  const displayName = computed(() => user.value?.displayName || '')
  const avatarUrl = computed(() => user.value?.avatarUrl || '')
  const bio = computed(() => user.value?.bio || '')

  /**
   * Check authentication and load user profile
   */
  const checkAuth = async () => {
    const token = localStorage.getItem('accessToken')
    if (!token) {
      isAuthenticated.value = false
      user.value = null
      return
    }

    try {
      isLoading.value = true
      const userData = await usersApi.getCurrentUser()
      user.value = userData
      isAuthenticated.value = true
    } catch (err) {
      // Token invalid or expired
      isAuthenticated.value = false
      user.value = null
      localStorage.removeItem('accessToken')
      localStorage.removeItem('refreshToken')
    } finally {
      isLoading.value = false
    }
  }

  /**
   * Sign up a new user
   */
  const signup = async (data) => {
    try {
      isLoading.value = true
      error.value = null
      const response = await authApi.signup(data)

      // Store tokens
      localStorage.setItem('accessToken', response.accessToken)
      localStorage.setItem('refreshToken', response.refreshToken)

      // Set user data
      user.value = response.user
      isAuthenticated.value = true

      return response
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      isLoading.value = false
    }
  }

  /**
   * Login with email and password
   */
  const login = async (credentials) => {
    try {
      isLoading.value = true
      error.value = null
      const response = await authApi.login(credentials)

      // Store tokens
      localStorage.setItem('accessToken', response.accessToken)
      localStorage.setItem('refreshToken', response.refreshToken)

      // Set user data
      user.value = response.user
      isAuthenticated.value = true

      return response
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      isLoading.value = false
    }
  }

  /**
   * Logout
   */
  const logout = async () => {
    try {
      const refreshToken = localStorage.getItem('refreshToken')
      if (refreshToken) {
        await authApi.logout(refreshToken)
      }
    } catch (err) {
      console.error('Logout error:', err)
    } finally {
      // Clear local state regardless of API call result
      localStorage.removeItem('accessToken')
      localStorage.removeItem('refreshToken')
      isAuthenticated.value = false
      user.value = null
    }
  }

  /**
   * Update user profile
   */
  const updateProfile = async (data) => {
    try {
      isLoading.value = true
      error.value = null
      const updatedUser = await usersApi.updateCurrentUser(data)
      user.value = updatedUser
      return updatedUser
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      isLoading.value = false
    }
  }

  return {
    // State
    isAuthenticated,
    user,
    isLoading,
    error,

    // Computed
    userId,
    displayName,
    avatarUrl,
    bio,

    // Actions
    checkAuth,
    signup,
    login,
    logout,
    updateProfile
  }
})
