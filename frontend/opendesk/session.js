import { ref } from 'vue'
import { defineStore } from 'pinia'
import { request } from './api'

export const useSession = defineStore('opendesk-session', () => {
  const user = ref(null)
  const ready = ref(false)
  const publishDraft = ref(null)
  let pending

  async function restore() {
    if (ready.value) return
    pending ??= request('/auth/get-session')
      .then(data => { user.value = data?.user ?? null; ready.value = true })
      .catch(() => { user.value = null })
      .finally(() => { pending = undefined })
    return pending
  }

  async function authenticate(kind, form) {
    const data = await request('/auth/' + kind + '/email', { method: 'POST', body: form })
    if (publishDraft.value?.userId !== data.user.id) publishDraft.value = null
    user.value = data.user
    ready.value = true
  }

  async function logout() {
    await request('/auth/sign-out', { method: 'POST', body: {} })
    publishDraft.value = null
    user.value = null
    ready.value = true
  }

  function expire() {
    user.value = null
    ready.value = false
  }

  return { user, ready, publishDraft, restore, authenticate, logout, expire }
})
