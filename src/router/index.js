import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth.js'

const routes = [
  {
    path: '/',
    component: () => import('../views/HomeView.vue'),
    meta: { public: true }
  },
  {
    path: '/map',
    component: () => import('../views/MapView.vue')
  },
  {
    path: '/routes',
    component: () => import('../views/RoutesView.vue')
  },
  {
    path: '/routes/:id',
    component: () => import('../views/RouteDetailView.vue')
  },
  {
    path: '/passport',
    component: () => import('../views/PassportView.vue')
  },
  {
    path: '/profile',
    component: () => import('../views/ProfileView.vue')
  },
  { path: '/:pathMatch(.*)*', redirect: '/' }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to) => {
  const auth = useAuthStore()
  if (!to.meta.public && !auth.user) {
    return '/'
  }
})

export default router
