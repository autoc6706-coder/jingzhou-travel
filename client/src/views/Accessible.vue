<template>
  <div class="care-page">
    <!-- 页面头：温暖宣言 -->
    <section class="care-hero card-chu">
      <div class="care-hero-main">
        <h1>无障碍服务 · 一路同行</h1>
        <p class="care-pledge">
          愿每一位朋友——无论步履轻快，还是借助轮椅前行；无论青春年少，还是华发长者——
          都能自在畅游荆州。这里有为您准备的轮椅友好路线、沿途的卫生间与饮水点，
          以及随时在线的语音与呼叫帮助。
        </p>
        <div class="care-hero-actions">
          <button class="speak-btn" @click="speakIntro">🔊 听我介绍本页</button>
          <el-button v-if="!care.elderMode" class="btn-gold" @click="care.toggleElderMode()">
            开启长辈模式（大字体）
          </el-button>
          <el-button v-else class="btn-gold" @click="care.toggleElderMode()">退出长辈模式</el-button>
        </div>
      </div>
    </section>

    <!-- 功能页签 -->
    <el-tabs v-model="activeTab" class="care-tabs">
      <!-- ============ 轮椅友好路线 ============ -->
      <el-tab-pane label="♿ 轮椅友好路线" name="route">
        <section class="card-chu care-block">
          <h2 class="section-title">为您规划一条从容的路</h2>
          <p class="care-desc">
            路线会自动避开台阶多、通行困难的站点，并标记沿途的无障碍卫生间与直饮水点。
            节奏按舒缓标准估算——慢慢走，好好看。
          </p>

          <div class="route-options">
            <el-radio-group v-model="routeLevel">
              <el-radio value="friendly">只选「轮椅全程友好」的站点</el-radio>
              <el-radio value="all">也包含「主游线可通行」的站点（局部有台阶，建议陪同）</el-radio>
            </el-radio-group>
            <div class="route-stops-count">
              <span>计划游览</span>
              <el-input-number v-model="maxStops" :min="2" :max="6" />
              <span>站</span>
            </div>
          </div>

          <div class="route-actions">
            <el-button type="primary" size="large" :loading="routeLoading" @click="generateRoute">
              {{ route ? '重新为我规划' : '一键生成轮椅友好路线' }}
            </el-button>
            <button v-if="route" class="speak-btn" @click="speakRoute">🔊 播报路线</button>
          </div>
          <p class="locate-hint" v-if="geoMessage">{{ geoMessage }}</p>

          <!-- 路线结果 -->
          <div v-if="route" class="route-result">
            <div class="route-summary">
              <div class="summary-item">
                <span class="summary-num">{{ route.summary.stopCount }}</span>
                <span class="summary-label">游览站点</span>
              </div>
              <div class="summary-item">
                <span class="summary-num">{{ route.summary.totalKm }}</span>
                <span class="summary-label">总里程（公里）</span>
              </div>
              <div class="summary-item">
                <span class="summary-num">{{ route.summary.totalText }}</span>
                <span class="summary-label">预计全程</span>
              </div>
            </div>

            <div class="care-tips">
              <p v-for="(tip, i) in route.summary.tips" :key="i">💡 {{ tip }}</p>
            </div>

            <ol class="route-stops">
              <li v-for="stop in route.stops" :key="stop.id" class="route-stop">
                <div class="stop-order">{{ stop.order }}</div>
                <div class="stop-body">
                  <div class="stop-head">
                    <strong>{{ stop.title }}</strong>
                    <span class="access-badge" :style="{ background: stop.access.levelColor }">
                      {{ stop.access.levelIcon }} {{ stop.access.levelName }}
                    </span>
                  </div>
                  <p class="stop-meta">
                    从「{{ stop.fromName }}」出发约 {{ stop.legKm }} 公里 · 建议停留 {{ stop.stayMin }} 分钟
                  </p>
                  <p class="stop-note">{{ stop.access.note }}</p>
                  <div class="stop-facilities" v-if="stop.access.facilities.length">
                    <span v-for="f in stop.access.facilities" :key="f.key" class="tag-chu">
                      {{ f.icon }} {{ f.name }}
                    </span>
                  </div>
                  <button class="speak-btn" @click="speakStop(stop)">🔊 播报本站点</button>
                </div>
              </li>
            </ol>

            <!-- 沿途顺路设施 -->
            <div v-if="route.alongFacilities.length" class="along-facilities">
              <h3>沿途为您留意的贴心设施</h3>
              <ul>
                <li v-for="f in route.alongFacilities" :key="f.id">
                  {{ f.typeIcon }} <strong>{{ f.name }}</strong>
                  <span class="along-near">（近「{{ f.nearStop }}」）</span>
                  <span class="along-note">{{ f.note }}</span>
                </li>
              </ul>
            </div>
          </div>
        </section>
      </el-tab-pane>

      <!-- ============ 附近贴心设施 ============ -->
      <el-tab-pane label="🚻 附近贴心设施" name="facilities">
        <section class="card-chu care-block">
          <h2 class="section-title">卫生间 · 母婴室 · 直饮水，一查便知</h2>
          <p class="care-desc">
            出门在外，最要紧的事先说清楚。为您按距离整理好附近的设施，需要时不用着急。
          </p>

          <div class="facility-filter">
            <button
              class="filter-chip"
              :class="{ active: !facilityType }"
              @click="facilityType = ''; loadFacilities()"
            >全部</button>
            <button
              v-for="t in facilityTypes"
              :key="t.key"
              class="filter-chip"
              :class="{ active: facilityType === t.key }"
              @click="facilityType = t.key; loadFacilities()"
            >{{ t.icon }} {{ t.name }}</button>
          </div>

          <div class="facility-locate">
            <el-button size="small" :loading="geoLoading" @click="locateThenLoad">
              📍 按我的位置排序
            </el-button>
            <span class="locate-hint" v-if="geoMessage">{{ geoMessage }}</span>
          </div>

          <div v-loading="facilitiesLoading" class="facility-list">
            <div v-for="f in facilities" :key="f.id" class="facility-item">
              <div class="facility-icon">{{ f.typeIcon }}</div>
              <div class="facility-body">
                <div class="facility-head">
                  <strong>{{ f.name }}</strong>
                  <span v-if="f.distance !== undefined" class="facility-dist">
                    约 {{ f.distance }} 公里 · 步行 {{ f.walkMin }} 分钟
                  </span>
                </div>
                <p class="facility-addr">📍 {{ f.address }} · {{ f.openTime }}</p>
                <p class="facility-note">{{ f.note }}</p>
                <button class="speak-btn" @click="speakFacility(f)">🔊 播报</button>
              </div>
            </div>
            <div v-if="!facilitiesLoading && !facilities.length" class="empty-state">
              <div class="empty-icon">🌿</div>
              <p>该类型暂时没有收录设施，换个类型看看吧</p>
            </div>
          </div>
        </section>
      </el-tab-pane>

      <!-- ============ 无障碍出行指南 ============ -->
      <el-tab-pane label="💗 出行指南" name="guide">
        <section class="card-chu care-block">
          <h2 class="section-title">每个地方，都为你说清楚</h2>
          <p class="care-desc">
            我们把各处景点与街区的无障碍情况如实整理如下：哪里全程平坦，哪里需要搭把手，
            都提前告诉您，让出行心里有底。
          </p>

          <div class="level-legend">
            <div v-for="(lv, key) in accessLevels" :key="key" class="legend-item">
              <span class="access-badge" :style="{ background: lv.color }">{{ lv.icon }} {{ lv.name }}</span>
              <span class="legend-desc">{{ lv.desc }}</span>
            </div>
          </div>

          <div v-loading="stopsLoading" class="stops-list">
            <div v-for="s in friendlyStops" :key="s.id" class="guide-item">
              <div class="guide-head">
                <strong>{{ s.title }}</strong>
                <span class="access-badge" :style="{ background: s.access.levelColor }">
                  {{ s.access.levelIcon }} {{ s.access.levelName }}
                </span>
                <span v-if="s.distance !== undefined" class="facility-dist">约 {{ s.distance }} 公里</span>
              </div>
              <p class="stop-note">{{ s.access.note }}</p>
              <div class="stop-facilities" v-if="s.access.facilities.length">
                <span v-for="f in s.access.facilities" :key="f.key" class="tag-chu">{{ f.icon }} {{ f.name }}</span>
              </div>
              <div class="guide-actions">
                <router-link class="guide-link" :to="`/detail/${s.id}`">查看详情 →</router-link>
                <button class="speak-btn" @click="speakGuide(s)">🔊 播报</button>
              </div>
            </div>
          </div>
        </section>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useCareStore } from '@/store/care'
import { useGeolocation } from '@/composables/useGeolocation'
import {
  getCareOverview,
  getCareFacilities,
  getFriendlyStops,
  planAccessibleRoute
} from '@/api/accessibility'

const care = useCareStore()
const { coords, message: geoMsg, locate } = useGeolocation()

const activeTab = ref('route')
const facilityTypes = ref([])
const accessLevels = ref({})
const pledgeText = ref('')

// —— 轮椅友好路线 ——
const routeLevel = ref('friendly')
const maxStops = ref(4)
const route = ref(null)
const routeLoading = ref(false)
const geoMessage = ref('')

// —— 设施查询 ——
const facilityType = ref('')
const facilities = ref([])
const facilitiesLoading = ref(false)
const geoLoading = ref(false)

// —— 出行指南 ——
const friendlyStops = ref([])
const stopsLoading = ref(false)

onMounted(async () => {
  try {
    const res = await getCareOverview()
    if (res.code === 0) {
      facilityTypes.value = res.data.facilityTypes
      accessLevels.value = res.data.accessLevels
      pledgeText.value = res.data.pledge
    }
  } catch (e) { /* 页面基础渲染不受影响 */ }

  loadFacilities()
  loadFriendlyStops()

  if (care.voiceAssist) {
    care.speak('欢迎来到无障碍服务页面。这里可以规划轮椅友好路线，查询附近的无障碍卫生间、母婴室和直饮水点。')
  }
})

onBeforeUnmount(() => care.stopSpeak())

// ---------- 路线 ----------
async function generateRoute() {
  routeLoading.value = true
  geoMessage.value = ''
  try {
    const pos = await locate()
    if (!pos) {
      geoMessage.value = (geoMsg.value || '暂未获取到定位') + '，已以荆州古城为起点为您规划。'
    }
    const res = await planAccessibleRoute({
      lat: pos?.lat,
      lng: pos?.lng,
      maxStops: maxStops.value,
      level: routeLevel.value
    })
    if (res.code === 0) {
      route.value = res.data
      if (care.voiceAssist) speakRoute()
    } else {
      alert(res.message || '暂时没有规划成功，请稍后再试')
    }
  } finally {
    routeLoading.value = false
  }
}

function speakIntro() {
  care.speak(
    '无障碍服务页面。我们为您准备了轮椅友好路线，自动避开台阶多的站点；' +
    '还可以查询附近的无障碍卫生间、母婴室和直饮水点。愿您在荆州玩得安心、舒心。'
  )
}

function speakRoute() {
  if (!route.value) return
  const names = route.value.stops.map((s) => `第${s.order}站，${s.title}`).join('。')
  care.speak(
    `为您规划的轮椅友好路线，共 ${route.value.summary.stopCount} 站，` +
    `全程约 ${route.value.summary.totalKm} 公里，预计 ${route.value.summary.totalText}。${names}。` +
    '沿途已标记无障碍卫生间和直饮水点，愿您一路从容。'
  )
}

function speakStop(stop) {
  care.speak(
    `${stop.title}，${stop.access.levelName}。${stop.access.note} 建议停留约 ${stop.stayMin} 分钟。`
  )
}

// ---------- 设施 ----------
async function loadFacilities() {
  facilitiesLoading.value = true
  try {
    const params = {}
    if (facilityType.value) params.type = facilityType.value
    if (coords.value) {
      params.lat = coords.value.lat
      params.lng = coords.value.lng
    }
    const res = await getCareFacilities(params)
    if (res.code === 0) facilities.value = res.data.facilities
  } finally {
    facilitiesLoading.value = false
  }
}

async function locateThenLoad() {
  geoLoading.value = true
  try {
    const pos = await locate()
    geoMessage.value = pos ? '已按您的位置就近排序' : (geoMsg.value || '暂未获取到定位，按类型为您展示')
    await loadFacilities()
  } finally {
    geoLoading.value = false
  }
}

function speakFacility(f) {
  const dist = f.distance !== undefined ? `距离您约 ${f.distance} 公里。` : ''
  care.speak(`${f.name}。${dist}位于${f.address}，开放时间 ${f.openTime}。${f.note}`)
}

// ---------- 指南 ----------
async function loadFriendlyStops() {
  stopsLoading.value = true
  try {
    const res = await getFriendlyStops()
    if (res.code === 0) friendlyStops.value = res.data.stops
  } finally {
    stopsLoading.value = false
  }
}

function speakGuide(s) {
  care.speak(`${s.title}，${s.access.levelName}。${s.access.note}`)
}
</script>

<style scoped>
.care-page { display: flex; flex-direction: column; gap: 20px; }

.care-hero {
  padding: 28px;
  background: linear-gradient(135deg, #fff 0%, var(--bg-gold) 100%);
  border: 1px solid var(--border-gold);
}

.care-hero h1 {
  color: var(--primary-dark);
  font-size: 28px;
  margin-bottom: 12px;
}

.care-pledge {
  color: var(--text-secondary);
  font-size: 15px;
  line-height: 1.9;
  max-width: 720px;
}

.care-hero-actions {
  margin-top: 16px;
  display: flex;
  gap: 12px;
  align-items: center;
  flex-wrap: wrap;
}

.care-block { padding: 24px; }

.care-desc {
  color: var(--text-secondary);
  margin-bottom: 18px;
  line-height: 1.8;
}

/* 路线 */
.route-options {
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin-bottom: 16px;
}

.route-stops-count { display: flex; align-items: center; gap: 10px; }

.route-actions { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; }

.locate-hint { color: var(--text-muted); font-size: 13px; margin-top: 10px; }

.route-result { margin-top: 24px; display: flex; flex-direction: column; gap: 18px; }

.route-summary {
  display: flex;
  gap: 16px;
  background: var(--bg-gold);
  border-radius: var(--radius-md);
  padding: 18px;
}

.summary-item { flex: 1; text-align: center; display: flex; flex-direction: column; gap: 4px; }
.summary-num { font-size: 22px; font-weight: 700; color: var(--primary-color); }
.summary-label { font-size: 13px; color: var(--text-secondary); }

.care-tips {
  background: #f0f7f0;
  border: 1px solid #cfe5cf;
  border-radius: var(--radius-md);
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  color: #2d5a2d;
  font-size: 14px;
  line-height: 1.7;
}

.route-stops { list-style: none; display: flex; flex-direction: column; gap: 14px; }

.route-stop {
  display: flex;
  gap: 14px;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  padding: 16px;
  background: var(--bg-card);
}

.stop-order {
  flex: none;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--primary-color), var(--primary-light));
  color: #fff;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}

.stop-body { flex: 1; display: flex; flex-direction: column; gap: 8px; }

.stop-head { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.stop-head strong { font-size: 17px; color: var(--primary-dark); }

.access-badge {
  color: #fff;
  font-size: 12px;
  padding: 2px 10px;
  border-radius: 12px;
  font-weight: 600;
}

.stop-meta { font-size: 13px; color: var(--text-muted); }
.stop-note { font-size: 14px; color: var(--text-secondary); line-height: 1.7; }

.stop-facilities { display: flex; flex-wrap: wrap; gap: 6px; }

.along-facilities {
  border-top: 1px dashed var(--border-color);
  padding-top: 16px;
}

.along-facilities h3 { color: var(--primary-dark); margin-bottom: 10px; font-size: 16px; }
.along-facilities ul { list-style: none; display: flex; flex-direction: column; gap: 10px; }
.along-facilities li { font-size: 14px; line-height: 1.7; }
.along-near { color: var(--text-muted); font-size: 13px; }
.along-note { display: block; color: var(--text-secondary); font-size: 13px; padding-left: 24px; }

/* 设施 */
.facility-filter { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 14px; }

.filter-chip {
  border: 1px solid var(--border-color);
  background: var(--bg-card);
  border-radius: 18px;
  padding: 7px 14px;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
}

.filter-chip.active {
  background: var(--primary-color);
  border-color: var(--primary-color);
  color: #fff;
  font-weight: 600;
}

.facility-locate { display: flex; align-items: center; gap: 12px; margin-bottom: 16px; flex-wrap: wrap; }

.facility-list { display: flex; flex-direction: column; gap: 12px; min-height: 120px; }

.facility-item {
  display: flex;
  gap: 14px;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  padding: 14px 16px;
  background: var(--bg-card);
}

.facility-icon { font-size: 28px; flex: none; }
.facility-body { flex: 1; display: flex; flex-direction: column; gap: 6px; }
.facility-head { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.facility-head strong { color: var(--primary-dark); font-size: 16px; }
.facility-dist { font-size: 13px; color: var(--primary-light); font-weight: 600; }
.facility-addr { font-size: 13px; color: var(--text-muted); }
.facility-note { font-size: 14px; color: var(--text-secondary); line-height: 1.7; }

/* 指南 */
.level-legend {
  display: flex;
  flex-direction: column;
  gap: 10px;
  background: var(--bg-gold);
  border-radius: var(--radius-md);
  padding: 14px 16px;
  margin-bottom: 18px;
}

.legend-item { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.legend-desc { font-size: 13px; color: var(--text-secondary); }

.stops-list { display: flex; flex-direction: column; gap: 14px; min-height: 120px; }

.guide-item {
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  padding: 16px;
  background: var(--bg-card);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.guide-head { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.guide-head strong { font-size: 17px; color: var(--primary-dark); }

.guide-actions { display: flex; align-items: center; gap: 12px; }
.guide-link { font-size: 14px; font-weight: 600; }

/* 长辈模式额外放大（全局规则之外，本页专属微调） */
:deep(html.elder-mode) .care-pledge,
:global(html.elder-mode) .care-pledge { font-size: 19px; }
:global(html.elder-mode) .stop-note,
:global(html.elder-mode) .facility-note { font-size: 17px; }
:global(html.elder-mode) .stop-head strong,
:global(html.elder-mode) .guide-head strong { font-size: 21px; }
:global(html.elder-mode) .filter-chip { font-size: 16px; padding: 10px 18px; }
:global(html.elder-mode) .access-badge { font-size: 15px; padding: 4px 14px; }
:global(html.elder-mode) .care-hero h1 { font-size: 34px; }

@media (max-width: 768px) {
  .care-hero { padding: 20px; }
  .care-hero h1 { font-size: 22px; }
  .route-summary { flex-direction: column; gap: 10px; }
  .route-stop { flex-direction: column; }
}
</style>
