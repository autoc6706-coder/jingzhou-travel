<template>
  <div class="home-page">
    <!-- Hero Banner -->
    <section class="hero-banner">
      <div class="hero-bg"></div>
      <div class="hero-content">
        <h1 class="hero-title">
          <span class="title-main">楚韵荆州</span>
          <span class="title-sub">千年古城 · 美食之都</span>
        </h1>

        <!-- 首屏打字机叙事：循环平滑打出身份关键词（带呼吸感闪烁光标） -->
        <div class="hero-typewriter">
          <TypewriterText :words="identityWords" />
        </div>

        <p class="hero-desc">探索荆州的历史文化、特色美食与风土人情</p>

        <div class="hero-actions">
          <el-button type="primary" size="large" class="btn-primary" @click="goQuiz">
            <el-icon><MagicStick /></el-icon>
            开启专属推荐
          </el-button>
          <el-button size="large" class="btn-outline" @click="goExplore">
            <el-icon><Compass /></el-icon>
            浏览全部内容
          </el-button>

          <!-- 惊喜交互：点击在光标处发射彩带粒子 + 气泡反馈 -->
          <el-button size="large" class="btn-outline" @click="handleCopyEmail">
            <el-icon><CopyDocument /></el-icon>
            复制邮箱
          </el-button>
          <el-button size="large" class="btn-outline" @click="handleSayHi">
            <el-icon><ChatDotRound /></el-icon>
            打招呼
          </el-button>
        </div>
      </div>
      <div class="hero-decoration">
        <div class="deco-item deco-1">🏯</div>
        <div class="deco-item deco-2">🏮</div>
        <div class="deco-item deco-3">🍜</div>
        <div class="deco-item deco-4">📜</div>
      </div>
    </section>

    <!-- 分类入口 -->
    <section class="categories-section">
      <h2 class="section-title">探索分类</h2>
      <div class="category-grid">
        <div 
          class="category-item card-chu" 
          v-for="cat in categories" 
          :key="cat.key"
          v-reveal="{ step: 80 }"
          @click="goCategory(cat.key)"
        >
          <div class="cat-icon">{{ cat.icon }}</div>
          <div class="cat-info">
            <h3>{{ cat.name }}</h3>
            <p>{{ cat.desc }}</p>
            <span class="cat-count">{{ cat.count }} 个内容</span>
          </div>
        </div>
      </div>
    </section>

    <!-- 热门推荐 -->
    <section class="hot-section">
      <div class="section-header">
        <h2 class="section-title">热门推荐</h2>
        <el-button text type="primary" @click="goExplore">
          查看更多 <el-icon><ArrowRight /></el-icon>
        </el-button>
      </div>
      <div class="content-grid">
        <ContentCard v-for="item in hotList" :key="item.id" :item="item" />
      </div>
    </section>

    <!-- 智能推荐入口 -->
    <section class="smart-section">
      <div class="smart-card" v-reveal>
        <div class="smart-left">
          <div class="smart-icon">🎯</div>
          <div>
            <h2>智能推荐</h2>
            <p>根据您的身份和兴趣，为您精准推送荆州文旅美食内容</p>
          </div>
        </div>
        <el-button type="primary" size="large" class="btn-gold" @click="goRecommend">
          查看我的推荐
          <el-icon><ArrowRight /></el-icon>
        </el-button>
      </div>
    </section>

    <!-- 实时定位入口 -->
    <section class="nearby-section">
      <div class="nearby-card" v-reveal>
        <div class="nearby-left">
          <div class="nearby-icon">📍</div>
          <div>
            <h2>实时定位 · 附近的荆州</h2>
            <p>授权定位后，按你所在位置推荐最近的历史文化、特色美食与风土人情，并一键生成游览路线</p>
          </div>
        </div>
        <el-button type="primary" size="large" class="btn-gold" @click="goNearby">
          定位并规划路线
          <el-icon><ArrowRight /></el-icon>
        </el-button>
      </div>
    </section>

    <!-- 热门标签 -->
    <section class="tags-section">
      <h2 class="section-title">热门标签</h2>
      <div class="tags-cloud" v-reveal>
        <span 
          class="tag-item" 
          v-for="tag in hotTags" 
          :key="tag.tag"
          :style="{ fontSize: getTagSize(tag.count) + 'px' }"
          @click="searchByTag(tag.tag)"
        >
          #{{ tag.tag }}
        </span>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { MagicStick, Compass, ArrowRight, CopyDocument, ChatDotRound } from '@element-plus/icons-vue'
import { getContentList, getCategoryStats, getHotTags } from '@/api/content'
import ContentCard from '@/components/ContentCard.vue'
import TypewriterText from '@/components/TypewriterText.vue'
import { celebrate } from '@/utils/celebrate'

const router = useRouter()

/* ---- 首屏打字机关键词（占位内容，替换成你自己的即可） ---- */
const identityWords = [
  '千年楚文化的讲述者',
  '江汉平原的美食向导',
  '古城荆州的文化地图',
  'AI 驱动的旅行推荐官'
]

/* ---- 联系邮箱（占位内容，请替换为真实邮箱） ---- */
const CONTACT_EMAIL = 'you@example.com'

const categories = ref([
  { key: 'scenic', name: '文旅景点', icon: '🏛️', desc: '荆州名胜古迹一网打尽', count: 0 },
  { key: 'food', name: '美食推荐', icon: '🍜', desc: '地道荆州美味全攻略', count: 0 },
  { key: 'culture', name: '文化知识', icon: '📚', desc: '了解楚文化的博大精深', count: 0 },
  { key: 'news', name: '资讯活动', icon: '🎉', desc: '最新活动资讯不错过', count: 0 }
])

const hotList = ref([])
const hotTags = ref([])

const fetchCategories = async () => {
  const res = await getCategoryStats()
  if (res.code === 0) {
    categories.value.forEach(cat => {
      const found = res.data.find(d => d.key === cat.key)
      if (found) cat.count = found.count
    })
  }
}

const fetchHotList = async () => {
  const res = await getContentList({ sort: 'hot', pageSize: 6 })
  if (res.code === 0) {
    hotList.value = res.data.list
  }
}

const fetchHotTags = async () => {
  const res = await getHotTags()
  if (res.code === 0) {
    hotTags.value = res.data.slice(0, 15)
  }
}

const getTagSize = (count) => {
  const minSize = 14
  const maxSize = 24
  const maxCount = Math.max(...hotTags.value.map(t => t.count), 1)
  return minSize + (count / maxCount) * (maxSize - minSize)
}

const goCategory = (key) => {
  router.push({ path: '/explore', query: { category: key } })
}

const goExplore = () => {
  router.push('/explore')
}

const goQuiz = () => {
  router.push('/quiz')
}

const goRecommend = () => {
  router.push('/recommend')
}

const goNearby = () => {
  router.push('/nearby')
}

const searchByTag = (tag) => {
  router.push({ path: '/explore', query: { tag } })
}

/* ---- 惊喜交互：彩带粒子 + 气泡反馈 ---- */

/** 取点击坐标；键盘触发时回退到元素中心 */
const pointFrom = (e) => {
  if (e && (e.clientX || e.clientY)) {
    return { x: e.clientX, y: e.clientY }
  }
  const el = e && (e.currentTarget || e.target)
  const rect = el && el.getBoundingClientRect ? el.getBoundingClientRect() : null
  if (rect) return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
  return { x: window.innerWidth / 2, y: window.innerHeight / 2 }
}

/** 复制邮箱 → 在光标处发射彩带 */
const handleCopyEmail = async (e) => {
  const { x, y } = pointFrom(e)
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(CONTACT_EMAIL)
    } else {
      const ta = document.createElement('textarea')
      ta.value = CONTACT_EMAIL
      ta.style.cssText = 'position:fixed;top:-1000px;opacity:0'
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      ta.remove()
    }
    celebrate(x, y, '邮箱已复制 ✓')
  } catch (err) {
    celebrate(x, y, '复制失败，请手动复制')
  }
}

/** 打个招呼 → 在光标处发射彩带 */
const handleSayHi = (e) => {
  const { x, y } = pointFrom(e)
  celebrate(x, y, '你好呀，很高兴认识你 👋')
}

onMounted(() => {
  fetchCategories()
  fetchHotList()
  fetchHotTags()
})
</script>

<style scoped>
.home-page {
  display: flex;
  flex-direction: column;
  gap: 48px;
}

/* Hero Banner */
.hero-banner {
  position: relative;
  background: linear-gradient(135deg, var(--primary-dark) 0%, var(--primary-color) 50%, var(--primary-light) 100%);
  border-radius: var(--radius-lg);
  padding: 60px 40px;
  overflow: hidden;
  margin: -8px 0 0;
}

.hero-bg {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-image: 
    radial-gradient(circle at 20% 30%, rgba(255, 215, 0, 0.15) 0%, transparent 50%),
    radial-gradient(circle at 80% 70%, rgba(218, 165, 32, 0.1) 0%, transparent 50%);
}

.hero-content {
  position: relative;
  z-index: 2;
  color: white;
  max-width: 600px;
}

.hero-title {
  margin-bottom: 16px;
}

.title-main {
  display: block;
  font-size: 48px;
  font-weight: 800;
  letter-spacing: 8px;
  background: linear-gradient(to right, #ffd700, #ffb347, #ffd700);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.title-sub {
  display: block;
  font-size: 20px;
  font-weight: 400;
  letter-spacing: 6px;
  color: rgba(255, 255, 255, 0.9);
  margin-top: 8px;
}

/* 打字机叙事容器：固定最小高度，避免字符增减导致页面抖动 */
.hero-typewriter {
  min-height: 36px;
  margin-bottom: 14px;
  display: flex;
  align-items: center;
  font-size: 20px;
  font-weight: 600;
  letter-spacing: 2px;
  color: #ffe9a8;
  text-shadow: 0 2px 12px rgba(255, 215, 0, 0.35);
}

.hero-desc {
  font-size: 16px;
  color: rgba(255, 255, 255, 0.85);
  margin-bottom: 32px;
  line-height: 1.8;
}

.hero-actions {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
}

.btn-primary {
  background: linear-gradient(135deg, #ffd700, #ffb347) !important;
  border: none !important;
  color: var(--primary-dark) !important;
  font-weight: 600 !important;
  padding: 14px 28px !important;
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(255, 215, 0, 0.4);
}

.btn-outline {
  background: transparent !important;
  border: 2px solid rgba(255, 255, 255, 0.5) !important;
  color: white !important;
}

.btn-outline:hover {
  border-color: white !important;
  background: rgba(255, 255, 255, 0.1) !important;
}

.hero-decoration {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  width: 40%;
  pointer-events: none;
}

.deco-item {
  position: absolute;
  font-size: 48px;
  opacity: 0.2;
  animation: float 6s ease-in-out infinite;
}

.deco-1 { top: 20%; right: 20%; animation-delay: 0s; }
.deco-2 { top: 50%; right: 40%; animation-delay: 1.5s; }
.deco-3 { top: 30%; right: 60%; animation-delay: 3s; }
.deco-4 { top: 60%; right: 15%; animation-delay: 2s; }

@keyframes float {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-20px); }
}

/* 分类入口 */
.categories-section {
  margin-top: 8px;
}

.category-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
}

.category-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
  cursor: pointer;
}

.category-item:hover {
  border-color: var(--secondary-color);
}

.cat-icon {
  font-size: 44px;
  flex-shrink: 0;
}

.cat-info {
  flex: 1;
}

.cat-info h3 {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 4px;
}

.cat-info p {
  font-size: 12px;
  color: var(--text-secondary);
  margin-bottom: 8px;
}

.cat-count {
  font-size: 12px;
  color: var(--primary-color);
  background: var(--bg-gold);
  padding: 2px 8px;
  border-radius: 10px;
}

/* 热门推荐 */
.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.content-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}

/* 智能推荐卡片 */
.smart-section {
  margin: 8px 0;
}

.smart-card {
  background: linear-gradient(135deg, #FFF9E6 0%, #FFEFD5 100%);
  border: 2px solid var(--border-gold);
  border-radius: var(--radius-lg);
  padding: 32px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 24px;
}

.smart-left {
  display: flex;
  align-items: center;
  gap: 20px;
}

.smart-icon {
  font-size: 56px;
}

.smart-left h2 {
  font-size: 22px;
  color: var(--primary-dark);
  margin-bottom: 6px;
}

.smart-left p {
  font-size: 14px;
  color: var(--text-secondary);
}

/* 实时定位入口卡片 */
.nearby-section {
  margin: 8px 0;
}

.nearby-card {
  background: linear-gradient(135deg, #eefbf6 0%, #e6f7ff 100%);
  border: 2px solid #b7e4d8;
  border-radius: var(--radius-lg);
  padding: 32px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 24px;
}

.nearby-left {
  display: flex;
  align-items: center;
  gap: 20px;
}

.nearby-icon {
  font-size: 56px;
}

.nearby-left h2 {
  font-size: 22px;
  color: #0f5d54;
  margin-bottom: 6px;
}

.nearby-left p {
  font-size: 14px;
  color: var(--text-secondary);
  line-height: 1.7;
}

/* 热门标签 */
.tags-cloud {
  background: white;
  border-radius: var(--radius-lg);
  padding: 32px;
  box-shadow: var(--shadow-sm);
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  justify-content: center;
  align-items: center;
}

.tag-item {
  color: var(--primary-color);
  cursor: pointer;
  transition: all 0.3s;
  font-weight: 500;
}

.tag-item:hover {
  color: var(--secondary-color);
  transform: scale(1.1);
}

/* 响应式 */
@media (max-width: 900px) {
  .hero-banner {
    padding: 40px 24px;
  }
  
  .title-main {
    font-size: 36px;
    letter-spacing: 4px;
  }
  
  .title-sub {
    font-size: 16px;
    letter-spacing: 3px;
  }

  .hero-typewriter {
    font-size: 16px;
    min-height: 30px;
    letter-spacing: 1px;
  }
  
  .category-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .content-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .smart-card {
    flex-direction: column;
    text-align: center;
  }
  
  .smart-left {
    flex-direction: column;
  }

  .nearby-card {
    flex-direction: column;
    text-align: center;
    padding: 24px;
  }

  .nearby-left {
    flex-direction: column;
  }

  .nearby-icon {
    font-size: 44px;
  }
}

@media (max-width: 560px) {
  .category-grid {
    grid-template-columns: 1fr;
  }
  
  .content-grid {
    grid-template-columns: 1fr;
  }
  
  .hero-decoration {
    display: none;
  }
}
</style>
