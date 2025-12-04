import client from './client'

/**
 * Search questions using full-text search
 * @param {Object} params
 * @param {string} params.query - Search query (required)
 * @param {number} [params.offset=0]
 * @param {number} [params.limit=20]
 * @returns {Promise<Object>} - { data, total, offset, limit, hasMore }
 */
export async function searchQuestions(params) {
  return client.get('/search', { params })
}
