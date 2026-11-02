import { defineStore } from 'pinia'
import api from '../utils/axios'
export const usePostStore = defineStore('post', {
  state: () => ({ posts: [], loading: false, error: null }),
  getters: {
    allPosts: state => [...state.posts].sort((a,b) => new Date(b.createdAt)-new Date(a.createdAt)),
    getPostById: state => id => state.posts.find(post => String(post.id) === String(id))
  },
  actions: {
    accept(post) {
      const index = this.posts.findIndex(p => p.id === post.id)
      if (index < 0) this.posts.push(post)
      else this.posts[index] = post
      return post
    },
    async fetchPosts() {
      this.loading = true; this.error = null
      try { this.posts = (await api.get('/post/browse')).data; return this.posts }
      catch (error) { this.error = error.message; throw error }
      finally { this.loading = false }
    },
    async fetchPost(id) { return this.accept((await api.get(`/post/${id}`)).data) },
    async mutate(action, fallback = null) {
      if (this.loading) return fallback
      this.loading = true; this.error = null
      try { return await action() }
      catch (error) { this.error = error.message; return fallback }
      finally { this.loading = false }
    },
    createPost(data) { return this.mutate(async () => this.accept((await api.post('/post/publish',data)).data)) },
    updatePost(id,data) { return this.mutate(async () => this.accept((await api.put(`/post/update/${id}`,data)).data)) },
    likePost(id) { return this.mutate(async () => { this.accept((await api.post(`/post/${id}/like`)).data); return true },false) },
    commentPost(id,data) { return this.mutate(async () => {
      const comment = (await api.post(`/post/${id}/comment/create`,data)).data
      await this.fetchPost(id); return comment
    }) },
    deleteComment(id,commentId) { return this.mutate(async () => {
      await api.delete(`/comment/delete/${commentId}`); await this.fetchPost(id); return true
    },false) },
    deletePost(id) { return this.mutate(async () => {
      await api.delete(`/post/delete/${id}`)
      this.posts = this.posts.filter(p => String(p.id) !== String(id)); return true
    },false) }
  }
})
