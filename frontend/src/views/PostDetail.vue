<script setup>
import { Pointer, Delete } from '@element-plus/icons-vue'
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { usePostStore } from '../stores/post'
import { useUserStore } from '../stores/user'
import { ElMessage, ElMessageBox } from 'element-plus'

const route = useRoute()
const router = useRouter()
const postStore = usePostStore()
const userStore = useUserStore()

let postId = route.params.id
const post = ref(null)
const loading = ref(true)
const commentContent = ref('')

// Reload when a different detail ID is opened.
watch(() => route.params.id, async id => {
  postId = id
  loading.value = true
  post.value = null
  try {
    const result = await postStore.fetchPost(id)
    if (String(route.params.id) === String(id)) post.value = result
  } catch (error) {
    ElMessage.error(error.message || 'Failed to load details')
  } finally {
    if (String(route.params.id) === String(id)) loading.value = false
  }
}, { immediate: true })

// Add comment
const addComment = async () => {
  if (!userStore.isAuthenticated) {
    ElMessage.warning('Please login first')
    router.push('/login')
    return
  }
  
  if (loading.value) return
  if (!commentContent.value.trim()) {
    ElMessage.warning('Comment cannot be empty')
    return
  }
  
  loading.value = true
  try {
    const result = await postStore.commentPost(postId, { content: commentContent.value })
    if (result) {
      ElMessage.success('Comment added successfully')
      commentContent.value = ''
      // Update post data
      post.value = postStore.getPostById(postId)
    } else {
      ElMessage.error(postStore.error || 'Failed to add comment')
    }
  } catch (error) {
    ElMessage.error(error.message || 'Failed to add comment')
  } finally {
    loading.value = false
  }
}

// Like post
const likePost = async () => {
  if (!userStore.isAuthenticated) {
    ElMessage.warning('Please login first')
    router.push('/login')
    return
  }
  
  loading.value = true
  try {
    const result = await postStore.likePost(postId)
    if (result) {
      ElMessage.success('Liked successfully')
      // Update post data
      post.value = postStore.getPostById(postId)
    } else {
      ElMessage.error(postStore.error || 'Failed to like')
    }
  } catch (error) {
    ElMessage.error(error.message || 'Failed to like')
  } finally {
    loading.value = false
  }
}

// Delete comment
const deleteComment = async (commentId) => {
  try {
    await ElMessageBox.confirm('Are you sure you want to delete this comment?', 'Confirmation', {
      confirmButtonText: 'Confirm',
      cancelButtonText: 'Cancel',
      type: 'warning'
    })
    
    const result = await postStore.deleteComment(postId, commentId)
    if (result) {
      ElMessage.success('Comment deleted successfully')
      // Update post data
      post.value = postStore.getPostById(postId)
    } else {
      ElMessage.error(postStore.error || 'Delete failed')
    }
  } catch (error) {
    if (error !== 'cancel' && error !== 'close') {
      ElMessage.error(error.message || 'Delete failed')
    }
  }
}
</script>

<template>
  <div class="post-detail-container">
    <el-card v-if="loading">
      <el-skeleton :rows="10" animated />
    </el-card>
    
    <div v-else-if="!post" class="not-found">
      <el-empty description="Post does not exist" />
      <el-button type="primary" @click="router.push('/')">
        Back to Home
      </el-button>
    </div>
    
    <template v-else>
      <el-card class="post-card">
        <div class="post-header">
          <h1 class="post-title">{{ post.title }}</h1>
          <div class="post-meta">
            <span class="post-author">Author: {{ post.username }}</span>
            <span class="post-time">Posted on: {{ new Date(post.createdAt).toLocaleString() }}</span>
          </div>
        </div>
        
        <div class="post-content">
          {{ post.content }}
        </div>
        
        <div class="post-actions">
          <el-button 
            type="primary" 
            plain 
            :icon="Pointer" 
            @click="likePost"
          >
            Like ({{ post.likes }})
          </el-button>
        </div>
      </el-card>
      
      <el-card class="comments-card">
        <template #header>
          <div class="comments-header">
            <h2>Comments ({{ post.comments?.length || 0 }})</h2>
          </div>
        </template>
        
        <div v-if="userStore.isAuthenticated" class="comment-form">
          <el-input
            v-model="commentContent"
            type="textarea"
            :rows="3"
            placeholder="Write your comment..."
          />
          <el-button 
            type="primary" 
            :loading="loading" 
            @click="addComment"
            style="margin-top: 10px"
          >
            Post Comment
          </el-button>
        </div>
        
        <div v-else class="login-prompt">
          <el-alert
            title="Please login to comment"
            type="info"
            show-icon
          >
            <template #default>
              <router-link to="/login">Click to login</router-link>
            </template>
          </el-alert>
        </div>
        
        <div class="comments-list">
          <el-empty v-if="!post.comments || post.comments.length === 0" description="No comments yet" />
          
          <div v-else class="comment-items">
            <el-card 
              v-for="comment in post.comments" 
              :key="comment.id" 
              class="comment-item" 
              shadow="hover"
            >
              <div class="comment-header">
                <span class="comment-author">{{ comment.username }}</span>
                <span class="comment-time">{{ new Date(comment.createdAt).toLocaleString() }}</span>
              </div>
              
              <div class="comment-content">
                {{ comment.content }}
              </div>
              
              <div v-if="userStore.userId === comment.userId" class="comment-actions">
                <el-button 
                  type="danger" 
                  size="small" 
                  @click="deleteComment(comment.id)"
                  :disabled="loading || postStore.loading"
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
  </div>
</template>

<style scoped>
.post-detail-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
}

.post-card {
  margin-bottom: 20px;
}

.post-header {
  margin-bottom: 20px;
}

.post-title {
  margin: 0 0 10px 0;
  font-size: 1.8rem;
  color: var(--el-color-primary);
}

.post-meta {
  display: flex;
  justify-content: space-between;
  color: var(--el-text-color-secondary);
  font-size: 0.9rem;
}

.post-content {
  margin-bottom: 20px;
  line-height: 1.6;
  white-space: pre-wrap;
}

.post-actions {
  display: flex;
  justify-content: flex-end;
}

.comments-header h2 {
  margin: 0;
  font-size: 1.4rem;
}

.comment-form {
  margin-bottom: 20px;
}

.login-prompt {
  margin-bottom: 20px;
}

.comment-items {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.comment-item {
  position: relative;
}

.comment-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
}

.comment-author {
  font-weight: bold;
  color: var(--el-color-primary);
}

.comment-time {
  color: var(--el-text-color-secondary);
  font-size: 0.9rem;
}

.comment-content {
  line-height: 1.5;
}

.comment-actions {
  position: absolute;
  top: 10px;
  right: 10px;
}

.not-found {
  text-align: center;
  padding: 40px 0;
}
</style>
