import client from './client'

/**
 * Create an answer for a question
 * Rate limited: 10 requests per minute
 * @param {string} questionId
 * @param {Object} data
 * @param {string} data.body - Answer body (min 10 chars)
 * @returns {Promise<Object>} - Created answer
 */
export async function createAnswer(questionId, data) {
  return client.post(`/questions/${questionId}/answers`, data)
}

/**
 * List answers for a question
 * @param {string} questionId
 * @param {Object} params
 * @param {number} [params.offset=0]
 * @param {number} [params.limit=20]
 * @returns {Promise<Object>} - { data, total, offset, limit, hasMore }
 */
export async function listAnswers(questionId, params = {}) {
  return client.get(`/questions/${questionId}/answers`, { params })
}

/**
 * Update an answer
 * Rate limited: 10 requests per minute
 * Can only update own answers
 * @param {string} answerId
 * @param {Object} data
 * @param {string} data.body
 * @returns {Promise<Object>} - Updated answer
 */
export async function updateAnswer(answerId, data) {
  return client.patch(`/answers/${answerId}`, data)
}

/**
 * Delete an answer (soft delete)
 * Rate limited: 10 requests per minute
 * Can only delete own answers
 * @param {string} answerId
 * @returns {Promise<Object>} - { message }
 */
export async function deleteAnswer(answerId) {
  return client.delete(`/answers/${answerId}`)
}

/**
 * Agree with an answer (upvote)
 * @param {string} answerId
 * @returns {Promise<Object>} - { message }
 */
export async function agreeWithAnswer(answerId) {
  return client.post(`/answers/${answerId}/agree`)
}

/**
 * Remove agree from an answer
 * @param {string} answerId
 * @returns {Promise<Object>} - { message }
 */
export async function removeAgreeFromAnswer(answerId) {
  return client.delete(`/answers/${answerId}/agree`)
}
