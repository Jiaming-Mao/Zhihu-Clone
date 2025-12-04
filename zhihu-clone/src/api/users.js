import client from './client'

/**
 * Get current user profile
 * @returns {Promise<Object>} - User profile
 */
export async function getCurrentUser() {
  return client.get('/users/me')
}

/**
 * Update current user profile
 * @param {Object} data
 * @param {string} [data.bio] - User bio (max 500 chars)
 * @param {string} [data.avatarUrl] - Avatar URL
 * @returns {Promise<Object>} - Updated user profile
 */
export async function updateCurrentUser(data) {
  return client.patch('/users/me', data)
}

/**
 * Get user profile by ID
 * @param {string} userId
 * @returns {Promise<Object>} - User profile
 */
export async function getUserProfile(userId) {
  return client.get(`/users/${userId}`)
}

/**
 * Follow a user
 * @param {string} userId
 * @returns {Promise<Object>} - { message }
 */
export async function followUser(userId) {
  return client.post(`/users/${userId}/follow`)
}

/**
 * Unfollow a user
 * @param {string} userId
 * @returns {Promise<Object>} - { message }
 */
export async function unfollowUser(userId) {
  return client.delete(`/users/${userId}/follow`)
}

/**
 * Get user followers
 * @param {string} userId
 * @param {Object} params
 * @param {number} [params.offset=0]
 * @param {number} [params.limit=20]
 * @returns {Promise<Object>} - { data, total, offset, limit, hasMore }
 */
export async function getUserFollowers(userId, params = {}) {
  return client.get(`/users/${userId}/followers`, { params })
}

/**
 * Get users that a user is following
 * @param {string} userId
 * @param {Object} params
 * @param {number} [params.offset=0]
 * @param {number} [params.limit=20]
 * @returns {Promise<Object>} - { data, total, offset, limit, hasMore }
 */
export async function getUserFollowing(userId, params = {}) {
  return client.get(`/users/${userId}/following`, { params })
}
