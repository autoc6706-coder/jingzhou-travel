<template>
  <div class="recommend-page">
    <!-- 未设置画像提示 -->
    <div class="no-profile card-chu" v-if="!hasProfile">
      <div class="no-profile-icon">🎯</div>
      <h2>开启您的专属推荐</h2>
      <p>告诉我们您的身份和兴趣，我们将为您精准推送荆州文旅美食内容</p>
      <el-button type="primary" size="large" class="btn-gold" @click="goQuiz">
        <el-icon><MagicStick /></el-icon>
        立即填写兴趣问卷
      </el-button>
    </div>

    <!-- 有画像时显示推荐 -->
    <template v-else>
      <!-- 用户画像卡片 -->
      <div class="profile-card card-chu">
        <div class="profile-left">
          <div class="avatar">👤</div>
          <div class="profile-info">
            <h3>{{ userInfo.nickname || '荆州用户' }}</h3>
            <div class="profile-tags">
              <span class="tag-chu">{{ identityLabel }}</span>
              <span class="tag-chu" v-if="userInfo.age_range">{{ userInfo.age_range }}岁</span>
              <span class="tag-chu" v-for="tag in interestList" :key="tag">{{ tag }}</span>
            </div>
          </div>
        </div>
        <el-button text type="primary" @click="goQuiz">
          修改画像 <el-icon><Edit /></el-icon>
        </el-button>
      </div>

      <!-- 分类切换 -->
      <div class="category-tabs">
        <div 
          class="tab-item" 
          :class="{ active: activeCategory === 'all' }"
          @click="selectCategory('all')"
        >
          综合推荐
        </div>
        <div 
          class="tab-item" 
          v-for="cat in categories" 
          :key="cat.key"
          :class="{ active: activeCategory === cat.key }"
          @click="selectCategory(cat.key)"
        >
          {{ cat.icon }} {{ cat.name }}
        </div>
      </div>

      <!-- 推荐列表 -->
      <div class="recommend-list" v-loading="loading">
        <div class="recommend-header">
          <h2 class="section-title">为您精选</h2>
          <span class="refresh-btn" @click="fetchRecommendations">
            <el-icon><Refresh /></el-icon>
            换一批
          </span>
        </div>
        
        <div class="content-grid">
          <ContentCard v-for="item in recommendList" :key="item.id" :item="item" />
        </div>

        <div class="empty-state" v-if="!loading && recommendList.length === 0">
          <div class="empty-icon">📭</div>
          <p>暂无推荐内容</p>
        </div>
      </div>

      <!-- 推荐说明 -->
      <div class="recommend-tips">
        <el-alert
          title="推荐说明"
          type="info"
          :closable="false"
          show-icon
        >
          <template #default>
            <p>我们根据您填写的身份和兴趣，结合内容评分和热度为您推荐。</p>
            <p>您可以通过点赞和收藏告诉我们您的喜好，推荐会越来越准哦~</p>
          </template>
        </el-alert>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { MagicStick, Edit, Refresh } from '@element-plus/icons-vue'
import { useUserStore } from '@/store/user'
import { getRecommendations } from '@/api/recommend'
import ContentCard from '@/components/ContentCard.vue'

const router = useRouter()
const userStore = useUserStore()

const categories = [
  { key: 'scenic', name: '文旅景点', icon: '🏛️' },
  { key: 'food', name: '美食推荐', icon: '🍜' },
  { key: 'culture', name: '文化知识', icon: '📚' },
  { key: 'news', name: '资讯活动', icon: '🎉' }
]

const activeCategory = ref('all')
const recommendList = ref([])
const loading = ref(false)

const hasProfile = computed(() => userStore.hasProfile)
const userInfo = computed(() => userStore.userInfo || {})

const identityMap = {
  student: '🎓 学生党',
  worker: '💼 上班族',
  tourist: '🧳 来旅游',
  resident: '🏠 本地居民'
}

const identityLabel = computed(() => {
  return identityMap[userInfo.value.identity_type] || '未知身份'
})

const interestList = computed(() => {
  return userInfo.value.interests ? userInfo.value.interests.split(',').filter(Boolean) : []
})

const fetchRecommendations = async () => {
  if (!userStore.userId) return
  
  loading.value = true
  try {
    const res = await getRecommendations(userStore.userId, {
      category: activeCategory.value,
      limit: 9
    })
    if (res.code === 0) {
      recommendList.value = res.data.list
    }
  } finally {
    loading.value = false
  }
}

const selectCategory = (cat) => {
  activeCategory.value = cat
  fetchRecommendations()
}

const goQuiz = () => {
  router.push('/quiz')
}

onMounted(async () => {
  if (userStore.userId) {
    await userStore.fetchProfile()
  }
  if (hasProfile.value) {
    fetchRecommendations()
  }
})
</script>

<style scoped>
.recommend-page {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.no-profile {
  text-align: center;
  padding: 60px 40px;
}

.no-profile-icon {
  font-size: 72px;
  margin-bottom: 20px;
}

.no-profile h2 {
  font-size: 24px;
  color: var(--primary-dark);
  margin-bottom: 12px;
}

.no-profile p {
  font-size: 14px;
  color: var(--text-secondary);
  margin-bottom: 28px;
  line-height: 1.6;
}

/* 用户画像卡片 */
.profile-card {
  padding: 20px 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.profile-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.avatar {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--primary-color), var(--primary-light));
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
}

.profile-info h3 {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 8px;
  color: var(--text-primary);
}

.profile-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

/* 分类切换 */
.category-tabs {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.tab-item {
  padding: 8px 20px;
  background: white;
  border: 1px solid var(--border-color);
  border-radius: 20px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s;
  color: var(--text-secondary);
}

.tab-item:hover {
  border-color: var(--primary-color);
  color: var(--primary-color);
}

.tab-item.active {
  background: linear-gradient(135deg, var(--primary-color), var(--primary-light));
  color: white;
  border-color: var(--primary-color);
  font-weight: 500;
}

/* 推荐列表 */
.recommend-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.refresh-btn {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  color: var(--primary-color);
  cursor: pointer;
  transition: all 0.3s;
}

.refresh-btn:hover {
  color: var(--secondary-color);
}

.content-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}

.recommend-tips {
  margin-top: 8px;
}

@media (max-width: 900px) {
  .content-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 560px) {
  .content-grid {
    grid-template-columns: 1fr;
  }
  
  .profile-card {
    flex-direction: column;
    gap: 12px;
    align-items: flex-start;
  }
}
</style>
