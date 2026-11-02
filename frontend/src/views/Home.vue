<script setup>
import { ref, computed, onMounted } from 'vue'
import { usePostStore } from '../stores/post'
import { useProductStore } from '../stores/product'
import { useUserStore } from '../stores/user'
import { ElMessage } from 'element-plus'

const postStore = usePostStore()
const productStore = useProductStore()
const userStore = useUserStore()

const posts = computed(() => postStore.allPosts)
const products = computed(() => productStore.allProducts)
const loading = ref(true)

onMounted(async () => {
  try {
    loading.value = true
    // Load posts and products data in parallel
    await Promise.all([
      postStore.fetchPosts(),
      productStore.fetchProducts()
    ])
    

  } catch (error) {
    ElMessage.error(error.message || 'Failed to load data')
    console.error(error)
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="home-container">
    <el-row :gutter="20">
      <el-col :span="24">
        <div class="welcome-section">
          <h1>Welcome to Cagora</h1>
          <p>Social E-commerce Platform - Share, Communicate, Shop</p>
        </div>
      </el-col>
    </el-row>
    
    <el-row :gutter="20">
      <el-col :span="24">
        <div class="section-header">
          <h2>Latest Posts</h2>
          <router-link to="/create-post" v-if="userStore.isAuthenticated">
            <el-button type="primary" size="small">Create Post</el-button>
          </router-link>
        </div>
        
        <el-skeleton :rows="3" animated v-if="loading" />
        
        <div v-else-if="posts.length === 0" class="empty-state">
          <el-empty description="No posts yet" />
        </div>
        
        <div v-else class="posts-container">
          <el-card v-for="post in posts" :key="post.id" class="post-card" shadow="hover">
            <div class="post-header">
              <span class="username">{{ post.username }}</span>
              <span class="time">{{ new Date(post.createdAt).toLocaleString() }}</span>
            </div>
            <div class="post-title">
              <router-link :to="`/post/${post.id}`">{{ post.title }}</router-link>
            </div>
            <div class="post-content">{{ post.content.substring(0, 100) }}{{ post.content.length > 100 ? '...' : '' }}</div>
            <div class="post-footer">
              <span>
                <el-icon><el-icon-pointer /></el-icon> {{ post.likes }} Likes
              </span>
              <span>
                <el-icon><el-icon-chat-dot-round /></el-icon> {{ post.comments?.length || 0 }} Comments
              </span>
            </div>
          </el-card>
          

        </div>
      </el-col>
    </el-row>
    
    <el-divider />
    
    <el-row :gutter="20">
      <el-col :span="24">
        <div class="section-header">
          <h2>Popular Products</h2>
          <router-link to="/create-product" v-if="userStore.isAuthenticated">
            <el-button type="primary" size="small">List Product</el-button>
          </router-link>
        </div>
        
        <el-skeleton :rows="3" animated v-if="loading" />
        
        <div v-else-if="products.length === 0" class="empty-state">
          <el-empty description="No products yet" />
        </div>
        
        <div v-else class="products-container">
          <el-card v-for="product in products" :key="product.id" class="product-card" shadow="hover">
            <div class="product-image" v-if="product.imageUrl">
              <img :src="product.imageUrl" :alt="product.name">
            </div>
            <div class="product-image placeholder" v-else>
              <el-icon><el-icon-picture /></el-icon>
            </div>
            <div class="product-info">
              <div class="product-title">
                <router-link :to="`/product/${product.id}`">{{ product.name }}</router-link>
              </div>
              <div class="product-price">¥{{ product.price }}</div>
              <div class="product-description">{{ product.description.substring(0, 50) }}{{ product.description.length > 50 ? '...' : '' }}</div>
              <div class="product-footer">
                <span class="seller">Seller: {{ product.username }}</span>
                <span class="reviews">{{ product.reviews?.length || 0 }} Reviews</span>
              </div>
            </div>
          </el-card>
          

        </div>
      </el-col>
    </el-row>
  </div>
</template>

<style scoped>
.home-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.welcome-section {
  text-align: center;
  margin-bottom: 40px;
}

.welcome-section h1 {
  font-size: 2.5rem;
  margin-bottom: 10px;
  color: var(--el-color-primary);
}

.welcome-section p {
  font-size: 1.2rem;
  color: var(--el-text-color-secondary);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.section-header h2 {
  margin: 0;
  font-size: 1.5rem;
}

.posts-container, .products-container {
  display: grid;
  gap: 20px;
  margin-bottom: 30px;
}

.posts-container {
  grid-template-columns: 1fr;
}

.products-container {
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
}

.post-card, .product-card {
  transition: transform 0.3s;
}

.post-card:hover, .product-card:hover {
  transform: translateY(-5px);
}

.post-header, .post-footer {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
  color: var(--el-text-color-secondary);
  font-size: 0.9rem;
}

.post-title {
  font-size: 1.2rem;
  font-weight: bold;
  margin-bottom: 10px;
}

.post-title a {
  color: var(--el-text-color-primary);
  text-decoration: none;
}

.post-title a:hover {
  color: var(--el-color-primary);
}

.post-content {
  margin-bottom: 15px;
  color: var(--el-text-color-regular);
}

.product-image {
  height: 200px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 15px;
  background-color: var(--el-fill-color-lighter);
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.product-image.placeholder {
  font-size: 3rem;
  color: var(--el-text-color-placeholder);
}

.product-title {
  font-size: 1.1rem;
  font-weight: bold;
  margin-bottom: 10px;
}

.product-title a {
  color: var(--el-text-color-primary);
  text-decoration: none;
}

.product-title a:hover {
  color: var(--el-color-primary);
}

.product-price {
  font-size: 1.2rem;
  color: #f56c6c;
  font-weight: bold;
  margin-bottom: 10px;
}

.product-description {
  margin-bottom: 15px;
  color: var(--el-text-color-regular);
}

.product-footer {
  display: flex;
  justify-content: space-between;
  color: var(--el-text-color-secondary);
  font-size: 0.9rem;
}

.view-more {
  text-align: center;
  margin-top: 20px;
}

.view-more a {
  color: var(--el-color-primary);
  text-decoration: none;
}

.empty-state {
  padding: 40px 0;
}
</style>
