# spec0 — Zhihu-Style Q&A Backend MVP

## 1. Purpose & Scope
- Deliver the smallest viable backend that supports Zhihu-like Q&A flows.
- Stay monolithic, TypeScript-based, and focus on HTTP+JSON APIs for a React frontend.
- Defer all non-critical systems (complex moderation, messaging, analytics, job queues) until after MVP validation.

## 2. User-Facing Capabilities
1. **Authentication**
   - Email/password signup and login.
   - JWT access + refresh tokens (short-lived access, longer refresh).
2. **Profiles**
   - View/update basic profile (display name, bio, avatar URL).
   - Follow/unfollow users; follower counts.
3. **Questions**
   - Create, edit, soft-delete questions (title, body, topics array).
   - List recent questions, filter by followed users/topics, search text.
4. **Answers**
   - Add/edit/soft-delete answers tied to a question.
   - List answers for a question sorted by `(agree_count DESC, created_at DESC)`.
5. **Comments**
   - Flat comments on answers with soft delete and author metadata.
6. **Voting (“Agree”)**
   - Single agree toggle per answer per user, tracked for deduplication.
7. **Feed**
   - Single consolidated feed: latest questions from followed users + global trending (by agrees) within a recent window.
8. **Search**
   - Keyword search on question titles/bodies using PostgreSQL full-text.

## 3. Non-Goals (MVP)
- Real-time websockets, push notifications, messaging, drafts.
- Topic hierarchy management UI beyond CRUD.
- Advanced moderation workflow, reporting tools, machine learning ranking.
- Multi-tenant, multi-service, or event-driven architecture.

## 4. Tech Stack
- **Runtime / Framework**: Node.js 20 LTS, NestJS (REST controllers, modules per domain).
- **Language**: TypeScript with strict mode.
- **ORM / DB**: Prisma (preferred) or TypeORM targeting PostgreSQL 15.
- **Database**: PostgreSQL (managed instance). Use schemas + migrations via Prisma migrate / TypeORM CLI.
- **Caching / Rate Limit**: Start without Redis; add lightweight in-memory token bucket middleware. Leave Redis-ready interface if scaling requires it.
- **Auth**: `@nestjs/passport`, JWT strategy, Argon2 password hashing.
- **Validation**: `class-validator` + DTOs.
- **Testing**: Jest + Supertest for HTTP contracts, factories with test DB schema.
- **Deployment**: Single container (Docker) on Fly.io/Render/Heroku with managed Postgres; Caddy/Nginx optional for TLS/CORS proxying.

## 5. Architecture & Modules
- **Monolith Service** with domain modules:
  1. `auth` — signup/login/refresh, password hashing.
  2. `users` — profiles, follow graph, follower counts.
  3. `questions` — CRUD, listing, search integration.
  4. `answers` — CRUD, agree counts, aggregation helpers.
  5. `comments` — flat thread CRUD.
  6. `votes` — agree toggles, anti-duplication.
  7. `feed` — orchestrates SQL queries to produce personalized feed payloads.
- Shared utilities: pagination helpers, error filters, DTO validators, current-user guard.
- Single `.env` for DB URL, JWT secrets, CORS origins.

## 6. Data Model (initial tables)
| Table | Key Fields |
| --- | --- |
| `users` | `id (uuid)`, `email (unique)`, `password_hash`, `display_name`, `bio`, `avatar_url`, `created_at`, `updated_at`, `status` |
| `user_follows` | `follower_id`, `followee_id`, `created_at`, unique pair constraint |
| `topics` | `id`, `name (unique)`, `description` |
| `questions` | `id`, `author_id`, `title`, `body`, `topics (text[])`, `agree_count_cached`, `status`, timestamps |
| `answers` | `id`, `question_id`, `author_id`, `body`, `agree_count_cached`, `status`, timestamps |
| `answer_comments` | `id`, `answer_id`, `author_id`, `body`, `status`, timestamps |
| `answer_agrees` | `answer_id`, `user_id`, `created_at`, unique pair constraint |
| `question_views` (optional later) | aggregate view counts per day for trending logic (can be deferred) |

`status` columns store `active`, `deleted`, `hidden` for lightweight moderation.

## 7. API Surface (v1)

### Auth
- `POST /v1/auth/signup` — email, password, display name. Returns tokens + profile.
- `POST /v1/auth/login` — email/password. Returns tokens.
- `POST /v1/auth/refresh` — refresh token to new access token.
- `POST /v1/auth/logout` — invalidate refresh (DB flag).

### Users & Follows
- `GET /v1/users/me` / `PATCH /v1/users/me`
- `GET /v1/users/:id`
- `POST /v1/users/:id/follow` / `DELETE .../follow`
- `GET /v1/users/:id/followers` / `following`

### Questions
- `POST /v1/questions`
- `GET /v1/questions/:id`
- `PATCH /v1/questions/:id`
- `DELETE /v1/questions/:id`
- `GET /v1/questions?offset=&limit=&topic=&author=&search=`

### Answers
- `POST /v1/questions/:id/answers`
- `GET /v1/questions/:id/answers`
- `PATCH /v1/answers/:id`
- `DELETE /v1/answers/:id`

### Comments
- `POST /v1/answers/:id/comments`
- `GET /v1/answers/:id/comments`
- `PATCH /v1/comments/:id`
- `DELETE /v1/comments/:id`

### Voting
- `POST /v1/answers/:id/agree`
- `DELETE /v1/answers/:id/agree`

### Feed & Search
- `GET /v1/feed` — returns array of questions with top answers summary; supports pagination cursor.
- `GET /v1/search?query=` — proxies to Postgres text search over questions.

## 8. Feed Strategy (MVP)
- Query latest `N` questions authored by followed users ordered by `created_at DESC`.
- Union with global trending questions during last 72h ordered by `agree_count_cached DESC`.
- Deduplicate by question ID, paginate using `created_at + id` cursor.
- Run as synchronous SQL query; no background fan-out.

## 9. Security & Ops
- Enforce `rate limiting` middleware on auth and write endpoints (memory store acceptable initially).
- Soft delete for questions/answers/comments to preserve auditability.
- Centralized exception filter returning JSON error envelopes.
- Validation + DTO transformations on every request.
- Basic health check `GET /healthz` for deployment target.

## 10. Open Questions / Future Enhancements
- When to promote full Redis caching for feeds and rate limiting (trigger: sustained >100 RPS).
- Introducing background jobs for notifications/digest emails.
- Rich text rendering/markdown support vs. plain text (current plan: plaintext + limited formatting on frontend).
- Advanced moderation policies once active user base justifies it.

This specification should be treated as the baseline contract for implementing the NestJS/Postgres backend while keeping development sharply scoped to the MVP feature set.
