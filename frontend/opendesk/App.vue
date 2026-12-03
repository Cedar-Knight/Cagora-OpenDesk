<script setup>
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Compass, FolderOpened, Grid, Plus, SwitchButton } from '@element-plus/icons-vue'
import { useSession } from './session'

const session = useSession()
const route = useRoute()
const router = useRouter()
const error = ref('')
onMounted(session.restore)

async function logout() {
  error.value = ''
  try {
    await session.logout()
    await router.push('/')
  } catch (failure) {
    error.value = failure.message
  }
}
</script>

<template>
  <div class="shell">
    <a class="skip-link" href="#main">跳到内容</a>
    <header class="topbar">
      <div class="topbar-inner">
      <RouterLink class="brand" to="/" aria-label="OpenDesk 首页">
        <span class="brand-mark"><Grid /></span>
        <span>OpenDesk<span class="brand-period">.</span></span>
      </RouterLink>
      <nav aria-label="主导航">
        <RouterLink to="/" :class="{ selected: route.name === 'discover' || route.name === 'desk' }"><Compass />发现</RouterLink>
        <RouterLink to="/mine"><FolderOpened />我的协作</RouterLink>
      </nav>
      <div class="account">
        <p v-if="error" class="error" role="alert">{{ error }}</p>
        <template v-if="session.user">
          <span class="avatar">{{ session.user.name.slice(0, 1) }}</span>
          <strong>{{ session.user.name }}</strong>
          <button class="icon-button" type="button" aria-label="退出登录" title="退出登录" @click="logout"><SwitchButton /></button>
        </template>
        <RouterLink v-else class="login-link" :to="{ name: 'login', query: { redirect: route.fullPath } }">登录</RouterLink>
      </div>
      <RouterLink class="publish-link" to="/new"><Plus />发布需求</RouterLink>
      </div>
    </header>
    <main id="main" class="main" tabindex="-1"><RouterView :key="route.path" /></main>
    <footer class="site-footer"><span>OpenDesk<span class="brand-period">.</span></span><span>学生学习协作空间</span></footer>
  </div>
</template>
