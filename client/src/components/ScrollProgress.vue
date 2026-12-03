<template>
  <!-- 顶部全局滚动进度条：固定 h-1，渐变色 from-cyan-400 to-emerald-400 -->
  <div
    class="scroll-progress fixed top-0 left-0 right-0 h-1 pointer-events-none"
    aria-hidden="true"
  >
    <div
      class="scroll-progress__bar h-full w-full bg-gradient-to-r from-cyan-400 to-emerald-400"
      :style="{ transform: `scaleX(${progress})` }"
    ></div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'

const progress = ref(0)
let ticking = false

/** 用 transform: scaleX 更新，只走合成层，不触发重排 */
function update() {
  ticking = false
  const doc = document.documentElement
  const max = doc.scrollHeight - doc.clientHeight
  const y = window.scrollY || doc.scrollTop || 0
  progress.value = max > 0 ? Math.min(Math.max(y / max, 0), 1) : 0
}

function onScroll() {
  if (ticking) return
  ticking = true
  requestAnimationFrame(update)
}

onMounted(() => {
  update()
  // passive 监听，不阻塞触摸滚动
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll, { passive: true })
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', onScroll)
})
</script>

<style scoped>
.scroll-progress {
  z-index: 999;
  background: rgba(139, 0, 0, 0.06);
}

.scroll-progress__bar {
  transform-origin: 0 50%;
  will-change: transform;
  box-shadow: 0 0 10px rgba(52, 211, 153, 0.45);
}
</style>
