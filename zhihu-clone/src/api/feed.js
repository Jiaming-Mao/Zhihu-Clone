import client from './client'

/**
 * Get personalized feed
 * If authenticated, prioritizes questions from followed users
 * @param {Object} params
 * @param {number} [params.limit=20] - Number of items (max 100)
 * @param {string} [params.cursor] - Pagination cursor from previous response
 * @returns {Promise<Object>} - { data, nextCursor, hasMore }
 */
export async function getFeed(params = {}) {
  return client.get('/feed', { params })
}
