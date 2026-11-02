<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from './stores/user'
import { ElMessage } from 'element-plus'

const router = useRouter()
const userStore = useUserStore()

const isAuthenticated = computed(() => userStore.isAuthenticated)
const username = computed(() => userStore.username)

const logout = async () => {
  if (await userStore.logout()) router.push('/login')
  else ElMessage.error(userStore.error || 'Logout failed')
}
</script>

<template>
  <div class="app-container">
    <el-container>
      <el-header>
        <div class="header-container">
          <div class="logo">
            <router-link to="/">
              <h1>Cagora</h1>
            </router-link>
          </div>
          
          <div class="nav-links">
            <router-link to="/">Home</router-link>
          </div>
          
          <div class="user-actions">
            <template v-if="isAuthenticated">
              <el-dropdown>
                <span class="el-dropdown-link">
                  {{ username }}<el-icon class="el-icon--right"><el-icon-arrow-down /></el-icon>
                </span>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item>
                      <router-link to="/profile">Profile</router-link>
                    </el-dropdown-item>
                    <el-dropdown-item>
                      <router-link to="/create-post">Create Post</router-link>
                    </el-dropdown-item>
                    <el-dropdown-item>
                      <router-link to="/create-product">List Product</router-link>
                    </el-dropdown-item>
                    <el-dropdown-item divided @click="logout">Logout</el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </template>
            <template v-else>
              <router-link to="/login">
                <el-button type="primary" size="small">Login</el-button>
              </router-link>
              <router-link to="/register">
                <el-button size="small">Register</el-button>
              </router-link>
            </template>
          </div>
        </div>
      </el-header>
      
      <el-main>
        <router-view />
      </el-main>
      
      <el-footer>
        <div class="footer-container">
          <p>© {{ new Date().getFullYear() }} Cagora Social E-commerce Platform</p>
        </div>
      </el-footer>
    </el-container>
  </div>
</template>

<style>
/* Global styles */
:root {
  --primary-color: #409eff;
  --success-color: #67c23a;
  --warning-color: #e6a23c;
  --danger-color: #f56c6c;
  --info-color: #909399;
  --text-color: #303133;
  --text-color-secondary: #909399;
  --border-color: #dcdfe6;
  --background-color: #f5f7fa;
}

body {
  margin: 0;
  padding: 0;
  font-family: 'Helvetica Neue', Helvetica, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Microsoft YaHei', Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  color: var(--text-color);
  background-color: var(--background-color);
}

a {
  text-decoration: none;
  color: var(--primary-color);
}

/* 应用容器样式 */
.app-container {
  min-height: 100vh;
}

/* 头部样式 */
.el-header {
  background-color: #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  position: sticky;
  top: 0;
  z-index: 1000;
  padding: 0;
}

.header-container {
  max-width: 1200px;
  margin: 0 auto;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
}

.logo h1 {
  margin: 0;
  font-size: 1.8rem;
  color: var(--primary-color);
}

.nav-links {
  display: flex;
  gap: 20px;
}

.nav-links a {
  color: var(--text-color);
  font-size: 1rem;
  padding: 5px 0;
  position: relative;
}

.nav-links a:hover, .nav-links a.router-link-active {
  color: var(--primary-color);
}

.nav-links a.router-link-active:after {
  content: '';
  position: absolute;
  bottom: -2px;
  left: 0;
  width: 100%;
  height: 2px;
  background-color: var(--primary-color);
}

.user-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.el-dropdown-link {
  cursor: pointer;
  display: flex;
  align-items: center;
  color: var(--text-color);
}

.el-dropdown-menu a {
  text-decoration: none;
  color: var(--text-color);
  display: block;
  width: 100%;
}

/* 主内容区域样式 */
.el-main {
  padding: 20px;
  min-height: calc(100vh - 120px);
}

/* 底部样式 */
.el-footer {
  background-color: #fff;
  padding: 0;
  height: 60px !important;
}

.footer-container {
  max-width: 1200px;
  margin: 0 auto;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-color-secondary);
  font-size: 0.9rem;
}
</style>
