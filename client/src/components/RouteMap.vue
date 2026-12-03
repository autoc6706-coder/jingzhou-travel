<template>
  <div class="route-map">
    <svg
      v-if="layout"
      class="route-map__svg"
      :viewBox="`0 0 ${VW} ${VH}`"
      preserveAspectRatio="xMidYMid meet"
      role="img"
      :aria-label="`游览路线示意图，共 ${stops.length} 站`"
    >
      <defs>
        <linearGradient id="routeLine" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#22d3ee" />
          <stop offset="100%" stop-color="#34d399" />
        </linearGradient>
        <filter id="routeShadow" x="-40%" y="-40%" width="180%" height="180%">
          <feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="#8B0000" flood-opacity="0.18" />
        </filter>
      </defs>

      <!-- 背景网格：仅作视觉参考，不代表实际地图要素 -->
      <g class="route-map__grid">
        <template v-for="i in 9" :key="`v${i}`">
          <line :x1="(VW / 10) * i" y1="0" :x2="(VW / 10) * i" :y2="VH" />
        </template>
        <template v-for="i in 6" :key="`h${i}`">
          <line x1="0" :y1="(VH / 7) * i" :x2="VW" :y2="(VH / 7) * i" />
        </template>
      </g>

      <!-- 路线折线 -->
      <polyline
        class="route-map__path"
        :points="pathPoints"
        fill="none"
        stroke="url(#routeLine)"
        stroke-width="4"
        stroke-linecap="round"
        stroke-linejoin="round"
      />

      <!-- 起点 -->
      <g v-if="originPoint" :transform="`translate(${originPoint.x},${originPoint.y})`">
        <circle r="11" fill="#8B0000" opacity="0.15" />
        <circle r="6.5" fill="#8B0000" stroke="#fff" stroke-width="2" />
        <text class="route-map__tag" x="12" y="4">{{ originLabel }}</text>
      </g>

      <!-- 站点 -->
      <g
        v-for="(p, i) in stopPoints"
        :key="p.id"
        :transform="`translate(${p.x},${p.y})`"
        class="route-map__stop"
      >
        <circle r="12" fill="#8B0000" filter="url(#routeShadow)" />
        <text class="route-map__num" y="4.5" text-anchor="middle">{{ i + 1 }}</text>
        <text class="route-map__name" x="17" y="4.5">{{ p.title }}</text>
      </g>
    </svg>

    <div v-else class="route-map__empty">生成路线后，这里会显示路线示意图</div>

    <div class="route-map__legend">
      <span class="legend-note">示意图 · 依据真实坐标按比例绘制，非实际地图</span>
      <span v-if="scaleBar" class="legend-scale">
        <i :style="{ width: scaleBar.px + 'px' }"></i>
        {{ scaleBar.label }}
      </span>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  /** { lat, lng, name } */
  origin: { type: Object, default: null },
  /** [{ id, title, lat, lng, order }] */
  stops: { type: Array, default: () => [] }
})

const VW = 720
const VH = 380
const PAD = 58

/** 1 度纬度 ≈ 111.32 km，用于比例尺换算 */
const KM_PER_DEG = 111.32

const layout = computed(() => {
  const pts = []
  if (props.origin) pts.push({ ...props.origin, kind: 'origin' })
  props.stops.forEach((s) => pts.push({ ...s, kind: 'stop' }))
  if (!pts.length) return null

  const lats = pts.map((p) => p.lat)
  const lngs = pts.map((p) => p.lng)
  const minLat = Math.min(...lats)
  const maxLat = Math.max(...lats)
  const minLng = Math.min(...lngs)
  const maxLng = Math.max(...lngs)

  // 经度方向按纬度做余弦校正，避免高纬度处被横向拉伸
  const kx = Math.cos(((minLat + maxLat) / 2) * (Math.PI / 180))
  const spanX = Math.max((maxLng - minLng) * kx, 0.0008)
  const spanY = Math.max(maxLat - minLat, 0.0008)

  const scale = Math.min((VW - PAD * 2) / spanX, (VH - PAD * 2) / spanY)
  const offX = (VW - spanX * scale) / 2
  const offY = (VH - spanY * scale) / 2

  const project = (p) => ({
    x: offX + (p.lng - minLng) * kx * scale,
    y: offY + (maxLat - p.lat) * scale
  })

  return { project, scale, kx }
})

const originPoint = computed(() =>
  props.origin && layout.value ? layout.value.project(props.origin) : null
)

const stopPoints = computed(() =>
  layout.value ? props.stops.map((s) => ({ ...s, ...layout.value.project(s) })) : []
)

const originLabel = computed(() => {
  const name = props.origin && props.origin.name
  return name && name.length > 8 ? name.slice(0, 8) + '…' : name || '起点'
})

const pathPoints = computed(() => {
  const all = []
  if (originPoint.value) all.push(originPoint.value)
  stopPoints.value.forEach((p) => all.push({ x: p.x, y: p.y }))
  return all.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')
})

/** 自动挑选一个视觉长度合适的比例尺 */
const scaleBar = computed(() => {
  if (!layout.value) return null
  const pxPerKm = layout.value.scale / KM_PER_DEG
  const candidates = [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100]
  let picked = candidates[candidates.length - 1]
  for (const km of candidates) {
    const px = km * pxPerKm
    if (px >= 60 && px <= 170) {
      picked = km
      break
    }
  }
  const px = Math.round(picked * pxPerKm)
  if (!Number.isFinite(px) || px < 20) return null
  return {
    px: Math.min(px, 200),
    label: picked >= 1 ? `${picked} km` : `${picked * 1000} m`
  }
})
</script>

<style scoped>
.route-map {
  background: linear-gradient(180deg, #fffdf8 0%, #fff8f0 100%);
  border: 1px solid var(--border-gold);
  border-radius: var(--radius-md);
  overflow: hidden;
}

.route-map__svg {
  display: block;
  width: 100%;
  height: auto;
  min-height: 240px;
}

.route-map__grid line {
  stroke: #eadfcc;
  stroke-width: 1;
  stroke-dasharray: 3 7;
}

.route-map__path {
  stroke-dasharray: 9 7;
  animation: route-flow 1.6s linear infinite;
}

@keyframes route-flow {
  to {
    stroke-dashoffset: -32;
  }
}

.route-map__num {
  fill: #fff;
  font-size: 13px;
  font-weight: 700;
}

.route-map__name {
  fill: #43312b;
  font-size: 13px;
  font-weight: 600;
}

.route-map__tag {
  fill: #8b0000;
  font-size: 12px;
  font-weight: 700;
}

.route-map__empty {
  padding: 48px 16px;
  text-align: center;
  color: var(--text-muted);
  font-size: 14px;
}

.route-map__legend {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 16px;
  align-items: center;
  justify-content: space-between;
  padding: 8px 14px 10px;
  border-top: 1px dashed var(--border-color);
  font-size: 12px;
  color: var(--text-muted);
}

.legend-scale {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.legend-scale i {
  display: inline-block;
  height: 6px;
  border: 1px solid var(--text-muted);
  border-top: none;
}

@media (prefers-reduced-motion: reduce) {
  .route-map__path {
    animation: none;
  }
}
</style>
