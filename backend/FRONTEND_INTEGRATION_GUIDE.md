# Frontend Integration Guide

## Overview

This guide explains how to integrate the Zhihu-style backend API with your frontend application to display hot topics questions.

---

## 📁 Files Included

1. **frontend-integration-example.js** - Vanilla JavaScript functions for API integration
2. **example-hot-topics.html** - Complete working HTML example
3. **HotTopics.jsx** - React component
4. **HotTopics.css** - Styles for the component

---

## 🚀 Quick Start

### Option 1: Vanilla HTML/JavaScript

Open `example-hot-topics.html` in your browser:

```bash
# Start the backend first
cd /Users/jiamingmao/Test/backend
docker-compose up -d

# Then open the HTML file
open example-hot-topics.html
```

**Features:**
- ✅ Auto-loads hot topics from backend
- ✅ Sort by answers or date
- ✅ Test with mock data
- ✅ Auto-refresh every 5 minutes
- ✅ Responsive design

---

### Option 2: React Application

1. **Copy files to your React project:**

```bash
cp HotTopics.jsx your-react-app/src/components/
cp HotTopics.css your-react-app/src/components/
```

2. **Import and use in your app:**

```jsx
// App.js
import React from 'react';
import HotTopics from './components/HotTopics';
import './App.css';

function App() {
  return (
    <div className="App">
      <div className="container">
        <HotTopics limit={10} autoRefresh={true} />
      </div>
    </div>
  );
}

export default App;
```

3. **For authenticated users (personalized feed):**

```jsx
import { AuthenticatedHotTopics } from './components/HotTopics';

function App() {
  const accessToken = localStorage.getItem('accessToken');

  return (
    <div className="App">
      {accessToken ? (
        <AuthenticatedHotTopics
          accessToken={accessToken}
          limit={10}
        />
      ) : (
        <HotTopics limit={10} autoRefresh={true} />
      )}
    </div>
  );
}
```

---

## 🔌 API Endpoints Used

### Public Endpoints (No Authentication Required)

#### 1. Get Questions List
```
GET http://localhost:3000/v1/questions?limit=10&offset=0
```

**Response:**
```json
{
  "data": [
    {
      "id": "uuid",
      "title": "Question title",
      "body": "Question body",
      "topics": ["Topic1", "Topic2"],
      "agreeCount": 0,
      "answerCount": 5,
      "author": {
        "id": "uuid",
        "displayName": "User Name",
        "avatarUrl": "https://..."
      },
      "createdAt": "2025-11-14T14:55:00.662Z",
      "updatedAt": "2025-11-14T14:55:00.662Z"
    }
  ],
  "total": 100,
  "offset": 0,
  "limit": 10,
  "hasMore": true
}
```

#### 2. Search Questions
```
GET http://localhost:3000/v1/search?query=TypeScript&limit=10
```

#### 3. Filter by Topic
```
GET http://localhost:3000/v1/questions?topic=TypeScript&limit=10
```

#### 4. Filter by Author
```
GET http://localhost:3000/v1/questions?author=user-id&limit=10
```

### Authenticated Endpoints (Requires JWT Token)

#### 1. Personalized Feed
```
GET http://localhost:3000/v1/feed?limit=10
Authorization: Bearer <access_token>
```

**Response:**
```json
{
  "data": [
    {
      "id": "uuid",
      "title": "Question title",
      "body": "Question body",
      "topics": ["Topic1"],
      "agreeCount": 0,
      "answerCount": 1,
      "author": {...},
      "topAnswers": [
        {
          "id": "uuid",
          "body": "Answer preview (truncated)...",
          "agreeCount": 5,
          "author": {...},
          "createdAt": "..."
        }
      ],
      "createdAt": "...",
      "updatedAt": "..."
    }
  ],
  "nextCursor": "base64-encoded-cursor",
  "hasMore": true
}
```

---

## 🎨 Customization

### Change Number of Items

**Vanilla JS:**
```javascript
// Modify in example-hot-topics.html
const questions = await fetchQuestions(20); // Change from 10 to 20
```

**React:**
```jsx
<HotTopics limit={20} autoRefresh={true} />
```

### Modify Styles

Edit `HotTopics.css`:

```css
/* Change ranking colors */
.question-rank.rank-1 {
  background: linear-gradient(135deg, #your-color 0%, #your-color 100%);
}

/* Change hover effect */
.question-item:hover {
  background-color: #your-color;
  transform: translateX(4px); /* Add slide effect */
}
```

### Add More Filters

```javascript
// Filter by multiple topics
async function fetchQuestionsByMultipleTopics(topics) {
  const promises = topics.map(topic =>
    fetch(`${API_BASE_URL}/questions?topic=${encodeURIComponent(topic)}`)
      .then(res => res.json())
  );

  const results = await Promise.all(promises);
  // Combine and deduplicate results
  const allQuestions = results.flatMap(r => r.data);
  const unique = [...new Map(allQuestions.map(q => [q.id, q])).values()];
  return unique;
}
```

---

## 🔐 Authentication Flow

### 1. User Signup/Login

```javascript
// Signup
async function signup(email, password, displayName) {
  const response = await fetch('http://localhost:3000/v1/auth/signup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, displayName })
  });

  const data = await response.json();

  // Store tokens
  localStorage.setItem('accessToken', data.accessToken);
  localStorage.setItem('refreshToken', data.refreshToken);
  localStorage.setItem('user', JSON.stringify(data.user));

  return data;
}

// Login
async function login(email, password) {
  const response = await fetch('http://localhost:3000/v1/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });

  const data = await response.json();

  // Store tokens
  localStorage.setItem('accessToken', data.accessToken);
  localStorage.setItem('refreshToken', data.refreshToken);
  localStorage.setItem('user', JSON.stringify(data.user));

  return data;
}
```

### 2. Make Authenticated Requests

```javascript
async function fetchWithAuth(url, options = {}) {
  const accessToken = localStorage.getItem('accessToken');

  const response = await fetch(url, {
    ...options,
    headers: {
      ...options.headers,
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    }
  });

  // Handle token expiration
  if (response.status === 401) {
    // Try to refresh token
    const newToken = await refreshAccessToken();
    if (newToken) {
      // Retry the request
      return fetch(url, {
        ...options,
        headers: {
          ...options.headers,
          'Authorization': `Bearer ${newToken}`,
          'Content-Type': 'application/json'
        }
      });
    }
  }

  return response;
}

// Refresh access token
async function refreshAccessToken() {
  const refreshToken = localStorage.getItem('refreshToken');

  try {
    const response = await fetch('http://localhost:3000/v1/auth/refresh', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken })
    });

    const data = await response.json();
    localStorage.setItem('accessToken', data.accessToken);
    return data.accessToken;
  } catch (error) {
    // Refresh failed, redirect to login
    localStorage.clear();
    window.location.href = '/login';
    return null;
  }
}
```

---

## 📊 Advanced Features

### 1. Real-time Updates with Polling

```javascript
class QuestionFeed {
  constructor(container, interval = 30000) {
    this.container = container;
    this.interval = interval;
    this.timerId = null;
    this.lastUpdate = new Date();
  }

  start() {
    this.render();
    this.timerId = setInterval(() => this.render(), this.interval);
  }

  stop() {
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  async render() {
    const questions = await fetchQuestions(10);
    // Render to container
    this.container.innerHTML = questions
      .map((q, i) => createQuestionItemHTML(q, i))
      .join('');
    this.lastUpdate = new Date();
  }
}

// Usage
const feed = new QuestionFeed(document.querySelector('.question-list'));
feed.start();
```

### 2. Infinite Scroll

```javascript
let offset = 0;
const limit = 10;
let loading = false;

async function loadMoreQuestions() {
  if (loading) return;

  loading = true;
  const response = await fetch(
    `${API_BASE_URL}/questions?offset=${offset}&limit=${limit}`
  );
  const data = await response.json();

  // Append to existing list
  const container = document.querySelector('.question-list');
  data.data.forEach((question, index) => {
    const html = createQuestionItemHTML(question, offset + index);
    container.insertAdjacentHTML('beforeend', html);
  });

  offset += limit;
  loading = false;

  return data.hasMore;
}

// Detect scroll to bottom
window.addEventListener('scroll', async () => {
  if ((window.innerHeight + window.scrollY) >= document.body.offsetHeight - 500) {
    const hasMore = await loadMoreQuestions();
    if (!hasMore) {
      // Show "No more questions" message
    }
  }
});
```

### 3. Topic Filter Sidebar

```javascript
// Fetch all topics
async function fetchTopics() {
  const response = await fetch(`${API_BASE_URL}/topics?limit=100`);
  const data = await response.json();
  return data.data;
}

// Render topic sidebar
async function renderTopicSidebar() {
  const topics = await fetchTopics();
  const sidebar = document.querySelector('.topic-sidebar');

  sidebar.innerHTML = `
    <h3>热门话题</h3>
    <ul class="topic-list">
      ${topics.map(topic => `
        <li>
          <a href="#" onclick="filterByTopic('${topic.name}'); return false;">
            ${topic.name}
          </a>
        </li>
      `).join('')}
    </ul>
  `;
}

// Filter questions by topic
async function filterByTopic(topicName) {
  const response = await fetch(
    `${API_BASE_URL}/questions?topic=${encodeURIComponent(topicName)}`
  );
  const data = await response.json();

  // Update question list
  renderQuestions(data.data);
}
```

---

## 🐛 Error Handling

### Comprehensive Error Handler

```javascript
async function apiCall(url, options = {}) {
  try {
    const response = await fetch(url, options);

    // Handle HTTP errors
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || `HTTP ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    // Network error
    if (error.message === 'Failed to fetch') {
      showError('无法连接到服务器，请检查网络连接');
      return null;
    }

    // API error
    showError(error.message);
    console.error('API Error:', error);
    return null;
  }
}

function showError(message) {
  const errorDiv = document.createElement('div');
  errorDiv.className = 'error-toast';
  errorDiv.textContent = message;
  document.body.appendChild(errorDiv);

  setTimeout(() => errorDiv.remove(), 5000);
}
```

---

## 🔍 Testing

### Test the Integration

```bash
# 1. Make sure backend is running
curl http://localhost:3000/healthz

# 2. Test questions endpoint
curl http://localhost:3000/v1/questions?limit=5

# 3. Open the HTML example
open example-hot-topics.html

# 4. Check browser console for any errors
# Open DevTools → Console
```

### Mock Data for Development

```javascript
const MOCK_QUESTIONS = [
  {
    id: '1',
    title: 'How to use TypeScript with NestJS?',
    topics: ['TypeScript', 'NestJS'],
    answerCount: 42,
    createdAt: new Date().toISOString(),
    author: {
      id: '1',
      displayName: 'John Doe',
      avatarUrl: null
    }
  },
  // Add more mock data...
];

// Use mock data when backend is unavailable
const USE_MOCK = false;

async function fetchQuestions(limit) {
  if (USE_MOCK) {
    return MOCK_QUESTIONS.slice(0, limit);
  }

  // Real API call
  const response = await fetch(`${API_BASE_URL}/questions?limit=${limit}`);
  const data = await response.json();
  return data.data;
}
```

---

## 📱 Responsive Design

The component is fully responsive and works on:
- ✅ Desktop (1920px+)
- ✅ Tablet (768px - 1024px)
- ✅ Mobile (320px - 767px)

Mobile-specific features:
- Stacked layout for controls
- Touch-friendly tap targets
- Optimized font sizes
- Horizontal scroll for tags

---

## 🌙 Dark Mode

The CSS includes dark mode support via `prefers-color-scheme`:

```css
@media (prefers-color-scheme: dark) {
  /* Dark mode styles automatically applied */
}
```

To force dark mode:

```css
body.dark-mode .content-section {
  background: #1a1a1a;
  color: #f0f0f0;
}
```

---

## 📚 Additional Resources

- **API Documentation:** `/Users/jiamingmao/Test/backend/API_DOCUMENTATION.md`
- **Backend Source:** `/Users/jiamingmao/Test/backend/src/`
- **Test Script:** `/Users/jiamingmao/Test/backend/test-api.sh`

---

## 🤝 Support

If you encounter issues:

1. Check backend is running: `docker-compose ps`
2. View logs: `docker-compose logs -f app`
3. Test API: `curl http://localhost:3000/v1/questions`
4. Check browser console for JavaScript errors

---

## 📝 License

This integration code is provided as examples for the Zhihu-style Q&A backend.
