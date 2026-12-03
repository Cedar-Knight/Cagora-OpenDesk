<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowDown, Plus, Search } from '@element-plus/icons-vue'
import { request, subjects, statuses } from '../api'
import { useSession } from '../session'
import DiscoveryCard from '../components/DiscoveryCard.vue'
import DeskCard from '../components/DeskCard.vue'
import OpeningHero from '../components/OpeningHero.vue'

const session = useSession()
const router = useRouter()
const mine = useRoute().name === 'mine'
const defaultStatus = mine ? '' : 'recruiting'
const desks = ref([])
const q = ref('')
const subject = ref('')
const initialStatus = useRoute().query.status
const status = ref(mine && Object.hasOwn(statuses, initialStatus) ? initialStatus : defaultStatus)
const group = ref('all')
const error = ref('')
const loading = ref(true)
const page = ref(1)
const hasNext = ref(false)
const resultsHeading = ref(null)
const hasFilters = computed(() => !!(q.value || subject.value || status.value !== defaultStatus || group.value !== 'all'))
let latest = 0

// Primer CounterLabel: counts and cards share the same status filter.
const groups = computed(() => {
  const all = desks.value.filter(desk => !status.value || desk.status === status.value)
  const owner = []
  const member = []
  for (const desk of all) {
    const target = desk.ownerId === session.user?.id ? owner : member
    target.push(desk)
  }
  return { all, owner, member }
})
const visible = computed(() => mine ? groups.value[group.value] : desks.value)

async function load(reset = false) {
  if (reset) page.value = 1
  const attempt = ++latest
  loading.value = true
  error.value = ''
  try {
    const query = new URLSearchParams({ q: q.value, subject: subject.value, status: status.value, page: page.value })
    const data = await request(mine ? '/me/desks' : '/desks?' + query)
    if (attempt !== latest) return
    desks.value = mine ? data : data.items
    hasNext.value = !mine && data.hasNext
  } catch (failure) {
    if (attempt !== latest) return
    if (failure.status === 401) {
      session.expire()
      await router.replace({ name: 'login', query: { redirect: '/mine' } })
    }
    error.value = failure.message
  } finally {
    if (attempt === latest) loading.value = false
  }
}

function move(offset) {
  page.value += offset
  load()
  focusResults()
}

function focusResults() {
  resultsHeading.value?.focus({ preventScroll: true })
  resultsHeading.value?.scrollIntoView({ block: 'start' })
}

function pickSubject(value) {
  subject.value = value
  load(true)
  focusResults()
}

function clearFilters() {
  q.value = ''
  subject.value = ''
  status.value = defaultStatus
  group.value = 'all'
  if (!mine) load(true)
}

onMounted(() => load())
</script>

<template>
  <div class="page" :class="{ 'discover-page': !mine }">
    <OpeningHero v-if="!mine" @explore="focusResults" />

    <div v-if="!mine" class="how-it-works" aria-label="协作流程">
      <span><b>01</b> 找到共同目标</span><span><b>02</b> 讨论与分工</span><span><b>03</b> 留下一份成果</span>
    </div>

    <header v-else class="page-title workspace-title">
      <div>
        <h1>我的协作</h1>
        <p>查看你发起或参与的协作。</p>
      </div>
      <RouterLink class="primary-button" to="/new"><Plus />发布需求</RouterLink>
    </header>

    <section class="discovery-results" :aria-labelledby="mine ? undefined : 'results-heading'" :aria-label="mine ? '我的协作列表' : undefined">
      <div v-if="!mine" class="results-title">
        <h2 id="results-heading" ref="resultsHeading" tabindex="-1">找一个一起出发的人<span class="result-count" v-if="!loading && !error" aria-live="polite">{{ visible.length }} 个{{ hasNext ? '以上' : '' }}空间</span></h2>
        <p>{{ hasFilters ? '按条件浏览学习需求' : '看看同学们在招募什么搭档' }}</p>
      </div>
    <div class="filters">
      <form v-if="!mine" class="search" role="search" @submit.prevent="load(true)">
        <el-input v-model="q" placeholder="搜索学习需求" aria-label="搜索学习需求" clearable @clear="load(true)">
          <template #prefix><Search /></template>
        </el-input>
        <el-button native-type="submit">搜索</el-button>
      </form>
      <div v-else class="segments" aria-label="参与方式">
        <button v-for="[value, label] in [['all', '全部'], ['owner', '我发起的'], ['member', '我参与的']]"
          :key="value" type="button" :aria-pressed="group === value" @click="group = value">
          {{ label }} <span v-if="!loading && !error" class="group-count">{{ groups[value].length }}</span>
        </button>
      </div>
      <el-select v-model="status" aria-label="状态" placeholder="全部状态" @change="!mine && load(true)">
        <el-option label="全部状态" value="" />
        <el-option v-for="(label, id) in statuses" :key="id" :label="label" :value="id" />
      </el-select>
      <button v-if="hasFilters" type="button" class="text-button" @click="clearFilters">重置筛选</button>
    </div>
    <div v-if="!mine" class="subject-filters" aria-label="学科筛选">
      <button v-for="item in ['', ...subjects]" :key="item" type="button" :aria-pressed="subject === item"
        @click="subject = item; load(true)">{{ item || '全部学科' }}</button>
    </div>

    <div v-if="loading" class="empty" role="status">正在加载协作空间…</div>
    <div v-else-if="error" class="empty" role="alert">{{ error }} <el-button @click="load()">重试</el-button></div>
    <div v-else-if="!visible.length" class="empty">
      <h2>这里暂时没有协作空间</h2>
      <p>{{ mine ? '发起一个需求，或加入你感兴趣的空间。' : '试试调整筛选，或者自己发起一个需求。' }}</p>
      <el-button v-if="hasFilters" @click="clearFilters">重置筛选</el-button>
      <RouterLink v-else class="text-link" :to="mine ? '/' : '/new'">{{ mine ? '发现协作' : '发布需求' }}</RouterLink>
    </div>
    <div v-else class="desk-list"><component :is="mine ? DeskCard : DiscoveryCard" v-for="desk in visible" :key="desk.id" :desk="desk" /></div>
    <nav v-if="!mine && (hasNext || page > 1)" class="pagination" aria-label="结果分页">
      <el-button :disabled="loading || page === 1" @click="move(-1)">上一页</el-button>
      <span>第 {{ page }} 页</span>
      <el-button :disabled="loading || !hasNext" @click="move(1)">下一页</el-button>
    </nav>
    </section>
  </div>
</template>
