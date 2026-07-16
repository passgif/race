import { createRouter, createWebHistory } from 'vue-router'
import OverviewPage from '../views/OverviewPage.vue'
import ModulePage from '../views/ModulePage.vue'
import GloryPage from '../views/GloryPage.vue'
import { cancelAllRequests } from '../services/http'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'overview', component: OverviewPage },
    { path: '/glory', name: 'glory', component: GloryPage },
    { path: '/:module', name: 'module', component: ModulePage, props: true }
  ]
})

router.beforeEach(() => {
  cancelAllRequests('路由切换，取消未完成请求')
  return true
})
export default router
