import { defineStore } from 'pinia'
import api, { userLogin, userRegister, updateUserProfile } from '../utils/axios'

let restoring
export const useUserStore = defineStore('user', {
  state: () => ({ user: null, loading: false, error: null, initialized: false }),
  getters: {
    isAuthenticated: state => !!state.user,
    userId: state => state.user?.id ?? null,
    username: state => state.user?.username || ''
  },
  actions: {
    async restoreSession(force = false) {
      if (this.initialized && !force) return this.isAuthenticated
      if (restoring) return restoring
      restoring = (async () => {
        try { this.user = (await api.get('/user/me')).data; this.error = null }
        catch (error) { this.user = null; this.error = error.status === 401 ? null : error.message }
        finally { this.initialized = true }
        return this.isAuthenticated
      })()
      try { return await restoring } finally { restoring = null }
    },
    async authenticate(request) {
      if (this.loading) return false
      this.loading = true; this.error = null
      try { this.user = (await request()).data; this.initialized = true; return true }
      catch (error) { this.error = error.message; return false }
      finally { this.loading = false }
    },
    async login(username, password) {
      this.user = null
      return this.authenticate(() => userLogin({ username: username.trim(), password }))
    },
    async register(data) { return this.authenticate(() => userRegister(data)) },
    async updateProfile(data) {
      if (!this.user) { this.error = 'Please login first'; return false }
      return this.authenticate(() => updateUserProfile(this.user.id, data))
    },
    async logout() {
      try { await api.post('/user/logout'); this.user = null; this.error = null; return true }
      catch (error) { this.error = error.message; return false }
    }
  }
})
