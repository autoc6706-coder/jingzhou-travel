import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: () => import('@/views/Home.vue'),
    meta: { title: '首页 - 楚韵荆州' }
  },
  {
    path: '/explore',
    name: 'Explore',
    component: () => import('@/views/Explore.vue'),
    meta: { title: '发现 - 楚韵荆州' }
  },
  {
    path: '/nearby',
    name: 'Nearby',
    component: () => import('@/views/Nearby.vue'),
    meta: { title: '定位推荐 - 楚韵荆州' }
  },
  {
    path: '/recommend',
    name: 'Recommend',
    component: () => import('@/views/Recommend.vue'),
    meta: { title: '智能推荐 - 楚韵荆州' }
  },
  {
    path: '/quiz',
    name: 'Quiz',
    component: () => import('@/views/Quiz.vue'),
    meta: { title: '兴趣问卷 - 楚韵荆州' }
  },
  {
    path: '/profile',
    name: 'Profile',
    component: () => import('@/views/Profile.vue'),
    meta: { title: '我的 - 楚韵荆州' }
  },
  {
    path: '/detail/:id',
    name: 'Detail',
    component: () => import('@/views/Detail.vue'),
    meta: { title: '详情 - 楚韵荆州' }
  },
  {
    path: '/accessibility',
    name: 'Accessibility',
    component: () => import('@/views/Accessible.vue'),
    meta: { title: '无障碍服务 - 楚韵荆州' }
  }
]

const router = createRouter({
  // 跟随 vite base，保证部署到 /<repo>/ 子路径时路由正常
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior() {
    return { top: 0 }
  }
})

router.beforeEach((to, from, next) => {
  document.title = to.meta.title || '楚韵荆州'
  next()
})

export default router
