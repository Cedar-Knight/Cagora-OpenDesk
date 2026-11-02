<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { usePostStore } from '../stores/post'
import { useUserStore } from '../stores/user'
import { ElMessage } from 'element-plus'

const router = useRouter()
const postStore = usePostStore()
const userStore = useUserStore()

// Check if user is logged in
if (!userStore.isAuthenticated) {
  ElMessage.warning('Please login first')
  router.push('/login')
}

const postForm = reactive({
  title: '',
  content: ''
})

const rules = {
  title: [
    { required: true, message: 'Please enter a title', trigger: 'blur' },
    { min: 1, max: 128, message: 'Title should be 1-128 characters', trigger: 'blur' }
  ],
  content: [
    { required: true, message: 'Please enter content', trigger: 'blur' },
    { min: 1, max: 15000, message: 'Content should be 1-15000 characters', trigger: 'blur' }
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
        const result = await postStore.createPost(postForm)
        if (result) {
          ElMessage.success('Published successfully')
          router.push(`/post/${result.id}`)
        } else {
          ElMessage.error(postStore.error || 'Failed to publish')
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
  <div class="create-post-container">
    <el-card class="post-card">
      <template #header>
        <div class="card-header">
          <h2>Create New Post</h2>
        </div>
      </template>
      
      <el-form
        ref="formRef"
        :model="postForm"
        :rules="rules"
        label-position="top"
      >
        <el-form-item label="Title" prop="title">
          <el-input v-model="postForm.title" placeholder="Enter post title" />
        </el-form-item>
        
        <el-form-item label="Content" prop="content">
          <el-input 
            v-model="postForm.content" 
            type="textarea" 
            :rows="10" 
            placeholder="Enter post content"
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
              Publish Post
            </el-button>
          </div>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<style scoped>
.create-post-container {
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
