# Quick Start Guide

Get the Zhihu Backend running in 5 minutes!

## Option 1: Docker Compose (Recommended)

**Prerequisites:** Docker and Docker Compose installed

```bash
# 1. Navigate to backend directory
cd backend

# 2. Copy environment variables
cp .env.example .env

# 3. Start all services
docker-compose up -d

# 4. Check logs
docker-compose logs -f app

# 5. Test the API
curl http://localhost:3000/healthz
```

Done! API is running at `http://localhost:3000/v1`

## Option 2: Local Development

**Prerequisites:** Node.js 20+, PostgreSQL 15+

```bash
# 1. Navigate to backend directory
cd backend

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env
# Edit .env with your PostgreSQL credentials

# 4. Run database migrations
npx prisma migrate dev

# 5. Generate Prisma Client
npx prisma generate

# 6. Start development server
npm run start:dev
```

Done! API is running at `http://localhost:3000/v1`

## Test the API

### 1. Sign Up
```bash
curl -X POST http://localhost:3000/v1/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "displayName": "Test User"
  }'
```

### 2. Login
```bash
curl -X POST http://localhost:3000/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

Save the `accessToken` from the response.

### 3. Create a Question
```bash
curl -X POST http://localhost:3000/v1/questions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "title": "How to get started with NestJS?",
    "body": "I want to learn NestJS. Where should I begin?",
    "topics": ["nestjs", "backend"]
  }'
```

### 4. Get Feed
```bash
curl http://localhost:3000/v1/feed
```

## View Database

```bash
# Open Prisma Studio
npx prisma studio
```

Access at `http://localhost:5555`

## Stop Services

### Docker
```bash
docker-compose down
```

### Local
Press `Ctrl+C` in the terminal running the dev server

## Next Steps

- Read [API.md](./API.md) for complete API reference
- Read [README.md](./README.md) for detailed documentation
- Check [spec0.md](./spec0.md) for requirements

## Troubleshooting

### Port 3000 already in use
Change `PORT` in `.env` to another port (e.g., `3001`)

### Database connection error
1. Check PostgreSQL is running
2. Verify `DATABASE_URL` in `.env`
3. Ensure database exists

### Prisma errors
```bash
# Reset database
npx prisma migrate reset

# Regenerate client
npx prisma generate
```

## Common Commands

```bash
# Format code
npm run format

# Lint code
npm run lint

# Run tests
npm run test

# Build for production
npm run build

# Start production server
npm run start:prod
```
