<script setup>
import { Delete } from '@element-plus/icons-vue'
import { ref, reactive, onMounted } from 'vue'
import { useUserStore } from '../stores/user'
import { usePostStore } from '../stores/post'
import { useProductStore } from '../stores/product'
import { ElMessage, ElMessageBox } from 'element-plus'

const userStore = useUserStore()
const postStore = usePostStore()
const productStore = useProductStore()

const loading = ref(false)
const userPosts = ref([])
const userProducts = ref([])

const profileForm = reactive({
  username: userStore.user?.username || '',
  email: userStore.user?.email || '',
  bio: userStore.user?.bio || ''
})

const rules = {
  username: [
    { required: true, message: 'Please enter username', trigger: 'blur' },
    { min: 3, max: 20, message: 'Username should be 3-20 characters', trigger: 'blur' }
  ],
  email: [
    { required: true, message: 'Please enter email', trigger: 'blur' },
    { type: 'email', message: 'Please enter a valid email format', trigger: 'blur' }
  ]
}

const formRef = ref(null)

onMounted(async () => {
  if (!userStore.isAuthenticated) return
  
  loading.value = true
  try {
    // Get user's posts and products
    await Promise.all([
      postStore.fetchPosts(),
      productStore.fetchProducts()
    ])
    
    // Filter current user's posts and products
    userPosts.value = postStore.allPosts.filter(post => post.userId === userStore.userId)
    userProducts.value = productStore.allProducts.filter(product => product.userId === userStore.userId)
  } catch (error) {
    ElMessage.error(error.message || 'Failed to load data')
    console.error(error)
  } finally {
    loading.value = false
  }
})

const updateProfile = async () => {
  if (!formRef.value) return
  
  const valid = await formRef.value.validate().catch(() => false)
  if (valid && !loading.value) {
      loading.value = true
      try {
        const result = await userStore.updateProfile(profileForm)
        if (result) {
          ElMessage.success('Profile updated successfully')
        } else {
          ElMessage.error(userStore.error || 'Update failed')
        }
      } catch (error) {
        ElMessage.error(error.message || 'Update failed')
      } finally {
        loading.value = false
      }
    }
}

const deletePost = async (postId) => {
  try {
    await ElMessageBox.confirm('Are you sure you want to delete this post?', 'Confirmation', {
      confirmButtonText: 'Confirm',
      cancelButtonText: 'Cancel',
      type: 'warning'
    })
    
    const result = await postStore.deletePost(postId)
    if (result) {
      ElMessage.success('Post deleted successfully')
      // Update list
      userPosts.value = userPosts.value.filter(post => post.id !== postId)
    } else {
      ElMessage.error(postStore.error || 'Delete failed')
    }
  } catch (error) {
    if (error !== 'cancel' && error !== 'close') {
      ElMessage.error(error.message || 'Delete failed')
    }
  }
}

const deleteProduct = async (productId) => {
  try {
    await ElMessageBox.confirm('Are you sure you want to delete this product?', 'Confirmation', {
      confirmButtonText: 'Confirm',
      cancelButtonText: 'Cancel',
      type: 'warning'
    })
    
    const result = await productStore.deleteProduct(productId)
    if (result) {
      ElMessage.success('Product deleted successfully')
      // Update list
      userProducts.value = userProducts.value.filter(product => product.id !== productId)
    } else {
      ElMessage.error(productStore.error || 'Delete failed')
    }
  } catch (error) {
    if (error !== 'cancel' && error !== 'close') {
      ElMessage.error(error.message || 'Delete failed')
    }
  }
}
</script>

<template>
  <div class="profile-container">
    <el-row :gutter="20">
      <el-col :xs="24" :md="8">
        <el-card class="profile-card">
          <template #header>
            <div class="card-header">
              <h2>Profile</h2>
            </div>
          </template>
          
          <el-form
            ref="formRef"
            :model="profileForm"
            :rules="rules"
            label-position="top"
          >
            <el-form-item label="Username" prop="username">
              <el-input v-model="profileForm.username" />
            </el-form-item>
            
            <el-form-item label="Email" prop="email">
              <el-input v-model="profileForm.email" />
            </el-form-item>
            
            <el-form-item label="Bio">
              <el-input 
                v-model="profileForm.bio" 
                type="textarea" 
                :rows="4" 
                placeholder="Introduce yourself"
              />
            </el-form-item>
            
            <el-form-item>
              <el-button 
                type="primary" 
                :loading="loading" 
                @click="updateProfile"
                style="width: 100%"
              >
                Save Changes
              </el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </el-col>
      
      <el-col :xs="24" :md="16">
        <el-tabs>
          <el-tab-pane label="My Posts">
            <el-skeleton :rows="3" animated v-if="loading" />
            
            <div v-else-if="userPosts.length === 0" class="empty-state">
              <el-empty description="No posts yet" />
            </div>
            
            <div v-else class="user-posts">
              <el-card v-for="post in userPosts" :key="post.id" class="post-item" shadow="hover">
                <div class="post-header">
                  <h3 class="post-title">
                    <router-link :to="`/post/${post.id}`">{{ post.title }}</router-link>
                  </h3>
                  <div class="post-actions">
                    <el-button 
                      type="danger" 
                      size="small" 
                      @click="deletePost(post.id)"
                      :icon="Delete"
                      aria-label="Delete"
                  circle
                    />
                  </div>
                </div>
                <div class="post-content">{{ post.content.substring(0, 100) }}{{ post.content.length > 100 ? '...' : '' }}</div>
                <div class="post-footer">
                  <span class="post-time">{{ new Date(post.createdAt).toLocaleString() }}</span>
                  <span class="post-stats">
                    <el-icon><el-icon-pointer /></el-icon> {{ post.likes }} Likes | 
                    <el-icon><el-icon-chat-dot-round /></el-icon> {{ post.comments?.length || 0 }} Comments
                  </span>
                </div>
              </el-card>
            </div>
          </el-tab-pane>
          
          <el-tab-pane label="My Products">
            <el-skeleton :rows="3" animated v-if="loading" />
            
            <div v-else-if="userProducts.length === 0" class="empty-state">
              <el-empty description="No products yet" />
            </div>
            
            <div v-else class="user-products">
              <el-card v-for="product in userProducts" :key="product.id" class="product-item" shadow="hover">
                <div class="product-header">
                  <h3 class="product-title">
                    <router-link :to="`/product/${product.id}`">{{ product.name }}</router-link>
                  </h3>
                  <div class="product-actions">
                    <el-button 
                      type="danger" 
                      size="small" 
                      @click="deleteProduct(product.id)"
                      :icon="Delete"
                      circle
                    />
                  </div>
                </div>
                <div class="product-price">¥{{ product.price }}</div>
                <div class="product-description">{{ product.description.substring(0, 100) }}{{ product.description.length > 100 ? '...' : '' }}</div>
                <div class="product-footer">
                  <span class="product-time">{{ new Date(product.createdAt).toLocaleString() }}</span>
                  <span class="product-stats">
                    <el-icon><el-icon-star-filled /></el-icon> {{ product.reviews?.length || 0 }} Reviews
                  </span>
                </div>
              </el-card>
            </div>
          </el-tab-pane>
        </el-tabs>
      </el-col>
    </el-row>
  </div>
</template>

<style scoped>
.profile-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.profile-card {
  margin-bottom: 20px;
}

.card-header {
  text-align: center;
}

.card-header h2 {
  margin: 0;
  font-size: 1.5rem;
  color: var(--el-color-primary);
}

.empty-state {
  padding: 40px 0;
}

.user-posts, .user-products {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.post-item, .product-item {
  margin-bottom: 15px;
}

.post-header, .product-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.post-title, .product-title {
  margin: 0;
  font-size: 1.2rem;
}

.post-title a, .product-title a {
  color: var(--el-text-color-primary);
  text-decoration: none;
}

.post-title a:hover, .product-title a:hover {
  color: var(--el-color-primary);
}

.post-content, .product-description {
  margin-bottom: 15px;
  color: var(--el-text-color-regular);
}

.product-price {
  font-size: 1.2rem;
  color: #f56c6c;
  font-weight: bold;
  margin-bottom: 10px;
}

.post-footer, .product-footer {
  display: flex;
  justify-content: space-between;
  color: var(--el-text-color-secondary);
  font-size: 0.9rem;
}
</style>
