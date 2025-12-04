import client from './client'

/**
 * Create a comment on an answer
 * Rate limited: 10 requests per minute
 * @param {string} answerId
 * @param {Object} data
 * @param {string} data.body - Comment body (1-500 chars)
 * @returns {Promise<Object>} - Created comment
 */
export async function createComment(answerId, data) {
  return client.post(`/answers/${answerId}/comments`, data)
}

/**
 * List comments for an answer
 * @param {string} answerId
 * @param {Object} params
 * @param {number} [params.offset=0]
 * @param {number} [params.limit=20]
 * @returns {Promise<Object>} - { data, total, offset, limit, hasMore }
 */
export async function listComments(answerId, params = {}) {
  return client.get(`/answers/${answerId}/comments`, { params })
}

/**
 * Update a comment
 * Rate limited: 10 requests per minute
 * Can only update own comments
 * @param {string} commentId
 * @param {Object} data
 * @param {string} data.body
 * @returns {Promise<Object>} - Updated comment
 */
export async function updateComment(commentId, data) {
  return client.patch(`/comments/${commentId}`, data)
}

/**
 * Delete a comment (soft delete)
 * Rate limited: 10 requests per minute
 * Can only delete own comments
 * @param {string} commentId
 * @returns {Promise<Object>} - { message }
 */
export async function deleteComment(commentId) {
  return client.delete(`/comments/${commentId}`)
}
