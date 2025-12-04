# Zhihu-Style Q&A Backend MVP

A production-ready backend API for a Zhihu-style Q&A platform built with NestJS, TypeScript, Prisma, and PostgreSQL.

## 🚀 Features

- **Authentication**: Email/password signup and login with JWT access + refresh tokens
- **User Profiles**: View/update profiles, follow/unfollow users, follower counts
- **Questions**: Create, edit, soft-delete questions with topics, search, and filtering
- **Answers**: Add/edit/soft-delete answers with agree voting system
- **Comments**: Flat comments on answers with author metadata
- **Voting**: Single agree toggle per answer per user
- **Feed**: Personalized feed combining followed users' questions and trending content
- **Search**: Full-text search on question titles and bodies

## 📋 Tech Stack

- **Runtime**: Node.js 20 LTS
- **Framework**: NestJS (TypeScript)
- **Database**: PostgreSQL 15
- **ORM**: Prisma
- **Authentication**: JWT with Argon2 password hashing
- **Validation**: class-validator
- **Rate Limiting**: @nestjs/throttler (in-memory)
- **Testing**: Jest + Supertest

## 📦 Installation

### Prerequisites

- Node.js 20+
- PostgreSQL 15+
- npm or yarn

### Local Development

1. **Clone the repository**

```bash
cd backend
```

2. **Install dependencies**

```bash
npm install
```

3. **Set up environment variables**

```bash
cp .env.example .env
```

Edit `.env` and configure your database connection and JWT secrets:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/zhihu?schema=public"
JWT_ACCESS_SECRET="your-super-secret-access-key"
JWT_REFRESH_SECRET="your-super-secret-refresh-key"
JWT_ACCESS_EXPIRES_IN="15m"
JWT_REFRESH_EXPIRES_IN="7d"
PORT=3000
NODE_ENV="development"
CORS_ORIGINS="http://localhost:3000,http://localhost:5173"
```

4. **Run database migrations**

```bash
npx prisma migrate dev
```

5. **Generate Prisma Client**

```bash
npx prisma generate
```

6. **Start the development server**

```bash
npm run start:dev
```

The API will be available at `http://localhost:3000/v1`

### Using Docker Compose

1. **Start all services**

```bash
docker-compose up -d
```

This will start:
- PostgreSQL database on port 5432
- Backend API on port 3000

2. **Stop services**

```bash
docker-compose down
```

3. **Stop and remove volumes**

```bash
docker-compose down -v
```

## 🗄️ Database

### Migrations

Create a new migration:
```bash
npx prisma migrate dev --name migration_name
```

Apply migrations in production:
```bash
npx prisma migrate deploy
```

### Prisma Studio

View and edit data in your database:
```bash
npx prisma studio
```

## 📚 API Documentation

### Base URL

```
http://localhost:3000/v1
```

### Authentication

#### Sign Up
```http
POST /v1/auth/signup
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "displayName": "John Doe"
}
```

#### Login
```http
POST /v1/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

#### Refresh Token
```http
POST /v1/auth/refresh
Content-Type: application/json

{
  "refreshToken": "your-refresh-token"
}
```

#### Logout
```http
POST /v1/auth/logout
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "refreshToken": "your-refresh-token"
}
```

### Users & Profiles

#### Get Current User Profile
```http
GET /v1/users/me
Authorization: Bearer <access-token>
```

#### Update Current User Profile
```http
PATCH /v1/users/me
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "displayName": "Jane Doe",
  "bio": "Software Engineer",
  "avatarUrl": "https://example.com/avatar.jpg"
}
```

#### Get User Profile
```http
GET /v1/users/:id
```

#### Follow User
```http
POST /v1/users/:id/follow
Authorization: Bearer <access-token>
```

#### Unfollow User
```http
DELETE /v1/users/:id/follow
Authorization: Bearer <access-token>
```

#### Get Followers
```http
GET /v1/users/:id/followers?offset=0&limit=20
```

#### Get Following
```http
GET /v1/users/:id/following?offset=0&limit=20
```

### Questions

#### Create Question
```http
POST /v1/questions
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "title": "How to learn TypeScript?",
  "body": "I'm new to TypeScript and want to learn it...",
  "topics": ["typescript", "programming"]
}
```

#### Get Question
```http
GET /v1/questions/:id
```

#### List Questions
```http
GET /v1/questions?offset=0&limit=20&topic=typescript&author=user-id&search=keyword&following=true
```

**Query Parameters:**
- `offset` (number) - Pagination offset
- `limit` (number) - Items per page (max 100)
- `topic` (string) - Filter by topic name
- `author` (string) - Filter by author ID
- `search` (string) - Search in title and body
- `following` (boolean) - Filter to show only questions from followed users (requires authentication)

#### Update Question
```http
PATCH /v1/questions/:id
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "title": "Updated title",
  "body": "Updated body",
  "topics": ["updated", "topics"]
}
```

#### Delete Question
```http
DELETE /v1/questions/:id
Authorization: Bearer <access-token>
```

### Answers

#### Create Answer
```http
POST /v1/questions/:questionId/answers
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "body": "Here's my answer to your question..."
}
```

#### List Answers
```http
GET /v1/questions/:questionId/answers?offset=0&limit=20
```

#### Update Answer
```http
PATCH /v1/answers/:id
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "body": "Updated answer content..."
}
```

#### Delete Answer
```http
DELETE /v1/answers/:id
Authorization: Bearer <access-token>
```

### Comments

#### Create Comment
```http
POST /v1/answers/:answerId/comments
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "body": "Great answer!"
}
```

#### List Comments
```http
GET /v1/answers/:answerId/comments?offset=0&limit=50
```

#### Update Comment
```http
PATCH /v1/comments/:id
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "body": "Updated comment"
}
```

#### Delete Comment
```http
DELETE /v1/comments/:id
Authorization: Bearer <access-token>
```

### Voting

#### Agree with Answer
```http
POST /v1/answers/:id/agree
Authorization: Bearer <access-token>
```

#### Remove Agree
```http
DELETE /v1/answers/:id/agree
Authorization: Bearer <access-token>
```

### Feed

#### Get Personalized Feed
```http
GET /v1/feed?cursor=base64string&limit=20
Authorization: Bearer <access-token>
```

**Query Parameters:**
- `cursor` (optional) - Cursor for pagination (base64 encoded)
- `limit` (optional, default: 20) - Number of items per page

**Response:**
```json
{
  "data": [
    {
      "id": "question-id",
      "title": "Question title",
      "body": "Question body",
      "topics": ["topic1", "topic2"],
      "agreeCount": 10,
      "answerCount": 5,
      "author": {...},
      "topAnswers": [...],
      "createdAt": "2025-01-01T00:00:00.000Z"
    }
  ],
  "nextCursor": "MTcwNjc4MDAwMDAwMDphYmMxMjM=",
  "hasMore": true
}
```

For authenticated users, returns questions from followed users + trending questions.
For unauthenticated users, returns only trending questions.

### Topics

#### Create Topic
```http
POST /v1/topics
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "name": "TypeScript",
  "description": "TypeScript programming language"
}
```

#### List Topics
```http
GET /v1/topics?offset=0&limit=20
```

#### Get Topic
```http
GET /v1/topics/:id
```

#### Update Topic
```http
PATCH /v1/topics/:id
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "name": "Updated name",
  "description": "Updated description"
}
```

#### Delete Topic
```http
DELETE /v1/topics/:id
Authorization: Bearer <access-token>
```

### Search

#### Search Questions
```http
GET /v1/search?query=typescript&offset=0&limit=20
```

### Health Check

```http
GET /healthz
```

## 🏗️ Project Structure

```
backend/
├── prisma/
│   └── schema.prisma          # Database schema
├── src/
│   ├── auth/                  # Authentication module
│   │   ├── dto/
│   │   ├── guards/
│   │   ├── strategies/
│   │   ├── auth.controller.ts
│   │   ├── auth.service.ts
│   │   └── auth.module.ts
│   ├── users/                 # Users module
│   │   ├── dto/
│   │   ├── users.controller.ts
│   │   ├── users.service.ts
│   │   └── users.module.ts
│   ├── questions/             # Questions module
│   ├── answers/               # Answers module
│   ├── comments/              # Comments module
│   ├── votes/                 # Voting module
│   ├── feed/                  # Feed & Search module
│   ├── common/                # Shared utilities
│   │   ├── decorators/
│   │   ├── dto/
│   │   ├── filters/
│   │   └── guards/
│   ├── prisma/                # Prisma module
│   ├── app.module.ts
│   ├── main.ts
│   └── health.controller.ts
├── Dockerfile
├── docker-compose.yml
├── package.json
└── README.md
```

## 🧪 Testing

Run unit tests:
```bash
npm run test
```

Run e2e tests:
```bash
npm run test:e2e
```

Run test coverage:
```bash
npm run test:cov
```

## 📊 Data Model

### User
- `id`, `email`, `passwordHash`, `displayName`, `bio`, `avatarUrl`
- `status` (active/deleted/hidden)

### UserFollow
- `followerId`, `followeeId`
- Unique constraint on pair

### Question
- `id`, `authorId`, `title`, `body`, `topics[]`
- `agreeCountCached`, `status`

### Answer
- `id`, `questionId`, `authorId`, `body`
- `agreeCountCached`, `status`

### AnswerComment
- `id`, `answerId`, `authorId`, `body`, `status`

### AnswerAgree
- `answerId`, `userId`
- Unique constraint on pair

## 🔒 Security Features

- **JWT Authentication**: Access tokens (15 min) + Refresh tokens (7 days)
- **Password Hashing**: Argon2 for secure password storage
- **Rate Limiting**: In-memory throttling on all endpoints
- **Soft Deletes**: Preserve data for auditability
- **Input Validation**: DTO validation on all requests
- **CORS**: Configurable allowed origins

## 🚀 Deployment

### Environment Variables

Required environment variables for production:

```env
DATABASE_URL="postgresql://..."
JWT_ACCESS_SECRET="strong-random-secret"
JWT_REFRESH_SECRET="strong-random-secret"
PORT=3000
NODE_ENV="production"
CORS_ORIGINS="https://yourdomain.com"
```

### Build

```bash
npm run build
```

### Production Start

```bash
npm run start:prod
```

### Docker Production

```bash
docker build --target production -t zhihu-backend .
docker run -p 3000:3000 --env-file .env zhihu-backend
```

### Deployment Platforms

This backend can be deployed to:
- **Fly.io**: `flyctl launch`
- **Render**: Connect GitHub repo
- **Railway**: Connect GitHub repo
- **Heroku**: `git push heroku main`

## 📝 License

MIT

## 🤝 Contributing

Contributions are welcome! Please open an issue or submit a pull request.

## 📧 Support

For issues and questions, please open an issue on GitHub.
