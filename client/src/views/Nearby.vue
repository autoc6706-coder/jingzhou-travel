<template>
  <div class="nearby-page">
    <!-- ============ 定位卡片 ============ -->
    <section class="loc-card card-chu" v-reveal>
      <div class="loc-head">
        <div class="loc-title">
          <span class="loc-icon">📍</span>
          <div>
            <h2>实时定位</h2>
            <p class="loc-sub">授权后即可按你所在位置推荐荆州的历史文化、特色美食与风土人情</p>
          </div>
        </div>
        <span class="loc-status" :class="`is-${status}`">
          <i class="dot"></i>{{ statusText }}
        </span>
      </div>

      <div class="loc-body">
        <div class="loc-metrics">
          <div class="metric">
            <span class="m-label">当前坐标</span>
            <span class="m-value mono">{{ coordText }}</span>
          </div>
          <div class="metric">
            <span class="m-label">定位精度</span>
            <span class="m-value">{{ accuracyText }}</span>
          </div>
          <div class="metric">
            <span class="m-label">最近区县</span>
            <span class="m-value">{{ regionText }}</span>
          </div>
          <div class="metric">
            <span class="m-label">距荆州古城</span>
            <span class="m-value">{{ distanceText }}</span>
          </div>
          <div class="metric">
            <span class="m-label">更新时间</span>
            <span class="m-value">{{ updatedText }}</span>
          </div>
        </div>

        <div class="loc-actions">
          <el-button type="primary" :loading="status === 'locating'" @click="doLocate">
            <el-icon><Aim /></el-icon>
            {{ coords ? '重新定位' : '获取我的位置' }}
          </el-button>
          <el-button
            :type="watching ? 'danger' : 'default'"
            @click="toggleWatch"
            :disabled="!isSupported() || !isSecure()"
          >
            <el-icon><Position /></el-icon>
            {{ watching ? '停止实时跟踪' : '开启实时跟踪' }}
          </el-button>
          <el-button @click="applyFallback">
            <el-icon><MapLocation /></el-icon>
            用荆州古城
          </el-button>
        </div>

        <el-alert
          v-if="geoMessage && !isOk"
          class="loc-alert"
          :title="geoMessage"
          type="warning"
          :closable="false"
          show-icon
        />
        <el-alert
          v-else-if="!inJingzhou"
          class="loc-alert"
          :title="`你当前距荆州约 ${locationInfo.distanceToJingzhou} km，推荐内容仍是荆州本地；生成路线时会自动以荆州古城为起点`"
          type="info"
          :closable="false"
          show-icon
        />
        <p class="loc-privacy">
          🔒 位置仅用于本次推荐与路线计算，不会上传保存，停止跟踪后即失效
        </p>
      </div>
    </section>

    <!-- ============ 就近推荐 ============ -->
    <section class="rec-section">
      <div class="section-head" v-reveal>
        <h2 class="section-title">附近的荆州</h2>
        <p class="section-desc">
          按你所在位置由近到远排序，覆盖历史文化、特色美食、风土人情与文旅景点
        </p>
      </div>

      <div v-if="loadingNearby" class="loading-wrap">
        <el-skeleton :rows="4" animated />
      </div>

      <template v-else>
        <div v-for="t in themes" :key="t.key" class="theme-block" v-reveal>
          <div class="theme-head">
            <h3 class="theme-name">
              <span class="theme-icon">{{ t.icon }}</span>{{ t.name }}
            </h3>
            <span class="theme-desc">{{ t.desc }}</span>
          </div>

          <div class="item-grid">
            <div
              v-for="item in t.items"
              :key="`${t.key}-${item.id}`"
              class="item-card card-chu"
              :class="{ selected: selectedIds.includes(item.id) }"
            >
              <div class="item-main" @click="goDetail(item.id)">
                <div class="item-thumb" :style="thumbStyle(item.image)">
                  <span class="thumb-badge">{{ categoryLabel(item.category) }}</span>
                </div>
                <div class="item-info">
                  <h4>{{ item.title }}</h4>
                  <p class="item-desc">{{ item.description }}</p>
                  <div class="item-meta">
                    <span class="dist">📍 {{ formatDistance(item.distance) }}</span>
                    <span class="eta">🚶 {{ item.walkMin }} 分</span>
                    <span class="eta">🚗 {{ item.driveMin }} 分</span>
                    <span class="rating">★ {{ item.rating }}</span>
                  </div>
                </div>
              </div>
              <div class="item-actions">
                <button
                  v-if="needBooking(item)"
                  type="button"
                  class="book-btn"
                  @click.stop="goBooking(item.id)"
                >
                  🎫 {{ item.booking.typeLabel }}
                </button>
                <el-button
                  class="add-btn"
                  :type="selectedIds.includes(item.id) ? 'success' : 'default'"
                  size="small"
                  @click.stop="toggleSelect(item.id)"
                >
                  {{ selectedIds.includes(item.id) ? '已加入' : '加入路线' }}
                </el-button>
              </div>
            </div>
          </div>
        </div>
      </template>
    </section>

    <!-- ============ 路线规划 ============ -->
    <section class="route-section">
      <div class="route-card card-chu" v-reveal>
        <div class="route-head">
          <div>
            <h2 class="route-title">🗺️ 游览路线生成</h2>
            <p class="route-sub">
              自动挑选顺路的站点并优化访问顺序，也可把上面收藏的站点排成一条线
            </p>
          </div>
          <span v-if="selectedIds.length" class="picked-count">已选 {{ selectedIds.length }} 站</span>
        </div>

        <div class="route-controls">
          <div class="ctl">
            <span class="ctl-label">出行方式</span>
            <el-radio-group v-model="mode" size="small">
              <el-radio-button value="walk">步行</el-radio-button>
              <el-radio-button value="drive">驾车</el-radio-button>
            </el-radio-group>
          </div>

          <div class="ctl" v-if="!selectedIds.length">
            <span class="ctl-label">站点数量</span>
            <el-radio-group v-model="maxStops" size="small">
              <el-radio-button v-for="n in [3, 4, 5, 6, 8]" :key="n" :value="n">{{ n }} 站</el-radio-button>
            </el-radio-group>
          </div>

          <div class="ctl ctl-btns">
            <el-button type="primary" :loading="planning" @click="generateRoute">
              <el-icon><Guide /></el-icon>
              {{ selectedIds.length ? '用已选站点生成' : '智能生成路线' }}
            </el-button>
            <el-button v-if="selectedIds.length" @click="clearSelection">清空已选</el-button>
          </div>
        </div>

        <div v-if="routeResult" class="route-result">
          <div class="summary-bar">
            <div class="sum">
              <span class="sum-num">{{ routeResult.summary.stopCount }}</span>
              <span class="sum-label">个站点</span>
            </div>
            <div class="sum">
              <span class="sum-num">{{ routeResult.summary.totalKm }}</span>
              <span class="sum-label">公里</span>
            </div>
            <div class="sum">
              <span class="sum-num">{{ routeResult.summary.travelText }}</span>
              <span class="sum-label">在途</span>
            </div>
            <div class="sum">
              <span class="sum-num">{{ routeResult.summary.totalText }}</span>
              <span class="sum-label">预计全程（含游览停留）</span>
            </div>
          </div>

          <div class="route-note-row">
            <p class="route-note">
              起点：{{ routeResult.origin.name }} · {{ routeResult.modeName }}（约
              {{ routeResult.speedKmh }} km/h） · 覆盖 {{ routeResult.summary.themeCount }} 类主题
            </p>
            <el-button size="small" @click="copyShareLink">
              <el-icon><Link /></el-icon>
              复制行程链接
            </el-button>
          </div>

          <RouteMap :origin="routeResult.origin" :stops="routeResult.stops" />

          <ol class="timeline">
            <li v-for="s in routeResult.stops" :key="s.id" class="tl-item">
              <span class="tl-index">{{ s.order }}</span>
              <div class="tl-body">
                <div class="tl-title-row">
                  <h4 @click="goDetail(s.id)">{{ s.title }}</h4>
                  <span class="tl-themes">{{ s.themeNames.join(' · ') }}</span>
                </div>
                <p class="tl-desc">{{ s.description }}</p>
                <div class="tl-meta">
                  <span>距上一站 {{ formatDistance(s.legKm) }} · {{ s.legMin }} 分钟</span>
                  <span>建议停留 {{ s.stayMin }} 分钟</span>
                  <span v-if="s.address">{{ s.address }}</span>
                </div>
                <div class="tl-actions" v-if="needBooking(s)">
                  <button type="button" class="book-btn" @click.stop="goBooking(s.id)">
                    🎫 {{ s.booking.typeLabel }}
                  </button>
                </div>
              </div>
            </li>
          </ol>

          <p class="route-disclaimer">
            路线为按真实坐标计算的参考方案，未包含实时路况与公共交通换乘；出行前请以实际导航为准。
          </p>
        </div>

        <div v-else class="route-empty">
          <el-empty description="还没有生成路线，点上面的按钮试试" :image-size="80" />
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Aim, Position, MapLocation, Guide } from '@element-plus/icons-vue'
import { getNearby, planRoute } from '@/api/geo'
import { useGeolocation, JINGZHOU_FALLBACK } from '@/composables/useGeolocation'
import RouteMap from '@/components/RouteMap.vue'

const router = useRouter()
const route = useRoute()

// 解构后 ref 在模板中会自动解包，模板里直接用 status / coords / watching 即可
const {
  status,
  coords,
  message: geoMessage,
  updatedAt,
  watching,
  source,
  locate,
  startWatch,
  stopWatch,
  useFallback: fallbackToJingzhou,
  setManual: setManualCoords,
  isSupported,
  isSecure
} = useGeolocation()

const themes = ref([])
const locationInfo = ref({})
const loadingNearby = ref(false)
const planning = ref(false)
const mode = ref('walk')
const maxStops = ref(5)
const selectedIds = ref([])
const routeResult = ref(null)

const isOk = computed(() => status.value === 'success')
const inJingzhou = computed(() => locationInfo.value.inJingzhou !== false)

const STATUS_TEXT = {
  idle: '未定位',
  locating: '定位中…',
  success: '已定位',
  denied: '授权被拒绝',
  unavailable: '无法获取位置',
  timeout: '定位超时',
  unsupported: '浏览器不支持',
  insecure: '需 HTTPS 环境',
  error: '定位失败'
}
const statusText = computed(() => STATUS_TEXT[status.value] || '未定位')

const coordText = computed(() =>
  coords.value ? `${coords.value.lat.toFixed(4)}, ${coords.value.lng.toFixed(4)}` : '—'
)
const accuracyText = computed(() => {
  const a = coords.value && coords.value.accuracy
  if (!a) {
    if (source.value === 'fallback') return '兜底起点'
    if (source.value === 'manual') return '手动指定'
    return '—'
  }
  return a >= 1000 ? `约 ${(a / 1000).toFixed(1)} km` : `约 ${a} m`
})
const regionText = computed(() => locationInfo.value.nearestRegion || '—')
const distanceText = computed(() =>
  locationInfo.value.distanceToJingzhou === undefined ? '—' : `${locationInfo.value.distanceToJingzhou} km`
)
const updatedText = computed(() =>
  updatedAt.value ? new Date(updatedAt.value).toLocaleTimeString('zh-CN', { hour12: false }) : '—'
)

const CATEGORY_LABEL = { scenic: '景点', food: '美食', culture: '文化', news: '资讯' }
const categoryLabel = (c) => CATEGORY_LABEL[c] || '内容'

const formatDistance = (km) => {
  if (km === undefined || km === null) return '—'
  if (km < 1) return `${Math.round(km * 1000)} m`
  return `${Number(km).toFixed(km < 10 ? 1 : 0)} km`
}

const thumbStyle = (img) => (img ? { backgroundImage: `url("${img}")` } : {})

const goDetail = (id) => router.push(`/detail/${id}`)

/** 是否需要提示预约（免预约 / 到店消费类不提示，避免干扰） */
const needBooking = (item) => {
  const t = item?.booking?.type
  return t === 'reserve' || t === 'ticket' || t === 'signup'
}

/** 跳到详情页并自动定位到「门票预约」区块 */
const goBooking = (id) => router.push({ path: `/detail/${id}`, query: { book: '1' } })

async function loadNearby() {
  const p = coords.value || JINGZHOU_FALLBACK
  loadingNearby.value = true
  try {
    const res = await getNearby({ lat: p.lat, lng: p.lng, perTheme: 4 })
    if (res.code === 0) {
      themes.value = res.data.themes
      locationInfo.value = res.data.location
    }
  } catch (e) {
    ElMessage.error('推荐加载失败，请稍后重试')
  } finally {
    loadingNearby.value = false
  }
}

async function doLocate() {
  await locate()
  if (status.value === 'success') {
    await loadNearby()
  } else {
    // 定位失败时用兜底中心点保证页面仍可用
    fallbackToJingzhou()
    await loadNearby()
  }
}

function toggleWatch() {
  if (watching.value) {
    stopWatch()
  } else {
    startWatch()
    ElMessage.success('已开启实时跟踪，位置变化会自动刷新推荐')
  }
}

async function applyFallback() {
  fallbackToJingzhou()
  await loadNearby()
  ElMessage.info('已切换到荆州古城')
}

function toggleSelect(id) {
  const i = selectedIds.value.indexOf(id)
  if (i >= 0) selectedIds.value.splice(i, 1)
  else {
    if (selectedIds.value.length >= 8) {
      ElMessage.warning('最多选择 8 个站点')
      return
    }
    selectedIds.value.push(id)
  }
  routeResult.value = null
}

function clearSelection() {
  selectedIds.value = []
  routeResult.value = null
}

/** 把当前坐标 + 参数拼成可分享的行程链接 */
async function copyShareLink() {
  const p = coords.value || JINGZHOU_FALLBACK
  const url = `${window.location.origin}/nearby?lat=${p.lat}&lng=${p.lng}&mode=${mode.value}&stops=${maxStops.value}&plan=1`
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(url)
    } else {
      const ta = document.createElement('textarea')
      ta.value = url
      ta.style.cssText = 'position:fixed;top:-1000px;opacity:0'
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      ta.remove()
    }
    ElMessage.success('行程链接已复制，可直接分享')
  } catch (e) {
    ElMessage.warning('复制失败，可手动复制浏览器地址栏链接')
  }
}

async function generateRoute() {
  const p = coords.value || JINGZHOU_FALLBACK
  planning.value = true
  try {
    const body = {
      lat: p.lat,
      lng: p.lng,
      mode: mode.value,
      maxStops: maxStops.value
    }
    if (selectedIds.value.length) body.ids = selectedIds.value.slice()
    // 用户离荆州较远时，以荆州古城为起点规划「抵达后」的行程
    if (locationInfo.value.inJingzhou === false) body.anchor = 'jingzhou'

    const res = await planRoute(body)
    if (res.code === 0) {
      routeResult.value = res.data
      ElMessage.success('路线已生成')
    } else {
      ElMessage.warning(res.message || '没有匹配到合适的站点')
    }
  } catch (e) {
    ElMessage.error('路线生成失败，请稍后重试')
  } finally {
    planning.value = false
  }
}

// 实时跟踪时坐标变化 → 刷新推荐（8 秒轮询式节流，避免高频请求）
let lastKey = ''
let pollTimer = null

onMounted(async () => {
  // 支持 ?lat=&lng=&plan=1 直接进入某个坐标的推荐与行程（便于分享行程链接）
  const q = route.query
  const qLat = Number(q.lat)
  const qLng = Number(q.lng)
  const hasQueryCoords =
    q.lat !== undefined && q.lng !== undefined && Number.isFinite(qLat) && Number.isFinite(qLng)

  if (hasQueryCoords) {
    setManualCoords(qLat, qLng, '链接指定的位置')
    await loadNearby()
  } else {
    await doLocate()
  }

  if (q.plan === '1' || q.plan === 'true') {
    if (q.mode === 'drive') mode.value = 'drive'
    const n = parseInt(q.stops, 10)
    if (Number.isFinite(n) && n >= 2 && n <= 8) maxStops.value = n
    await generateRoute()
  }

  pollTimer = setInterval(() => {
    const c = coords.value
    if (!c || !watching.value || source.value !== 'gps') return
    const key = `${c.lat},${c.lng}`
    if (key === lastKey) return
    lastKey = key
    loadNearby()
  }, 8000)
})

onBeforeUnmount(() => {
  if (pollTimer) clearInterval(pollTimer)
  pollTimer = null
})
</script>

<style scoped>
.nearby-page {
  display: flex;
  flex-direction: column;
  gap: 40px;
  padding-bottom: 24px;
}

/* ---------- 定位卡片 ---------- */
.loc-card {
  background: linear-gradient(135deg, #fffdf8 0%, #fff6ea 100%);
  padding: 24px;
}

.loc-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  flex-wrap: wrap;
}

.loc-title {
  display: flex;
  gap: 12px;
  align-items: flex-start;
}

.loc-icon {
  font-size: 28px;
  line-height: 1;
}

.loc-title h2 {
  font-size: 20px;
  color: var(--primary-color);
  margin-bottom: 4px;
}

.loc-sub {
  font-size: 13px;
  color: var(--text-secondary);
}

.loc-status {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 12px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  background: #f3ede2;
  color: var(--text-secondary);
}

.loc-status .dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: currentColor;
}

.loc-status.is-success {
  background: rgba(52, 211, 153, 0.15);
  color: #0f766e;
}

.loc-status.is-locating {
  background: rgba(34, 211, 238, 0.16);
  color: #0e7490;
}

.loc-status.is-denied,
.loc-status.is-insecure,
.loc-status.is-unsupported,
.loc-status.is-error {
  background: rgba(220, 38, 38, 0.12);
  color: #b91c1c;
}

.loc-body {
  margin-top: 20px;
}

.loc-metrics {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 12px;
  margin-bottom: 18px;
}

.metric {
  background: #fff;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.m-label {
  font-size: 12px;
  color: var(--text-muted);
}

.m-value {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
}

.mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 13px;
}

.loc-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.loc-alert {
  margin-top: 16px;
}

.loc-privacy {
  margin-top: 12px;
  font-size: 12px;
  color: var(--text-muted);
}

/* ---------- 推荐 ---------- */
.rec-section {
  display: flex;
  flex-direction: column;
  gap: 22px;
}

.section-head .section-desc {
  font-size: 13px;
  color: var(--text-secondary);
  margin-top: 4px;
}

.loading-wrap {
  background: #fff;
  border-radius: var(--radius-md);
  padding: 20px;
}

.theme-block {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.theme-head {
  display: flex;
  align-items: baseline;
  gap: 10px;
  flex-wrap: wrap;
}

.theme-name {
  font-size: 17px;
  color: var(--primary-color);
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.theme-icon {
  font-size: 18px;
}

.theme-desc {
  font-size: 12px;
  color: var(--text-muted);
}

.item-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 14px;
}

.item-card {
  background: #fff;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.item-card.selected {
  border-color: #34d399;
  box-shadow: 0 0 0 2px rgba(52, 211, 153, 0.22);
}

.item-main {
  display: flex;
  gap: 12px;
  cursor: pointer;
}

.item-thumb {
  position: relative;
  flex: 0 0 76px;
  height: 76px;
  border-radius: var(--radius-sm);
  background-color: #f4ece0;
  background-size: cover;
  background-position: center;
}

.thumb-badge {
  position: absolute;
  left: 4px;
  bottom: 4px;
  padding: 1px 6px;
  border-radius: 4px;
  font-size: 10px;
  color: #fff;
  background: rgba(139, 0, 0, 0.82);
}

.item-info {
  min-width: 0;
  flex: 1;
}

.item-info h4 {
  font-size: 15px;
  color: var(--text-primary);
  margin-bottom: 4px;
}

.item-desc {
  font-size: 12px;
  color: var(--text-secondary);
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  margin-bottom: 6px;
}

.item-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 12px;
  color: var(--text-muted);
}

.item-meta .dist {
  color: var(--primary-color);
  font-weight: 600;
}

.item-meta .rating {
  color: #d48806;
  font-weight: 600;
}

.item-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

/* 预约入口（推荐卡片 / 路线时间轴共用） */
.book-btn {
  padding: 4px 11px;
  border: 1px solid rgba(139, 0, 0, 0.28);
  border-radius: 999px;
  background: #fff6f6;
  color: var(--primary-color);
  font-size: 12px;
  font-weight: 700;
  font-family: inherit;
  white-space: nowrap;
  cursor: pointer;
  transition: background 0.2s ease, color 0.2s ease, transform 0.2s ease;
}

.book-btn:hover {
  background: var(--primary-color);
  color: #fff;
  transform: translateY(-1px);
}

.tl-actions {
  margin-top: 8px;
}

.add-btn {
  align-self: flex-end;
}

/* ---------- 路线 ---------- */
.route-card {
  background: linear-gradient(135deg, #fffdf8 0%, #fff8f0 100%);
  padding: 24px;
}

.route-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 18px;
}

.route-title {
  font-size: 19px;
  color: var(--primary-color);
  margin-bottom: 4px;
}

.route-sub {
  font-size: 13px;
  color: var(--text-secondary);
}

.picked-count {
  padding: 4px 12px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  color: #0f766e;
  background: rgba(52, 211, 153, 0.16);
}

.route-controls {
  display: flex;
  flex-wrap: wrap;
  gap: 18px 28px;
  align-items: center;
  padding: 14px 16px;
  background: #fff;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
}

.ctl {
  display: flex;
  align-items: center;
  gap: 10px;
}

.ctl-label {
  font-size: 13px;
  color: var(--text-secondary);
  white-space: nowrap;
}

.ctl-btns {
  flex-wrap: wrap;
  gap: 10px;
}

.route-result {
  margin-top: 22px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.summary-bar {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 12px;
}

.sum {
  background: #fff;
  border: 1px solid var(--border-gold);
  border-radius: var(--radius-sm);
  padding: 12px 10px;
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.sum-num {
  font-size: 20px;
  font-weight: 700;
  color: var(--primary-color);
  line-height: 1.2;
}

.sum-label {
  font-size: 12px;
  color: var(--text-muted);
}

.route-note-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.route-note {
  font-size: 13px;
  color: var(--text-secondary);
}

.timeline {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 0;
  margin: 0;
}

.tl-item {
  display: flex;
  gap: 14px;
  background: #fff;
  border: 1px solid var(--border-color);
  border-left: 3px solid var(--secondary-color);
  border-radius: var(--radius-sm);
  padding: 14px 16px;
}

.tl-index {
  flex: 0 0 28px;
  height: 28px;
  border-radius: 50%;
  background: var(--primary-color);
  color: #fff;
  font-size: 13px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}

.tl-body {
  flex: 1;
  min-width: 0;
}

.tl-title-row {
  display: flex;
  align-items: baseline;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 4px;
}

.tl-title-row h4 {
  font-size: 15px;
  color: var(--text-primary);
  cursor: pointer;
}

.tl-title-row h4:hover {
  color: var(--primary-color);
}

.tl-themes {
  font-size: 11px;
  color: #0f766e;
  background: rgba(52, 211, 153, 0.14);
  padding: 1px 8px;
  border-radius: 999px;
}

.tl-desc {
  font-size: 12px;
  color: var(--text-secondary);
  line-height: 1.6;
  margin-bottom: 6px;
}

.tl-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  font-size: 12px;
  color: var(--text-muted);
}

.route-disclaimer {
  font-size: 12px;
  color: var(--text-muted);
  line-height: 1.7;
}

.route-empty {
  margin-top: 8px;
}

@media (max-width: 640px) {
  .loc-card,
  .route-card {
    padding: 16px;
  }

  .item-grid {
    grid-template-columns: 1fr;
  }

  .route-controls {
    flex-direction: column;
    align-items: flex-start;
    gap: 14px;
  }

  .summary-bar {
    grid-template-columns: repeat(2, 1fr);
  }

  .tl-item {
    padding: 12px;
  }
}
</style>
