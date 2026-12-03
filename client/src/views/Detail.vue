<template>
  <div class="detail-page" v-loading="loading">
    <!-- 返回按钮 -->
    <div class="back-btn" @click="goBack">
      <el-icon><ArrowLeft /></el-icon>
      返回
    </div>

    <div class="detail-content" v-if="detail">
      <!-- 头部图片 -->
      <div class="detail-header">
        <img :src="detail.image" :alt="detail.title" @error="handleImgError" />
        <div class="header-overlay">
          <span class="category-badge">{{ categoryMap[detail.category] }}</span>
          <div class="rating-box">
            <el-icon color="#ffd700"><Star /></el-icon>
            {{ detail.rating }}
          </div>
        </div>
      </div>

      <!-- 主体内容 -->
      <div class="detail-body">
        <h1 class="detail-title">{{ detail.title }}</h1>
        
        <div class="detail-tags" v-if="detail.tags">
          <span class="tag-chu" v-for="tag in tagList" :key="tag">{{ tag }}</span>
        </div>

        <!-- 基本信息 -->
        <div class="info-grid" v-if="hasInfo">
          <div class="info-item" v-if="detail.location">
            <div class="info-icon"><el-icon><LocationInformation /></el-icon></div>
            <div class="info-text">
              <span class="info-label">位置</span>
              <span class="info-value">{{ detail.location }}</span>
            </div>
          </div>
          <div class="info-item" v-if="detail.address">
            <div class="info-icon"><el-icon><OfficeBuilding /></el-icon></div>
            <div class="info-text">
              <span class="info-label">地址</span>
              <span class="info-value">{{ detail.address }}</span>
            </div>
          </div>
          <div class="info-item" v-if="detail.price">
            <div class="info-icon"><el-icon><Wallet /></el-icon></div>
            <div class="info-text">
              <span class="info-label">价格</span>
              <span class="info-value">{{ detail.price }}</span>
            </div>
          </div>
          <div class="info-item" v-if="detail.open_time">
            <div class="info-icon"><el-icon><Clock /></el-icon></div>
            <div class="info-text">
              <span class="info-label">开放时间</span>
              <span class="info-value">{{ detail.open_time }}</span>
            </div>
          </div>
        </div>

        <!-- 详情介绍 -->
        <div class="detail-section">
          <h3 class="section-title">详情介绍</h3>
          <div class="detail-desc">
            {{ detail.detail }}
          </div>
        </div>

        <!-- 实景图集 -->
        <div class="detail-section" v-if="detail.gallery && detail.gallery.length">
          <h3 class="section-title">实景图集</h3>
          <div class="gallery-grid">
            <el-image
              v-for="(img, i) in detail.gallery"
              :key="img"
              :src="img"
              :preview-src-list="detail.gallery"
              :initial-index="i"
              fit="cover"
              loading="lazy"
              hide-on-click-modal
              class="gallery-item"
            >
              <template #error>
                <div class="img-fallback">加载失败</div>
              </template>
            </el-image>
          </div>
          <p class="gallery-note">实景照片来自公开网络（新闻媒体 / 官方渠道 / 游客分享），仅作出行参考</p>
        </div>

        <!-- 门票预约 / 购买 -->
        <BookingPanel ref="bookingRef" :booking="detail.booking" :content-id="detail.id" />

        <!-- 数据统计 -->
        <div class="stats-bar">
          <div class="stat-item">
            <el-icon><View /></el-icon>
            <span>{{ detail.view_count }} 浏览</span>
          </div>
          <div class="stat-item">
            <el-icon><Star /></el-icon>
            <span>{{ detail.like_count }} 点赞</span>
          </div>
        </div>

        <!-- 操作按钮 -->
        <div class="action-bar">
          <el-button
            v-if="detail.booking && detail.booking.bookable"
            type="primary"
            size="large"
            class="btn-book"
            @click="scrollToBooking"
          >
            <el-icon><Ticket /></el-icon>
            {{ detail.booking.cta }}
          </el-button>
          <el-button 
            :type="isLiked ? 'primary' : 'default'" 
            size="large"
            @click="handleLike"
          >
            <el-icon><Star /></el-icon>
            {{ isLiked ? '已点赞' : '点赞' }}
          </el-button>
          <el-button 
            :type="isFavorited ? 'primary' : 'default'" 
            size="large"
            @click="handleFavorite"
          >
            <el-icon><StarFilled /></el-icon>
            {{ isFavorited ? '已收藏' : '收藏' }}
          </el-button>
          <el-button 
            type="default" 
            size="large"
            @click="handleSkip"
          >
            <el-icon><Close /></el-icon>
            不感兴趣
          </el-button>
        </div>

        <!-- 游客点评 -->
        <div class="comments-wrap">
          <CommentSection :content-id="detail.id" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { 
  ArrowLeft, Star, StarFilled, LocationInformation, 
  OfficeBuilding, Wallet, Clock, View, Close, Ticket 
} from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { getContentDetail } from '@/api/content'
import { userAction, getUserActionStatus } from '@/api/user'
import { useUserStore } from '@/store/user'
import BookingPanel from '@/components/BookingPanel.vue'
import CommentSection from '@/components/CommentSection.vue'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const detail = ref(null)
const loading = ref(false)
const isLiked = ref(false)
const isFavorited = ref(false)
const bookingRef = ref(null)

/** 从操作栏快捷跳转到预约区块 */
const scrollToBooking = () => {
  const el = bookingRef.value?.$el
  if (!el) return
  el.scrollIntoView({ behavior: 'smooth', block: 'center' })
}

const categoryMap = {
  scenic: '🏛️ 文旅景点',
  food: '🍜 美食推荐',
  culture: '📚 文化知识',
  news: '📰 资讯活动'
}

const tagList = computed(() => {
  return detail.value?.tags ? detail.value.tags.split(',') : []
})

const hasInfo = computed(() => {
  const d = detail.value
  return d && (d.location || d.address || d.price || d.open_time)
})

const fetchDetail = async () => {
  loading.value = true
  try {
    const res = await getContentDetail(route.params.id)
    if (res.code === 0) {
      detail.value = res.data
      document.title = `${res.data.title} - 楚韵荆州`
      
      // 获取用户操作状态
      if (userStore.userId) {
        const statusRes = await getUserActionStatus(userStore.userId, route.params.id)
        if (statusRes.code === 0) {
          isLiked.value = statusRes.data.like
          isFavorited.value = statusRes.data.favorite
        }
      }
    }
  } finally {
    loading.value = false
  }
}

const handleLike = async () => {
  if (!userStore.userId) {
    ElMessage.warning('请先填写兴趣问卷')
    router.push('/quiz')
    return
  }
  
  const res = await userAction({
    user_id: userStore.userId,
    content_id: detail.value.id,
    action_type: 'like'
  })
  
  if (res.code === 0) {
    isLiked.value = res.data.action === 'add'
    if (isLiked.value) {
      detail.value.like_count++
    } else {
      detail.value.like_count--
    }
    ElMessage.success(isLiked.value ? '已点赞' : '已取消点赞')
  }
}

const handleFavorite = async () => {
  if (!userStore.userId) {
    ElMessage.warning('请先填写兴趣问卷')
    router.push('/quiz')
    return
  }
  
  const res = await userAction({
    user_id: userStore.userId,
    content_id: detail.value.id,
    action_type: 'favorite'
  })
  
  if (res.code === 0) {
    isFavorited.value = res.data.action === 'add'
    ElMessage.success(isFavorited.value ? '已收藏' : '已取消收藏')
  }
}

const handleSkip = async () => {
  if (!userStore.userId) {
    ElMessage.warning('请先填写兴趣问卷')
    router.push('/quiz')
    return
  }
  
  const res = await userAction({
    user_id: userStore.userId,
    content_id: detail.value.id,
    action_type: 'skip'
  })
  
  if (res.code === 0) {
    ElMessage.success('已记录，将减少此类推荐')
    router.back()
  }
}

const handleImgError = (e) => {
  e.target.src = '/images/cover/s01.jpg'
}

const goBack = () => {
  router.back()
}

/** 进入详情页自动把预约区块滚进视野（用锚点参数触发） */
onMounted(() => {
  fetchDetail().then(() => {
    if (route.query.book === '1') scrollToBooking()
  })
})
</script>

<style scoped>
.detail-page {
  max-width: 800px;
  margin: 0 auto;
}

.back-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--text-secondary);
  cursor: pointer;
  margin-bottom: 16px;
  font-size: 14px;
  transition: color 0.3s;
}

.back-btn:hover {
  color: var(--primary-color);
}

.detail-content {
  background: white;
  border-radius: var(--radius-lg);
  overflow: hidden;
  box-shadow: var(--shadow-md);
}

.detail-header {
  position: relative;
  width: 100%;
  height: 320px;
}

.detail-header img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.header-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 20px 24px;
  background: linear-gradient(to top, rgba(0,0,0,0.7), transparent);
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
}

.category-badge {
  background: rgba(139, 0, 0, 0.9);
  color: white;
  padding: 6px 14px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 500;
}

.rating-box {
  background: rgba(0, 0, 0, 0.6);
  color: #ffd700;
  padding: 6px 12px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 4px;
}

.detail-body {
  padding: 32px;
}

.detail-title {
  font-size: 28px;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 16px;
}

.detail-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 24px;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
  padding: 20px;
  background: var(--bg-page);
  border-radius: var(--radius-md);
  margin-bottom: 28px;
}

.info-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.info-icon {
  width: 36px;
  height: 36px;
  background: var(--bg-gold);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--primary-color);
  flex-shrink: 0;
}

.info-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.info-label {
  font-size: 12px;
  color: var(--text-muted);
}

.info-value {
  font-size: 14px;
  color: var(--text-primary);
  font-weight: 500;
}

.detail-section {
  margin-bottom: 28px;
}

.detail-section h3 {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.detail-section h3::before {
  content: '';
  width: 3px;
  height: 18px;
  background: var(--primary-color);
  border-radius: 2px;
}

.detail-desc {
  font-size: 15px;
  line-height: 1.8;
  color: var(--text-secondary);
  text-align: justify;
}

.stats-bar {
  display: flex;
  gap: 24px;
  padding: 16px 0;
  border-top: 1px solid var(--border-color);
  border-bottom: 1px solid var(--border-color);
  margin-bottom: 24px;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: var(--text-muted);
}

.action-bar {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.action-bar .el-button {
  flex: 1;
  min-width: 100px;
}

.comments-wrap {
  margin-top: 28px;
  padding-top: 24px;
  border-top: 1px solid var(--border-color);
}

.gallery-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}

.gallery-item {
  width: 100%;
  height: 118px;
  border-radius: 8px;
  overflow: hidden;
  cursor: pointer;
}

.gallery-item :deep(img) {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.35s;
}

.gallery-item:hover :deep(img) {
  transform: scale(1.06);
}

.gallery-item:first-child {
  grid-column: span 2;
  height: 244px;
}

.img-fallback {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 110px;
  background: var(--bg-page);
  color: var(--text-muted);
  font-size: 12px;
}

.gallery-note {
  margin-top: 10px;
  font-size: 11px;
  color: var(--text-muted);
  line-height: 1.5;
}

@media (max-width: 600px) {
  .detail-header {
    height: 220px;
  }

  .detail-body {
    padding: 20px;
  }

  .detail-title {
    font-size: 22px;
  }

  .info-grid {
    grid-template-columns: 1fr;
  }

  .gallery-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .gallery-item,
  .gallery-item:first-child {
    height: 110px;
    grid-column: span 1;
  }
}
</style>
