<script setup>
import StudyPattern from '../components/StudyPattern.vue'
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useSession } from '../session'
import { request } from '../api'

const route = useRoute()
const router = useRouter()
const session = useSession()
const register = computed(() => route.name === 'register')
const form = reactive({ name: '', email: '', password: '' })
const busy = ref(false)
const error = ref('')
const signup = ref(false)
const redirect = computed(() => {
  const path = route.query.redirect
  return typeof path === 'string' && /^\/(?:mine|new|desks\/[\w-]+)(?:\?.*)?$/.test(path) ? path : '/'
})

onMounted(async () => {
  try {
    signup.value = (await request('/settings')).signup
    if (!signup.value && register.value) await router.replace({ name: 'login', query: route.query })
  } catch (failure) {
    error.value = failure.message
  }
})

async function submit() {
  busy.value = true
  error.value = ''
  try {
    const data = { email: form.email.trim(), password: form.password }
    if (register.value) data.name = form.name.trim()
    await session.authenticate(register.value ? 'sign-up' : 'sign-in', data)
    await router.replace(redirect.value)
  } catch (failure) {
    error.value = failure.message
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div class="page auth-layout">
    <section class="panel auth-form-panel">
    <header class="page-title"><div>
      <h1>{{ register ? '创建账号' : '登录' }}</h1>
      <p>{{ register ? '用一个显示名开始学习协作。' : '登录后可以发布需求和加入协作。' }}</p>
    </div></header>
    <form class="form" @submit.prevent="submit">
      <label v-if="register">显示名<el-input v-model="form.name" name="name" autocomplete="nickname" required maxlength="50" show-word-limit /></label>
      <label>邮箱<el-input v-model="form.email" name="email" type="email" autocomplete="email" required /></label>
      <label>密码
        <small v-if="register" id="password-hint" class="field-hint">使用 8 到 128 个字符</small>
        <el-input :aria-describedby="register ? 'password-hint' : undefined" v-model="form.password" name="password" type="password"
        :autocomplete="register ? 'new-password' : 'current-password'" :minlength="register ? 8 : undefined"
        maxlength="128" required show-password /></label>
      <p v-if="error" class="error" role="alert">{{ error }}</p>
      <div class="row form-actions">
        <el-button class="auth-submit" type="primary" native-type="submit" :loading="busy">{{ register ? '创建账号' : '登录' }}</el-button>
        <RouterLink v-if="signup || register" class="text-link" :to="{ name: register ? 'login' : 'register', query: route.query }">
          {{ register ? '已有账号？登录' : '没有账号？注册' }}
        </RouterLink>
      </div>
    </form>
    </section>
    <div class="auth-media"><StudyPattern :index="5" /></div>
  </div>
</template>
