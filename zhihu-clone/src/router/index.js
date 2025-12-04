import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores/user'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('@/pages/HomePage.vue'),
      meta: { title: '知乎 - 有问题,就会有答案' }
    },
    {
      path: '/hot',
      name: 'hot',
      component: () => import('@/pages/HotPage.vue'),
      meta: { title: '热榜 - 知乎' }
    },
    {
      path: '/search',
      name: 'search',
      component: () => import('@/pages/SearchPage.vue'),
      meta: { title: '搜索 - 知乎' }
    },
    {
      path: '/question/:id',
      name: 'question',
      component: () => import('@/pages/QuestionPage.vue'),
      meta: { title: '问题 - 知乎' }
    },
    {
      path: '/follow',
      name: 'follow',
      component: () => import('@/pages/FollowPage.vue'),
      meta: {
        title: '关注 - 知乎',
        requiresAuth: true
      }
    },
    {
      path: '/people/:id',
      name: 'userProfile',
      component: () => import('@/pages/UserProfilePage.vue'),
      meta: { title: '个人主页 - 知乎' }
    },
    {
      path: '/topic/:id',
      name: 'topic',
      component: () => import('@/pages/TopicPage.vue'),
      meta: { title: '话题 - 知乎' }
    },
    {
      path: '/p/:id',
      name: 'article',
      component: () => import('@/pages/ArticlePage.vue'),
      meta: { title: '文章 - 知乎' }
    },
    {
      path: '/column/:id',
      name: 'column',
      component: () => import('@/pages/ColumnPage.vue'),
      meta: { title: '专栏 - 知乎' }
    },
    {
      path: '/creator',
      name: 'creator',
      component: () => import('@/pages/CreatorCenterPage.vue'),
      meta: {
        title: '创作中心 - 知乎',
        requiresAuth: true
      }
    },
    {
      path: '/question/create',
      name: 'createQuestion',
      component: () => import('@/pages/AskQuestionPage.vue'),
      meta: {
        title: '提问 - 知乎',
        requiresAuth: true
      }
    },
    {
      path: '/write',
      name: 'writeArticle',
      component: () => import('@/pages/WriteArticlePage.vue'),
      meta: {
        title: '写文章 - 知乎',
        requiresAuth: true
      }
    },
    {
      path: '/upload-video',
      name: 'uploadVideo',
      component: () => import('@/pages/UploadVideoPage.vue'),
      meta: {
        title: '上传视频 - 知乎',
        requiresAuth: true
      }
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('@/pages/LoginPage.vue'),
      meta: {
        title: '登录 - 知乎',
        hideForAuth: true
      }
    }
  ]
})

// Navigation guards
router.beforeEach((to, from, next) => {
  const userStore = useUserStore()

  // Set page title
  document.title = to.meta.title || '知乎'

  // Check if route requires authentication
  if (to.meta.requiresAuth) {
    if (!userStore.isAuthenticated) {
      // Redirect to login with return URL
      next({
        name: 'login',
        query: { redirect: to.fullPath }
      })
      return
    }
  }

  // Redirect authenticated users away from login page
  if (to.meta.hideForAuth && userStore.isAuthenticated) {
    next({ name: 'home' })
    return
  }

  next()
})

export default router
