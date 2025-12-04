# API Integration Implementation Guide

## Overview

This document provides a complete guide for using the implemented API integrations in the Zhihu clone frontend application.

## ✅ What Has Been Implemented

### 1. API Client Infrastructure (`src/api/client.js`)

**Features:**
- Axios-based HTTP client with automatic token management
- Request interceptor that adds JWT token to all requests
- Response interceptor that handles token refresh automatically
- Automatic redirect to login on authentication failure
- Structured error handling

**Usage:**
```javascript
import client from '@/api/client'

// Client automatically handles:
// - Adding Authorization header
// - Token refresh when expired
// - Error handling
const data = await client.get('/endpoint')
```

### 2. API Service Modules

All backend endpoints are implemented in modular API services:

#### `src/api/auth.js`
- `signup(data)` - Register new user
- `login(credentials)` - Login with email/password
- `refreshToken(refreshToken)` - Get new access token
- `logout(refreshToken)` - Invalidate refresh token

#### `src/api/users.js`
- `getCurrentUser()` - Get current user profile
- `updateCurrentUser(data)` - Update profile (bio, avatarUrl)
- `getUserProfile(userId)` - Get any user's profile
- `followUser(userId)` - Follow a user
- `unfollowUser(userId)` - Unfollow a user
- `getUserFollowers(userId, params)` - Get user's followers
- `getUserFollowing(userId, params)` - Get users being followed

#### `src/api/topics.js`
- `createTopic(data)` - Create new topic (rate limited)
- `listTopics(params)` - List all topics with pagination
- `getTopic(topicId)` - Get topic by ID
- `updateTopic(topicId, data)` - Update topic (admin only)
- `deleteTopic(topicId)` - Delete topic (admin only)

#### `src/api/questions.js`
- `createQuestion(data)` - Create new question (rate limited)
- `listQuestions(params)` - List questions with filters (topic, author, search, following)
- `getQuestion(questionId)` - Get question by ID
- `updateQuestion(questionId, data)` - Update own question
- `deleteQuestion(questionId)` - Delete own question

#### `src/api/answers.js`
- `createAnswer(questionId, data)` - Create answer (rate limited)
- `listAnswers(questionId, params)` - List answers for question
- `updateAnswer(answerId, data)` - Update own answer
- `deleteAnswer(answerId)` - Delete own answer
- `agreeWithAnswer(answerId)` - Upvote an answer
- `removeAgreeFromAnswer(answerId)` - Remove upvote

#### `src/api/comments.js`
- `createComment(answerId, data)` - Create comment (rate limited)
- `listComments(answerId, params)` - List comments for answer
- `updateComment(commentId, data)` - Update own comment
- `deleteComment(commentId)` - Delete own comment

#### `src/api/feed.js`
- `getFeed(params)` - Get personalized feed (cursor-based pagination)

#### `src/api/search.js`
- `searchQuestions(params)` - Full-text search questions

### 3. Pinia Stores

All stores use the Composition API pattern with full TypeScript-style JSDoc comments.

#### `src/stores/user.js` (Enhanced)
**State:**
- `isAuthenticated` - Authentication status
- `user` - User object (id, email, displayName, bio, avatarUrl, followerCount, followingCount)
- `isLoading` - Loading state for API calls
- `error` - Error message

**Computed:**
- `userId`, `displayName`, `avatarUrl`, `bio` - Convenient getters

**Actions:**
- `checkAuth()` - Check token and load user profile
- `signup(data)` - Register new user
- `login(credentials)` - Login
- `logout()` - Logout and clear tokens
- `updateProfile(data)` - Update user profile

**Usage Example:**
```javascript
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()

// Check auth on app load
await userStore.checkAuth()

// Login
try {
  await userStore.login({
    email: 'user@example.com',
    password: 'password123'
  })
  toast.success('登录成功')
  router.push('/')
} catch (error) {
  toast.error(error.message)
}

// Access user data
console.log(userStore.displayName)
console.log(userStore.isAuthenticated)
```

#### `src/stores/feed.js` (New)
**Features:**
- Cursor-based pagination for main feed
- Separate feeds for recommend/following/hot tabs
- Automatic feed management

**Actions:**
- `loadFeed(refresh)` - Load feed with cursor pagination
- `loadRecommendFeed(offset)` - Load recommend tab
- `loadFollowingFeed(offset)` - Load following tab
- `refresh()` - Refresh feed from beginning
- `clearFeed()` - Clear all feed data

**Usage Example:**
```javascript
import { useFeedStore } from '@/stores/feed'

const feedStore = useFeedStore()

// Load initial feed
await feedStore.loadFeed()

// Load more (infinite scroll)
await feedStore.loadFeed(false)

// Refresh feed
await feedStore.refresh()

// Access feed items
const items = feedStore.feedItems
```

#### `src/stores/question.js` (New)
**Features:**
- Question caching with Map
- CRUD operations for questions

**Actions:**
- `getQuestion(questionId, forceRefresh)` - Get from cache or API
- `createQuestion(data)` - Create new question
- `updateQuestion(questionId, data)` - Update question
- `deleteQuestion(questionId)` - Delete question
- `clearCache()` - Clear question cache

#### `src/stores/answer.js` (New)
**Features:**
- Answer caching by ID
- Question-to-answers mapping
- Vote (agree) management

**Actions:**
- `loadAnswers(questionId, offset)` - Load answers for question
- `createAnswer(questionId, data)` - Create answer
- `updateAnswer(answerId, data)` - Update answer
- `deleteAnswer(answerId, questionId)` - Delete answer
- `toggleAgree(answerId, currentlyAgreed)` - Toggle upvote
- `getQuestionAnswers(questionId)` - Get cached answers

**Usage Example:**
```javascript
import { useAnswerStore } from '@/stores/answer'

const answerStore = useAnswerStore()

// Load answers for a question
await answerStore.loadAnswers(questionId)

// Create an answer
await answerStore.createAnswer(questionId, {
  body: 'My answer content...'
})

// Toggle agree
await answerStore.toggleAgree(answerId, false)
```

#### `src/stores/topic.js` (New)
**Features:**
- Topic list and map for fast lookup
- Search topics by name

**Actions:**
- `loadTopics(offset, limit)` - Load all topics
- `getTopic(topicId)` - Get topic by ID
- `createTopic(data)` - Create new topic
- `searchTopics(query)` - Search topics locally

#### `src/stores/search.js` (New)
**Features:**
- Search with offset pagination
- Search history management (localStorage)
- Max 10 history items

**Actions:**
- `search(query, offset)` - Search questions
- `addToHistory(query)` - Add to search history
- `removeFromHistory(query)` - Remove from history
- `clearHistory()` - Clear all history
- `clearResults()` - Clear search results

**Usage Example:**
```javascript
import { useSearchStore } from '@/stores/search'

const searchStore = useSearchStore()

// Search
await searchStore.search('TypeScript')

// Access results
const results = searchStore.searchResults

// Access history
const history = searchStore.searchHistory
```

### 4. Router Guards (`src/router/index.js`)

**Features:**
- Authentication guard - redirects to login if not authenticated
- Redirect authenticated users away from login page
- Automatic page title management
- Return URL support (redirect after login)

**Protected Routes:**
- `/follow` - Requires authentication
- `/creator` - Requires authentication
- `/question/create` - Requires authentication
- `/write` - Requires authentication
- `/upload-video` - Requires authentication

### 5. App.vue Integration

Update `App.vue` to check authentication on mount:

```javascript
import { useUserStore } from '@/stores/user'
import { onMounted } from 'vue'

const userStore = useUserStore()

onMounted(async () => {
  await userStore.checkAuth()
})
```

## 📝 Integration Examples

### Example 1: Login Page Integration

```javascript
// LoginPage.vue
import { ref, inject } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()
const router = useRouter()
const toast = inject('toast')

const email = ref('')
const password = ref('')

const handleLogin = async () => {
  try {
    await userStore.login({
      email: email.value,
      password: password.value
    })

    toast.success('登录成功')

    // Redirect to return URL or home
    const redirect = router.currentRoute.value.query.redirect || '/'
    router.push(redirect)
  } catch (error) {
    toast.error(error.message || '登录失败')
  }
}
```

### Example 2: Question Page Integration

```javascript
// QuestionPage.vue
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useQuestionStore } from '@/stores/question'
import { useAnswerStore } from '@/stores/answer'

const route = useRoute()
const questionStore = useQuestionStore()
const answerStore = useAnswerStore()

const question = ref(null)
const answers = ref([])
const isLoading = ref(true)

onMounted(async () => {
  try {
    const questionId = route.params.id

    // Load question
    question.value = await questionStore.getQuestion(questionId)

    // Load answers
    await answerStore.loadAnswers(questionId)
    answers.value = answerStore.getQuestionAnswers(questionId)
  } catch (error) {
    console.error('Failed to load question:', error)
  } finally {
    isLoading.value = false
  }
})
```

### Example 3: Feed Integration

```javascript
// HomePage.vue
import { ref, onMounted, inject } from 'vue'
import { useFeedStore } from '@/stores/feed'

const feedStore = useFeedStore()
const toast = inject('toast')
const activeTab = ref('recommend')

const loadTabFeed = async () => {
  try {
    if (activeTab.value === 'recommend') {
      await feedStore.loadRecommendFeed(0)
    } else if (activeTab.value === 'following') {
      await feedStore.loadFollowingFeed(0)
    }
  } catch (error) {
    toast.error('加载失败')
  }
}

onMounted(() => {
  loadTabFeed()
})
```

### Example 4: Create Question

```javascript
// AskQuestionPage.vue
import { ref, inject } from 'vue'
import { useRouter } from 'vue-router'
import { useQuestionStore } from '@/stores/question'

const questionStore = useQuestionStore()
const router = useRouter()
const toast = inject('toast')

const title = ref('')
const body = ref('')
const selectedTopics = ref([])

const handleSubmit = async () => {
  try {
    const question = await questionStore.createQuestion({
      title: title.value,
      body: body.value,
      topics: selectedTopics.value
    })

    toast.success('提问成功')
    router.push(`/question/${question.id}`)
  } catch (error) {
    toast.error(error.message || '提问失败')
  }
}
```

### Example 5: User Profile

```javascript
// UserProfilePage.vue
import { ref, onMounted, inject } from 'vue'
import { useRoute } from 'vue-router'
import * as usersApi from '@/api/users'
import { useUserStore } from '@/stores/user'

const route = useRoute()
const userStore = useUserStore()
const toast = inject('toast')

const profile = ref(null)
const isLoading = ref(true)

const loadProfile = async () => {
  try {
    const userId = route.params.id
    profile.value = await usersApi.getUserProfile(userId)
  } catch (error) {
    toast.error('加载失败')
  } finally {
    isLoading.value = false
  }
}

const handleFollow = async () => {
  try {
    await usersApi.followUser(profile.value.id)
    profile.value.followerCount += 1
    profile.value.isFollowing = true
    toast.success('关注成功')
  } catch (error) {
    toast.error(error.message)
  }
}

onMounted(() => {
  loadProfile()
})
```

## 🔧 Error Handling

All API calls should be wrapped in try-catch blocks:

```javascript
try {
  const data = await someApi.someMethod()
  // Handle success
} catch (error) {
  // error.message - User-friendly error message
  // error.status - HTTP status code
  // error.data - Error response data
  toast.error(error.message || '操作失败')
}
```

## 🚀 Next Steps for Full Integration

### High Priority:

1. **Update LoginPage.vue** - Connect login/signup forms to API
2. **Update HomePage.vue** - Use feedStore for feed data
3. **Update QuestionPage.vue** - Use questionStore and answerStore
4. **Update SearchPage.vue** - Use searchStore
5. **Update UserProfilePage.vue** - Use users API
6. **Update AppHeader.vue** - Use userStore for auth state

### Medium Priority:

7. **Update AskQuestionPage.vue** - Use questionStore.createQuestion
8. **Update CommentSection.vue** - Integrate comments API
9. **Update AnswerCard.vue** - Integrate vote API
10. **Add loading states** - Use store.isLoading
11. **Add error handling** - Use store.error
12. **Add infinite scroll** - For feed and lists

### Low Priority:

13. **Add optimistic updates** - Update UI before API response
14. **Add request debouncing** - For search and auto-save
15. **Add data caching** - Reduce API calls
16. **Add offline support** - Handle network failures gracefully

## 📊 API Rate Limits

Be aware of rate-limited endpoints (10 requests/minute):
- Create/Update/Delete questions
- Create/Update/Delete answers
- Create/Update/Delete comments
- Create/Update/Delete topics

## 🔐 Authentication Flow

1. User logs in → tokens stored in localStorage
2. All API requests include access token automatically
3. When access token expires (15 min) → auto-refresh using refresh token
4. When refresh token expires (7 days) → redirect to login
5. User logs out → tokens cleared, redirect to login

## 💡 Best Practices

1. **Always use stores** - Don't call APIs directly in components when a store exists
2. **Handle loading states** - Show skeleton/spinner while loading
3. **Handle errors** - Show user-friendly error messages
4. **Validate input** - Validate before sending to API
5. **Optimize requests** - Cache data, debounce searches, batch requests
6. **Clean up** - Clear store data when leaving pages if needed

## 🎯 Testing Checklist

- [ ] Login with valid credentials
- [ ] Login with invalid credentials
- [ ] Signup with new account
- [ ] Token refresh works automatically
- [ ] Logout clears tokens
- [ ] Protected routes redirect to login
- [ ] Create question works
- [ ] Create answer works
- [ ] Vote on answer works
- [ ] Follow user works
- [ ] Search works
- [ ] Feed loads correctly
- [ ] Pagination works
- [ ] Error messages display correctly
- [ ] Loading states work

## 📚 Related Documentation

- Backend API Documentation: `/backend/API_DOCUMENTATION.md`
- Frontend Analysis: `/zhihu-clone/前端项目详细分析文档.md`
- Vue 3 Composition API: https://vuejs.org/guide/extras/composition-api-faq.html
- Pinia: https://pinia.vuejs.org/
- Vue Router: https://router.vuejs.org/

---

**Last Updated:** 2025-11-19
**Status:** API infrastructure complete, component integration in progress
