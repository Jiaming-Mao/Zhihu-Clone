# Zhihu Backend API Documentation

## Base URL
```
http://localhost:3000/v1
```

## Authentication

Most endpoints require JWT authentication. Include the access token in the Authorization header:

```
Authorization: Bearer <access_token>
```

Public endpoints are marked with 🌐 and don't require authentication.

---

## Table of Contents

1. [Health Check](#health-check)
2. [Authentication](#authentication-endpoints)
3. [Users](#users)
4. [Topics](#topics)
5. [Questions](#questions)
6. [Answers](#answers)
7. [Comments](#comments)
8. [Votes](#votes)
9. [Feed](#feed)
10. [Search](#search)

---

## Health Check

### 🌐 Check API Health

Check if the API and database are running correctly.

**Endpoint:** `GET /healthz`

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2025-11-14T14:55:00.290Z",
  "database": "connected"
}
```

---

## Authentication Endpoints

### 🌐 Signup

Create a new user account.

**Endpoint:** `POST /v1/auth/signup`

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "displayName": "John Doe"
}
```

**Validation:**
- `email`: Valid email format
- `password`: Minimum 8 characters, maximum 100 characters
- `displayName`: Minimum 1 character, maximum 100 characters

**Response:** `201 Created`
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "aa8f593a-b8c7-451c-87b9-e3db3910c14b",
    "email": "user@example.com",
    "displayName": "John Doe",
    "bio": null,
    "avatarUrl": null
  }
}
```

**Errors:**
- `409 Conflict`: Email already registered

---

### 🌐 Login

Authenticate with email and password.

**Endpoint:** `POST /v1/auth/login`

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:** `200 OK`
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "aa8f593a-b8c7-451c-87b9-e3db3910c14b",
    "email": "user@example.com",
    "displayName": "John Doe",
    "bio": "My bio",
    "avatarUrl": "https://example.com/avatar.jpg"
  }
}
```

**Errors:**
- `401 Unauthorized`: Invalid credentials

---

### 🌐 Refresh Token

Get a new access token using a refresh token.

**Endpoint:** `POST /v1/auth/refresh`

**Request Body:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response:** `200 OK`
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Errors:**
- `401 Unauthorized`: Invalid or expired refresh token

---

### Logout

Invalidate a refresh token.

**Endpoint:** `POST /v1/auth/logout`

**Request Body:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response:** `200 OK`
```json
{
  "message": "Logged out successfully"
}
```

---

## Users

### Get Current User Profile

Get the authenticated user's profile.

**Endpoint:** `GET /v1/users/me`

**Response:** `200 OK`
```json
{
  "id": "aa8f593a-b8c7-451c-87b9-e3db3910c14b",
  "email": "user@example.com",
  "displayName": "John Doe",
  "bio": "My bio",
  "avatarUrl": "https://example.com/avatar.jpg",
  "followerCount": 10,
  "followingCount": 5,
  "isFollowing": false,
  "createdAt": "2025-11-14T14:55:00.354Z"
}
```

---

### Update Current User Profile

Update the authenticated user's profile.

**Endpoint:** `PATCH /v1/users/me`

**Request Body:**
```json
{
  "bio": "Updated bio",
  "avatarUrl": "https://example.com/new-avatar.jpg"
}
```

**Validation:**
- `bio`: Optional, maximum 500 characters
- `avatarUrl`: Optional, valid URL format

**Response:** `200 OK`
```json
{
  "id": "aa8f593a-b8c7-451c-87b9-e3db3910c14b",
  "email": "user@example.com",
  "displayName": "John Doe",
  "bio": "Updated bio",
  "avatarUrl": "https://example.com/new-avatar.jpg",
  "followerCount": 10,
  "followingCount": 5,
  "createdAt": "2025-11-14T14:55:00.354Z"
}
```

---

### 🌐 Get User Profile

Get any user's public profile.

**Endpoint:** `GET /v1/users/:id`

**Response:** `200 OK`
```json
{
  "id": "008b8196-d2db-4a99-b3b4-170bb54f1bea",
  "email": "bob@example.com",
  "displayName": "Bob Builder",
  "bio": null,
  "avatarUrl": null,
  "followerCount": 1,
  "followingCount": 0,
  "isFollowing": true,
  "createdAt": "2025-11-14T14:55:00.415Z"
}
```

**Note:** `isFollowing` is only present for authenticated requests.

**Errors:**
- `404 Not Found`: User not found

---

### Follow User

Follow another user.

**Endpoint:** `POST /v1/users/:id/follow`

**Response:** `200 OK`
```json
{
  "message": "Successfully followed user"
}
```

**Errors:**
- `404 Not Found`: User not found
- `400 Bad Request`: Cannot follow yourself

---

### Unfollow User

Unfollow a user.

**Endpoint:** `DELETE /v1/users/:id/follow`

**Response:** `200 OK`
```json
{
  "message": "Successfully unfollowed user"
}
```

---

### 🌐 Get User Followers

Get a list of users following a specific user.

**Endpoint:** `GET /v1/users/:id/followers`

**Query Parameters:**
- `offset` (optional): Number of items to skip (default: 0)
- `limit` (optional): Number of items to return (default: 20, max: 100)

**Response:** `200 OK`
```json
{
  "data": [
    {
      "id": "aa8f593a-b8c7-451c-87b9-e3db3910c14b",
      "displayName": "Alice Wonder",
      "bio": "I love asking questions!",
      "avatarUrl": "https://example.com/alice.jpg"
    }
  ],
  "total": 1,
  "offset": 0,
  "limit": 10,
  "hasMore": false
}
```

---

### 🌐 Get User Following

Get a list of users that a specific user is following.

**Endpoint:** `GET /v1/users/:id/following`

**Query Parameters:**
- `offset` (optional): Number of items to skip (default: 0)
- `limit` (optional): Number of items to return (default: 20, max: 100)

**Response:** `200 OK`
```json
{
  "data": [
    {
      "id": "008b8196-d2db-4a99-b3b4-170bb54f1bea",
      "displayName": "Bob Builder",
      "bio": null,
      "avatarUrl": null
    }
  ],
  "total": 1,
  "offset": 0,
  "limit": 10,
  "hasMore": false
}
```

---

## Topics

### Create Topic

Create a new topic. Rate limited to 10 requests per minute.

**Endpoint:** `POST /v1/topics`

**Request Body:**
```json
{
  "name": "TypeScript",
  "description": "TypeScript programming language"
}
```

**Validation:**
- `name`: Required, maximum 100 characters
- `description`: Optional, maximum 500 characters

**Response:** `201 Created`
```json
{
  "id": "f12681ef-21e0-4f71-a0cb-90830d513ebf",
  "name": "TypeScript",
  "description": "TypeScript programming language",
  "createdAt": "2025-11-14T14:55:00.616Z",
  "updatedAt": "2025-11-14T14:55:00.616Z"
}
```

**Errors:**
- `409 Conflict`: Topic name already exists
- `429 Too Many Requests`: Rate limit exceeded

---

### 🌐 List Topics

Get a paginated list of all topics.

**Endpoint:** `GET /v1/topics`

**Query Parameters:**
- `offset` (optional): Number of items to skip (default: 0)
- `limit` (optional): Number of items to return (default: 20, max: 100)

**Response:** `200 OK`
```json
{
  "data": [
    {
      "id": "f12681ef-21e0-4f71-a0cb-90830d513ebf",
      "name": "TypeScript",
      "description": "TypeScript programming language",
      "createdAt": "2025-11-14T14:55:00.616Z",
      "updatedAt": "2025-11-14T14:55:00.616Z"
    }
  ],
  "total": 1,
  "offset": 0,
  "limit": 10,
  "hasMore": false
}
```

---

### 🌐 Get Topic

Get a specific topic by ID.

**Endpoint:** `GET /v1/topics/:id`

**Response:** `200 OK`
```json
{
  "id": "f12681ef-21e0-4f71-a0cb-90830d513ebf",
  "name": "TypeScript",
  "description": "TypeScript programming language",
  "createdAt": "2025-11-14T14:55:00.616Z",
  "updatedAt": "2025-11-14T14:55:00.616Z"
}
```

**Errors:**
- `404 Not Found`: Topic not found

---

### Update Topic

Update a topic. Rate limited to 10 requests per minute.

**Endpoint:** `PATCH /v1/topics/:id`

**Request Body:**
```json
{
  "name": "TypeScript Pro",
  "description": "Advanced TypeScript programming"
}
```

**Response:** `200 OK`
```json
{
  "id": "f12681ef-21e0-4f71-a0cb-90830d513ebf",
  "name": "TypeScript Pro",
  "description": "Advanced TypeScript programming",
  "createdAt": "2025-11-14T14:55:00.616Z",
  "updatedAt": "2025-11-14T15:00:00.000Z"
}
```

**Errors:**
- `404 Not Found`: Topic not found
- `403 Forbidden`: Only admins can update topics

---

### Delete Topic

Delete a topic (soft delete). Rate limited to 10 requests per minute.

**Endpoint:** `DELETE /v1/topics/:id`

**Response:** `200 OK`
```json
{
  "message": "Topic deleted successfully"
}
```

**Errors:**
- `404 Not Found`: Topic not found
- `403 Forbidden`: Only admins can delete topics

---

## Questions

### Create Question

Create a new question. Rate limited to 10 requests per minute.

**Endpoint:** `POST /v1/questions`

**Request Body:**
```json
{
  "title": "How to use TypeScript with NestJS?",
  "body": "I am learning NestJS and want to understand how TypeScript integrates with it. Can someone explain?",
  "topics": ["TypeScript", "NestJS"]
}
```

**Validation:**
- `title`: Minimum 5 characters, maximum 200 characters
- `body`: Minimum 10 characters
- `topics`: Array of topic names (strings)

**Response:** `201 Created`
```json
{
  "id": "397f2e7a-4b62-4aef-8848-73ad7dee939b",
  "title": "How to use TypeScript with NestJS?",
  "body": "I am learning NestJS and want to understand how TypeScript integrates with it. Can someone explain?",
  "topics": ["TypeScript", "NestJS"],
  "agreeCount": 0,
  "answerCount": 0,
  "author": {
    "id": "aa8f593a-b8c7-451c-87b9-e3db3910c14b",
    "displayName": "Alice Wonder",
    "avatarUrl": "https://example.com/alice.jpg"
  },
  "createdAt": "2025-11-14T14:55:00.662Z",
  "updatedAt": "2025-11-14T14:55:00.662Z"
}
```

---

### 🌐 List Questions

Get a paginated list of questions with optional filters.

**Endpoint:** `GET /v1/questions`

**Query Parameters:**
- `offset` (optional): Number of items to skip (default: 0)
- `limit` (optional): Number of items to return (default: 20, max: 100)
- `topic` (optional): Filter by topic name
- `author` (optional): Filter by author ID
- `search` (optional): Search in title and body
- `following` (optional): Show only questions from followed users (requires auth)

**Response:** `200 OK`
```json
{
  "data": [
    {
      "id": "397f2e7a-4b62-4aef-8848-73ad7dee939b",
      "title": "How to use TypeScript with NestJS?",
      "body": "I am learning NestJS and want to understand how TypeScript integrates with it. Can someone explain?",
      "topics": ["TypeScript", "NestJS"],
      "agreeCount": 0,
      "answerCount": 1,
      "author": {
        "id": "aa8f593a-b8c7-451c-87b9-e3db3910c14b",
        "displayName": "Alice Wonder",
        "avatarUrl": "https://example.com/alice.jpg"
      },
      "createdAt": "2025-11-14T14:55:00.662Z",
      "updatedAt": "2025-11-14T14:55:00.662Z"
    }
  ],
  "total": 1,
  "offset": 0,
  "limit": 10,
  "hasMore": false
}
```

---

### 🌐 Get Question

Get a specific question by ID.

**Endpoint:** `GET /v1/questions/:id`

**Response:** `200 OK`
```json
{
  "id": "397f2e7a-4b62-4aef-8848-73ad7dee939b",
  "title": "How to use TypeScript with NestJS?",
  "body": "I am learning NestJS and want to understand how TypeScript integrates with it. Can someone explain?",
  "topics": ["TypeScript", "NestJS"],
  "agreeCount": 0,
  "answerCount": 1,
  "author": {
    "id": "aa8f593a-b8c7-451c-87b9-e3db3910c14b",
    "displayName": "Alice Wonder",
    "avatarUrl": "https://example.com/alice.jpg"
  },
  "createdAt": "2025-11-14T14:55:00.662Z",
  "updatedAt": "2025-11-14T14:55:00.662Z"
}
```

**Errors:**
- `404 Not Found`: Question not found

---

### Update Question

Update your own question. Rate limited to 10 requests per minute.

**Endpoint:** `PATCH /v1/questions/:id`

**Request Body:**
```json
{
  "title": "How to use TypeScript with NestJS?",
  "body": "Updated question body with more details",
  "topics": ["TypeScript", "NestJS", "Backend"]
}
```

**Response:** `200 OK`
```json
{
  "id": "397f2e7a-4b62-4aef-8848-73ad7dee939b",
  "title": "How to use TypeScript with NestJS?",
  "body": "Updated question body with more details",
  "topics": ["TypeScript", "NestJS", "Backend"],
  "agreeCount": 0,
  "answerCount": 1,
  "author": {
    "id": "aa8f593a-b8c7-451c-87b9-e3db3910c14b",
    "displayName": "Alice Wonder",
    "avatarUrl": "https://example.com/alice.jpg"
  },
  "createdAt": "2025-11-14T14:55:00.662Z",
  "updatedAt": "2025-11-14T15:00:00.000Z"
}
```

**Errors:**
- `404 Not Found`: Question not found
- `403 Forbidden`: Can only update your own questions

---

### Delete Question

Delete your own question (soft delete). Rate limited to 10 requests per minute.

**Endpoint:** `DELETE /v1/questions/:id`

**Response:** `200 OK`
```json
{
  "message": "Question deleted successfully"
}
```

**Errors:**
- `404 Not Found`: Question not found
- `403 Forbidden`: Can only delete your own questions

---

## Answers

### Create Answer

Create an answer for a question. Rate limited to 10 requests per minute.

**Endpoint:** `POST /v1/questions/:questionId/answers`

**Request Body:**
```json
{
  "body": "TypeScript works seamlessly with NestJS. NestJS is built with TypeScript in mind and uses decorators extensively."
}
```

**Validation:**
- `body`: Minimum 10 characters

**Response:** `201 Created`
```json
{
  "id": "320f7940-15de-43e4-9257-522a753e8c89",
  "questionId": "397f2e7a-4b62-4aef-8848-73ad7dee939b",
  "body": "TypeScript works seamlessly with NestJS. NestJS is built with TypeScript in mind and uses decorators extensively.",
  "agreeCount": 0,
  "commentCount": 0,
  "author": {
    "id": "008b8196-d2db-4a99-b3b4-170bb54f1bea",
    "displayName": "Bob Builder",
    "avatarUrl": null
  },
  "createdAt": "2025-11-14T14:55:00.763Z",
  "updatedAt": "2025-11-14T14:55:00.763Z"
}
```

**Errors:**
- `404 Not Found`: Question not found

---

### 🌐 List Answers

Get all answers for a specific question.

**Endpoint:** `GET /v1/questions/:questionId/answers`

**Query Parameters:**
- `offset` (optional): Number of items to skip (default: 0)
- `limit` (optional): Number of items to return (default: 20, max: 100)

**Response:** `200 OK`
```json
{
  "data": [
    {
      "id": "320f7940-15de-43e4-9257-522a753e8c89",
      "questionId": "397f2e7a-4b62-4aef-8848-73ad7dee939b",
      "body": "TypeScript works seamlessly with NestJS. NestJS is built with TypeScript in mind and uses decorators extensively.",
      "agreeCount": 0,
      "commentCount": 0,
      "author": {
        "id": "008b8196-d2db-4a99-b3b4-170bb54f1bea",
        "displayName": "Bob Builder",
        "avatarUrl": null
      },
      "createdAt": "2025-11-14T14:55:00.763Z",
      "updatedAt": "2025-11-14T14:55:00.763Z",
      "hasAgreed": false
    }
  ],
  "total": 1,
  "offset": 0,
  "limit": 10,
  "hasMore": false
}
```

**Note:** `hasAgreed` is only present for authenticated requests.

---

### Update Answer

Update your own answer. Rate limited to 10 requests per minute.

**Endpoint:** `PATCH /v1/answers/:id`

**Request Body:**
```json
{
  "body": "Updated answer with more details and examples."
}
```

**Response:** `200 OK`
```json
{
  "id": "320f7940-15de-43e4-9257-522a753e8c89",
  "questionId": "397f2e7a-4b62-4aef-8848-73ad7dee939b",
  "body": "Updated answer with more details and examples.",
  "agreeCount": 0,
  "commentCount": 0,
  "author": {
    "id": "008b8196-d2db-4a99-b3b4-170bb54f1bea",
    "displayName": "Bob Builder",
    "avatarUrl": null
  },
  "createdAt": "2025-11-14T14:55:00.763Z",
  "updatedAt": "2025-11-14T15:00:00.000Z"
}
```

**Errors:**
- `404 Not Found`: Answer not found
- `403 Forbidden`: Can only update your own answers

---

### Delete Answer

Delete your own answer (soft delete). Rate limited to 10 requests per minute.

**Endpoint:** `DELETE /v1/answers/:id`

**Response:** `200 OK`
```json
{
  "message": "Answer deleted successfully"
}
```

**Errors:**
- `404 Not Found`: Answer not found
- `403 Forbidden`: Can only delete your own answers

---

## Comments

### Create Comment

Create a comment on an answer. Rate limited to 10 requests per minute.

**Endpoint:** `POST /v1/answers/:answerId/comments`

**Request Body:**
```json
{
  "body": "Great explanation! Thanks!"
}
```

**Validation:**
- `body`: Minimum 1 character, maximum 500 characters

**Response:** `201 Created`
```json
{
  "id": "9e531ed0-a085-4d5e-91c2-0429a8beb17f",
  "answerId": "320f7940-15de-43e4-9257-522a753e8c89",
  "body": "Great explanation! Thanks!",
  "author": {
    "id": "aa8f593a-b8c7-451c-87b9-e3db3910c14b",
    "displayName": "Alice Wonder",
    "avatarUrl": "https://example.com/alice.jpg"
  },
  "createdAt": "2025-11-14T14:55:00.818Z",
  "updatedAt": "2025-11-14T14:55:00.818Z"
}
```

**Errors:**
- `404 Not Found`: Answer not found

---

### 🌐 List Comments

Get all comments for a specific answer.

**Endpoint:** `GET /v1/answers/:answerId/comments`

**Query Parameters:**
- `offset` (optional): Number of items to skip (default: 0)
- `limit` (optional): Number of items to return (default: 20, max: 100)

**Response:** `200 OK`
```json
{
  "data": [
    {
      "id": "9e531ed0-a085-4d5e-91c2-0429a8beb17f",
      "answerId": "320f7940-15de-43e4-9257-522a753e8c89",
      "body": "Great explanation! Thanks!",
      "author": {
        "id": "aa8f593a-b8c7-451c-87b9-e3db3910c14b",
        "displayName": "Alice Wonder",
        "avatarUrl": "https://example.com/alice.jpg"
      },
      "createdAt": "2025-11-14T14:55:00.818Z",
      "updatedAt": "2025-11-14T14:55:00.818Z"
    }
  ],
  "total": 1,
  "offset": 0,
  "limit": 10,
  "hasMore": false
}
```

---

### Update Comment

Update your own comment. Rate limited to 10 requests per minute.

**Endpoint:** `PATCH /v1/comments/:id`

**Request Body:**
```json
{
  "body": "Excellent explanation! Thanks a lot!"
}
```

**Response:** `200 OK`
```json
{
  "id": "9e531ed0-a085-4d5e-91c2-0429a8beb17f",
  "answerId": "320f7940-15de-43e4-9257-522a753e8c89",
  "body": "Excellent explanation! Thanks a lot!",
  "author": {
    "id": "aa8f593a-b8c7-451c-87b9-e3db3910c14b",
    "displayName": "Alice Wonder",
    "avatarUrl": "https://example.com/alice.jpg"
  },
  "createdAt": "2025-11-14T14:55:00.818Z",
  "updatedAt": "2025-11-14T15:00:00.000Z"
}
```

**Errors:**
- `404 Not Found`: Comment not found
- `403 Forbidden`: Can only update your own comments

---

### Delete Comment

Delete your own comment (soft delete). Rate limited to 10 requests per minute.

**Endpoint:** `DELETE /v1/comments/:id`

**Response:** `200 OK`
```json
{
  "message": "Comment deleted successfully"
}
```

**Errors:**
- `404 Not Found`: Comment not found
- `403 Forbidden`: Can only delete your own comments

---

## Votes

### Agree with Answer

Mark an answer as helpful/agreed.

**Endpoint:** `POST /v1/answers/:answerId/agree`

**Response:** `200 OK`
```json
{
  "message": "Successfully agreed with answer"
}
```

**Errors:**
- `404 Not Found`: Answer not found
- `409 Conflict`: Already agreed with this answer

---

### Remove Agree from Answer

Remove your agreement from an answer.

**Endpoint:** `DELETE /v1/answers/:answerId/agree`

**Response:** `200 OK`
```json
{
  "message": "Successfully removed agree from answer"
}
```

**Errors:**
- `404 Not Found`: Answer not found or agreement not found

---

## Feed

### 🌐 Get Feed

Get a personalized feed of questions. If authenticated, prioritizes questions from followed users.

**Endpoint:** `GET /v1/feed`

**Query Parameters:**
- `limit` (optional): Number of items to return (default: 20, max: 100)
- `cursor` (optional): Cursor for pagination (from previous response)

**Response:** `200 OK`
```json
{
  "data": [
    {
      "id": "397f2e7a-4b62-4aef-8848-73ad7dee939b",
      "title": "How to use TypeScript with NestJS?",
      "body": "I am learning NestJS and want to understand how TypeScript integrates with it. Can someone explain with examples?",
      "topics": ["TypeScript", "NestJS"],
      "agreeCount": 0,
      "answerCount": 1,
      "author": {
        "id": "aa8f593a-b8c7-451c-87b9-e3db3910c14b",
        "displayName": "Alice Wonder",
        "avatarUrl": "https://example.com/alice.jpg"
      },
      "createdAt": "2025-11-14T14:55:00.662Z",
      "updatedAt": "2025-11-14T14:55:01.949Z",
      "topAnswers": [
        {
          "id": "320f7940-15de-43e4-9257-522a753e8c89",
          "body": "TypeScript works seamlessly with NestJS. NestJS is built with TypeScript in mind and uses decorators extensively...",
          "agreeCount": 0,
          "author": {
            "id": "008b8196-d2db-4a99-b3b4-170bb54f1bea",
            "displayName": "Bob Builder",
            "avatarUrl": null
          },
          "createdAt": "2025-11-14T14:55:00.763Z"
        }
      ]
    }
  ],
  "nextCursor": "MjAyNS0xMS0xNFQxNDo1NTowMC42NjJafDE",
  "hasMore": true
}
```

**Note:** Top answers are truncated to 200 characters and limited to 3 per question.

---

## Search

### 🌐 Search Questions

Search for questions using PostgreSQL full-text search.

**Endpoint:** `GET /v1/search`

**Query Parameters:**
- `query` (required): Search query string
- `offset` (optional): Number of items to skip (default: 0)
- `limit` (optional): Number of items to return (default: 20, max: 100)

**Response:** `200 OK`
```json
{
  "data": [
    {
      "id": "397f2e7a-4b62-4aef-8848-73ad7dee939b",
      "title": "How to use TypeScript with NestJS?",
      "body": "I am learning NestJS and want to understand how TypeScript integrates with it. Can someone explain with examples?",
      "topics": ["TypeScript", "NestJS"],
      "agreeCount": 0,
      "answerCount": 1,
      "author": {
        "id": "aa8f593a-b8c7-451c-87b9-e3db3910c14b",
        "displayName": "Alice Wonder",
        "avatarUrl": "https://example.com/alice.jpg"
      },
      "createdAt": "2025-11-14T14:55:00.662Z",
      "updatedAt": "2025-11-14T14:55:01.949Z"
    }
  ],
  "total": 1,
  "offset": 0,
  "limit": 10,
  "hasMore": false
}
```

---

## Rate Limiting

The following endpoints are rate limited to **10 requests per minute**:

- `POST /v1/questions` - Create question
- `PATCH /v1/questions/:id` - Update question
- `DELETE /v1/questions/:id` - Delete question
- `POST /v1/topics` - Create topic
- `PATCH /v1/topics/:id` - Update topic
- `DELETE /v1/topics/:id` - Delete topic
- `POST /v1/questions/:questionId/answers` - Create answer
- `PATCH /v1/answers/:id` - Update answer
- `DELETE /v1/answers/:id` - Delete answer
- `POST /v1/answers/:answerId/comments` - Create comment
- `PATCH /v1/comments/:id` - Update comment
- `DELETE /v1/comments/:id` - Delete comment

When rate limit is exceeded:
```json
{
  "statusCode": 429,
  "message": "ThrottlerException: Too Many Requests"
}
```

---

## Error Responses

All errors follow this format:

```json
{
  "statusCode": 400,
  "message": "Error message here",
  "errors": null,
  "timestamp": "2025-11-14T14:55:00.000Z"
}
```

### Common HTTP Status Codes

- `200 OK` - Request succeeded
- `201 Created` - Resource created successfully
- `400 Bad Request` - Invalid request data
- `401 Unauthorized` - Authentication required or invalid token
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - Resource not found
- `409 Conflict` - Resource conflict (e.g., duplicate email)
- `429 Too Many Requests` - Rate limit exceeded
- `500 Internal Server Error` - Server error

---

## Authentication Flow

### 1. Sign Up / Login
```
POST /v1/auth/signup or POST /v1/auth/login
→ Receive accessToken (15min) and refreshToken (7 days)
```

### 2. Make Authenticated Requests
```
Include header: Authorization: Bearer <accessToken>
```

### 3. When Access Token Expires
```
POST /v1/auth/refresh with refreshToken
→ Receive new accessToken
```

### 4. Logout
```
POST /v1/auth/logout with refreshToken
→ Invalidates the refresh token
```

---

## Pagination

Two pagination strategies are used:

### Offset-Based Pagination
Used for most endpoints.

**Request:**
```
GET /v1/questions?offset=0&limit=20
```

**Response:**
```json
{
  "data": [...],
  "total": 100,
  "offset": 0,
  "limit": 20,
  "hasMore": true
}
```

### Cursor-Based Pagination
Used for the feed endpoint for better performance.

**Request:**
```
GET /v1/feed?limit=20&cursor=MjAyNS0xMS0xNFQxNDo1NTowMC42NjJafDE
```

**Response:**
```json
{
  "data": [...],
  "nextCursor": "MjAyNS0xMS0xNFQxNDo1NTowMC42NjJafDI",
  "hasMore": true
}
```

---

## Testing

A comprehensive test script is available at `test-api.sh` that tests all endpoints.

Run tests:
```bash
bash test-api.sh
```

The script tests:
- Health check
- Authentication (signup, login, refresh, logout)
- User profiles (CRUD)
- Follow/unfollow system
- Topics (CRUD)
- Questions (CRUD with filters)
- Answers (CRUD)
- Comments (CRUD)
- Voting (agree/disagree)
- Feed and search

---

## Development

### Start the Application

```bash
docker-compose up -d
```

### Run Migrations

```bash
docker-compose exec app npx prisma migrate dev
```

### Reset Database

```bash
docker-compose exec app npx prisma migrate reset --force
```

### View Logs

```bash
docker-compose logs -f app
```

---

## Technology Stack

- **Framework:** NestJS 10
- **Language:** TypeScript
- **Database:** PostgreSQL 15
- **ORM:** Prisma 5
- **Authentication:** JWT with refresh tokens
- **Validation:** class-validator
- **Rate Limiting:** @nestjs/throttler
- **Hashing:** argon2

---

## Notes

- All timestamps are in ISO 8601 format (UTC)
- UUIDs are used for all resource IDs
- Soft deletes are implemented (status field)
- PostgreSQL full-text search is used for search functionality
- Refresh tokens use JWT with unique identifiers (jti) to prevent collisions
