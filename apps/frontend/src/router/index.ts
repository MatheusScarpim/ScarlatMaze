import { createRouter, createWebHistory } from 'vue-router';

import { useAuthStore } from '@/stores/auth';
import DashboardLayout from '@/layouts/DashboardLayout.vue';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: () => import('@/pages/LoginPage.vue'),
      meta: { public: true }
    },
    {
      path: '/',
      component: DashboardLayout,
      meta: { requiresAuth: true },
      children: [
        {
          path: '',
          name: 'home',
          component: () => import('@/pages/HomeRedirect.vue')
        },
        {
          path: 'coordinator/dashboard',
          name: 'coordinator-dashboard',
          component: () => import('@/pages/coordinator/CoordinatorDashboard.vue'),
          meta: { role: 'coordinator' }
        },
        {
          path: 'coordinator/templates',
          name: 'coordinator-templates',
          component: () => import('@/pages/coordinator/TemplatesPage.vue'),
          meta: { role: 'coordinator' }
        },
        {
          path: 'coordinator/collaborators',
          name: 'coordinator-collaborators',
          component: () => import('@/pages/coordinator/CollaboratorsPage.vue'),
          meta: { role: 'coordinator' }
        },
        {
          path: 'coordinator/collaborators/new',
          name: 'coordinator-collaborators-new',
          component: () => import('@/pages/coordinator/CollaboratorFormPage.vue'),
          meta: { role: 'coordinator' }
        },
        {
          path: 'coordinator/collaborators/:boardId/edit',
          name: 'coordinator-collaborators-edit',
          component: () => import('@/pages/coordinator/CollaboratorFormPage.vue'),
          meta: { role: 'coordinator' }
        },
        {
          path: 'coordinator/smtp',
          name: 'coordinator-smtp',
          component: () => import('@/pages/coordinator/SmtpSettingsPage.vue'),
          meta: { role: 'coordinator' }
        },
        {
          path: 'coordinator/evaluations',
          name: 'coordinator-evaluations',
          component: () => import('@/pages/coordinator/EvaluationsPage.vue'),
          meta: { role: 'coordinator' }
        },
        {
          path: 'coordinator/collaborators/:boardId/board',
          name: 'coordinator-board',
          component: () => import('@/pages/collaborator/BoardPage.vue'),
          meta: { role: 'coordinator' }
        },
        {
          path: 'collaborator/board',
          name: 'collaborator-board',
          component: () => import('@/pages/collaborator/BoardPage.vue'),
          meta: { role: 'collaborator' }
        }
      ]
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/'
    }
  ]
});

router.beforeEach((to, _from, next) => {
  const auth = useAuthStore();

  if (to.meta.public) {
    if (auth.isAuthenticated && to.name === 'login') {
      return next(auth.homeRoute);
    }
    return next();
  }

  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return next({ name: 'login', query: { redirect: to.fullPath } });
  }

  if (to.meta.role && to.meta.role !== auth.currentUser?.role) {
    return next(auth.homeRoute);
  }

  return next();
});

export default router;
