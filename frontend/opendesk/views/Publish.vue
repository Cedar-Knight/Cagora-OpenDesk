<script setup>
import { nextTick, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { request, subjects } from '../api'
import { useSession } from '../session'

const router = useRouter()
const session = useSession()
const authorId = session.user?.id
const savedDraft = session.publishDraft?.userId === authorId ? session.publishDraft?.fields : null
const form = reactive(savedDraft ? { ...savedDraft } : { title: '', subject: '', description: '', capacity: 4 })
const busy = ref(false)
const error = ref('')

const issues = ref({})
const summary = ref(null)

function validate() {
  const missing = {}
  if (!form.title.trim()) missing.title = '请填写学习需求标题'
  if (!form.subject) missing.subject = '请选择学科'
  if (!Number.isInteger(form.capacity) || form.capacity < 2 || form.capacity > 8) {
    missing.capacity = '请输入 2 到 8 之间的整数'
  }
  if (!form.description.trim()) missing.description = '请填写学习目标'
  issues.value = missing
  return !Object.keys(missing).length
}

function saveDraft() {
  if (authorId) session.publishDraft = { userId: authorId, fields: { ...form } }
}

async function publish() {
  error.value = ''
  if (!validate()) {
    await nextTick()
    summary.value?.focus()
    return
  }
  if (busy.value) return
  busy.value = true
  try {
    const { id } = await request('/desks', { method: 'POST', body: form })
    session.publishDraft = null
    await router.push({ name: 'desk', params: { id } })
  } catch (failure) {
    if (failure.status === 401) {
      saveDraft()
      session.expire()
    }
    error.value = failure.message
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div class="page publish-page">
    <RouterLink class="back" to="/">← 返回发现</RouterLink>
    <header class="page-title"><div>
      <h1>发布学习需求</h1>
      <p>说清楚想一起做什么，让同学知道如何加入。</p>
    </div></header>
    <div class="publish-layout">
    <form class="panel form" novalidate @submit.prevent="publish">
      <div v-if="Object.keys(issues).length" ref="summary" class="validation-summary" tabindex="-1" role="alert">
        <h2>请检查以下内容</h2>
        <a v-for="(message, field) in issues" :key="field" :href="'#publish-' + field">{{ message }}</a>
      </div>
      <label>标题<small class="field-hint" id="title-hint">例如：一起复习函数与导数</small>
          <span v-if="issues.title" class="error" id="title-error">{{ issues.title }}</span>
          <el-input v-model="form.title" id="publish-title" @update:model-value="delete issues.title"
            :aria-invalid="!!issues.title" :aria-describedby="issues.title ? 'title-error' : 'title-hint'" name="title" required maxlength="80" show-word-limit /></label>
      <div class="form-split">
        <label>学科
          <span v-if="issues.subject" class="error" id="subject-error">{{ issues.subject }}</span>
          <el-select v-model="form.subject" id="publish-subject" @update:model-value="delete issues.subject"
            :aria-invalid="!!issues.subject" :aria-describedby="issues.subject ? 'subject-error' : undefined" aria-label="学科" placeholder="请选择学科">
          <el-option v-for="item in subjects" :key="item" :label="item" :value="item" />
        </el-select></label>
        <label>人数上限（含发起人）
          <span v-if="issues.capacity" class="error" id="capacity-error">{{ issues.capacity }}</span>
          <el-input-number v-model="form.capacity" id="publish-capacity" @update:model-value="delete issues.capacity"
            :aria-invalid="!!issues.capacity" :aria-describedby="issues.capacity ? 'capacity-error' : undefined" aria-label="人数上限" :min="2" :max="8" :step="1" step-strictly /></label>
      </div>
      <label>学习目标<small class="field-hint" id="description-hint">写下想取得的成果、时间安排或适合的同学。</small>
          <span v-if="issues.description" class="error" id="description-error">{{ issues.description }}</span>
          <el-input v-model="form.description" id="publish-description" @update:model-value="delete issues.description"
            :aria-invalid="!!issues.description" :aria-describedby="issues.description ? 'description-error' : 'description-hint'" name="description" type="textarea" :rows="5"
        required maxlength="1000" show-word-limit /></label>
      <p v-if="error" class="error" role="alert">{{ error }}</p>
      <div class="row form-actions">
        <el-button type="primary" native-type="submit" :loading="busy">发布并进入空间</el-button>
        <RouterLink v-if="!session.ready" class="text-link" :to="{ name: 'login', query: { redirect: '/new' } }" @click="saveDraft">重新登录</RouterLink>
      </div>
    </form>
    <aside class="publish-guide" aria-labelledby="publish-guide-title">
      <p class="eyebrow">一个好的开始</p>
      <h2 id="publish-guide-title">小一点的目标，<br>更容易一起完成。</h2>
      <ol><li><strong>说清楚做什么</strong><p>「整理三道导数题」比「一起学数学」更具体。</p></li><li><strong>约好怎么合作</strong><p>写下大致时间，以及想如何讨论或分工。</p></li><li><strong>想好留下什么</strong><p>一页笔记、一个小作品，或一份复习清单。</p></li></ol>
      <p class="guide-note">发布后，你可以在空间中招募搭档、讨论和管理任务。</p>
    </aside>
    </div>
  </div>
</template>
