<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { ArrowLeft, Check, ChatLineSquare, CircleCheck, List, User } from '@element-plus/icons-vue'
import { formatDate, request, statuses } from '../api'
import { useSession } from '../session'

const route = useRoute()
const session = useSession()
const path = '/desks/' + route.params.id
const desk = ref(null)
const loading = ref(true)
const loadError = ref('')
const actionError = ref('')
const busy = ref(false)
const messages = ref([])
const draft = ref('')
const taskTitle = ref('')
const outcome = ref('')
const completion = ref(false)
const mobileTab = ref('discussion')
let pendingRefresh
let timer

const active = computed(() => desk.value?.status === 'active')
const stages = ['招募搭档', '讨论与任务', '记录成果']
const phase = computed(() => ['recruiting', 'active', 'completed'].indexOf(desk.value?.status))
const doneCount = computed(() => desk.value?.tasks?.filter(task => task.status === 'done').length ?? 0)
const allDone = computed(() => doneCount.value > 0 && doneCount.value === desk.value.tasks.length)
const outcomeParts = computed(() => (desk.value?.outcome || '').split(/(https?:\/\/[^\s<>"'，。！？；]+)/g))

function refresh() {
  pendingRefresh ??= loadDesk().finally(() => { pendingRefresh = undefined })
  return pendingRefresh
}

async function loadDesk() {
  loadError.value = ''
  try {
    desk.value = await request(path)
    if (!desk.value.joined) {
      messages.value = []
      return
    }
    let more
    do {
      more = await request(path + '/messages?after=' + (messages.value.at(-1)?.id ?? 0))
      messages.value.push(...more)
    } while (more.length === 100)
  } catch (failure) {
    if (failure.status === 401) session.expire()
    loadError.value = failure.message
  } finally {
    loading.value = false
  }
}

async function act(suffix, method = 'POST', body = {}, after) {
  if (busy.value) return
  busy.value = true
  actionError.value = ''
  try {
    await request(path + suffix, { method, body })
    after?.()
    await pendingRefresh
    await refresh()
  } catch (failure) {
    if (failure.status === 401) session.expire()
    actionError.value = failure.message
  } finally {
    busy.value = false
  }
}

function send() {
  return act('/messages', 'POST', { content: draft.value }, () => { draft.value = '' })
}

function addTask() {
  return act('/tasks', 'POST', { title: taskTitle.value }, () => { taskTitle.value = '' })
}

function finish() {
  return act('/status', 'PATCH', { status: 'completed', outcome: outcome.value }, () => { completion.value = false })
}

onMounted(() => {
  refresh()
  timer = setInterval(() => {
    if (document.visibilityState === 'visible' && !busy.value && desk.value?.status !== 'completed') refresh()
  }, 10000)
})
onUnmounted(() => clearInterval(timer))
watch(() => session.user?.id, (user, previous) => {
  if (previous && !user) {
    messages.value = []
    desk.value = null
    refresh()
  }
})
</script>

<template>
  <div class="page room-page">
    <RouterLink class="back" to="/"><ArrowLeft />返回发现</RouterLink>
    <div v-if="loading" class="empty" role="status">正在加载协作空间…</div>
    <div v-else-if="!desk" class="empty" role="alert">{{ loadError || '无法打开此空间。' }} <el-button @click="refresh">重试</el-button></div>
    <template v-else>
      <ol class="room-journey" aria-label="协作阶段">
        <li v-for="(stage, i) in stages" :key="stage"
          :aria-current="i === phase ? 'step' : undefined" :class="{ reached: i <= phase }">
          <span><Check v-if="i < phase" aria-label="已完成" /><template v-else>0{{ i + 1 }}</template></span>
          {{ stage }}
        </li>
      </ol>
      <header class="desk-hero panel">
        <div class="row card-top"><span class="subject">{{ desk.subject }}</span><span :class="['status', desk.status]">{{ statuses[desk.status] }}</span></div>
        <h1>{{ desk.title }}</h1>
        <p class="preserve">{{ desk.description }}</p>
        <div class="row hero-footer">
          <span>{{ desk.ownerName }} 发起 · {{ desk.memberCount }}/{{ desk.capacity }} 人</span>
          <div class="row hero-actions">
            <RouterLink v-if="!session.user && desk.status === 'recruiting' && desk.memberCount < desk.capacity" class="primary-button"
              :to="{ name: 'login', query: { redirect: route.path } }">登录后加入</RouterLink>
            <el-button v-else-if="session.user && !desk.joined && desk.status === 'recruiting'" type="primary"
              :disabled="desk.memberCount >= desk.capacity" :loading="busy" @click="act('/join')">
              {{ desk.memberCount >= desk.capacity ? '已满员' : '加入协作' }}
            </el-button>
            <el-button v-if="desk.joined && !desk.isOwner && desk.status === 'recruiting'" :loading="busy" @click="act('/leave')">退出空间</el-button>
            <el-button v-if="desk.isOwner && desk.status === 'recruiting'" type="primary" :disabled="desk.memberCount < 2"
              :loading="busy" @click="act('/status', 'PATCH', { status: 'active' })">开始协作</el-button>
            <el-button v-if="desk.isOwner && active" type="primary" :disabled="!allDone || busy" @click="completion = true">完成协作</el-button>
          </div>
        </div>
        <small v-if="desk.isOwner && desk.status === 'recruiting' && desk.memberCount < 2">至少两名成员可以开始。</small>
        <small v-if="desk.isOwner && active && !allDone">完成清单中的所有任务后，可以记录成果。</small>
      </header>

      <div v-if="actionError || loadError" class="error banner" role="alert">
        {{ actionError || loadError }}
        <RouterLink v-if="!session.user" class="text-link" :to="{ name: 'login', query: { redirect: route.path } }">重新登录</RouterLink>
      </div>

      <div v-if="!desk.joined" class="empty">
        <h2>{{ desk.status === 'recruiting' ? '加入后参与讨论和任务' : '这个空间已停止招募' }}</h2>
        <p>讨论、成员和任务仅对参与者开放。</p>
      </div>
      <template v-else>
        <section v-if="desk.status === 'completed'" class="panel outcome">
          <h2><CircleCheck />协作成果</h2>
          <p class="preserve"><template v-for="(part, index) in outcomeParts" :key="index"><a v-if="index % 2" class="text-link"
            :href="part" target="_blank" rel="noopener noreferrer">{{ part }}</a><template v-else>{{ part }}</template></template></p>
        </section>
        <div class="segments desk-tabs" aria-label="空间视图">
          <button type="button" :aria-pressed="mobileTab === 'discussion'" @click="mobileTab = 'discussion'">讨论</button>
          <button type="button" :aria-pressed="mobileTab === 'tasks'" @click="mobileTab = 'tasks'">任务和成员</button>
        </div>
        <div class="desk-layout">
          <section :class="['panel', 'discussion', { 'mobile-hidden': mobileTab !== 'discussion' }]">
            <div class="section-head"><h2><ChatLineSquare />讨论</h2><el-button size="small" @click="refresh">刷新</el-button></div>
            <div v-if="!messages.length" class="minor-empty">{{ active ? '还没有留言，来开启讨论。' : '目前没有留言。' }}</div>
            <ol v-else class="messages">
              <li v-for="message in messages" :key="message.id">
                <span class="avatar">{{ message.authorName.slice(0, 1) }}</span>
                <div><div class="message-meta"><strong>{{ message.authorName }}</strong><time :datetime="message.createdAt">{{ formatDate(message.createdAt) }}</time></div>
                  <p class="preserve">{{ message.content }}</p></div>
              </li>
            </ol>
            <form v-if="active" class="message-form" @submit.prevent="send">
              <el-input v-model="draft" type="textarea" :rows="3" aria-label="留言内容" placeholder="写一条留言…" maxlength="2000" show-word-limit required />
              <el-button type="primary" native-type="submit" :loading="busy" :disabled="!draft.trim()">发送留言</el-button>
            </form>
          </section>
          <div :class="['desk-side', { 'mobile-hidden': mobileTab !== 'tasks' }]">
            <section class="panel task-section">
              <div class="section-head"><h2><List />任务清单</h2><small>{{ doneCount }}/{{ desk.tasks.length }} 项完成</small></div>
              <progress v-if="desk.tasks.length" class="task-meter" :value="doneCount" :max="desk.tasks.length" aria-label="任务完成进度"></progress>
              <p v-if="!desk.tasks.length" class="minor-empty">{{ active ? '添加学习目标的第一个任务。' : '目前没有任务。' }}</p>
              <ul v-else class="task-list">
                <li v-for="task in desk.tasks" :key="task.id"><label :class="{ done: task.status === 'done' }">
                  <input type="checkbox" :checked="task.status === 'done'" :disabled="!active || busy"
                    @click.prevent="act('/tasks/' + task.id, 'PATCH', { status: task.status === 'done' ? 'todo' : 'done' })">
                  {{ task.title }}
                </label></li>
              </ul>
              <form v-if="active" class="row task-form" @submit.prevent="addTask">
                <el-input v-model="taskTitle" aria-label="任务标题" placeholder="添加任务…" maxlength="120" required />
                <el-button native-type="submit" :loading="busy" :disabled="!taskTitle.trim()">添加</el-button>
              </form>
            </section>
            <section class="panel member-section">
              <div class="section-head"><h2><User />成员</h2><small>{{ desk.memberCount }}/{{ desk.capacity }}</small></div>
              <ul class="members">
                <li v-for="person in desk.members" :key="person.id">
                  <span class="avatar">{{ person.name.slice(0, 1) }}</span><span>{{ person.name }}</span><small v-if="person.id === desk.ownerId">发起人</small>
                </li>
              </ul>
            </section>
          </div>
        </div>
      </template>
      <el-dialog v-model="completion" title="完成协作" width="min(520px, 94vw)">
        <form class="form" @submit.prevent="finish">
          <label>成果摘要<el-input v-model="outcome" type="textarea" :rows="5" placeholder="记录完成了什么，也可以贴上成果链接。" required maxlength="2000" show-word-limit /></label>
          <p v-if="actionError" class="error" role="alert">{{ actionError }}</p>
          <div class="row form-actions">
            <el-button type="primary" native-type="submit" :loading="busy" :disabled="!outcome.trim()">保存并结束</el-button>
            <el-button @click="completion = false">取消</el-button>
          </div>
        </form>
      </el-dialog>
    </template>
  </div>
</template>
