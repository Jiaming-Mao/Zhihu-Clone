# Vue 3.6 Vapor版本 - 待实现API文档

## 📋 文档说明

**项目名称：** 知乎克隆 Vue 3.6 Vapor 实现
**后端基础：** `/Users/jiamingmao/Test/backend/`
**数据来源：** Chrome DevTools MCP爬取zhihu.com
**文档版本：** v2.0
**创建日期：** 2025-11-15

**重要说明：**
- ❌ **请勿修改现有后端代码**
- ✅ 本文档列出所有待实现的API端点
- ⭐ 标记的数据来自zhihu.com真实快照

---

## 🎯 API优先级分类

### P0 - 核心功能（必须实现）

1. 通知系统API（80条通知）⭐
2. 私信系统API（229条私信）⭐
3. Feed流API
4. 想法(Moment)API
5. 用户认证API

### P1 - 重要功能（应该实现）

1. 草稿箱API（14篇草稿）⭐
2. 创作中心统计API（今日13阅读，0赞同）⭐
3. 推荐用户API
4. 关注系统API
5. 收藏系统API

### P2 - 增强功能（可以实现）

1. 搜索自动补全API
2. 举报系统API
3. 邀请回答API
4. 余额和礼券API
5. 热榜配置API

---

## 📡 API端点清单

### 1. 通知系统API ⭐ P0

#### 1.1 获取通知列表
**端点**: `GET /v1/notifications`
**描述**: 获取用户的通知列表
**数据来源**: uid=1_26 "80条通知"

**查询参数**:
```typescript
{
  limit?: number;      // 每页数量，默认20
  offset?: number;     // 偏移量，默认0
  types?: string[];    // 通知类型过滤 ['answer_reply', 'comment', 'like', 'follow', 'invite']
  isRead?: boolean;    // 只看未读/已读
}
```

**响应示例**:
```json
{
  "success": true,
  "data": [
    {
      "id": "notif-1",
      "type": "answer_reply",
      "title": "回复了你的回答",
      "content": "用户XXX回复了你的回答",
      "actor": {
        "id": "user-2",
        "displayName": "张三",
        "avatarUrl": "https://..."
      },
      "relatedId": "answer-123",
      "relatedType": "answer",
      "url": "/question/456/answer/123",
      "isRead": false,
      "createdAt": "2025-11-15T12:00:00Z"
    }
  ],
  "total": 80,  // ⭐ 真实数据：80条未读
  "unreadCount": 80,
  "hasMore": true
}
```

**前端使用**:
```javascript
// src/api/notifications.js
import axios from 'axios'

export async function getNotifications(params) {
  const { data } = await axios.get('/v1/notifications', { params })
  return data
}

// AppHeader.vue中使用
const fetchNotificationCount = async () => {
  const result = await getNotifications({ limit: 1 })
  notificationCount.value = result.unreadCount  // 80
}
```

---

#### 1.2 标记通知已读
**端点**: `POST /v1/notifications/:id/read`
**描述**: 标记单条通知为已读

**路径参数**:
- `id`: 通知ID

**响应示例**:
```json
{
  "success": true,
  "message": "通知已标记为已读"
}
```

---

#### 1.3 标记所有通知已读
**端点**: `POST /v1/notifications/read-all`
**描述**: 标记所有通知为已读

**响应示例**:
```json
{
  "success": true,
  "message": "所有通知已标记为已读",
  "count": 80
}
```

---

#### 1.4 获取通知统计
**端点**: `GET /v1/notifications/stats`
**描述**: 获取各类通知的未读数量

**响应示例**:
```json
{
  "success": true,
  "data": {
    "total": 80,  // ⭐ 真实数据
    "byType": {
      "answer_reply": 25,
      "comment": 30,
      "like": 15,
      "follow": 5,
      "invite": 5
    }
  }
}
```

---

### 2. 私信系统API ⭐ P0

#### 2.1 获取私信对话列表
**端点**: `GET /v1/messages`
**描述**: 获取用户的私信对话列表
**数据来源**: uid=1_27 "229条私信"

**查询参数**:
```typescript
{
  limit?: number;   // 每页数量，默认20
  offset?: number;  // 偏移量，默认0
  onlyUnread?: boolean;  // 只看未读
}
```

**响应示例**:
```json
{
  "success": true,
  "data": [
    {
      "conversationId": "conv-1",
      "withUser": {
        "id": "user-2",
        "displayName": "张三",
        "avatarUrl": "https://...",
        "isOnline": true
      },
      "lastMessage": {
        "id": "msg-1",
        "content": "你好，请问...",
        "senderId": "user-2",
        "sentAt": "2025-11-15T12:00:00Z",
        "isRead": false
      },
      "unreadCount": 3,
      "updatedAt": "2025-11-15T12:00:00Z"
    }
  ],
  "total": 229,  // ⭐ 真实数据：229条未读私信
  "unreadTotal": 229,
  "hasMore": true
}
```

**前端使用**:
```javascript
// src/api/messages.js
export async function getMessages(params) {
  const { data } = await axios.get('/v1/messages', { params })
  return data
}

// AppHeader.vue中使用
const fetchMessageCount = async () => {
  const result = await getMessages({ limit: 1 })
  messageCount.value = result.unreadTotal  // 229
}
```

---

#### 2.2 获取对话详情
**端点**: `GET /v1/conversations/:conversationId`
**描述**: 获取特定对话的消息列表

**路径参数**:
- `conversationId`: 对话ID

**查询参数**:
```typescript
{
  limit?: number;   // 每页数量，默认30
  cursor?: string;  // 游标分页
}
```

**响应示例**:
```json
{
  "success": true,
  "data": {
    "conversation": {
      "id": "conv-1",
      "withUser": {
        "id": "user-2",
        "displayName": "张三",
        "avatarUrl": "https://...",
        "isOnline": true
      }
    },
    "messages": [
      {
        "id": "msg-1",
        "content": "你好",
        "senderId": "user-2",
        "receiverId": "user-1",
        "type": "text",  // text/image/file
        "sentAt": "2025-11-15T12:00:00Z",
        "isRead": true
      }
    ],
    "cursor": "next-cursor",
    "hasMore": true
  }
}
```

---

#### 2.3 发送私信
**端点**: `POST /v1/messages`
**描述**: 发送私信给用户

**请求体**:
```json
{
  "toUserId": "user-2",
  "content": "你好，我想问一下...",
  "type": "text"  // text/image/file
}
```

**响应示例**:
```json
{
  "success": true,
  "data": {
    "id": "msg-123",
    "conversationId": "conv-1",
    "content": "你好，我想问一下...",
    "sentAt": "2025-11-15T12:00:00Z"
  }
}
```

---

#### 2.4 标记消息已读
**端点**: `POST /v1/conversations/:conversationId/read`
**描述**: 标记对话中的所有消息为已读

**响应示例**:
```json
{
  "success": true,
  "message": "对话已标记为已读",
  "count": 3
}
```

---

### 3. Feed流API ⭐ P0

#### 3.1 获取推荐Feed流
**端点**: `GET /v1/feed/home`
**描述**: 获取个性化推荐的Feed流
**数据来源**: uid=1_44+ Feed卡片

**查询参数**:
```typescript
{
  limit?: number;    // 每页数量，默认10
  cursor?: string;   // 游标分页
  type?: string;     // 内容类型 ['answer', 'article', 'moment', 'all']
}
```

**响应示例**:
```json
{
  "success": true,
  "data": [
    {
      "id": "feed-1",
      "type": "answer",
      "question": {
        "id": "24205605",
        "title": "美国的 BBQ 和中国的烧烤有什么本质上的区别？",
        "url": "/question/24205605/answer/1900858066792060111"
      },
      "answer": {
        "id": "1900858066792060111",
        "author": {
          "id": "user-kuku-sma",
          "displayName": "KuKu SMA",
          "avatarUrl": "https://...",
          "description": "美食爱好者"
        },
        "body": "中国烧烤的原理是通过快速加热小肉串的表面，在肉串表面形成焦化层，因为肉比较小，短时间烹饪表层温度会快速渗透到内部，肉中心温度大概在…",
        "fullBody": "完整的回答内容...",
        "agreeCount": 41000,    // ⭐ 4.1万赞
        "commentCount": 723,    // ⭐ 723条评论
        "createdAt": "2025-11-10T08:00:00Z",
        "updatedAt": "2025-11-15T10:00:00Z"
      },
      "isLong": true,  // 是否需要"阅读全文"
      "createdAt": "2025-11-15T12:00:00Z"
    }
  ],
  "cursor": "next-cursor-abc123",
  "hasMore": true
}
```

**前端使用**:
```javascript
// src/api/feed.js
export async function getFeed(params) {
  const { data } = await axios.get('/v1/feed/home', { params })
  return data
}

// HomePage.vue中使用
const feedItems = ref([])
const loadFeed = async () => {
  const result = await getFeed({ limit: 10 })
  feedItems.value = result.data
}
```

---

#### 3.2 获取关注Feed流
**端点**: `GET /v1/feed/following`
**描述**: 获取关注用户的动态Feed

**查询参数**: 同3.1

**响应格式**: 同3.1

---

### 4. 想法(Moment)API ⭐ P0

#### 4.1 发布想法
**端点**: `POST /v1/moments`
**描述**: 发布一条想法（类似Twitter）
**数据来源**: uid=1_33-1_39 想法输入区

**请求体**:
```json
{
  "content": "分享此刻的想法...",
  "images": ["url1", "url2"],  // 可选
  "videoUrl": "url",           // 可选
  "syncToRing": true,          // ⭐ 同步到圈子
  "visibility": "public"       // public/followers/private
}
```

**响应示例**:
```json
{
  "success": true,
  "data": {
    "id": "moment-1",
    "content": "分享此刻的想法...",
    "author": {
      "id": "user-1",
      "displayName": "mnn",
      "avatarUrl": "https://..."
    },
    "images": [],
    "likeCount": 0,
    "commentCount": 0,
    "createdAt": "2025-11-15T12:00:00Z"
  }
}
```

---

#### 4.2 获取想法列表
**端点**: `GET /v1/moments`
**描述**: 获取想法列表

**查询参数**:
```typescript
{
  userId?: string;  // 获取特定用户的想法
  limit?: number;
  cursor?: string;
}
```

---

#### 4.3 点赞想法
**端点**: `POST /v1/moments/:id/like`
**描述**: 给想法点赞

---

### 5. 草稿箱API ⭐ P1

#### 5.1 获取草稿列表
**端点**: `GET /v1/drafts`
**描述**: 获取用户的所有草稿
**数据来源**: uid=1_273-1_277 "草稿箱(14)"

**查询参数**:
```typescript
{
  type?: string;    // 草稿类型 ['question', 'answer', 'article', 'moment']
  limit?: number;
  offset?: number;
}
```

**响应示例**:
```json
{
  "success": true,
  "data": [
    {
      "id": "draft-1",
      "type": "answer",
      "questionId": "q-1",
      "questionTitle": "如何学习Vue 3?",
      "content": "我的回答草稿...",
      "createdAt": "2025-11-10T08:00:00Z",
      "updatedAt": "2025-11-15T10:00:00Z"
    }
  ],
  "total": 14,  // ⭐ 真实数据：14篇草稿
  "hasMore": false
}
```

---

#### 5.2 保存草稿
**端点**: `POST /v1/drafts`
**描述**: 创建或更新草稿

**请求体**:
```json
{
  "type": "answer",
  "questionId": "q-1",
  "content": "草稿内容..."
}
```

---

#### 5.3 删除草稿
**端点**: `DELETE /v1/drafts/:id`
**描述**: 删除草稿

---

#### 5.4 恢复草稿
**端点**: `GET /v1/drafts/:id`
**描述**: 获取单个草稿详情

---

### 6. 创作中心统计API ⭐ P1

#### 6.1 获取创作统计
**端点**: `GET /v1/creator/stats`
**描述**: 获取创作者数据统计
**数据来源**: uid=1_279-1_285 "今日阅读13, 今日赞同0"

**查询参数**:
```typescript
{
  period?: string;  // 统计周期 ['today', 'week', 'month', 'all']
}
```

**响应示例**:
```json
{
  "success": true,
  "data": {
    "today": {
      "reads": 13,        // ⭐ 真实数据：今日阅读
      "plays": 13,        // 视频播放
      "likes": 0,         // ⭐ 真实数据：今日赞同
      "followers": 0,     // 今日新增关注
      "comments": 0       // 今日新增评论
    },
    "week": {
      "reads": 120,
      "likes": 25,
      "followers": 3,
      "comments": 15
    },
    "all": {
      "reads": 12500,
      "likes": 850,
      "followers": 120,
      "comments": 456,
      "contentCount": 156  // 总内容数
    },
    "level": 4,  // ⭐ 真实数据：Lv4
    "levelProgress": {
      "current": 4,
      "nextLevelPoints": 5000,
      "currentPoints": 3200
    }
  }
}
```

**前端使用**:
```javascript
// CreatorSidebar.vue中使用
const stats = ref({})
const loadStats = async () => {
  const result = await getCreatorStats({ period: 'today' })
  stats.value = result.data
  // todayReads = 13
  // todayLikes = 0
}
```

---

#### 6.2 获取用户等级详情
**端点**: `GET /v1/creator/level`
**描述**: 获取创作者等级详情
**数据来源**: uid=1_270-1_272 "Lv4"

**响应示例**:
```json
{
  "success": true,
  "data": {
    "level": 4,  // ⭐ 真实数据
    "name": "活跃创作者",
    "icon": "https://...",
    "currentPoints": 3200,
    "nextLevelPoints": 5000,
    "privileges": [
      "优先展示",
      "专属徽章",
      "创作者工具"
    ]
  }
}
```

---

### 7. 推荐用户API ⭐ P1

#### 7.1 获取推荐关注用户
**端点**: `GET /v1/users/recommended`
**描述**: 获取推荐关注的用户列表
**数据来源**: uid=1_337+ 推荐用户列表

**查询参数**:
```typescript
{
  limit?: number;      // 返回数量，默认10
  strategy?: string;   // 推荐策略 ['viewed', 'interest', 'popular']
}
```

**响应示例**:
```json
{
  "success": true,
  "data": [
    {
      "id": "user-1",
      "displayName": "完全ok",  // ⭐ 真实用户名
      "avatarUrl": "https://pic1.zhimg.com/v2-9526e2ccf2ba37559ee10c2394031cdf_l.jpg",
      "tag": "你看过 TA",  // ⭐ 推荐理由
      "tagType": "viewed",
      "description": "",
      "isFollowing": false,
      "followerCount": 1200
    },
    {
      "id": "user-2",
      "displayName": "独木舟上岸",  // ⭐ 真实用户名
      "avatarUrl": "https://...",
      "tag": "「高校教育」领域答主",  // ⭐ 领域认证
      "tagType": "expert",
      "description": "985高校教师",
      "isFollowing": false,
      "followerCount": 5600
    },
    {
      "id": "user-3",
      "displayName": "还行吧",
      "avatarUrl": "https://...",
      "tag": "你看过 TA",
      "tagType": "viewed",
      "isFollowing": false
    },
    {
      "id": "user-4",
      "displayName": "子夜极光",
      "avatarUrl": "https://...",
      "tag": "「健康」领域答主",
      "tagType": "expert",
      "isFollowing": false
    }
  ]
}
```

**标签类型说明**:
- `viewed`: "你看过 TA"
- `expert`: "「领域」领域答主"
- `interest`: "你可能感兴趣"
- `popular`: "人气作者"

---

### 8. 关注系统API ⭐ P1

#### 8.1 关注用户
**端点**: `POST /v1/users/:userId/follow`
**描述**: 关注指定用户

**响应示例**:
```json
{
  "success": true,
  "message": "关注成功",
  "data": {
    "userId": "user-2",
    "isFollowing": true
  }
}
```

---

#### 8.2 取消关注用户
**端点**: `DELETE /v1/users/:userId/follow`
**描述**: 取消关注用户

---

#### 8.3 关注问题
**端点**: `POST /v1/questions/:questionId/follow`
**描述**: 关注问题

---

#### 8.4 取消关注问题
**端点**: `DELETE /v1/questions/:questionId/follow`
**描述**: 取消关注问题

---

#### 8.5 获取关注的问题列表
**端点**: `GET /v1/my/questions/following`
**描述**: 获取我关注的问题列表
**数据来源**: uid=1_421-1_423 "我关注的问题 56"

**响应示例**:
```json
{
  "success": true,
  "data": [
    {
      "id": "q-1",
      "title": "如何学习Vue 3?",
      "answerCount": 120,
      "followerCount": 850,
      "followedAt": "2025-11-10T08:00:00Z"
    }
  ],
  "total": 56,  // ⭐ 真实数据：56个问题
  "hasMore": true
}
```

---

### 9. 收藏系统API ⭐ P1

#### 9.1 获取收藏夹列表
**端点**: `GET /v1/collections`
**描述**: 获取用户的收藏夹列表
**数据来源**: uid=1_418-1_420 "我的收藏 0"

**响应示例**:
```json
{
  "success": true,
  "data": [
    {
      "id": "col-1",
      "name": "技术文章",
      "description": "收藏的技术相关文章",
      "itemCount": 25,
      "privacy": "public",  // public/private
      "createdAt": "2025-10-01T08:00:00Z"
    }
  ],
  "total": 0  // ⭐ 真实数据：0个收藏夹
}
```

---

#### 9.2 创建收藏夹
**端点**: `POST /v1/collections`
**描述**: 创建新收藏夹

**请求体**:
```json
{
  "name": "我的收藏",
  "description": "收藏夹描述",
  "privacy": "public"
}
```

---

#### 9.3 添加到收藏夹
**端点**: `POST /v1/collections/:id/items`
**描述**: 添加内容到收藏夹

**请求体**:
```json
{
  "itemType": "answer",  // answer/article/moment/question
  "itemId": "answer-123"
}
```

---

#### 9.4 从收藏夹移除
**端点**: `DELETE /v1/collections/:id/items/:itemId`
**描述**: 从收藏夹移除内容

---

### 10. 邀请回答API ⭐ P2

#### 10.1 获取等你来答列表
**端点**: `GET /v1/invitations/waiting`
**描述**: 获取邀请我回答的问题列表
**数据来源**: uid=1_329-1_331 "等你来答"

**响应示例**:
```json
{
  "success": true,
  "data": [
    {
      "id": "inv-1",
      "question": {
        "id": "q-1",
        "title": "如何学习Vue 3?",
        "answerCount": 25
      },
      "invitedBy": {
        "id": "user-2",
        "displayName": "张三"
      },
      "invitedAt": "2025-11-15T08:00:00Z"
    }
  ],
  "total": 12,
  "hasMore": true
}
```

---

#### 10.2 邀请他人回答
**端点**: `POST /v1/questions/:questionId/invite`
**描述**: 邀请用户回答问题

**请求体**:
```json
{
  "userIds": ["user-2", "user-3"],
  "message": "您好，请问这个问题..."
}
```

---

#### 10.3 接受邀请
**端点**: `POST /v1/invitations/:id/accept`
**描述**: 接受邀请回答

---

#### 10.4 拒绝邀请
**端点**: `POST /v1/invitations/:id/decline`
**描述**: 拒绝邀请回答

---

### 11. 搜索增强API ⭐ P2

#### 11.1 搜索自动补全
**端点**: `GET /v1/search/autocomplete`
**描述**: 搜索关键词自动补全
**数据来源**: uid=1_21 combobox autocomplete="list"

**查询参数**:
```typescript
{
  q: string;        // 搜索关键词
  limit?: number;   // 返回数量，默认10
}
```

**响应示例**:
```json
{
  "success": true,
  "data": [
    {
      "type": "keyword",
      "text": "Vue 3",
      "highlight": "<em>Vue 3</em>",
      "count": 12000
    },
    {
      "type": "question",
      "text": "Vue 3和Vue 2的区别",
      "questionId": "q-123"
    },
    {
      "type": "user",
      "text": "Vue官方",
      "userId": "vue-team",
      "avatarUrl": "https://..."
    }
  ]
}
```

---

#### 11.2 热门搜索
**端点**: `GET /v1/search/trending`
**描述**: 获取热门搜索关键词

**响应示例**:
```json
{
  "success": true,
  "data": [
    {
      "keyword": "Vue 3.6",
      "heat": 156000,
      "trend": "up"  // up/down/stable
    }
  ]
}
```

---

### 12. 举报系统API ⭐ P2

#### 12.1 提交举报
**端点**: `POST /v1/reports`
**描述**: 提交举报
**数据来源**: uid=1_66 "举报"按钮（广告类Feed卡片）

**请求体**:
```json
{
  "targetType": "answer",  // answer/article/moment/user/comment
  "targetId": "answer-123",
  "reason": "spam",  // spam/inappropriate/harassment/false_info
  "description": "详细描述..."
}
```

**响应示例**:
```json
{
  "success": true,
  "message": "举报已提交，我们会尽快处理",
  "reportId": "report-123"
}
```

---

#### 12.2 获取我的举报记录
**端点**: `GET /v1/my/reports`
**描述**: 获取我提交的举报记录
**数据来源**: uid=1_430-1_431 "我的举报"

**响应示例**:
```json
{
  "success": true,
  "data": [
    {
      "id": "report-1",
      "targetType": "answer",
      "targetId": "answer-123",
      "reason": "spam",
      "status": "pending",  // pending/reviewing/resolved/rejected
      "createdAt": "2025-11-15T08:00:00Z"
    }
  ],
  "total": 5
}
```

---

### 13. 账户相关API ⭐ P2

#### 13.1 获取我的余额
**端点**: `GET /v1/my/balance`
**描述**: 获取账户余额
**数据来源**: uid=1_426-1_427 "我的余额"

**响应示例**:
```json
{
  "success": true,
  "data": {
    "balance": 128.50,
    "currency": "CNY",
    "pendingBalance": 50.00,
    "totalEarned": 500.00
  }
}
```

---

#### 13.2 获取我的礼券
**端点**: `GET /v1/my/coupons`
**描述**: 获取可用优惠券
**数据来源**: uid=1_428-1_429 "我的礼券"

**响应示例**:
```json
{
  "success": true,
  "data": [
    {
      "id": "coupon-1",
      "name": "新人优惠券",
      "discount": 10.00,
      "type": "amount",  // amount/percentage
      "expireAt": "2025-12-31T23:59:59Z",
      "isUsed": false
    }
  ],
  "total": 3
}
```

---

### 14. 违规诊断API ⭐ P2

#### 14.1 获取违规记录
**端点**: `GET /v1/community/violations`
**描述**: 获取我的违规记录
**数据来源**: uid=1_432-1_433 "违规诊断"

**响应示例**:
```json
{
  "success": true,
  "data": [
    {
      "id": "vio-1",
      "targetType": "answer",
      "targetId": "answer-123",
      "violationType": "spam",
      "penalty": "content_hidden",
      "createdAt": "2025-11-10T08:00:00Z",
      "resolvedAt": null
    }
  ],
  "total": 0
}
```

---

## 📊 API统计总览

### 按优先级统计

| 优先级 | API数量 | 说明 |
|--------|---------|------|
| P0 | 15 | 必须实现 |
| P1 | 12 | 应该实现 |
| P2 | 10 | 可以实现 |
| **总计** | **37** | **全部** |

---

### 按功能模块统计

| 模块 | API数量 | 优先级 |
|------|---------|--------|
| 通知系统 | 4 | P0 ⭐ |
| 私信系统 | 4 | P0 ⭐ |
| Feed流 | 2 | P0 |
| 想法(Moment) | 3 | P0 |
| 草稿箱 | 4 | P1 ⭐ |
| 创作中心统计 | 2 | P1 ⭐ |
| 推荐用户 | 1 | P1 ⭐ |
| 关注系统 | 5 | P1 |
| 收藏系统 | 4 | P1 |
| 邀请回答 | 4 | P2 |
| 搜索增强 | 2 | P2 |
| 举报系统 | 2 | P2 |
| 账户相关 | 2 | P2 |
| 违规诊断 | 1 | P2 |

---

## 🎯 实现优先级路线图

### 第一阶段（1-2周）- P0核心功能

1. ✅ 通知系统API（4个端点）
2. ✅ 私信系统API（4个端点）
3. ✅ Feed流API（2个端点）
4. ✅ 想法API（3个端点）
5. ✅ 用户认证API（已存在）

**目标：** 实现核心社交功能，用户可以浏览Feed、发想法、查看通知和私信

---

### 第二阶段（2-3周）- P1重要功能

1. ✅ 草稿箱API（4个端点）
2. ✅ 创作中心统计API（2个端点）
3. ✅ 推荐用户API（1个端点）
4. ✅ 关注系统API（5个端点）
5. ✅ 收藏系统API（4个端点）

**目标：** 完善内容创作和社交互动功能

---

### 第三阶段（1-2周）- P2增强功能

1. ✅ 邀请回答API（4个端点）
2. ✅ 搜索增强API（2个端点）
3. ✅ 举报系统API（2个端点）
4. ✅ 账户相关API（2个端点）
5. ✅ 违规诊断API（1个端点）

**目标：** 提升用户体验，完善平台治理

---

## 📝 API开发规范

### 请求格式

所有API请求应遵循以下规范：

```typescript
// 请求头
{
  "Content-Type": "application/json",
  "Authorization": "Bearer <token>",
  "X-Client-Version": "3.6.0"
}

// 查询参数
{
  limit?: number;   // 分页大小，默认20
  offset?: number;  // 偏移量，默认0
  cursor?: string;  // 游标分页
}
```

---

### 响应格式

所有API响应应遵循统一格式：

```typescript
// 成功响应
{
  "success": true,
  "data": any,
  "message"?: string
}

// 错误响应
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "错误描述",
    "details"?: any
  }
}
```

---

### 错误代码

| 代码 | HTTP状态码 | 说明 |
|------|-----------|------|
| AUTH_REQUIRED | 401 | 需要登录 |
| FORBIDDEN | 403 | 无权访问 |
| NOT_FOUND | 404 | 资源不存在 |
| VALIDATION_ERROR | 400 | 参数验证失败 |
| RATE_LIMIT | 429 | 请求过于频繁 |
| SERVER_ERROR | 500 | 服务器错误 |

---

## 🔗 前端集成指南

### API服务封装

```javascript
// src/api/index.js
import axios from 'axios'

const api = axios.create({
  baseURL: '/v1',
  timeout: 10000
})

// 请求拦截器
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// 响应拦截器
api.interceptors.response.use(
  response => response.data,
  error => {
    if (error.response?.status === 401) {
      // 跳转登录
      router.push('/login')
    }
    return Promise.reject(error)
  }
)

export default api
```

---

### 模块化API封装

```javascript
// src/api/notifications.js
import api from './index'

export const notificationAPI = {
  // 获取通知列表
  getList(params) {
    return api.get('/notifications', { params })
  },

  // 标记已读
  markRead(id) {
    return api.post(`/notifications/${id}/read`)
  },

  // 全部已读
  markAllRead() {
    return api.post('/notifications/read-all')
  },

  // 获取统计
  getStats() {
    return api.get('/notifications/stats')
  }
}
```

---

### Vue组件中使用

```vue
<script setup>
import { ref, onMounted } from 'vue'
import { notificationAPI } from '@/api/notifications'

const notificationCount = ref(0)
const notifications = ref([])

const loadNotifications = async () => {
  try {
    const result = await notificationAPI.getList({ limit: 20 })
    notifications.value = result.data
    notificationCount.value = result.unreadCount  // 80
  } catch (error) {
    console.error('加载通知失败:', error)
  }
}

onMounted(() => {
  loadNotifications()
})
</script>
```

---

## 📞 联系信息

**后端参考文档：** `/Users/jiamingmao/Test/backend/API_DOCUMENTATION.md`
**前端项目路径：** `/Users/jiamingmao/Test/zhihu-clone/`
**技术支持：** Claude Code

---

**文档状态：** ✅ 完成
**最后更新：** 2025-11-15 21:15
**版本：** v2.0
**总API数量：** 37个

---

## 附录：真实数据对照表

从Chrome DevTools MCP快照提取的真实数据：

| 数据项 | UID | 真实值 | API端点 |
|--------|-----|--------|---------|
| 通知数量 | 1_26 | 80条 | GET /v1/notifications |
| 私信数量 | 1_27 | 229条 | GET /v1/messages |
| 草稿数量 | 1_273-1_277 | 14篇 | GET /v1/drafts |
| 用户等级 | 1_270-1_272 | Lv4 | GET /v1/creator/level |
| 今日阅读 | 1_282 | 13 | GET /v1/creator/stats |
| 今日赞同 | 1_285 | 0 | GET /v1/creator/stats |
| 我的收藏 | 1_420 | 0个 | GET /v1/collections |
| 关注问题 | 1_423 | 56个 | GET /v1/my/questions/following |
| 第一个问题赞同 | 1_49 | 4.1万 | GET /v1/feed/home |
| 第一个问题评论 | 1_51 | 723条 | GET /v1/feed/home |

---

**感谢使用本API文档！** 🎉
