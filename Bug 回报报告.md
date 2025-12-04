### Bug 回报报告
## 推荐页 /index

# 1. 用户头像无法正常显示
当前显示空白
对应元素：<div data-v-2d1117dc="" class="author-avatar" style="background-image: url(&quot;undefined&quot;);"></div> 

状态：✅ 已修复
解决方案：在 `src/pages/HomePage.vue` 中新增作者信息格式化逻辑（`getAuthorAvatar`），统一读取后端 `author.avatarUrl` 并提供默认图，保证 `background-image` 始终有值。

# 2. 用户信息无法正常显示
当前显示为json
对应元素：
<div data-v-2d1117dc="" class="author-name">{
  "id": "034ce240-a013-47a6-9bf8-3ea31e846a23",
  "displayName": "黄梅",
  "avatarUrl": "https://api.dicebear.com/7.x/avataaars/svg?seed=huangmei"
}</div>

状态：✅ 已修复
解决方案：解析作者对象并只渲染 `displayName` 与简介（`src/pages/HomePage.vue` 中的 `getAuthorName`/`getAuthorDescription`），避免原始 JSON 出现。

# 3. 赞同显示为 NaN
点击赞同后显示 NaN，取消点赞后依旧显示
对应元素：
<button data-v-2d1117dc="" class="action-btn"><svg data-v-2d1117dc="" viewBox="0 0 24 24" fill="currentColor"><path data-v-2d1117dc="" d="M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z"></path></svg><span data-v-2d1117dc="">NaN 赞同</span></button>

状态：✅ 已修复
解决方案：在 `handleLike` 中改为操作后端提供的 `agreeCount` 字段并做数值校验，未定义时强制初始化为 0，赞同展示全部通过 `getAgreeCount()` 计算，彻底消除 NaN。

# 4. 点击关注 Prisma 无对应关注
feed card 内点击关注后 Prisma 无对应用户，且前端没有已关注状态
对应元素：
<button data-v-2d1117dc="" class="action-btn"><svg data-v-2d1117dc="" viewBox="0 0 24 24" fill="currentColor"><path data-v-2d1117dc="" d="M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z"></path></svg><span data-v-2d1117dc="">NaN 赞同</span></button>

状态：✅ 已修复
解决方案：封装 `handleFollowAuthor()` 与 `handleFollowUser()`，真实调用 `/users/:id/follow` / `.../unfollow` API，并同步按钮状态（`已关注/关注`），也避免了关注到自己账号的情况。

# 5. 点击问题无法进入对应问题页
feed card 点击问题标题无法进入问题页
对应元素
<h3 data-v-2d1117dc="" class="feed-title">Vue Js 怎么用</h3>

状态：✅ 已修复
解决方案：问题链接和图片跳转统一改为使用后端返回的 `item.id`（原先传入了不存在的 `questionId`），`goToQuestion` 成功接收正确参数即可进入详情页。

# 6. 推荐关注模块用户不是真实用户
对应元素：
<div data-v-2d1117dc="" class="sidebar-card card"><h3 data-v-2d1117dc="" class="sidebar-title">推荐关注</h3><div data-v-2d1117dc="" class="user-list"><div data-v-2d1117dc="" class="user-item"><div data-v-2d1117dc="" class="user-avatar"></div><div data-v-2d1117dc="" class="user-info"><div data-v-2d1117dc="" class="user-name">完全ok</div><div data-v-2d1117dc="" class="user-tag">你看过 TA</div></div><button data-v-2d1117dc="" class="btn btn-outline btn-sm">关注</button></div><div data-v-2d1117dc="" class="user-item"><div data-v-2d1117dc="" class="user-avatar"></div><div data-v-2d1117dc="" class="user-info"><div data-v-2d1117dc="" class="user-name">独木舟上岸</div><div data-v-2d1117dc="" class="user-tag">「高校教育」领域答主</div></div><button data-v-2d1117dc="" class="btn btn-outline btn-sm">关注</button></div><div data-v-2d1117dc="" class="user-item"><div data-v-2d1117dc="" class="user-avatar"></div><div data-v-2d1117dc="" class="user-info"><div data-v-2d1117dc="" class="user-name">还行吧</div><div data-v-2d1117dc="" class="user-tag">你看过 TA</div></div><button data-v-2d1117dc="" class="btn btn-outline btn-sm">关注</button></div><div data-v-2d1117dc="" class="user-item"><div data-v-2d1117dc="" class="user-avatar"></div><div data-v-2d1117dc="" class="user-info"><div data-v-2d1117dc="" class="user-name">子夜极光</div><div data-v-2d1117dc="" class="user-tag">「健康」领域答主</div></div><button data-v-2d1117dc="" class="btn btn-outline btn-sm">关注</button></div></div></div>

状态：✅ 已修复
解决方案：推荐数据改为动态收集当前 Feed 中的真实作者，去重且过滤当前用户，并展示作者头像/简介；按钮也直接连到跟随 API。
