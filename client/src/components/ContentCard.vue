<template>
  <div class="content-card card-chu" v-reveal @click="goDetail">
    <div class="card-image">
      <img :src="item.image" :alt="item.title" @error="handleImgError" />
      <div class="card-category">
        {{ categoryMap[item.category] || item.category }}
      </div>
      <div class="card-rating" v-if="item.rating">
        <el-icon><Star /></el-icon>
        {{ item.rating }}
      </div>
      <!-- 预约徽标：点击直接进入详情页的预约区块 -->
      <button
        v-if="needBooking"
        type="button"
        class="card-booking"
        :style="bookingStyle"
        @click.stop="goBooking"
      >
        🎫 {{ item.booking.typeLabel }}
      </button>
    </div>
    <div class="card-content">
      <h3 class="card-title">{{ item.title }}</h3>
      <p class="card-desc">{{ item.description }}</p>
      <div class="card-tags" v-if="item.tags">
        <span class="tag-chu" v-for="tag in tagList.slice(0, 3)" :key="tag">{{ tag }}</span>
      </div>
      <div class="card-footer">
        <div class="card-location" v-if="item.location">
          <el-icon><LocationInformation /></el-icon>
          {{ item.location }}
        </div>
        <div class="card-stats">
          <span class="stat-item">
            <el-icon><View /></el-icon>
            {{ item.view_count || 0 }}
          </span>
          <span class="stat-item" :class="{ active: isLiked }" @click.stop="handleLike">
            <el-icon><Star /></el-icon>
            {{ item.like_count || 0 }}
          </span>
        </div>
      </div>
    </div>
    <!-- 推荐理由 -->
    <div class="recommend-reason" v-if="item.recommend_reason">
      <el-icon><MagicStick /></el-icon>
      {{ item.recommend_reason }}
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { Star, LocationInformation, View, MagicStick } from '@element-plus/icons-vue'
import { userAction } from '@/api/user'
import { useUserStore } from '@/store/user'
import { ElMessage } from 'element-plus'

const props = defineProps({
  item: {
    type: Object,
    required: true
  },
  isLiked: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['like', 'favorite'])

const router = useRouter()
const userStore = useUserStore()
const liked = ref(props.isLiked)

const categoryMap = {
  scenic: '🏛️ 文旅景点',
  food: '🍜 美食推荐',
  culture: '📚 文化知识',
  news: '📰 资讯活动'
}

const tagList = computed(() => {
  return props.item.tags ? props.item.tags.split(',') : []
})

const goDetail = () => {
  router.push(`/detail/${props.item.id}`)
}

/** 是否需要在卡片上提示预约（免费免预约、到店消费类不提示，避免干扰） */
const needBooking = computed(() => {
  const t = props.item.booking?.type
  return t === 'reserve' || t === 'ticket' || t === 'signup'
})

const BOOKING_TONE = {
  warn: { fg: '#7a4a00', bg: 'rgba(255, 244, 222, 0.96)' },
  primary: { fg: '#8B0000', bg: 'rgba(255, 236, 236, 0.96)' },
  info: { fg: '#2F4F4F', bg: 'rgba(238, 245, 245, 0.96)' }
}

const bookingStyle = computed(() => {
  const t = BOOKING_TONE[props.item.booking?.tone] || BOOKING_TONE.warn
  return { color: t.fg, background: t.bg }
})

/** 直达详情页并自动滚动到预约区块 */
const goBooking = () => {
  router.push({ path: `/detail/${props.item.id}`, query: { book: '1' } })
}

const handleImgError = (e) => {
  e.target.src = '/images/cover/s01.jpg'
}

const handleLike = async () => {
  if (!userStore.userId) {
    ElMessage.warning('请先完善您的兴趣画像')
    router.push('/quiz')
    return
  }
  
  const res = await userAction({
    user_id: userStore.userId,
    content_id: props.item.id,
    action_type: 'like'
  })
  
  if (res.code === 0) {
    liked.value = res.data.action === 'add'
    emit('like', liked.value)
    ElMessage.success(liked.value ? '已点赞' : '已取消点赞')
  }
}
</script>

<style scoped>
.content-card {
  display: flex;
  flex-direction: column;
  cursor: pointer;
  position: relative;
}

.card-image {
  position: relative;
  width: 100%;
  height: 180px;
  overflow: hidden;
}

.card-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s ease;
}

.content-card:hover .card-image img {
  transform: scale(1.05);
}

.card-category {
  position: absolute;
  top: 12px;
  left: 12px;
  background: rgba(139, 0, 0, 0.9);
  color: white;
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;
}

.card-rating {
  position: absolute;
  top: 12px;
  right: 12px;
  background: rgba(0, 0, 0, 0.6);
  color: #ffd700;
  padding: 4px 8px;
  border-radius: 6px;
  font-size: 12px;
  display: flex;
  align-items: center;
  gap: 3px;
}

.card-booking {
  position: absolute;
  left: 12px;
  bottom: 12px;
  max-width: calc(100% - 24px);
  padding: 5px 11px;
  border: none;
  border-radius: 9999px;
  font-size: 12px;
  font-weight: 700;
  font-family: inherit;
  cursor: pointer;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  backdrop-filter: blur(6px);
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.16);
  transition: transform 0.22s cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 0.22s ease;
}

.card-booking:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.22);
}

.card-content {
  padding: 16px;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 8px;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.card-desc {
  font-size: 13px;
  color: var(--text-secondary);
  line-height: 1.5;
  margin-bottom: 12px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  flex: 1;
}

.card-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 12px;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 12px;
  border-top: 1px solid var(--border-color);
  font-size: 12px;
  color: var(--text-muted);
}

.card-location {
  display: flex;
  align-items: center;
  gap: 4px;
}

.card-stats {
  display: flex;
  gap: 12px;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 3px;
  cursor: pointer;
  transition: color 0.3s;
}

.stat-item:hover {
  color: var(--primary-color);
}

.stat-item.active {
  color: var(--secondary-color);
}

.stat-item.active :deep(svg) {
  fill: var(--secondary-color);
}

.recommend-reason {
  background: linear-gradient(135deg, #FFF9E6, #FFF0CC);
  padding: 8px 16px;
  font-size: 12px;
  color: var(--primary-color);
  display: flex;
  align-items: center;
  gap: 6px;
  border-top: 1px solid var(--border-gold);
}
</style>
