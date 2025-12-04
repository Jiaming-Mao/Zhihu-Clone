# API Endpoints Reference

## Authentication

| Method | Endpoint | Auth Required | Description |
|--------|----------|---------------|-------------|
| POST | `/v1/auth/signup` | No | Register new user |
| POST | `/v1/auth/login` | No | Login user |
| POST | `/v1/auth/refresh` | No | Refresh access token |
| POST | `/v1/auth/logout` | Yes | Logout user |

## Users & Profiles

| Method | Endpoint | Auth Required | Description |
|--------|----------|---------------|-------------|
| GET | `/v1/users/me` | Yes | Get current user profile |
| PATCH | `/v1/users/me` | Yes | Update current user profile |
| GET | `/v1/users/:id` | No | Get user profile by ID |
| POST | `/v1/users/:id/follow` | Yes | Follow a user |
| DELETE | `/v1/users/:id/follow` | Yes | Unfollow a user |
| GET | `/v1/users/:id/followers` | No | Get user's followers |
| GET | `/v1/users/:id/following` | No | Get users being followed |

## Questions

| Method | Endpoint | Auth Required | Description |
|--------|----------|---------------|-------------|
| POST | `/v1/questions` | Yes | Create new question |
| GET | `/v1/questions` | No | List questions (with filters) |
| GET | `/v1/questions/:id` | No | Get question by ID |
| PATCH | `/v1/questions/:id` | Yes | Update question |
| DELETE | `/v1/questions/:id` | Yes | Soft delete question |

### Query Parameters for GET /v1/questions
- `offset` (number, default: 0) - Pagination offset
- `limit` (number, default: 20, max: 100) - Items per page
- `topic` (string) - Filter by topic
- `author` (string) - Filter by author ID
- `search` (string) - Search in title/body

## Answers

| Method | Endpoint | Auth Required | Description |
|--------|----------|---------------|-------------|
| POST | `/v1/questions/:questionId/answers` | Yes | Create answer for question |
| GET | `/v1/questions/:questionId/answers` | No | List answers for question |
| PATCH | `/v1/answers/:id` | Yes | Update answer |
| DELETE | `/v1/answers/:id` | Yes | Soft delete answer |

### Query Parameters for GET /v1/questions/:questionId/answers
- `offset` (number, default: 0) - Pagination offset
- `limit` (number, default: 20, max: 100) - Items per page

## Comments

| Method | Endpoint | Auth Required | Description |
|--------|----------|---------------|-------------|
| POST | `/v1/answers/:answerId/comments` | Yes | Create comment on answer |
| GET | `/v1/answers/:answerId/comments` | No | List comments for answer |
| PATCH | `/v1/comments/:id` | Yes | Update comment |
| DELETE | `/v1/comments/:id` | Yes | Soft delete comment |

### Query Parameters for GET /v1/answers/:answerId/comments
- `offset` (number, default: 0) - Pagination offset
- `limit` (number, default: 50, max: 100) - Items per page

## Voting

| Method | Endpoint | Auth Required | Description |
|--------|----------|---------------|-------------|
| POST | `/v1/answers/:id/agree` | Yes | Agree with answer |
| DELETE | `/v1/answers/:id/agree` | Yes | Remove agree from answer |

## Feed

| Method | Endpoint | Auth Required | Description |
|--------|----------|---------------|-------------|
| GET | `/v1/feed` | No | Get personalized feed |

### Query Parameters for GET /v1/feed
- `offset` (number, default: 0) - Pagination offset
- `limit` (number, default: 20, max: 100) - Items per page

**Note**: Returns personalized feed for authenticated users (followed + trending), public feed for unauthenticated users (trending only).

## Search

| Method | Endpoint | Auth Required | Description |
|--------|----------|---------------|-------------|
| GET | `/v1/search` | No | Search questions |

### Query Parameters for GET /v1/search
- `query` (string, required) - Search keyword
- `offset` (number, default: 0) - Pagination offset
- `limit` (number, default: 20, max: 100) - Items per page

## Health

| Method | Endpoint | Auth Required | Description |
|--------|----------|---------------|-------------|
| GET | `/healthz` | No | Health check endpoint |

## Response Format

### Success Response
```json
{
  "id": "uuid",
  "field": "value",
  ...
}
```

### Paginated Response
```json
{
  "data": [...],
  "total": 100,
  "offset": 0,
  "limit": 20,
  "hasMore": true
}
```

### Error Response
```json
{
  "statusCode": 400,
  "message": "Error message",
  "errors": null,
  "timestamp": "2025-01-01T00:00:00.000Z"
}
```

## Status Codes

| Code | Description |
|------|-------------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 409 | Conflict |
| 429 | Too Many Requests |
| 500 | Internal Server Error |

## Rate Limiting

- Default: 100 requests per 60 seconds per IP
- Applies to all endpoints
- Returns 429 status when exceeded
