import { createRouter, createWebHistory } from 'vue-router'
import LoginView from '../views/LoginView.vue'
import AdminLayout from '../layouts/AdminLayout.vue'
import NotFoundView from '../views/NotFoundView.vue'
import { readSession } from '../features/auth/stores/authSession'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'login',
      component: LoginView,
    },
    {
      path: '/',
      component: AdminLayout,
      children: [
        {
          path: 'dashboard',
          name: 'dashboard',
          component: () => import('../views/DashboardView.vue'),
        },
        {
          path: 'company',
          name: 'company-list',
          component: () => import('../features/company/views/CompanyListView.vue'),
        },
        {
          path: 'routes',
          name: 'route-list',
          component: () => import('../features/route/views/RouteListView.vue'),
        },
        {
          path: 'accounts/admins',
          name: 'account-admins',
          component: () => import('../features/accounts/views/AdminAccountsView.vue'),
        },
        {
          path: 'accounts/operators',
          name: 'account-operators',
          component: () => import('../features/accounts/views/OperatorAccountsView.vue'),
        },
        {
          path: 'access/roles',
          name: 'access-roles',
          component: () => import('../features/accounts/views/RolesView.vue'),
        },
      ],
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: NotFoundView,
    },
  ],
})

router.beforeEach((to) => {
  const authenticated = Boolean(readSession())
  if (to.name === 'login') {
    return authenticated ? { name: 'dashboard' } : true
  }
  if (to.name === 'not-found') return true
  return authenticated ? true : { name: 'login' }
})

export default router
