<script setup>
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { request, statuses } from '../api'
import { useSession } from '../session'
import { draw } from '../theme.mjs'

const session = useSession()
const rooms = ref([])
const error = ref('')
const busy = ref(true)
const entries = Object.entries(statuses).sort(([a], [b]) =>
  draw('profile/' + a, 0, 65535) - draw('profile/' + b, 0, 65535))
const owned = computed(() => rooms.value.filter(room => room.ownerId === session.user?.id).length)
async function load() {
  busy.value = true
  error.value = ''
  try {
    rooms.value = await request('/me/desks')
  } catch (e) {
    error.value = e.message
  } finally {
    busy.value = false
  }
}
onMounted(load)
</script>

<template>
  <div v-if="session.user" class="page profile-page">
    <RouterLink class="back" to="/mine">← 我的协作</RouterLink>
    <header class="panel page-title">
      <span class="avatar" aria-hidden="true">{{ session.user.name.slice(0, 1) }}</span>
      <div><p>我的档案</p><h1>{{ session.user.name }}</h1></div>
    </header>
    <div v-if="busy" class="empty" role="status">正在读取协作记录…</div>
    <div v-else-if="error" class="empty" role="alert">{{ error }} <el-button @click="load">重试</el-button></div>
    <section v-else class="panel">
      <h2>协作记录</h2>
      <p>发起 {{ owned }} 个 · 参与他人发起的 {{ rooms.length - owned }} 个</p>
      <div class="profile-stats">
        <RouterLink v-for="[key, label] in entries" :key="key" :to="{ name: 'mine', query: { status: key } }">
          {{ label }}<strong>{{ rooms.filter(room => room.status === key).length }}</strong>
        </RouterLink>
      </div>
      <RouterLink class="primary-button" to="/new">发布需求</RouterLink>
    </section>
  </div>
</template>
