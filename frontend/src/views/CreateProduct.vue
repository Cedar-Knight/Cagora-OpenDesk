<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useProductStore } from '../stores/product'
import { useUserStore } from '../stores/user'
import { ElMessage } from 'element-plus'

const router = useRouter()
const productStore = useProductStore()
const userStore = useUserStore()

// Check if user is logged in
if (!userStore.isAuthenticated) {
  ElMessage.warning('Please login first')
  router.push('/login')
}

const productForm = reactive({
  name: '',
  price: '',
  description: '',
  stock: ''
})

const rules = {
  name: [
    { required: true, message: 'Please enter product name', trigger: 'blur' },
    { min: 1, max: 128, message: 'Product name should be 1-128 characters', trigger: 'blur' }
  ],
  price: [
    { required: true, message: 'Please enter price', trigger: 'blur' },
    { validator: (_, value, done) => Number.isFinite(Number(value)) && Number(value) >= 0 && Number(value) <= 9999999999.99 && /^\d+(\.\d{1,2})?$/.test(String(value)) ? done() : done(new Error('Enter a non-negative price with up to 2 decimals')), trigger: 'blur' }
  ],
  description: [
    { required: true, message: 'Please enter product description', trigger: 'blur' },
    { min: 1, max: 15000, message: 'Description should be 1-15000 characters', trigger: 'blur' }
  ],
  stock: [
    { required: true, message: 'Please enter stock quantity', trigger: 'blur' },
    { validator: (_, value, done) => Number.isInteger(Number(value)) && Number(value) >= 0 && Number(value) <= 2147483647 ? done() : done(new Error('Stock must be a non-negative integer')), trigger: 'blur' }
  ]
}

const formRef = ref(null)
const loading = ref(false)

const submitForm = async () => {
  if (!formRef.value) return
  
  const valid = await formRef.value.validate().catch(() => false)
  if (valid && !loading.value) {
      loading.value = true
      try {
        // Ensure price and stock are number types
        const formData = {
          ...productForm,
          price: Number(productForm.price),
          stock: Number(productForm.stock)
        }
        
        const result = await productStore.createProduct(formData)
        if (result) {
          ElMessage.success('Published successfully')
          router.push(`/product/${result.id}`)
        } else {
          ElMessage.error(productStore.error || 'Failed to publish')
        }
      } catch (error) {
        ElMessage.error(error.message || 'Failed to publish')
      } finally {
        loading.value = false
      }
    }
}

const cancelForm = () => {
  router.push('/')
}
</script>

<template>
  <div class="create-product-container">
    <el-card class="product-card">
      <template #header>
        <div class="card-header">
          <h2>List New Product</h2>
        </div>
      </template>
      
      <el-form
        ref="formRef"
        :model="productForm"
        :rules="rules"
        label-position="top"
      >
        <el-form-item label="Product Name" prop="name">
          <el-input v-model="productForm.name" placeholder="Enter product name" />
        </el-form-item>
        
        <el-form-item label="Price" prop="price">
          <el-input 
            v-model="productForm.price" 
            placeholder="Enter price" 
            type="number"
            min="0"
            step="0.01"
          >
            <template #prefix>¥</template>
          </el-input>
        </el-form-item>
        
        <el-form-item label="Product Description" prop="description">
          <el-input 
            v-model="productForm.description" 
            type="textarea" 
            :rows="8" 
            placeholder="Please describe your product in detail..."
          />
        </el-form-item>
        
        <el-form-item label="Stock Quantity" prop="stock">
          <el-input 
            v-model="productForm.stock" 
            placeholder="Enter stock quantity" 
            type="number"
            min="0"
            step="1"
          />
        </el-form-item>
        
        <el-form-item>
          <div class="form-buttons">
            <el-button @click="cancelForm">Cancel</el-button>
            <el-button 
              type="primary" 
              :loading="loading" 
              @click="submitForm"
            >
              List Product
            </el-button>
          </div>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<style scoped>
.create-product-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
}

.card-header {
  text-align: center;
}

.card-header h2 {
  margin: 0;
  font-size: 1.5rem;
  color: var(--el-color-primary);
}

.form-buttons {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>
