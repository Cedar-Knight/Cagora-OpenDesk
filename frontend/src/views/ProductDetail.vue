<script setup>
import { Delete } from '@element-plus/icons-vue'
import { ref, watch, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useProductStore } from '../stores/product'
import { useUserStore } from '../stores/user'
import { ElMessage, ElMessageBox } from 'element-plus'

const route = useRoute()
const router = useRouter()
const productStore = useProductStore()
const userStore = useUserStore()

let productId = route.params.id
const product = ref(null)
const loading = ref(true)
const reviewContent = ref('')
const rating = ref(5)
// 固定购买数量为1
const purchaseQuantity = ref(1)
const purchaseDialogVisible = ref(false)

// Reload when a different detail ID is opened.
watch(() => route.params.id, async id => {
  productId = id
  loading.value = true
  product.value = null
  try {
    const result = await productStore.fetchProduct(id)
    if (String(route.params.id) === String(id)) product.value = result
  } catch (error) {
    ElMessage.error(error.message || 'Failed to load details')
  } finally {
    if (String(route.params.id) === String(id)) loading.value = false
  }
}, { immediate: true })

// Add review
const addReview = async () => {
  if (!userStore.isAuthenticated) {
    ElMessage.warning('Please login first')
    router.push('/login')
    return
  }
  
  if (loading.value) return
  if (!reviewContent.value.trim()) {
    ElMessage.warning('Review content cannot be empty')
    return
  }
  
  loading.value = true
  try {
    const result = await productStore.reviewProduct(productId, { 
      content: reviewContent.value,
      rating: rating.value
    })
    if (result) {
      ElMessage.success('Review added successfully')
      reviewContent.value = ''
      rating.value = 5
      // Update product data
      product.value = productStore.getProductById(productId)
    } else {
      ElMessage.error(productStore.error || 'Failed to add review')
    }
  } catch (error) {
    ElMessage.error(error.message || 'Failed to add review')
  } finally {
    loading.value = false
  }
}

// Delete review
const deleteReview = async (reviewId) => {
  try {
    await ElMessageBox.confirm('Are you sure you want to delete this review?', 'Confirmation', {
      confirmButtonText: 'Confirm',
      cancelButtonText: 'Cancel',
      type: 'warning'
    })
    
    const result = await productStore.deleteReview(productId, reviewId)
    if (result) {
      ElMessage.success('Review deleted successfully')
      // Update product data
      product.value = productStore.getProductById(productId)
    } else {
      ElMessage.error(productStore.error || 'Delete failed')
    }
  } catch (error) {
    if (error !== 'cancel' && error !== 'close') {
      ElMessage.error(error.message || 'Delete failed')
    }
  }
}

// Calculate average rating
const averageRating = (reviews) => {
  if (!reviews || reviews.length === 0) return 0
  const sum = reviews.reduce((total, review) => total + review.rating, 0)
  return Number((sum / reviews.length).toFixed(1))
}

// Computed property: product's average rating
const productRating = computed(() => {
  if (!product.value || !product.value.reviews) return 0
  return averageRating(product.value.reviews)
})

// Open purchase dialog
const openPurchaseDialog = () => {
  if (!userStore.isAuthenticated) {
    ElMessage.warning('Please login first')
    router.push('/login')
    return
  }
  
  if (product.value.userId === userStore.userId) {
    ElMessage.warning('You cannot purchase your own product')
    return
  }
  
  // 固定购买数量为1
  purchaseQuantity.value = 1
  purchaseDialogVisible.value = true
}

// Purchase product
const purchaseProduct = async () => {
  if (loading.value) return
  // 检查库存
  if (product.value.stock < 1) {
    ElMessage.warning('Product is out of stock')
    return
  }
  
  try {
    await ElMessageBox.confirm(
      'Are you sure you want to purchase this product?',
      'Confirm Purchase',
      {
        confirmButtonText: 'Confirm',
        cancelButtonText: 'Cancel',
        type: 'info'
      }
    )
    
    loading.value = true
    
    const result = await productStore.purchaseProduct(productId)
    
    if (result) {
      ElMessage.success('Purchase successful!')
      purchaseDialogVisible.value = false
      product.value = productStore.getProductById(productId)
    } else {
      ElMessage.error(productStore.error || 'Purchase failed')
    }
  } catch (error) {
    if (error !== 'cancel' && error !== 'close') {
      ElMessage.error(error.message || 'Purchase failed')
    }
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="product-detail-container">
    <el-card v-if="loading">
      <el-skeleton :rows="10" animated />
    </el-card>
    
    <div v-else-if="!product" class="not-found">
      <el-empty description="Product does not exist" />
      <el-button type="primary" @click="router.push('/')">
        Back to Home
      </el-button>
    </div>
    
    <template v-else>
      <el-card class="product-card">
        <div class="product-header">
          <h1 class="product-title">{{ product.name }}</h1>
          <div class="product-meta">
            <span class="product-seller">Seller: {{ product.username }}</span>
            <span class="product-time">Posted on: {{ new Date(product.createdAt).toLocaleString() }}</span>
          </div>
        </div>
        
        <div class="product-price">¥{{ product.price }}</div>
        
        <div class="product-stock">Stock: {{ product.stock || 0 }}</div>
        
        <div class="product-rating">
          <el-rate 
            :model-value="productRating" 
            disabled 
            show-score 
            text-color="#ff9900"
            score-template="{value} points"
          />
          <span class="review-count">({{ product.reviews?.length || 0 }} reviews)</span>
        </div>
        
        <div class="product-description">
          <h3>Product Description</h3>
          <p>{{ product.description }}</p>
        </div>
        
        <div class="product-actions">
<el-button 
            v-if="userStore.isAuthenticated && userStore.userId !== product.userId" 
            type="primary" 
            @click="openPurchaseDialog"
            :disabled="product.stock < 1 || loading"
          >
            Buy Now
          </el-button>
        </div>
      </el-card>
      
      <el-card class="reviews-card">
        <template #header>
          <div class="reviews-header">
            <h2>Product Reviews ({{ product.reviews?.length || 0 }})</h2>
          </div>
        </template>
        
        <div v-if="userStore.isAuthenticated && userStore.userId !== product.userId" class="review-form">
          <h3>Write a Review</h3>
          <div class="rating-select">
            <span>Rating: </span>
            <el-rate v-model="rating" />
          </div>
          <el-input
            v-model="reviewContent"
            type="textarea"
            :rows="3"
            placeholder="Share your thoughts about this product..."
          />
          <el-button 
            type="primary" 
            :loading="loading" 
            @click="addReview"
            style="margin-top: 10px"
          >
            Submit Review
          </el-button>
        </div>
        
        <div v-else-if="!userStore.isAuthenticated" class="login-prompt">
          <el-alert
            title="Please login to write a review"
            type="info"
            show-icon
          >
            <template #default>
              <router-link to="/login">Click to login</router-link>
            </template>
          </el-alert>
        </div>
        
        <div class="reviews-list">
          <el-empty v-if="!product.reviews || product.reviews.length === 0" description="No reviews yet" />
          
          <div v-else class="review-items">
            <el-card 
              v-for="review in product.reviews" 
              :key="review.id" 
              class="review-item" 
              shadow="hover"
            >
              <div class="review-header">
                <div>
                  <span class="review-author">{{ review.username }}</span>
                  <el-rate 
                    :model-value="review.rating" 
                    disabled 
                    size="small"
                  />
                </div>
                <span class="review-time">{{ new Date(review.createdAt).toLocaleString() }}</span>
              </div>
              
              <div class="review-content">
                {{ review.content }}
              </div>
              
              <div v-if="userStore.userId === review.userId" class="review-actions">
                <el-button 
                  type="danger" 
                  size="small" 
                  @click="deleteReview(review.id)"
                  :disabled="loading || productStore.loading"
                  :icon="Delete"
                  aria-label="Delete"
                  circle
                />
              </div>
            </el-card>
          </div>
        </div>
      </el-card>
    </template>
    
    <!-- Purchase Dialog -->
    <el-dialog
      v-model="purchaseDialogVisible"
      title="Purchase Product"
      width="30%"
    >
      <div v-if="product" class="purchase-dialog-content">
        <h3>{{ product.name }}</h3>
        <p class="purchase-price">Price: ¥{{ product.price }}</p>
        <p>Available Stock: {{ product.stock }}</p>
        
        <div class="purchase-total">
          <span>Total:</span>
          <span class="total-price">¥{{ product.price.toFixed(2) }}</span>
        </div>
      </div>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="purchaseDialogVisible = false">Cancel</el-button>
          <el-button type="primary" @click="purchaseProduct" :loading="loading">
            Confirm Purchase
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.product-detail-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
}

.product-card {
  margin-bottom: 20px;
}

.product-header {
  margin-bottom: 20px;
}

.product-title {
  margin: 0 0 10px 0;
  font-size: 1.8rem;
  color: var(--el-color-primary);
}

.product-meta {
  display: flex;
  justify-content: space-between;
  color: var(--el-text-color-secondary);
  font-size: 0.9rem;
}

.product-price {
  font-size: 2rem;
  color: #f56c6c;
  font-weight: bold;
  margin-bottom: 15px;
}

.product-rating {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
}

.review-count {
  margin-left: 10px;
  color: var(--el-text-color-secondary);
}

.product-description {
  margin-bottom: 20px;
  line-height: 1.6;
}

.product-description h3 {
  margin-top: 0;
  margin-bottom: 10px;
  font-size: 1.2rem;
}

.product-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.reviews-header h2 {
  margin: 0;
  font-size: 1.4rem;
}

.review-form {
  margin-bottom: 30px;
}

.review-form h3 {
  margin-top: 0;
  margin-bottom: 15px;
  font-size: 1.2rem;
}

.rating-select {
  display: flex;
  align-items: center;
  margin-bottom: 10px;
}

.login-prompt {
  margin-bottom: 20px;
}

.review-items {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.review-item {
  position: relative;
}

.review-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.review-author {
  font-weight: bold;
  color: var(--el-color-primary);
  margin-right: 10px;
}

.review-time {
  color: var(--el-text-color-secondary);
  font-size: 0.9rem;
}

.review-content {
  line-height: 1.5;
}

.review-actions {
  position: absolute;
  top: 10px;
  right: 10px;
}

.not-found {
  text-align: center;
  padding: 40px 0;
}

/* Purchase Dialog Styles */
.purchase-dialog-content {
  padding: 10px 0;
}

.purchase-dialog-content h3 {
  margin-top: 0;
  margin-bottom: 15px;
  color: var(--el-color-primary);
}

.purchase-price {
  font-size: 1.2rem;
  color: #f56c6c;
  margin-bottom: 10px;
}

.purchase-quantity {
  display: flex;
  align-items: center;
  margin: 20px 0;
  gap: 15px;
}

.purchase-total {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 20px;
  padding-top: 15px;
  border-top: 1px solid var(--el-border-color-lighter);
}

.total-price {
  font-size: 1.5rem;
  color: #f56c6c;
  font-weight: bold;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>
