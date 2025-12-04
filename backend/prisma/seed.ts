import { PrismaClient } from '@prisma/client';
import * as argon2 from 'argon2';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Clear existing data
  console.log('🗑️  Cleaning existing data...');
  await prisma.answerAgree.deleteMany();
  await prisma.answerComment.deleteMany();
  await prisma.answer.deleteMany();
  await prisma.question.deleteMany();
  await prisma.userFollow.deleteMany();
  await prisma.refreshToken.deleteMany();
  await prisma.topic.deleteMany();
  await prisma.user.deleteMany();

  // Create users
  console.log('👤 Creating users...');
  const password = await argon2.hash('password123');

  const users = await Promise.all([
    prisma.user.create({
      data: {
        email: 'zhangsan@example.com',
        passwordHash: password,
        displayName: '张三',
        bio: '软件工程师，热爱技术分享',
        avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=zhangsan',
      },
    }),
    prisma.user.create({
      data: {
        email: 'lisi@example.com',
        passwordHash: password,
        displayName: '李四',
        bio: '前端开发者，Vue.js 爱好者',
        avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=lisi',
      },
    }),
    prisma.user.create({
      data: {
        email: 'wangwu@example.com',
        passwordHash: password,
        displayName: '王五',
        bio: '全栈工程师，关注 Web3.0',
        avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=wangwu',
      },
    }),
    prisma.user.create({
      data: {
        email: 'zhaoliu@example.com',
        passwordHash: password,
        displayName: '赵六',
        bio: '后端开发，Node.js 专家',
        avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=zhaoliu',
      },
    }),
    prisma.user.create({
      data: {
        email: 'sunqi@example.com',
        passwordHash: password,
        displayName: '孙七',
        bio: 'UI/UX 设计师，追求完美的用户体验',
        avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sunqi',
      },
    }),
    prisma.user.create({
      data: {
        email: 'zhouba@example.com',
        passwordHash: password,
        displayName: '周八',
        bio: '数据科学家，Python 和机器学习爱好者',
        avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=zhouba',
      },
    }),
    prisma.user.create({
      data: {
        email: 'wujiu@example.com',
        passwordHash: password,
        displayName: '吴九',
        bio: '产品经理，关注用户需求和产品创新',
        avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=wujiu',
      },
    }),
    prisma.user.create({
      data: {
        email: 'zhengshi@example.com',
        passwordHash: password,
        displayName: '郑十',
        bio: 'DevOps 工程师，热衷于自动化和云计算',
        avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=zhengshi',
      },
    }),
    prisma.user.create({
      data: {
        email: 'chenxi@example.com',
        passwordHash: password,
        displayName: '陈曦',
        bio: '移动端开发，React Native 实践者',
        avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=chenxi',
      },
    }),
    prisma.user.create({
      data: {
        email: 'liuyang@example.com',
        passwordHash: password,
        displayName: '刘洋',
        bio: '安全工程师，专注于网络安全和渗透测试',
        avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=liuyang',
      },
    }),
    prisma.user.create({
      data: {
        email: 'huangmei@example.com',
        passwordHash: password,
        displayName: '黄梅',
        bio: '技术写作者，喜欢分享编程心得',
        avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=huangmei',
      },
    }),
    prisma.user.create({
      data: {
        email: 'xujie@example.com',
        passwordHash: password,
        displayName: '徐杰',
        bio: '架构师，关注系统设计和性能优化',
        avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=xujie',
      },
    }),
    prisma.user.create({
      data: {
        email: 'linfeng@example.com',
        passwordHash: password,
        displayName: '林峰',
        bio: '游戏开发者，Unity 和 Unreal 爱好者',
        avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=linfeng',
      },
    }),
    prisma.user.create({
      data: {
        email: 'heyu@example.com',
        passwordHash: password,
        displayName: '何宇',
        bio: '区块链开发者，探索去中心化应用',
        avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=heyu',
      },
    }),
    prisma.user.create({
      data: {
        email: 'gaoxin@example.com',
        passwordHash: password,
        displayName: '高欣',
        bio: 'AI 研究员，深度学习和计算机视觉方向',
        avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=gaoxin',
      },
    }),
  ]);

  console.log(`✅ Created ${users.length} users`);

  // Create topics
  console.log('🏷️  Creating topics...');
  const topics = await Promise.all([
    prisma.topic.create({
      data: {
        name: 'JavaScript',
        description: 'JavaScript 编程语言相关讨论',
      },
    }),
    prisma.topic.create({
      data: {
        name: 'Vue.js',
        description: 'Vue.js 前端框架',
      },
    }),
    prisma.topic.create({
      data: {
        name: 'React',
        description: 'React 前端框架',
      },
    }),
    prisma.topic.create({
      data: {
        name: 'Node.js',
        description: 'Node.js 后端开发',
      },
    }),
    prisma.topic.create({
      data: {
        name: 'TypeScript',
        description: 'TypeScript 编程语言',
      },
    }),
    prisma.topic.create({
      data: {
        name: 'Python',
        description: 'Python 编程语言',
      },
    }),
    prisma.topic.create({
      data: {
        name: '数据库',
        description: '数据库设计和优化',
      },
    }),
    prisma.topic.create({
      data: {
        name: '算法',
        description: '算法和数据结构',
      },
    }),
    prisma.topic.create({
      data: {
        name: '架构设计',
        description: '系统架构和设计模式',
      },
    }),
    prisma.topic.create({
      data: {
        name: '机器学习',
        description: '机器学习和深度学习',
      },
    }),
    prisma.topic.create({
      data: {
        name: '云计算',
        description: '云计算和容器技术',
      },
    }),
    prisma.topic.create({
      data: {
        name: '区块链',
        description: '区块链技术和应用',
      },
    }),
  ]);

  console.log(`✅ Created ${topics.length} topics`);

  // Create user follows
  console.log('🔗 Creating follow relationships...');
  const follows = await Promise.all([
    // User 0 (张三) follows others
    prisma.userFollow.create({
      data: { followerId: users[0].id, followeeId: users[1].id },
    }),
    prisma.userFollow.create({
      data: { followerId: users[0].id, followeeId: users[2].id },
    }),
    prisma.userFollow.create({
      data: { followerId: users[0].id, followeeId: users[3].id },
    }),
    prisma.userFollow.create({
      data: { followerId: users[0].id, followeeId: users[5].id },
    }),
    // User 1 (李四) follows others
    prisma.userFollow.create({
      data: { followerId: users[1].id, followeeId: users[0].id },
    }),
    prisma.userFollow.create({
      data: { followerId: users[1].id, followeeId: users[2].id },
    }),
    prisma.userFollow.create({
      data: { followerId: users[1].id, followeeId: users[4].id },
    }),
    // User 2 (王五) follows others
    prisma.userFollow.create({
      data: { followerId: users[2].id, followeeId: users[0].id },
    }),
    prisma.userFollow.create({
      data: { followerId: users[2].id, followeeId: users[1].id },
    }),
    prisma.userFollow.create({
      data: { followerId: users[2].id, followeeId: users[3].id },
    }),
    prisma.userFollow.create({
      data: { followerId: users[2].id, followeeId: users[6].id },
    }),
    prisma.userFollow.create({
      data: { followerId: users[2].id, followeeId: users[7].id },
    }),
    // User 3 (赵六) follows others
    prisma.userFollow.create({
      data: { followerId: users[3].id, followeeId: users[0].id },
    }),
    prisma.userFollow.create({
      data: { followerId: users[3].id, followeeId: users[2].id },
    }),
    // User 4 (孙七) follows others
    prisma.userFollow.create({
      data: { followerId: users[4].id, followeeId: users[1].id },
    }),
    prisma.userFollow.create({
      data: { followerId: users[4].id, followeeId: users[5].id },
    }),
    prisma.userFollow.create({
      data: { followerId: users[4].id, followeeId: users[8].id },
    }),
    // User 5 (周八) follows others
    prisma.userFollow.create({
      data: { followerId: users[5].id, followeeId: users[0].id },
    }),
    prisma.userFollow.create({
      data: { followerId: users[5].id, followeeId: users[4].id },
    }),
    prisma.userFollow.create({
      data: { followerId: users[5].id, followeeId: users[9].id },
    }),
    prisma.userFollow.create({
      data: { followerId: users[5].id, followeeId: users[14].id },
    }),
    // More follows
    prisma.userFollow.create({
      data: { followerId: users[6].id, followeeId: users[7].id },
    }),
    prisma.userFollow.create({
      data: { followerId: users[7].id, followeeId: users[8].id },
    }),
    prisma.userFollow.create({
      data: { followerId: users[8].id, followeeId: users[9].id },
    }),
    prisma.userFollow.create({
      data: { followerId: users[9].id, followeeId: users[10].id },
    }),
    prisma.userFollow.create({
      data: { followerId: users[10].id, followeeId: users[11].id },
    }),
    prisma.userFollow.create({
      data: { followerId: users[11].id, followeeId: users[12].id },
    }),
    prisma.userFollow.create({
      data: { followerId: users[12].id, followeeId: users[13].id },
    }),
    prisma.userFollow.create({
      data: { followerId: users[13].id, followeeId: users[14].id },
    }),
    prisma.userFollow.create({
      data: { followerId: users[14].id, followeeId: users[0].id },
    }),
  ]);

  console.log(`✅ Created ${follows.length} follow relationships`);

  // Create questions
  console.log('❓ Creating questions...');
  const questions = await Promise.all([
    prisma.question.create({
      data: {
        authorId: users[0].id,
        title: 'Vue 3 和 React 相比有什么优势？',
        body: '最近在选型新项目的前端框架，想了解一下 Vue 3 和 React 各自的优势和适用场景。',
        topics: ['Vue.js', 'React', 'JavaScript'],
      },
    }),
    prisma.question.create({
      data: {
        authorId: users[1].id,
        title: 'TypeScript 有必要学习吗？',
        body: '作为一个 JavaScript 开发者，是否有必要投入时间学习 TypeScript？它能带来什么实际好处？',
        topics: ['TypeScript', 'JavaScript'],
      },
    }),
    prisma.question.create({
      data: {
        authorId: users[2].id,
        title: '如何优化 Node.js 应用的性能？',
        body: '我的 Node.js 应用在高并发下性能不佳，有哪些常用的性能优化策略？',
        topics: ['Node.js', '架构设计'],
      },
    }),
    prisma.question.create({
      data: {
        authorId: users[3].id,
        title: 'SQL 和 NoSQL 数据库如何选择？',
        body: '在新项目中，应该选择 SQL 还是 NoSQL 数据库？各有什么优缺点？',
        topics: ['数据库'],
      },
    }),
    prisma.question.create({
      data: {
        authorId: users[4].id,
        title: '前端状态管理方案对比',
        body: 'Redux、MobX、Vuex、Pinia 等状态管理方案各有什么特点？如何选择？',
        topics: ['Vue.js', 'React', 'JavaScript'],
      },
    }),
    prisma.question.create({
      data: {
        authorId: users[5].id,
        title: '机器学习入门应该学什么？',
        body: '想入门机器学习，应该从哪些基础知识开始学习？有什么推荐的学习路径？',
        topics: ['机器学习', 'Python'],
      },
    }),
    prisma.question.create({
      data: {
        authorId: users[6].id,
        title: '敏捷开发和瀑布模型的区别',
        body: '敏捷开发和传统的瀑布模型有什么本质区别？各适用于什么场景？',
        topics: ['架构设计'],
      },
    }),
    prisma.question.create({
      data: {
        authorId: users[7].id,
        title: 'Docker 和虚拟机的区别',
        body: 'Docker 容器和传统虚拟机有什么区别？为什么 Docker 更受欢迎？',
        topics: ['云计算'],
      },
    }),
    prisma.question.create({
      data: {
        authorId: users[8].id,
        title: 'React Hooks 最佳实践',
        body: '使用 React Hooks 开发时有哪些最佳实践？如何避免常见的陷阱？',
        topics: ['React', 'JavaScript'],
      },
    }),
    prisma.question.create({
      data: {
        authorId: users[9].id,
        title: '如何保护 Web 应用免受 XSS 攻击？',
        body: 'XSS 攻击是常见的安全问题，有哪些有效的防护措施？',
        topics: ['JavaScript'],
      },
    }),
    prisma.question.create({
      data: {
        authorId: users[10].id,
        title: '技术博客写作技巧',
        body: '想开始写技术博客，有什么好的写作技巧和建议吗？',
        topics: ['JavaScript'],
      },
    }),
    prisma.question.create({
      data: {
        authorId: users[11].id,
        title: '微服务架构的优缺点',
        body: '微服务架构现在很流行，但它真的适合所有项目吗？有什么需要注意的？',
        topics: ['架构设计', 'Node.js'],
      },
    }),
    prisma.question.create({
      data: {
        authorId: users[12].id,
        title: 'Unity 和 Unreal 如何选择？',
        body: '想开始游戏开发，Unity 和 Unreal Engine 各有什么优势？',
        topics: ['JavaScript'],
      },
    }),
    prisma.question.create({
      data: {
        authorId: users[13].id,
        title: '智能合约开发入门',
        body: '对区块链智能合约开发感兴趣，应该从哪里开始学习？',
        topics: ['区块链'],
      },
    }),
    prisma.question.create({
      data: {
        authorId: users[14].id,
        title: 'TensorFlow 和 PyTorch 的区别',
        body: '深度学习框架 TensorFlow 和 PyTorch 有什么区别？初学者应该选哪个？',
        topics: ['机器学习', 'Python'],
      },
    }),
    prisma.question.create({
      data: {
        authorId: users[0].id,
        title: 'GraphQL vs REST API',
        body: 'GraphQL 相比传统 REST API 有什么优势？什么情况下适合使用 GraphQL？',
        topics: ['Node.js', 'JavaScript'],
      },
    }),
    prisma.question.create({
      data: {
        authorId: users[1].id,
        title: 'Webpack 5 新特性介绍',
        body: 'Webpack 5 相比 Webpack 4 有哪些重要的新特性和改进？',
        topics: ['JavaScript'],
      },
    }),
    prisma.question.create({
      data: {
        authorId: users[2].id,
        title: 'Serverless 架构适合什么场景？',
        body: 'Serverless 架构越来越流行，它适合什么样的应用场景？',
        topics: ['云计算', 'Node.js'],
      },
    }),
    prisma.question.create({
      data: {
        authorId: users[3].id,
        title: '数据库索引优化策略',
        body: '如何合理设计和优化数据库索引？有哪些常见的误区？',
        topics: ['数据库'],
      },
    }),
    prisma.question.create({
      data: {
        authorId: users[4].id,
        title: 'CSS-in-JS 的利弊分析',
        body: 'CSS-in-JS 方案现在很流行，但真的比传统 CSS 更好吗？',
        topics: ['JavaScript', 'React'],
      },
    }),
    prisma.question.create({
      data: {
        authorId: users[5].id,
        title: '如何学习算法和数据结构？',
        body: '算法和数据结构对编程很重要，但学起来很困难，有什么好的学习方法？',
        topics: ['算法'],
      },
    }),
    prisma.question.create({
      data: {
        authorId: users[6].id,
        title: 'Git 工作流最佳实践',
        body: '团队协作中，Git 分支管理有哪些最佳实践？Git Flow 和 GitHub Flow 怎么选？',
        topics: ['JavaScript'],
      },
    }),
    prisma.question.create({
      data: {
        authorId: users[7].id,
        title: 'Kubernetes 入门指南',
        body: 'Kubernetes 学习曲线很陡峭，新手应该如何入门？',
        topics: ['云计算'],
      },
    }),
    prisma.question.create({
      data: {
        authorId: users[8].id,
        title: 'Vue 3 Composition API 详解',
        body: 'Vue 3 的 Composition API 和 Options API 有什么区别？什么时候使用？',
        topics: ['Vue.js', 'JavaScript'],
      },
    }),
    prisma.question.create({
      data: {
        authorId: users[9].id,
        title: '前端性能监控方案',
        body: '如何搭建一个前端性能监控系统？有哪些关键指标需要关注？',
        topics: ['JavaScript'],
      },
    }),
    prisma.question.create({
      data: {
        authorId: users[10].id,
        title: '代码审查的意义和技巧',
        body: 'Code Review 在团队开发中很重要，应该如何进行有效的代码审查？',
        topics: ['架构设计'],
      },
    }),
    prisma.question.create({
      data: {
        authorId: users[11].id,
        title: '函数式编程入门',
        body: '函数式编程的核心概念是什么？JavaScript 中如何实践函数式编程？',
        topics: ['JavaScript'],
      },
    }),
    prisma.question.create({
      data: {
        authorId: users[12].id,
        title: 'WebAssembly 的应用场景',
        body: 'WebAssembly 能给 Web 开发带来什么？适合用在哪些场景？',
        topics: ['JavaScript'],
      },
    }),
    prisma.question.create({
      data: {
        authorId: users[13].id,
        title: 'DeFi 协议如何工作？',
        body: '去中心化金融（DeFi）协议的基本工作原理是什么？',
        topics: ['区块链'],
      },
    }),
    prisma.question.create({
      data: {
        authorId: users[14].id,
        title: '计算机视觉入门项目推荐',
        body: '想学习计算机视觉，有哪些适合新手的入门项目？',
        topics: ['机器学习', 'Python'],
      },
    }),
  ]);

  console.log(`✅ Created ${questions.length} questions`);

  // Create answers with comments and agrees
  console.log('💬 Creating answers, comments, and agrees...');

  let answerCount = 0;
  let commentCount = 0;
  let agreeCount = 0;

  // Question 0 answers
  const q0answers = await Promise.all([
    prisma.answer.create({
      data: {
        questionId: questions[0].id,
        authorId: users[1].id,
        body: 'Vue 3 的优势主要体现在以下几点：\n\n1. **Composition API**：提供更灵活的代码组织方式，特别适合复杂组件。\n2. **性能提升**：重写了虚拟 DOM，渲染性能提升了约 2 倍。\n3. **TypeScript 支持**：原生 TypeScript 编写，类型推导更好。\n4. **更小的打包体积**：通过 Tree-shaking 优化，核心包更轻量。\n5. **学习曲线**：相对 React 更平缓，中文文档完善。\n\nReact 的优势：\n1. **生态系统**：更丰富的第三方库和工具。\n2. **职位需求**：市场需求量更大。\n3. **灵活性**：更接近原生 JavaScript，自由度高。\n\n选择建议：中小型项目或团队技术栈偏 Vue 可以选 Vue 3，大型项目或需要丰富生态可以选 React。',
        agreeCountCached: 15,
      },
    }),
    prisma.answer.create({
      data: {
        questionId: questions[0].id,
        authorId: users[2].id,
        body: '从实际项目经验来看，Vue 3 在开发效率上确实有优势。Composition API 让逻辑复用变得非常简单，不需要像 React 那样处理很多 hooks 的依赖问题。而且 Vue 的单文件组件（SFC）开发体验很好，template、script、style 组织在一起很直观。\n\n但 React 的 JSX 更灵活，对于复杂的条件渲染和动态组件，React 写起来更顺手。',
        agreeCountCached: 8,
      },
    }),
    prisma.answer.create({
      data: {
        questionId: questions[0].id,
        authorId: users[11].id,
        body: '两个框架都很优秀，关键看团队技术栈和项目需求。我个人更喜欢 Vue 的渐进式设计理念，可以按需引入功能。React 的函数式思想很好，但对新手来说理解成本稍高。',
        agreeCountCached: 5,
      },
    }),
  ]);
  answerCount += q0answers.length;

  // Add comments to first answer
  await Promise.all([
    prisma.answerComment.create({
      data: {
        answerId: q0answers[0].id,
        authorId: users[0].id,
        body: '说得很全面，感谢分享！Composition API 确实是一个很大的改进。',
      },
    }),
    prisma.answerComment.create({
      data: {
        answerId: q0answers[0].id,
        authorId: users[3].id,
        body: '同意，Vue 3 的性能提升很明显，我们项目迁移后首屏加载快了不少。',
      },
    }),
  ]);
  commentCount += 2;

  // Add agrees to first answer
  await Promise.all([
    prisma.answerAgree.create({
      data: { answerId: q0answers[0].id, userId: users[0].id },
    }),
    prisma.answerAgree.create({
      data: { answerId: q0answers[0].id, userId: users[2].id },
    }),
    prisma.answerAgree.create({
      data: { answerId: q0answers[0].id, userId: users[3].id },
    }),
    prisma.answerAgree.create({
      data: { answerId: q0answers[0].id, userId: users[4].id },
    }),
    prisma.answerAgree.create({
      data: { answerId: q0answers[0].id, userId: users[5].id },
    }),
  ]);
  agreeCount += 5;

  // Question 1 answers
  const q1answers = await Promise.all([
    prisma.answer.create({
      data: {
        questionId: questions[1].id,
        authorId: users[0].id,
        body: 'TypeScript 绝对值得学习！主要收益：\n\n1. **类型安全**：在编译时就能发现很多错误，减少运行时 bug。\n2. **更好的 IDE 支持**：智能提示、自动补全、重构都更强大。\n3. **代码可维护性**：类型定义就是最好的文档。\n4. **团队协作**：接口定义清晰，减少沟通成本。\n\n学习建议：\n- 从简单项目开始，不要追求完美的类型定义\n- 逐步提高类型覆盖率\n- 学习泛型、工具类型等高级特性\n\n现在很多大型项目都在用 TypeScript，学习它是一项很好的投资。',
        agreeCountCached: 23,
      },
    }),
    prisma.answer.create({
      data: {
        questionId: questions[1].id,
        authorId: users[11].id,
        body: '作为从 JS 转 TS 的开发者，我的体会是：初期会觉得写类型很麻烦，但一旦习惯了就回不去了。特别是维护老代码时，有类型提示真的能节省大量时间。',
        agreeCountCached: 12,
      },
    }),
    prisma.answer.create({
      data: {
        questionId: questions[1].id,
        authorId: users[3].id,
        body: 'TypeScript 是趋势，现在很多公司招聘都要求会 TS。而且学习成本不高，如果已经熟悉 JavaScript，大概一两周就能上手基本使用。',
        agreeCountCached: 7,
      },
    }),
    prisma.answer.create({
      data: {
        questionId: questions[1].id,
        authorId: users[6].id,
        body: '补充一点：TypeScript 对重构的支持非常好。修改接口定义后，所有使用的地方都会提示错误，不用担心遗漏。这在大型项目中太重要了。',
        agreeCountCached: 9,
      },
    }),
  ]);
  answerCount += q1answers.length;

  // Question 2 answers
  await Promise.all([
    prisma.answer.create({
      data: {
        questionId: questions[2].id,
        authorId: users[3].id,
        body: 'Node.js 性能优化策略：\n\n**1. 代码层面**\n- 使用异步 I/O，避免阻塞\n- 合理使用缓存（Redis、内存缓存）\n- 优化数据库查询，添加索引\n- 避免内存泄漏，使用 heapdump 分析\n\n**2. 架构层面**\n- 使用 cluster 模块或 PM2 实现多进程\n- 引入消息队列处理耗时任务\n- 使用反向代理（Nginx）做负载均衡\n- CDN 加速静态资源\n\n**3. 监控和分析**\n- 使用 APM 工具（如 New Relic）\n- 分析慢查询日志\n- 压测找出性能瓶颈',
        agreeCountCached: 31,
      },
    }),
    prisma.answer.create({
      data: {
        questionId: questions[2].id,
        authorId: users[11].id,
        body: '补充几个容易忽略的点：\n\n1. 注意事件监听器泄漏\n2. 大文件处理使用 stream\n3. JSON.parse/stringify 会阻塞，大数据量考虑用 streaming parser\n4. 适当使用 Worker threads 处理 CPU 密集型任务',
        agreeCountCached: 18,
      },
    }),
    prisma.answer.create({
      data: {
        questionId: questions[2].id,
        authorId: users[7].id,
        body: '从 DevOps 角度，容器化部署、水平扩展、合理的资源限制也很重要。另外记得开启 gzip 压缩，配置好日志轮转。',
        agreeCountCached: 10,
      },
    }),
  ]);
  answerCount += 3;

  // Question 3 answers
  await Promise.all([
    prisma.answer.create({
      data: {
        questionId: questions[3].id,
        authorId: users[11].id,
        body: '**选择 SQL 的场景：**\n- 数据结构明确，关系复杂\n- 需要事务支持（ACID）\n- 需要复杂查询和聚合\n- 数据一致性要求高\n\n**选择 NoSQL 的场景：**\n- 数据结构灵活、频繁变化\n- 需要高并发读写\n- 水平扩展需求\n- 对一致性要求不严格\n\n实际项目中，很多时候是混合使用：核心业务用 SQL，缓存、日志用 NoSQL。',
        agreeCountCached: 25,
      },
    }),
    prisma.answer.create({
      data: {
        questionId: questions[3].id,
        authorId: users[3].id,
        body: '不要陷入非此即彼的思维。PostgreSQL 有 JSONB 支持，也能处理半结构化数据；MongoDB 也支持事务了。关键是理解数据特点和业务需求。',
        agreeCountCached: 14,
      },
    }),
  ]);
  answerCount += 2;

  // Question 4 answers
  await Promise.all([
    prisma.answer.create({
      data: {
        questionId: questions[4].id,
        authorId: users[1].id,
        body: '**Redux**：\n- 优点：生态成熟，调试工具强大，严格的单向数据流\n- 缺点：模板代码多，学习曲线陡\n\n**MobX**：\n- 优点：简单直观，自动追踪依赖\n- 缺点：灵活度高可能导致代码混乱\n\n**Vuex/Pinia**：\n- Vuex：Vue 2 时代的标准，概念清晰\n- Pinia：Vue 3 推荐，更轻量，TypeScript 支持好\n\n选择建议：Vue 用 Pinia，React 小项目用 Context API，大项目考虑 Redux Toolkit。',
        agreeCountCached: 19,
      },
    }),
    prisma.answer.create({
      data: {
        questionId: questions[4].id,
        authorId: users[2].id,
        body: '现在 Zustand 和 Jotai 也很流行，API 更简洁。很多时候不需要复杂的状态管理，Context API + useReducer 就够用了。',
        agreeCountCached: 11,
      },
    }),
  ]);
  answerCount += 2;

  // Question 5 answers
  await Promise.all([
    prisma.answer.create({
      data: {
        questionId: questions[5].id,
        authorId: users[5].id,
        body: '机器学习入门路径：\n\n**基础知识（2-3个月）：**\n1. Python 编程\n2. 数学基础：线性代数、概率统计、微积分\n3. NumPy、Pandas 数据处理\n\n**机器学习（3-4个月）：**\n1. 经典算法：线性回归、逻辑回归、决策树、SVM\n2. 实践：Scikit-learn 库\n3. 参加 Kaggle 竞赛\n\n**深度学习（3-4个月）：**\n1. 神经网络基础\n2. CNN、RNN、Transformer\n3. TensorFlow/PyTorch\n\n推荐资源：\n- 吴恩达 Coursera 课程\n- 《Python 机器学习》\n- fast.ai 课程',
        agreeCountCached: 35,
      },
    }),
    prisma.answer.create({
      data: {
        questionId: questions[5].id,
        authorId: users[14].id,
        body: '补充：数学不用太深入，能理解概念就行。重要的是多动手实践，从简单项目开始，比如 MNIST 手写数字识别、房价预测等。',
        agreeCountCached: 16,
      },
    }),
  ]);
  answerCount += 2;

  // Add more answers for remaining questions
  for (let i = 6; i < questions.length; i++) {
    const numAnswers = Math.floor(Math.random() * 3) + 2; // 2-4 answers per question

    for (let j = 0; j < numAnswers; j++) {
      const randomUser = users[Math.floor(Math.random() * users.length)];
      const agreeCount = Math.floor(Math.random() * 30) + 3;

      await prisma.answer.create({
        data: {
          questionId: questions[i].id,
          authorId: randomUser.id,
          body: `这是对"${questions[i].title}"的回答 ${j + 1}。\n\n作为一个有多年经验的开发者，我认为这个问题很有意义。从实践角度来看，我们需要考虑多个方面：技术选型、团队能力、项目需求等。\n\n具体来说：\n1. 首先要明确需求和目标\n2. 评估现有技术栈和团队能力\n3. 考虑长期维护成本\n4. 做好技术调研和 POC\n\n总之，没有银弹，要根据具体情况做出合适的选择。`,
          agreeCountCached: agreeCount,
        },
      });
      answerCount++;
    }
  }

  console.log(`✅ Created ${answerCount} answers`);
  console.log(`✅ Created ${commentCount} comments`);
  console.log(`✅ Created ${agreeCount} agrees`);

  console.log('\n🎉 Database seeding completed successfully!');
  console.log('\n📊 Summary:');
  console.log(`   Users: ${users.length}`);
  console.log(`   Topics: ${topics.length}`);
  console.log(`   Questions: ${questions.length}`);
  console.log(`   Answers: ${answerCount}`);
  console.log(`   Comments: ${commentCount}`);
  console.log(`   Follows: ${follows.length}`);
  console.log(`   Agrees: ${agreeCount}`);
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
