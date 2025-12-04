import client from './client'

/**
 * Create a new question
 * Rate limited: 10 requests per minute
 * @param {Object} data
 * @param {string} data.title - Question title (5-200 chars)
 * @param {string} data.body - Question body (min 10 chars)
 * @param {string[]} data.topics - Array of topic names
 * @returns {Promise<Object>} - Created question
 */
export async function createQuestion(data) {
  return client.post('/questions', data)
}

/**
 * List questions with filters
 * @param {Object} params
 * @param {number} [params.offset=0]
 * @param {number} [params.limit=20]
 * @param {string} [params.topic] - Filter by topic name
 * @param {string} [params.author] - Filter by author ID
 * @param {string} [params.search] - Search in title and body
 * @param {boolean} [params.following] - Show only questions from followed users
 * @returns {Promise<Object>} - { data, total, offset, limit, hasMore }
 */
export async function listQuestions(params = {}) {
  return client.get('/questions', { params })
}

/**
 * Get question by ID
 * @param {string} questionId
 * @returns {Promise<Object>} - Question with author info
 */
export async function getQuestion(questionId) {
  return client.get(`/questions/${questionId}`)
}

/**
 * Update a question
 * Rate limited: 10 requests per minute
 * Can only update own questions
 * @param {string} questionId
 * @param {Object} data
 * @param {string} [data.title]
 * @param {string} [data.body]
 * @param {string[]} [data.topics]
 * @returns {Promise<Object>} - Updated question
 */
export async function updateQuestion(questionId, data) {
  return client.patch(`/questions/${questionId}`, data)
}

/**
 * Delete a question (soft delete)
 * Rate limited: 10 requests per minute
 * Can only delete own questions
 * @param {string} questionId
 * @returns {Promise<Object>} - { message }
 */
export async function deleteQuestion(questionId) {
  return client.delete(`/questions/${questionId}`)
}
