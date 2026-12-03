<template>
  <div class="profile-page">
    <!-- 用户信息卡片 -->
    <div class="user-card card-chu">
      <div class="user-avatar">
        <span class="avatar-icon">{{ hasProfile ? '👤' : '🙂' }}</span>
      </div>
      <div class="user-info">
        <h2 class="user-name">{{ userInfo?.nickname || '游客用户' }}</h2>
        <p class="user-desc" v-if="hasProfile">
          <span class="tag-chu">{{ identityLabel }}</span>
          <span class="tag-chu" v-if="userInfo?.age_range">{{ userInfo.age_range }}岁</span>
        </p>
        <p class="user-desc" v-else>
          完善您的兴趣画像，获取专属推荐
        </p>
      </div>
      <el-button type="primary" @click="goQuiz">
        <el-icon><Edit /></el-icon>
        {{ hasProfile ? '修改画像' : '完善画像' }}
      </el-button>
    </div>

    <!-- Tab 切换 -->
    <div class="tab-bar">
      <div 
        class="tab-item" 
        :class="{ active: activeTab === 'favorites' }"
        @click="activeTab = 'favorites'"
      >
        <el-icon><StarFilled /></el-icon>
        我的收藏
        <span class="tab-badge" v-if="favorites.length > 0">{{ favorites.length }}</span>
      </div>
      <div 
        class="tab-item" 
        :class="{ active: activeTab === 'likes' }"
        @click="activeTab = 'likes'"
      >
        <el-icon><Star /></el-icon>
        我点赞的
        <span class="tab-badge" v-if="likes.length > 0">{{ likes.length }}</span>
      </div>
      <div 
        class="tab-item" 
        :class="{ active: activeTab === 'about' }"
        @click="activeTab = 'about'"
      >
        <el-icon><InfoFilled /></el-icon>
        关于
      </div>
    </div>

    <!-- 收藏列表 -->
    <div class="tab-content" v-if="activeTab === 'favorites'">
      <div class="content-grid" v-if="favorites.length > 0">
        <ContentCard v-for="item in favorites" :key="item.id" :item="item" :isLiked="true" />
      </div>
      <div class="empty-state" v-else>
        <div class="empty-icon">⭐</div>
        <p>还没有收藏内容</p>
        <el-button type="primary" @click="goExplore">去发现精彩内容</el-button>
      </div>
    </div>

    <!-- 点赞列表 -->
    <div class="tab-content" v-if="activeTab === 'likes'">
      <div class="content-grid" v-if="likes.length > 0">
        <ContentCard v-for="item in likes" :key="item.id" :item="item" :isLiked="true" />
      </div>
      <div class="empty-state" v-else>
        <div class="empty-icon">👍</div>
        <p>还没有点赞内容</p>
        <el-button type="primary" @click="goExplore">去发现精彩内容</el-button>
      </div>
    </div>

    <!-- 关于 -->
    <div class="tab-content about-section" v-if="activeTab === 'about'">
      <div class="about-card card-chu">
        <div class="about-header">
          <span class="about-icon">🏯</span>
          <h3>楚韵荆州</h3>
        </div>
        <p class="about-desc">
          荆州文旅美食智能推荐平台，基于用户身份和兴趣偏好，
          为您精准推送荆州本地的文旅景点、特色美食、文化知识和活动资讯。
        </p>
        <div class="about-features">
          <div class="feature-item">
            <span class="feature-icon">🎯</span>
            <span>智能推荐</span>
          </div>
          <div class="feature-item">
            <span class="feature-icon">🏛️</span>
            <span>文旅景点</span>
          </div>
          <div class="feature-item">
            <span class="feature-icon">🍜</span>
            <span>美食攻略</span>
          </div>
          <div class="feature-item">
            <span class="feature-icon">📚</span>
            <span>楚文化</span>
          </div>
        </div>
        <p class="about-version">版本 v1.0.0</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Edit, StarFilled, Star, InfoFilled } from '@element-plus/icons-vue'
import { useUserStore } from '@/store/user'
import ContentCard from '@/components/ContentCard.vue'

const router = useRouter()
const userStore = useUserStore()

const activeTab = ref('favorites')

const hasProfile = computed(() => userStore.hasProfile)
const userInfo = computed(() => userStore.userInfo)
const favorites = computed(() => userStore.favorites)
const likes = computed(() => userStore.likes)

const identityMap = {
  student: '🎓 学生党',
  worker: '💼 上班族',
  tourist: '🧳 来旅游',
  resident: '🏠 本地居民'
}

const identityLabel = computed(() => {
  return identityMap[userInfo.value?.identity_type] || '未知身份'
})

const goQuiz = () => {
  router.push('/quiz')
}

const goExplore = () => {
  router.push('/explore')
}

onMounted(async () => {
  if (userStore.userId) {
    await userStore.fetchProfile()
  }
})
</script>

<style scoped>
.profile-page {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* 用户卡片 */
.user-card {
  padding: 28px 32px;
  display: flex;
  align-items: center;
  gap: 20px;
}

.user-avatar {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--primary-color), var(--primary-light));
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.avatar-icon {
  font-size: 36px;
}

.user-info {
  flex: 1;
}

.user-name {
  font-size: 22px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 8px;
}

.user-desc {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  font-size: 13px;
  color: var(--text-secondary);
}

/* Tab 栏 */
.tab-bar {
  display: flex;
  background: white;
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-sm);
  overflow: hidden;
}

.tab-item {
  flex: 1;
  padding: 16px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s;
  font-size: 14px;
  color: var(--text-secondary);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  position: relative;
}

.tab-item:hover {
  color: var(--primary-color);
  background: var(--bg-gold);
}

.tab-item.active {
  color: var(--primary-color);
  font-weight: 600;
  border-bottom: 3px solid var(--primary-color);
}

.tab-badge {
  background: var(--primary-color);
  color: white;
  font-size: 11px;
  padding: 1px 6px;
  border-radius: 10px;
  min-width: 18px;
  text-align: center;
}

/* 内容区 */
.tab-content {
  min-height: 300px;
}

.content-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}

/* 关于页面 */
.about-card {
  padding: 40px;
  text-align: center;
}

.about-header {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  margin-bottom: 16px;
}

.about-icon {
  font-size: 44px;
}

.about-card h3 {
  font-size: 24px;
  color: var(--primary-dark);
}

.about-desc {
  font-size: 14px;
  color: var(--text-secondary);
  line-height: 1.8;
  max-width: 500px;
  margin: 0 auto 28px;
}

.about-features {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 28px;
}

.feature-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 16px;
  background: var(--bg-page);
  border-radius: var(--radius-md);
  font-size: 13px;
  color: var(--text-secondary);
}

.feature-icon {
  font-size: 28px;
}

.about-version {
  font-size: 12px;
  color: var(--text-muted);
}

@media (max-width: 900px) {
  .content-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .about-features {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 560px) {
  .user-card {
    flex-direction: column;
    text-align: center;
    padding: 24px 20px;
  }
  
  .content-grid {
    grid-template-columns: 1fr;
  }
  
  .tab-item {
    padding: 12px 8px;
    font-size: 12px;
  }
}
</style>
