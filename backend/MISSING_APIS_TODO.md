# 待实现的后端API文档

**项目:** 知乎克隆后端
**日期:** 2025-11-19
**优先级标记:**
- 🔴 高优先级 (核心功能)
- 🟡 中优先级 (重要功能)
- 🟢 低优先级 (增强功能)

---

## 目录

1. [文章系统](#1-文章系统-articlesystem) 🔴
2. [专栏系统](#2-专栏系统-columnsystem) 🟡
3. [想法/动态系统](#3-想法动态系统-momentsystem) 🔴
4. [视频系统](#4-视频系统-videosystem) 🟢
5. [通知系统](#5-通知系统-notificationsystem) 🔴
6. [私信系统](#6-私信系统-messagesystem) 🟡
7. [收藏功能](#7-收藏功能-collectionsystem) 🔴
8. [问题关注](#8-问题关注-questionfollow) 🔴
9. [热榜功能](#9-热榜功能-trendingsystem) 🟡
10. [推荐系统](#10-推荐系统-recommendationsystem) 🟡
11. [评论增强](#11-评论增强-commentenhancements) 🟡
12. [统计数据](#12-统计数据-analyticssystem) 🟢

---

## 1. 文章系统 (ArticleSystem) 🔴

**说明:** 用户可以发布长文章，与问答系统并列的核心内容类型。

### 1.1 创建文章

**Endpoint:** `POST /v1/articles`

**认证:** 必需

**限流:** 10请求/分钟

**Request Body:**
```json
{
  "title": "如何学习Vue 3开发",
  "content": "文章正文内容，支持Markdown...",
  "coverImage": "https://example.com/cover.jpg",
  "summary": "文章摘要，不超过200字",
  "topics": ["Vue.js", "前端开发"],
  "columnId": "column-uuid" // 可选，所属专栏
}
```

**Validation:**
- `title`: 5-100字符，必需
- `content`: 最少100字符，必需
- `coverImage`: 可选，有效URL
- `summary`: 可选，最多200字符
- `topics`: 数组，1-5个话题
- `columnId`: 可选，UUID格式

**Response:** `201 Created`
```json
{
  "id": "article-uuid",
  "title": "如何学习Vue 3开发",
  "content": "文章正文内容...",
  "coverImage": "https://example.com/cover.jpg",
  "summary": "文章摘要",
  "topics": ["Vue.js", "前端开发"],
  "author": {
    "id": "user-uuid",
    "displayName": "张三",
    "avatarUrl": "https://..."
  },
  "columnId": "column-uuid",
  "likeCount": 0,
  "commentCount": 0,
  "viewCount": 0,
  "collectCount": 0,
  "createdAt": "2025-11-19T10:00:00.000Z",
  "updatedAt": "2025-11-19T10:00:00.000Z"
}
```

**Errors:**
- `400 Bad Request`: 验证失败
- `404 Not Found`: 专栏不存在
- `403 Forbidden`: 无权限发布到该专栏

---

### 1.2 获取文章列表

**Endpoint:** `GET /v1/articles`

**认证:** 可选（公开端点）

**Query Parameters:**
- `offset` (number, default: 0)
- `limit` (number, default: 20, max: 100)
- `columnId` (string): 筛选专栏
- `authorId` (string): 筛选作者
- `topic` (string): 筛选话题
- `sortBy` (string): `latest` | `popular` | `trending` (default: latest)

**Response:** `200 OK`
```json
{
  "data": [
    {
      "id": "article-uuid",
      "title": "如何学习Vue 3开发",
      "summary": "文章摘要",
      "coverImage": "https://...",
      "topics": ["Vue.js"],
      "author": {
        "id": "user-uuid",
        "displayName": "张三",
        "avatarUrl": "https://..."
      },
      "likeCount": 42,
      "commentCount": 15,
      "viewCount": 1234,
      "createdAt": "2025-11-19T10:00:00.000Z"
    }
  ],
  "total": 100,
  "offset": 0,
  "limit": 20,
  "hasMore": true
}
```

---

### 1.3 获取文章详情

**Endpoint:** `GET /v1/articles/:id`

**认证:** 可选（公开端点）

**Response:** `200 OK`
```json
{
  "id": "article-uuid",
  "title": "如何学习Vue 3开发",
  "content": "完整文章内容...",
  "coverImage": "https://...",
  "summary": "文章摘要",
  "topics": ["Vue.js", "前端开发"],
  "author": {
    "id": "user-uuid",
    "displayName": "张三",
    "avatarUrl": "https://...",
    "bio": "前端工程师"
  },
  "columnId": "column-uuid",
  "column": {
    "id": "column-uuid",
    "name": "前端技术专栏",
    "description": "..."
  },
  "likeCount": 42,
  "commentCount": 15,
  "viewCount": 1234,
  "collectCount": 28,
  "hasLiked": false,
  "hasCollected": false,
  "createdAt": "2025-11-19T10:00:00.000Z",
  "updatedAt": "2025-11-19T10:00:00.000Z"
}
```

**Side Effect:**
- 浏览数 (viewCount) 增加1（需要防止刷量，同一用户1小时内只计数1次）

---

### 1.4 更新文章

**Endpoint:** `PATCH /v1/articles/:id`

**认证:** 必需（仅作者可更新）

**限流:** 10请求/分钟

**Request Body:**
```json
{
  "title": "更新后的标题",
  "content": "更新后的内容",
  "coverImage": "https://...",
  "summary": "更新后的摘要",
  "topics": ["新话题"]
}
```

**Response:** `200 OK` (返回更新后的完整文章)

---

### 1.5 删除文章

**Endpoint:** `DELETE /v1/articles/:id`

**认证:** 必需（仅作者可删除）

**限流:** 10请求/分钟

**Response:** `200 OK`
```json
{
  "message": "Article deleted successfully"
}
```

**实现建议:** 软删除，保留数据但标记为已删除

---

### 1.6 点赞文章

**Endpoint:** `POST /v1/articles/:id/like`

**认证:** 必需

**Response:** `201 Created`
```json
{
  "message": "Successfully liked article"
}
```

**实现:**
- 幂等性：重复点赞不报错，返回成功
- 更新文章的 `likeCount`

---

### 1.7 取消点赞文章

**Endpoint:** `DELETE /v1/articles/:id/like`

**认证:** 必需

**Response:** `200 OK`
```json
{
  "message": "Successfully removed like"
}
```

---

### 1.8 获取文章评论

**Endpoint:** `GET /v1/articles/:articleId/comments`

**认证:** 可选（公开端点）

**Query Parameters:**
- `offset` (number, default: 0)
- `limit` (number, default: 20)

**Response:** `200 OK`
```json
{
  "data": [
    {
      "id": "comment-uuid",
      "articleId": "article-uuid",
      "body": "评论内容",
      "author": {
        "id": "user-uuid",
        "displayName": "李四",
        "avatarUrl": "https://..."
      },
      "likeCount": 5,
      "hasLiked": false,
      "createdAt": "2025-11-19T11:00:00.000Z"
    }
  ],
  "total": 50,
  "offset": 0,
  "limit": 20,
  "hasMore": true
}
```

---

### 1.9 创建文章评论

**Endpoint:** `POST /v1/articles/:articleId/comments`

**认证:** 必需

**Request Body:**
```json
{
  "body": "评论内容，至少10个字符"
}
```

**Response:** `201 Created` (返回创建的评论对象)

---

## 2. 专栏系统 (ColumnSystem) 🟡

**说明:** 用户可以创建专栏，将文章组织到专栏中。

### 2.1 创建专栏

**Endpoint:** `POST /v1/columns`

**认证:** 必需

**Request Body:**
```json
{
  "name": "前端技术专栏",
  "description": "分享前端开发技术和经验",
  "coverImage": "https://example.com/cover.jpg"
}
```

**Validation:**
- `name`: 2-50字符，必需
- `description`: 10-500字符，必需
- `coverImage`: 可选，有效URL

**Response:** `201 Created`
```json
{
  "id": "column-uuid",
  "name": "前端技术专栏",
  "description": "分享前端开发技术和经验",
  "coverImage": "https://...",
  "author": {
    "id": "user-uuid",
    "displayName": "张三",
    "avatarUrl": "https://..."
  },
  "articleCount": 0,
  "followerCount": 0,
  "createdAt": "2025-11-19T10:00:00.000Z",
  "updatedAt": "2025-11-19T10:00:00.000Z"
}
```

---

### 2.2 获取专栏列表

**Endpoint:** `GET /v1/columns`

**认证:** 可选（公开端点）

**Query Parameters:**
- `offset` (number)
- `limit` (number)
- `authorId` (string): 筛选作者的专栏

**Response:** `200 OK`
```json
{
  "data": [
    {
      "id": "column-uuid",
      "name": "前端技术专栏",
      "description": "分享前端开发技术和经验",
      "coverImage": "https://...",
      "author": {
        "id": "user-uuid",
        "displayName": "张三",
        "avatarUrl": "https://..."
      },
      "articleCount": 15,
      "followerCount": 234,
      "createdAt": "2025-11-19T10:00:00.000Z"
    }
  ],
  "total": 50,
  "offset": 0,
  "limit": 20,
  "hasMore": true
}
```

---

### 2.3 获取专栏详情

**Endpoint:** `GET /v1/columns/:id`

**认证:** 可选（公开端点）

**Response:** `200 OK`
```json
{
  "id": "column-uuid",
  "name": "前端技术专栏",
  "description": "分享前端开发技术和经验",
  "coverImage": "https://...",
  "author": {
    "id": "user-uuid",
    "displayName": "张三",
    "avatarUrl": "https://...",
    "bio": "前端工程师"
  },
  "articleCount": 15,
  "followerCount": 234,
  "isFollowing": false,
  "createdAt": "2025-11-19T10:00:00.000Z",
  "updatedAt": "2025-11-19T10:00:00.000Z"
}
```

---

### 2.4 获取专栏文章列表

**Endpoint:** `GET /v1/columns/:columnId/articles`

**认证:** 可选（公开端点）

**Query Parameters:**
- `offset` (number)
- `limit` (number)

**Response:** `200 OK` (格式同文章列表)

---

### 2.5 更新专栏

**Endpoint:** `PATCH /v1/columns/:id`

**认证:** 必需（仅作者可更新）

**Request Body:**
```json
{
  "name": "更新后的专栏名",
  "description": "更新后的描述",
  "coverImage": "https://..."
}
```

**Response:** `200 OK` (返回更新后的专栏)

---

### 2.6 删除专栏

**Endpoint:** `DELETE /v1/columns/:id`

**认证:** 必需（仅作者可删除）

**Response:** `200 OK`
```json
{
  "message": "Column deleted successfully"
}
```

**实现建议:**
- 删除专栏时，专栏内的文章不删除，但 `columnId` 设为 null
- 软删除

---

### 2.7 关注专栏

**Endpoint:** `POST /v1/columns/:id/follow`

**认证:** 必需

**Response:** `201 Created`
```json
{
  "message": "Successfully followed column"
}
```

---

### 2.8 取消关注专栏

**Endpoint:** `DELETE /v1/columns/:id/follow`

**认证:** 必需

**Response:** `200 OK`
```json
{
  "message": "Successfully unfollowed column"
}
```

---

## 3. 想法/动态系统 (MomentSystem) 🔴

**说明:** 类似微博的短内容发布，支持图片和文字。

### 3.1 发布想法

**Endpoint:** `POST /v1/moments`

**认证:** 必需

**限流:** 20请求/分钟

**Request Body:**
```json
{
  "content": "今天学习了Vue 3，感觉很棒！",
  "images": [
    "https://example.com/image1.jpg",
    "https://example.com/image2.jpg"
  ]
}
```

**Validation:**
- `content`: 1-500字符，必需
- `images`: 可选，数组，最多9张图片，每个URL需验证

**Response:** `201 Created`
```json
{
  "id": "moment-uuid",
  "content": "今天学习了Vue 3，感觉很棒！",
  "images": ["https://..."],
  "author": {
    "id": "user-uuid",
    "displayName": "张三",
    "avatarUrl": "https://..."
  },
  "likeCount": 0,
  "commentCount": 0,
  "createdAt": "2025-11-19T10:00:00.000Z"
}
```

---

### 3.2 获取想法列表

**Endpoint:** `GET /v1/moments`

**认证:** 可选（公开端点）

**Query Parameters:**
- `cursor` (string): 游标分页
- `limit` (number, default: 20)
- `authorId` (string): 筛选作者
- `following` (boolean): 仅显示关注用户的想法

**Response:** `200 OK`
```json
{
  "data": [
    {
      "id": "moment-uuid",
      "content": "今天学习了Vue 3，感觉很棒！",
      "images": ["https://..."],
      "author": {
        "id": "user-uuid",
        "displayName": "张三",
        "avatarUrl": "https://..."
      },
      "likeCount": 42,
      "commentCount": 5,
      "hasLiked": false,
      "createdAt": "2025-11-19T10:00:00.000Z"
    }
  ],
  "nextCursor": "cursor-string",
  "hasMore": true
}
```

**实现建议:** 使用游标分页，按时间倒序排序

---

### 3.3 删除想法

**Endpoint:** `DELETE /v1/moments/:id`

**认证:** 必需（仅作者可删除）

**Response:** `200 OK`
```json
{
  "message": "Moment deleted successfully"
}
```

---

### 3.4 点赞想法

**Endpoint:** `POST /v1/moments/:id/like`

**认证:** 必需

**Response:** `201 Created`
```json
{
  "message": "Successfully liked moment"
}
```

---

### 3.5 取消点赞想法

**Endpoint:** `DELETE /v1/moments/:id/like`

**认证:** 必需

**Response:** `200 OK`
```json
{
  "message": "Successfully removed like"
}
```

---

### 3.6 获取想法评论

**Endpoint:** `GET /v1/moments/:momentId/comments`

**认证:** 可选（公开端点）

**Query Parameters:**
- `offset` (number)
- `limit` (number)

**Response:** `200 OK` (格式同答案评论)

---

### 3.7 创建想法评论

**Endpoint:** `POST /v1/moments/:momentId/comments`

**认证:** 必需

**Request Body:**
```json
{
  "body": "评论内容"
}
```

**Response:** `201 Created` (返回创建的评论对象)

---

## 4. 视频系统 (VideoSystem) 🟢

**说明:** 用户可以上传和分享视频内容。

### 4.1 上传视频

**Endpoint:** `POST /v1/videos`

**认证:** 必需

**限流:** 5请求/小时

**Request Body (multipart/form-data):**
```
video: [视频文件]
title: "视频标题"
description: "视频描述"
coverImage: "https://..." // 可选，封面图
topics: ["Vue.js", "教程"]
```

**Validation:**
- `video`: 必需，最大500MB，支持格式：mp4, mov, avi
- `title`: 5-100字符，必需
- `description`: 可选，最多1000字符
- `topics`: 1-5个话题

**Response:** `201 Created`
```json
{
  "id": "video-uuid",
  "title": "Vue 3教程第一集",
  "description": "视频描述",
  "videoUrl": "https://cdn.example.com/videos/video-uuid.mp4",
  "coverImage": "https://...",
  "duration": 300,
  "topics": ["Vue.js", "教程"],
  "author": {
    "id": "user-uuid",
    "displayName": "张三",
    "avatarUrl": "https://..."
  },
  "viewCount": 0,
  "likeCount": 0,
  "commentCount": 0,
  "createdAt": "2025-11-19T10:00:00.000Z"
}
```

**实现建议:**
- 使用云存储服务（如AWS S3, 阿里云OSS）
- 异步处理视频转码
- 生成多个分辨率版本

---

### 4.2 获取视频列表

**Endpoint:** `GET /v1/videos`

**认证:** 可选（公开端点）

**Query Parameters:**
- `offset` (number)
- `limit` (number)
- `authorId` (string)
- `topic` (string)

**Response:** `200 OK`
```json
{
  "data": [
    {
      "id": "video-uuid",
      "title": "Vue 3教程第一集",
      "coverImage": "https://...",
      "duration": 300,
      "topics": ["Vue.js"],
      "author": {
        "id": "user-uuid",
        "displayName": "张三",
        "avatarUrl": "https://..."
      },
      "viewCount": 1234,
      "likeCount": 89,
      "createdAt": "2025-11-19T10:00:00.000Z"
    }
  ],
  "total": 100,
  "offset": 0,
  "limit": 20,
  "hasMore": true
}
```

---

### 4.3 获取视频详情

**Endpoint:** `GET /v1/videos/:id`

**认证:** 可选（公开端点）

**Response:** `200 OK`
```json
{
  "id": "video-uuid",
  "title": "Vue 3教程第一集",
  "description": "视频描述",
  "videoUrl": "https://cdn.example.com/videos/video-uuid.mp4",
  "coverImage": "https://...",
  "duration": 300,
  "topics": ["Vue.js", "教程"],
  "author": {
    "id": "user-uuid",
    "displayName": "张三",
    "avatarUrl": "https://...",
    "bio": "前端讲师"
  },
  "viewCount": 1234,
  "likeCount": 89,
  "commentCount": 23,
  "hasLiked": false,
  "createdAt": "2025-11-19T10:00:00.000Z"
}
```

**Side Effect:** 观看数增加1

---

### 4.4 删除视频

**Endpoint:** `DELETE /v1/videos/:id`

**认证:** 必需（仅作者可删除）

**Response:** `200 OK`
```json
{
  "message": "Video deleted successfully"
}
```

---

### 4.5 点赞视频

**Endpoint:** `POST /v1/videos/:id/like`

**认证:** 必需

**Response:** `201 Created`

---

### 4.6 取消点赞视频

**Endpoint:** `DELETE /v1/videos/:id/like`

**认证:** 必需

**Response:** `200 OK`

---

## 5. 通知系统 (NotificationSystem) 🔴

**说明:** 用户接收各类通知（点赞、评论、关注等）。

### 5.1 获取通知列表

**Endpoint:** `GET /v1/notifications`

**认证:** 必需

**Query Parameters:**
- `offset` (number, default: 0)
- `limit` (number, default: 20)
- `type` (string): `like` | `comment` | `follow` | `system` | `all` (default: all)
- `unreadOnly` (boolean): 仅显示未读通知

**Response:** `200 OK`
```json
{
  "data": [
    {
      "id": "notification-uuid",
      "type": "like",
      "actor": {
        "id": "user-uuid",
        "displayName": "李四",
        "avatarUrl": "https://..."
      },
      "target": {
        "type": "answer",
        "id": "answer-uuid",
        "title": "如何学习Vue 3？"
      },
      "message": "李四 赞同了你的回答",
      "isRead": false,
      "createdAt": "2025-11-19T10:00:00.000Z"
    },
    {
      "id": "notification-uuid-2",
      "type": "comment",
      "actor": {
        "id": "user-uuid-2",
        "displayName": "王五",
        "avatarUrl": "https://..."
      },
      "target": {
        "type": "question",
        "id": "question-uuid",
        "title": "React vs Vue？"
      },
      "message": "王五 评论了你的问题",
      "isRead": true,
      "createdAt": "2025-11-19T09:00:00.000Z"
    }
  ],
  "total": 80,
  "unreadCount": 15,
  "offset": 0,
  "limit": 20,
  "hasMore": true
}
```

**通知类型说明:**
- `like`: 点赞通知（问题、回答、文章、想法、评论）
- `comment`: 评论通知
- `follow`: 关注通知（用户、问题、专栏）
- `system`: 系统通知

---

### 5.2 标记通知为已读

**Endpoint:** `PATCH /v1/notifications/:id/read`

**认证:** 必需

**Response:** `200 OK`
```json
{
  "message": "Notification marked as read"
}
```

---

### 5.3 批量标记已读

**Endpoint:** `PATCH /v1/notifications/read-all`

**认证:** 必需

**Query Parameters:**
- `type` (string, 可选): 仅标记特定类型

**Response:** `200 OK`
```json
{
  "message": "All notifications marked as read",
  "count": 15
}
```

---

### 5.4 删除通知

**Endpoint:** `DELETE /v1/notifications/:id`

**认证:** 必需

**Response:** `200 OK`
```json
{
  "message": "Notification deleted successfully"
}
```

---

### 5.5 获取未读通知数

**Endpoint:** `GET /v1/notifications/unread-count`

**认证:** 必需

**Response:** `200 OK`
```json
{
  "total": 15,
  "byType": {
    "like": 5,
    "comment": 8,
    "follow": 2,
    "system": 0
  }
}
```

---

## 6. 私信系统 (MessageSystem) 🟡

**说明:** 用户之间的私密聊天功能。

### 6.1 发送私信

**Endpoint:** `POST /v1/messages`

**认证:** 必需

**限流:** 30请求/分钟

**Request Body:**
```json
{
  "recipientId": "user-uuid",
  "content": "私信内容"
}
```

**Validation:**
- `recipientId`: 必需，UUID格式
- `content`: 1-500字符，必需

**Response:** `201 Created`
```json
{
  "id": "message-uuid",
  "conversationId": "conversation-uuid",
  "sender": {
    "id": "sender-uuid",
    "displayName": "张三",
    "avatarUrl": "https://..."
  },
  "recipient": {
    "id": "recipient-uuid",
    "displayName": "李四",
    "avatarUrl": "https://..."
  },
  "content": "私信内容",
  "isRead": false,
  "createdAt": "2025-11-19T10:00:00.000Z"
}
```

**实现建议:**
- 自动创建或查找对话（conversation）
- 防骚扰机制：限制未关注用户的私信频率

---

### 6.2 获取对话列表

**Endpoint:** `GET /v1/conversations`

**认证:** 必需

**Query Parameters:**
- `offset` (number)
- `limit` (number)

**Response:** `200 OK`
```json
{
  "data": [
    {
      "id": "conversation-uuid",
      "participant": {
        "id": "user-uuid",
        "displayName": "李四",
        "avatarUrl": "https://..."
      },
      "lastMessage": {
        "id": "message-uuid",
        "content": "最后一条消息内容",
        "senderId": "sender-uuid",
        "createdAt": "2025-11-19T10:00:00.000Z"
      },
      "unreadCount": 3,
      "updatedAt": "2025-11-19T10:00:00.000Z"
    }
  ],
  "total": 15,
  "totalUnread": 8,
  "offset": 0,
  "limit": 20,
  "hasMore": false
}
```

---

### 6.3 获取对话详情（消息列表）

**Endpoint:** `GET /v1/conversations/:conversationId/messages`

**认证:** 必需

**Query Parameters:**
- `offset` (number)
- `limit` (number)

**Response:** `200 OK`
```json
{
  "data": [
    {
      "id": "message-uuid",
      "conversationId": "conversation-uuid",
      "sender": {
        "id": "sender-uuid",
        "displayName": "张三",
        "avatarUrl": "https://..."
      },
      "content": "消息内容",
      "isRead": true,
      "createdAt": "2025-11-19T10:00:00.000Z"
    }
  ],
  "total": 50,
  "offset": 0,
  "limit": 20,
  "hasMore": true
}
```

**Side Effect:** 自动标记该对话的所有消息为已读

---

### 6.4 标记对话为已读

**Endpoint:** `PATCH /v1/conversations/:conversationId/read`

**认证:** 必需

**Response:** `200 OK`
```json
{
  "message": "Conversation marked as read"
}
```

---

### 6.5 删除对话

**Endpoint:** `DELETE /v1/conversations/:conversationId`

**认证:** 必需

**Response:** `200 OK`
```json
{
  "message": "Conversation deleted successfully"
}
```

**实现建议:** 软删除，仅隐藏对话，不删除消息记录

---

## 7. 收藏功能 (CollectionSystem) 🔴

**说明:** 用户可以收藏问题、回答、文章、想法等内容。

### 7.1 收藏内容

**Endpoint:** `POST /v1/collections`

**认证:** 必需

**Request Body:**
```json
{
  "targetType": "question",
  "targetId": "target-uuid",
  "folderId": "folder-uuid" // 可选，收藏夹ID
}
```

**Validation:**
- `targetType`: 必需，枚举值：`question` | `answer` | `article` | `moment`
- `targetId`: 必需，UUID格式
- `folderId`: 可选，收藏夹ID

**Response:** `201 Created`
```json
{
  "id": "collection-uuid",
  "targetType": "question",
  "targetId": "target-uuid",
  "target": {
    "id": "target-uuid",
    "title": "如何学习Vue 3？",
    "author": {
      "id": "author-uuid",
      "displayName": "张三"
    }
  },
  "folderId": "folder-uuid",
  "createdAt": "2025-11-19T10:00:00.000Z"
}
```

**实现建议:** 幂等性，重复收藏不报错

---

### 7.2 取消收藏

**Endpoint:** `DELETE /v1/collections`

**认证:** 必需

**Query Parameters:**
- `targetType` (string): 必需
- `targetId` (string): 必需

**Response:** `200 OK`
```json
{
  "message": "Successfully removed from collection"
}
```

**或使用:**

**Endpoint:** `DELETE /v1/collections/:id`

**Response:** `200 OK`

---

### 7.3 获取收藏列表

**Endpoint:** `GET /v1/collections`

**认证:** 必需

**Query Parameters:**
- `offset` (number)
- `limit` (number)
- `targetType` (string): 筛选类型
- `folderId` (string): 筛选收藏夹

**Response:** `200 OK`
```json
{
  "data": [
    {
      "id": "collection-uuid",
      "targetType": "question",
      "targetId": "target-uuid",
      "target": {
        "id": "target-uuid",
        "title": "如何学习Vue 3？",
        "author": {
          "id": "author-uuid",
          "displayName": "张三"
        },
        "answerCount": 15,
        "followerCount": 234
      },
      "folderId": "folder-uuid",
      "createdAt": "2025-11-19T10:00:00.000Z"
    }
  ],
  "total": 42,
  "offset": 0,
  "limit": 20,
  "hasMore": true
}
```

---

### 7.4 创建收藏夹

**Endpoint:** `POST /v1/collection-folders`

**认证:** 必需

**Request Body:**
```json
{
  "name": "前端学习资料",
  "description": "收集前端相关的优质内容",
  "isPublic": true
}
```

**Validation:**
- `name`: 1-50字符，必需
- `description`: 可选，最多200字符
- `isPublic`: 可选，布尔值，默认true

**Response:** `201 Created`
```json
{
  "id": "folder-uuid",
  "name": "前端学习资料",
  "description": "收集前端相关的优质内容",
  "isPublic": true,
  "itemCount": 0,
  "createdAt": "2025-11-19T10:00:00.000Z"
}
```

---

### 7.5 获取收藏夹列表

**Endpoint:** `GET /v1/collection-folders`

**认证:** 必需

**Query Parameters:**
- `userId` (string): 可选，查看其他用户的公开收藏夹

**Response:** `200 OK`
```json
{
  "data": [
    {
      "id": "folder-uuid",
      "name": "前端学习资料",
      "description": "收集前端相关的优质内容",
      "isPublic": true,
      "itemCount": 15,
      "createdAt": "2025-11-19T10:00:00.000Z"
    }
  ],
  "total": 5
}
```

---

### 7.6 更新收藏夹

**Endpoint:** `PATCH /v1/collection-folders/:id`

**认证:** 必需

**Request Body:**
```json
{
  "name": "更新后的名称",
  "description": "更新后的描述",
  "isPublic": false
}
```

**Response:** `200 OK` (返回更新后的收藏夹)

---

### 7.7 删除收藏夹

**Endpoint:** `DELETE /v1/collection-folders/:id`

**认证:** 必需

**Response:** `200 OK`
```json
{
  "message": "Collection folder deleted successfully"
}
```

**实现建议:** 删除收藏夹时，将其中的收藏项移到默认收藏夹

---

## 8. 问题关注 (QuestionFollow) 🔴

**说明:** 用户可以关注问题，接收问题的新回答通知。

### 8.1 关注问题

**Endpoint:** `POST /v1/questions/:questionId/follow`

**认证:** 必需

**Response:** `201 Created`
```json
{
  "message": "Successfully followed question"
}
```

**实现建议:** 幂等性，重复关注不报错

---

### 8.2 取消关注问题

**Endpoint:** `DELETE /v1/questions/:questionId/follow`

**认证:** 必需

**Response:** `200 OK`
```json
{
  "message": "Successfully unfollowed question"
}
```

---

### 8.3 获取关注的问题列表

**Endpoint:** `GET /v1/users/:userId/followed-questions`

**认证:** 可选（查看自己需要认证，查看他人的公开列表可选）

**Query Parameters:**
- `offset` (number)
- `limit` (number)

**Response:** `200 OK`
```json
{
  "data": [
    {
      "id": "question-uuid",
      "title": "如何学习Vue 3？",
      "body": "问题描述...",
      "topics": ["Vue.js"],
      "author": {
        "id": "author-uuid",
        "displayName": "张三"
      },
      "answerCount": 15,
      "followerCount": 234,
      "viewCount": 5678,
      "createdAt": "2025-11-19T10:00:00.000Z",
      "followedAt": "2025-11-19T11:00:00.000Z"
    }
  ],
  "total": 25,
  "offset": 0,
  "limit": 20,
  "hasMore": true
}
```

---

### 8.4 获取问题关注者列表

**Endpoint:** `GET /v1/questions/:questionId/followers`

**认证:** 可选（公开端点）

**Query Parameters:**
- `offset` (number)
- `limit` (number)

**Response:** `200 OK`
```json
{
  "data": [
    {
      "id": "user-uuid",
      "displayName": "李四",
      "avatarUrl": "https://...",
      "bio": "前端开发者",
      "followedAt": "2025-11-19T10:00:00.000Z"
    }
  ],
  "total": 234,
  "offset": 0,
  "limit": 20,
  "hasMore": true
}
```

---

## 9. 热榜功能 (TrendingSystem) 🟡

**说明:** 展示热门问题、文章、话题等内容。

### 9.1 获取热榜问题

**Endpoint:** `GET /v1/trending/questions`

**认证:** 可选（公开端点）

**Query Parameters:**
- `limit` (number, default: 50, max: 100)
- `period` (string): `hour` | `day` | `week` | `month` (default: day)

**Response:** `200 OK`
```json
{
  "data": [
    {
      "rank": 1,
      "question": {
        "id": "question-uuid",
        "title": "如何看待ChatGPT的发展？",
        "topics": ["AI", "技术"],
        "author": {
          "id": "author-uuid",
          "displayName": "张三"
        },
        "answerCount": 523,
        "followerCount": 1234,
        "viewCount": 50000,
        "hotScore": 95.8,
        "createdAt": "2025-11-18T10:00:00.000Z"
      }
    }
  ],
  "updatedAt": "2025-11-19T10:00:00.000Z"
}
```

**实现建议:**
- 热度计算公式：考虑浏览量、回答数、关注数、时间衰减
- 每小时更新一次
- 缓存结果

---

### 9.2 获取热搜词

**Endpoint:** `GET /v1/trending/searches`

**认证:** 可选（公开端点）

**Query Parameters:**
- `limit` (number, default: 10)

**Response:** `200 OK`
```json
{
  "data": [
    {
      "rank": 1,
      "keyword": "ChatGPT",
      "searchCount": 12345,
      "trendType": "rising" // rising | stable | falling
    },
    {
      "rank": 2,
      "keyword": "Vue 3",
      "searchCount": 8901,
      "trendType": "stable"
    }
  ],
  "updatedAt": "2025-11-19T10:00:00.000Z"
}
```

---

### 9.3 获取热门话题

**Endpoint:** `GET /v1/trending/topics`

**认证:** 可选（公开端点）

**Response:** `200 OK`
```json
{
  "data": [
    {
      "rank": 1,
      "topic": {
        "id": "topic-uuid",
        "name": "人工智能",
        "description": "AI相关讨论",
        "questionCount": 5234,
        "followerCount": 12345
      },
      "hotScore": 98.5
    }
  ]
}
```

---

## 10. 推荐系统 (RecommendationSystem) 🟡

**说明:** 个性化推荐相关内容和用户。

### 10.1 获取相关问题推荐

**Endpoint:** `GET /v1/questions/:questionId/related`

**认证:** 可选（公开端点）

**Query Parameters:**
- `limit` (number, default: 10)

**Response:** `200 OK`
```json
{
  "data": [
    {
      "id": "question-uuid",
      "title": "Vue 3和React哪个更好？",
      "topics": ["Vue.js", "React"],
      "author": {
        "id": "author-uuid",
        "displayName": "李四"
      },
      "answerCount": 42,
      "followerCount": 156,
      "relevanceScore": 0.85
    }
  ]
}
```

**实现建议:**
- 基于话题相似度
- 基于内容相似度（TF-IDF）
- 用户行为数据

---

### 10.2 获取推荐用户

**Endpoint:** `GET /v1/recommendations/users`

**认证:** 必需

**Query Parameters:**
- `limit` (number, default: 10)

**Response:** `200 OK`
```json
{
  "data": [
    {
      "id": "user-uuid",
      "displayName": "王五",
      "avatarUrl": "https://...",
      "bio": "前端架构师",
      "followerCount": 5234,
      "isFollowing": false,
      "reason": "也关注了"人工智能"话题" // 推荐理由
    }
  ]
}
```

**实现建议:**
- 基于共同关注的话题
- 基于互动历史
- 基于相似用户的关注

---

### 10.3 获取推荐话题

**Endpoint:** `GET /v1/recommendations/topics`

**认证:** 可选

**Query Parameters:**
- `limit` (number, default: 10)

**Response:** `200 OK`
```json
{
  "data": [
    {
      "id": "topic-uuid",
      "name": "机器学习",
      "description": "...",
      "questionCount": 1234,
      "followerCount": 5678,
      "isFollowing": false,
      "reason": "基于你关注的"人工智能""
    }
  ]
}
```

---

## 11. 评论增强 (CommentEnhancements) 🟡

**说明:** 为评论系统添加更多功能。

### 11.1 点赞评论

**Endpoint:** `POST /v1/comments/:commentId/like`

**认证:** 必需

**Response:** `201 Created`
```json
{
  "message": "Successfully liked comment"
}
```

---

### 11.2 取消点赞评论

**Endpoint:** `DELETE /v1/comments/:commentId/like`

**认证:** 必需

**Response:** `200 OK`
```json
{
  "message": "Successfully removed like"
}
```

---

### 11.3 回复评论（嵌套评论）

**Endpoint:** `POST /v1/comments/:commentId/replies`

**认证:** 必需

**Request Body:**
```json
{
  "body": "回复内容"
}
```

**Response:** `201 Created`
```json
{
  "id": "reply-uuid",
  "parentCommentId": "comment-uuid",
  "body": "回复内容",
  "author": {
    "id": "user-uuid",
    "displayName": "张三",
    "avatarUrl": "https://..."
  },
  "likeCount": 0,
  "createdAt": "2025-11-19T10:00:00.000Z"
}
```

---

### 11.4 获取评论的回复列表

**Endpoint:** `GET /v1/comments/:commentId/replies`

**认证:** 可选（公开端点）

**Query Parameters:**
- `offset` (number)
- `limit` (number)

**Response:** `200 OK`
```json
{
  "data": [
    {
      "id": "reply-uuid",
      "parentCommentId": "comment-uuid",
      "body": "回复内容",
      "author": {
        "id": "user-uuid",
        "displayName": "张三",
        "avatarUrl": "https://..."
      },
      "likeCount": 5,
      "hasLiked": false,
      "createdAt": "2025-11-19T10:00:00.000Z"
    }
  ],
  "total": 15,
  "offset": 0,
  "limit": 10,
  "hasMore": true
}
```

---

## 12. 统计数据 (AnalyticsSystem) 🟢

**说明:** 提供各类统计数据，用于创作中心、个人主页等。

### 12.1 获取用户创作统计

**Endpoint:** `GET /v1/users/:userId/stats`

**认证:** 可选

**Response:** `200 OK`
```json
{
  "userId": "user-uuid",
  "questionCount": 15,
  "answerCount": 42,
  "articleCount": 8,
  "momentCount": 120,
  "videoCount": 3,
  "totalViews": 50000,
  "totalLikes": 1234,
  "totalCollects": 456,
  "followerCount": 567,
  "followingCount": 234,
  "lastActiveAt": "2025-11-19T10:00:00.000Z"
}
```

---

### 12.2 获取内容浏览统计

**Endpoint:** `GET /v1/analytics/views`

**认证:** 必需（仅查看自己的数据）

**Query Parameters:**
- `targetType` (string): `question` | `answer` | `article` | `video`
- `targetId` (string): 可选，特定内容ID
- `period` (string): `day` | `week` | `month` (default: week)

**Response:** `200 OK`
```json
{
  "data": [
    {
      "date": "2025-11-19",
      "views": 234,
      "uniqueViews": 189
    },
    {
      "date": "2025-11-18",
      "views": 189,
      "uniqueViews": 156
    }
  ],
  "total": {
    "views": 1234,
    "uniqueViews": 987
  }
}
```

---

### 12.3 记录内容浏览

**Endpoint:** `POST /v1/analytics/views`

**认证:** 可选（匿名浏览也记录）

**Request Body:**
```json
{
  "targetType": "question",
  "targetId": "question-uuid"
}
```

**Response:** `201 Created`
```json
{
  "message": "View recorded"
}
```

**实现建议:**
- 防刷机制：同一IP/用户1小时内只计数1次
- 异步处理，不阻塞请求
- 使用Redis缓存，定期批量写入数据库

---

## 📋 实现优先级建议

### Phase 1 - 核心功能 (2-3周)
1. 🔴 收藏功能 - 用户体验重要
2. 🔴 问题关注 - 完善问答系统
3. 🔴 通知系统 - 提升用户活跃度
4. 🔴 文章系统 - 核心内容类型
5. 🔴 想法/动态系统 - 增加用户互动

### Phase 2 - 重要功能 (2-3周)
6. 🟡 私信系统 - 用户沟通渠道
7. 🟡 专栏系统 - 内容组织方式
8. 🟡 热榜功能 - 内容发现
9. 🟡 推荐系统 - 个性化体验
10. 🟡 评论增强 - 提升互动质量

### Phase 3 - 增强功能 (1-2周)
11. 🟢 视频系统 - 丰富内容形式
12. 🟢 统计数据 - 创作者工具

---

## 🔧 技术实现建议

### 数据库设计
1. **文章表 (articles)**
   - id, title, content, coverImage, summary, authorId, columnId, likeCount, commentCount, viewCount, collectCount, createdAt, updatedAt, deletedAt

2. **专栏表 (columns)**
   - id, name, description, coverImage, authorId, articleCount, followerCount, createdAt, updatedAt, deletedAt

3. **想法表 (moments)**
   - id, content, images (JSON array), authorId, likeCount, commentCount, createdAt, deletedAt

4. **视频表 (videos)**
   - id, title, description, videoUrl, coverImage, duration, authorId, viewCount, likeCount, commentCount, createdAt, deletedAt

5. **通知表 (notifications)**
   - id, userId, type, actorId, targetType, targetId, message, isRead, createdAt

6. **私信表 (messages)**
   - id, conversationId, senderId, recipientId, content, isRead, createdAt

7. **对话表 (conversations)**
   - id, participant1Id, participant2Id, lastMessageId, updatedAt

8. **收藏表 (collections)**
   - id, userId, targetType, targetId, folderId, createdAt

9. **收藏夹表 (collection_folders)**
   - id, userId, name, description, isPublic, itemCount, createdAt

10. **问题关注表 (question_follows)**
    - id, userId, questionId, createdAt

11. **点赞表 (扩展现有)**
    - 支持 articleId, momentId, videoId, commentId

### 缓存策略
- **Redis缓存:**
  - 热榜数据 (TTL: 1小时)
  - 推荐列表 (TTL: 30分钟)
  - 浏览统计 (实时写入，定期同步到数据库)
  - 未读通知数 (实时更新)

### 异步任务队列
- **使用Bull或BullMQ:**
  - 通知生成和发送
  - 视频转码
  - 统计数据计算
  - 推荐算法计算

### 文件存储
- **云存储 (AWS S3 / 阿里云OSS / 腾讯云COS):**
  - 图片上传
  - 视频上传
  - CDN加速

### 搜索引擎
- **Elasticsearch:**
  - 全文搜索
  - 文章搜索
  - 用户搜索

### 实时功能
- **WebSocket / Socket.io:**
  - 实时通知推送
  - 私信即时通讯
  - 在线状态

---

## 📚 参考资料

- [NestJS文档](https://docs.nestjs.com/)
- [Prisma文档](https://www.prisma.io/docs/)
- [RESTful API设计最佳实践](https://restfulapi.net/)
- [知乎开放平台API文档](https://open.zhihu.com/doc/)

---

**文档版本:** 1.0.0
**最后更新:** 2025-11-19
**维护者:** 后端团队

