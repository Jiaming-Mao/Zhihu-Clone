import client from './client'

/**
 * Create a new topic
 * Rate limited: 10 requests per minute
 * @param {Object} data
 * @param {string} data.name - Topic name (max 100 chars)
 * @param {string} [data.description] - Topic description (max 500 chars)
 * @returns {Promise<Object>} - Created topic
 */
export async function createTopic(data) {
  return client.post('/topics', data)
}

/**
 * List all topics
 * @param {Object} params
 * @param {number} [params.offset=0]
 * @param {number} [params.limit=20]
 * @returns {Promise<Object>} - { data, total, offset, limit, hasMore }
 */
export async function listTopics(params = {}) {
  return client.get('/topics', { params })
}

/**
 * Get topic by ID
 * @param {string} topicId
 * @returns {Promise<Object>} - Topic
 */
export async function getTopic(topicId) {
  return client.get(`/topics/${topicId}`)
}

/**
 * Update a topic
 * Rate limited: 10 requests per minute
 * Admin only
 * @param {string} topicId
 * @param {Object} data
 * @param {string} [data.name]
 * @param {string} [data.description]
 * @returns {Promise<Object>} - Updated topic
 */
export async function updateTopic(topicId, data) {
  return client.patch(`/topics/${topicId}`, data)
}

/**
 * Delete a topic (soft delete)
 * Rate limited: 10 requests per minute
 * Admin only
 * @param {string} topicId
 * @returns {Promise<Object>} - { message }
 */
export async function deleteTopic(topicId) {
  return client.delete(`/topics/${topicId}`)
}
