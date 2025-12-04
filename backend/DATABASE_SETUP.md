# 数据库启动指南

## 前置条件

- Docker Desktop 已安装
- Node.js 18+ 已安装
- npm 或 yarn 已安装

---

## 方式一：使用 Docker Compose（推荐）

### 1. 启动 Docker Desktop

```bash
# macOS
open -a Docker

# 等待 Docker 完全启动（约 20-30 秒）
```

### 2. 仅启动 PostgreSQL 数据库

```bash
cd /Users/jiamingmao/Test/backend

# 启动 PostgreSQL 容器
docker-compose up -d postgres

# 查看容器状态
docker-compose ps
```

### 3. 配置环境变量

```bash
# 复制环境变量模板
cp .env.example .env
```

编辑 `.env` 文件，确保数据库连接配置正确：

```env
DATABASE_URL="postgresql://dadie:password123@localhost:5432/zhihu?schema=public"
```

### 4. 运行数据库迁移

```bash
# 生成 Prisma 客户端
npx prisma generate

# 运行迁移（开发环境）
npx prisma migrate dev

# 或者应用现有迁移（生产环境）
npx prisma migrate deploy
```

### 5. 启动后端服务

```bash
# 开发模式（热重载）
npm run start:dev

# 生产模式
npm run start:prod
```

---

## 方式二：一键启动（数据库 + 后端）

```bash
cd /Users/jiamingmao/Test/backend

# 启动所有服务
docker-compose up -d

# 查看日志
docker-compose logs -f
```

---

## 常用命令

### Docker 相关

```bash
# 查看运行中的容器
docker ps

# 停止所有服务
docker-compose down

# 停止并删除数据卷（会清空数据库数据）
docker-compose down -v

# 重启 PostgreSQL
docker-compose restart postgres

# 查看 PostgreSQL 日志
docker-compose logs postgres
```

### Prisma 相关

```bash
# 查看数据库状态
npx prisma migrate status

# 打开 Prisma Studio（可视化数据库管理）
npx prisma studio

# 重置数据库（删除所有数据并重新迁移）
npx prisma migrate reset

# 生成迁移文件
npx prisma migrate dev --name <migration_name>
```

### 数据库连接

```bash
# 使用 psql 连接（需要安装 PostgreSQL 客户端）
psql -h localhost -U dadie -d zhihu

# 或者通过 Docker 连接
docker exec -it zhihu-postgres psql -U dadie -d zhihu
```

---

## 数据库配置信息

| 参数 | 值 |
|------|-----|
| Host | localhost |
| Port | 5432 |
| Database | zhihu |
| Username | dadie |
| Password | password123 |
| Connection URL | `postgresql://dadie:password123@localhost:5432/zhihu?schema=public` |

---

## 故障排除

### 1. 端口 5432 被占用

```bash
# 查看占用端口的进程
lsof -i :5432

# 停止本地 PostgreSQL（如果有）
brew services stop postgresql
```

### 2. Docker 未启动

```bash
# 检查 Docker 状态
docker info

# 如果未启动，手动启动 Docker Desktop
open -a Docker
```

### 3. 数据库连接失败

```bash
# 检查容器是否运行
docker ps | grep zhihu-postgres

# 检查容器健康状态
docker inspect zhihu-postgres | grep -A 5 "Health"

# 查看容器日志
docker-compose logs postgres
```

### 4. 迁移失败

```bash
# 查看迁移状态
npx prisma migrate status

# 如果有问题，重置数据库
npx prisma migrate reset

# 重新生成客户端
npx prisma generate
```

### 5. 端口 3000 被占用

```bash
# 查看并杀死占用端口的进程
lsof -ti:3000 | xargs kill -9
```

---

## 快速启动脚本

创建 `start.sh`:

```bash
#!/bin/bash

echo "🚀 启动知乎克隆后端..."

# 1. 检查 Docker
if ! docker info > /dev/null 2>&1; then
    echo "⏳ 启动 Docker..."
    open -a Docker
    sleep 25
fi

# 2. 启动 PostgreSQL
echo "🐘 启动 PostgreSQL..."
docker-compose up -d postgres
sleep 5

# 3. 等待数据库就绪
echo "⏳ 等待数据库就绪..."
until docker exec zhihu-postgres pg_isready -U dadie -d zhihu > /dev/null 2>&1; do
    sleep 1
done

# 4. 运行迁移
echo "📦 运行数据库迁移..."
npx prisma migrate deploy

# 5. 启动后端
echo "🎯 启动后端服务..."
npm run start:dev
```

使用方法：

```bash
chmod +x start.sh
./start.sh
```

---

## API 端点

后端启动成功后，API 可通过以下地址访问：

- **Base URL**: `http://localhost:3000`
- **Health Check**: `http://localhost:3000/health`
- **API 文档**: 参考 `API_DOCUMENTATION.md`
