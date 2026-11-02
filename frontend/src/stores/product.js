import { defineStore } from 'pinia'
import api from '../utils/axios'
import { useUserStore } from './user'
export const useProductStore = defineStore('product', {
  state: () => ({ products: [], loading: false, error: null }),
  getters: {
    allProducts: state => [...state.products].sort((a,b) => new Date(b.createdAt)-new Date(a.createdAt)),
    getProductById: state => id => state.products.find(product => String(product.id) === String(id))
  },
  actions: {
    accept(product) {
      const index = this.products.findIndex(p => p.id === product.id)
      if (index < 0) this.products.push(product)
      else this.products[index] = product
      return product
    },
    async fetchProducts() {
      this.loading = true; this.error = null
      try { this.products = (await api.get('/commodity/browse')).data; return this.products }
      catch (error) { this.error = error.message; throw error }
      finally { this.loading = false }
    },
    async fetchProduct(id) { return this.accept((await api.get(`/commodity/${id}`)).data) },
    async mutate(action, fallback = null) {
      if (this.loading) return fallback
      this.loading = true; this.error = null
      try { return await action() }
      catch (error) { this.error = error.message; return fallback }
      finally { this.loading = false }
    },
    createProduct(data) { return this.mutate(async () => this.accept((await api.post('/commodity/create',data)).data)) },
    updateProduct(id,data) { return this.mutate(async () => this.accept((await api.put(`/commodity/update/${id}`,data)).data)) },
    reviewProduct(id,data) { return this.mutate(async () => {
      const review = (await api.post(`/commodity/${id}/comment/create`,data)).data
      await this.fetchProduct(id); return review
    }) },
    deleteReview(id,reviewId) { return this.mutate(async () => {
      await api.delete(`/comment/delete/${reviewId}`); await this.fetchProduct(id); return true
    },false) },
    deleteProduct(id) { return this.mutate(async () => {
      await api.delete(`/commodity/delete/${id}`)
      this.products = this.products.filter(p => String(p.id) !== String(id)); return true
    },false) },
    purchaseProduct(id) { return this.mutate(async () => {
      this.accept((await api.post(`/commodity/${id}/purchase`)).data)
      await useUserStore().restoreSession(true); return true
    },false) }
  }
})
