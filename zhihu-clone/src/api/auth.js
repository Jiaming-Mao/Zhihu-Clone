import client from './client'

/**
 * Sign up a new user
 * @param {Object} data - Signup data
 * @param {string} data.email - User email
 * @param {string} data.password - User password (min 8 chars)
 * @param {string} data.displayName - Display name (min 1 char)
 * @returns {Promise<Object>} - { accessToken, refreshToken, user }
 */
export async function signup(data) {
  return client.post('/auth/signup', data)
}

/**
 * Login with email and password
 * @param {Object} credentials
 * @param {string} credentials.email
 * @param {string} credentials.password
 * @returns {Promise<Object>} - { accessToken, refreshToken, user }
 */
export async function login(credentials) {
  return client.post('/auth/login', credentials)
}

/**
 * Refresh access token
 * @param {string} refreshToken
 * @returns {Promise<Object>} - { accessToken }
 */
export async function refreshToken(refreshToken) {
  return client.post('/auth/refresh', { refreshToken })
}

/**
 * Logout and invalidate refresh token
 * @param {string} refreshToken
 * @returns {Promise<Object>} - { message }
 */
export async function logout(refreshToken) {
  return client.post('/auth/logout', { refreshToken })
}
