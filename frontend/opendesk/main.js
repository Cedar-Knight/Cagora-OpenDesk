import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { createRouter, createWebHistory } from 'vue-router'
import { ElButton, ElInput, ElInputNumber, ElSelect, ElOption, ElDialog } from 'element-plus'
import 'element-plus/es/components/button/style/css'
import 'element-plus/es/components/input/style/css'
import 'element-plus/es/components/input-number/style/css'
import 'element-plus/es/components/select/style/css'
import 'element-plus/es/components/dialog/style/css'
import './style.css'
import './opening.css'
import './seed.css'
import Profile from './views/Profile.vue'
import App from './App.vue'
import { useSession } from './session'
import Discovery from './views/Discovery.vue'
import Publish from './views/Publish.vue'
import Desk from './views/Desk.vue'
import Auth from './views/Auth.vue'

const pinia = createPinia()
const router = createRouter({
  history: createWebHistory(),
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    if (to.path !== from.path) return { top: 0 }
  },
  routes: [
    { path: '/', name: 'discover', component: Discovery },
    { path: '/profile', name: 'profile', component: Profile, meta: { auth: true } },
    { path: '/mine', name: 'mine', component: Discovery, meta: { auth: true } },
    { path: '/new', name: 'new', component: Publish, meta: { auth: true } },
    { path: '/desks/:id', name: 'desk', component: Desk },
    { path: '/login', name: 'login', component: Auth },
    { path: '/register', name: 'register', component: Auth },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

router.beforeEach(async to => {
  if (!to.meta.auth) return
  const session = useSession(pinia)
  await session.restore()
  if (!session.user) return { name: 'login', query: { redirect: to.fullPath } }
})

const app = createApp(App)
for (const component of [ElButton, ElInput, ElInputNumber, ElSelect, ElOption, ElDialog]) {
  app.component(component.name, component)
}
app.use(pinia).use(router).mount('#app')
