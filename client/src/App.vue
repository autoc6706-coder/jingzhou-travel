<template>
  <div id="app" class="app-container">
    <!-- 顶部全局滚动进度条 -->
    <ScrollProgress />

    <!-- 顶部导航 -->
    <header class="app-header" v-if="!isFullPage">
      <div class="header-content">
        <div class="logo" @click="goHome">
          <span class="logo-icon">🏯</span>
          <span class="logo-text">楚韵荆州</span>
        </div>
        <nav class="nav-menu">
          <router-link to="/" class="nav-item" :class="{ active: $route.path === '/' }">
            <el-icon><HomeFilled /></el-icon>
            <span>首页</span>
          </router-link>
          <router-link to="/explore" class="nav-item" :class="{ active: $route.path === '/explore' }">
            <el-icon><Compass /></el-icon>
            <span>发现</span>
          </router-link>
          <router-link to="/nearby" class="nav-item" :class="{ active: $route.path === '/nearby' }">
            <el-icon><MapLocation /></el-icon>
            <span>定位</span>
          </router-link>
          <router-link to="/recommend" class="nav-item" :class="{ active: $route.path === '/recommend' }">
            <el-icon><MagicStick /></el-icon>
            <span>推荐</span>
          </router-link>
          <router-link to="/quiz" class="nav-item" :class="{ active: $route.path === '/quiz' }">
            <el-icon><QuestionFilled /></el-icon>
            <span>兴趣问卷</span>
          </router-link>
          <router-link to="/accessibility" class="nav-item" :class="{ active: $route.path === '/accessibility' }">
            <el-icon><Service /></el-icon>
            <span>关怀</span>
          </router-link>
          <router-link to="/profile" class="nav-item" :class="{ active: $route.path === '/profile' }">
            <el-icon><User /></el-icon>
            <span>我的</span>
          </router-link>
        </nav>
      </div>
    </header>

    <!-- 主内容区 -->
    <main class="app-main" :class="{ 'full-page': isFullPage }">
      <router-view v-slot="{ Component }">
        <transition name="fade" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </main>

    <!-- 底部 -->
    <footer class="app-footer" v-if="!isFullPage">
      <p>© 2026 楚韵荆州 · 荆州文旅美食智能推荐平台</p>
      <p class="footer-sub">凤鸟云纹 · 千年楚韵</p>
    </footer>

    <!-- 关怀工具条（无障碍服务 / 长辈模式 / 语音播报 / 一键呼叫），全局可用、可随时收起 -->
    <CareToolbar />
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import ScrollProgress from '@/components/ScrollProgress.vue'
import CareToolbar from '@/components/CareToolbar.vue'

const route = useRoute()
const router = useRouter()

const isFullPage = computed(() => route.meta.fullPage)

const goHome = () => {
  router.push('/')
}
</script>

<style scoped>
.app-container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--bg-page);
}

.app-header {
  background: linear-gradient(135deg, var(--primary-dark) 0%, var(--primary-color) 100%);
  color: white;
  box-shadow: 0 2px 12px rgba(139, 0, 0, 0.2);
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px;
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.logo {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  font-size: 22px;
  font-weight: 700;
  letter-spacing: 2px;
}

.logo-icon {
  font-size: 28px;
}

.logo-text {
  background: linear-gradient(to right, #ffd700, #ffb347);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.nav-menu {
  display: flex;
  gap: 8px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  color: rgba(255, 255, 255, 0.85);
  text-decoration: none;
  border-radius: 8px;
  transition: all 0.3s;
  font-size: 14px;
}

.nav-item:hover {
  background: rgba(255, 255, 255, 0.15);
  color: white;
}

.nav-item.active {
  background: rgba(255, 215, 0, 0.25);
  color: #ffd700;
  font-weight: 600;
}

.app-main {
  flex: 1;
  max-width: 1200px;
  width: 100%;
  margin: 0 auto;
  padding: 24px;
  box-sizing: border-box;
}

.app-main.full-page {
  max-width: 100%;
  padding: 0;
}

.app-footer {
  background: var(--primary-dark);
  color: rgba(255, 255, 255, 0.7);
  text-align: center;
  padding: 24px;
  font-size: 13px;
}

.footer-sub {
  font-size: 12px;
  margin-top: 4px;
  color: rgba(255, 215, 0, 0.5);
  letter-spacing: 4px;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.25s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

@media (max-width: 768px) {
  .header-content {
    padding: 0 16px;
    height: 56px;
  }
  
  .logo {
    font-size: 18px;
  }
  
  .logo-icon {
    font-size: 24px;
  }
  
  .nav-item span {
    display: none;
  }
  
  .nav-item {
    padding: 8px 10px;
  }
  
  .app-main {
    padding: 16px;
  }
}
</style>
