/**
 * v-reveal —— 滚动渐入指令（纯原生 IntersectionObserver，无任何第三方动效库）
 *
 * 稳定性设计（保证任何情况下都不白屏）：
 * 1. 元素【默认完全可见】（opacity: 1）。只有在 JS 确认「支持 IntersectionObserver」
 *    且「用户未要求减少动效」之后，才补上 .reveal-init 隐藏初始态。
 *    —— 脚本未执行 / 报错 / 浏览器过旧，元素一律保持可见。
 * 2. 每个元素挂一个兜底定时器：超时且元素确实在视口内时强制显示，杜绝卡死。
 * 3. 只动画 opacity / transform，走 GPU 合成层，不触发重排，稳定 60fps。
 * 4. 动画结束后清掉内联 transition-delay，避免影响卡片自身的 hover 过渡。
 *
 * 用法：
 *   <div v-reveal>...</div>
 *   <div v-reveal="{ delay: 120 }">...</div>
 *   <div v-reveal="{ step: 90 }">...</div>   <!-- 同一批进入时的错开间隔(ms) -->
 */

const SUPPORTS_IO =
  typeof window !== 'undefined' && typeof IntersectionObserver !== 'undefined'

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

const FALLBACK_MS = 3000
const TRANSITION_MS = 640

let observer = null
let batchIndex = 0

function reveal(el, delay) {
  if (el.classList.contains('reveal-in')) return
  if (el._revealTimer) {
    clearTimeout(el._revealTimer)
    el._revealTimer = null
  }
  if (delay > 0) el.style.transitionDelay = `${delay}ms`
  el.classList.remove('reveal-init')
  el.classList.add('reveal-in')
  // 动效结束后清除内联 delay，避免拖慢 hover 等后续过渡
  setTimeout(
    () => {
      el.style.transitionDelay = ''
    },
    delay + TRANSITION_MS + 60
  )
}

function getObserver() {
  if (observer) return observer
  observer = new IntersectionObserver(
    (entries) => {
      batchIndex = 0
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        const el = entry.target
        const base = Number(el.dataset.revealDelay || 0)
        const step = Number(el.dataset.revealStep || 70)
        reveal(el, base + batchIndex * step)
        batchIndex += 1
        observer.unobserve(el)
      })
    },
    { rootMargin: '0px 0px -6% 0px', threshold: 0.06 }
  )
  return observer
}

export default {
  mounted(el, binding) {
    // 降级路径：保持元素默认可见，不做任何隐藏
    if (!SUPPORTS_IO || prefersReducedMotion()) return

    const opts = binding.value || {}
    if (opts.delay) el.dataset.revealDelay = String(opts.delay)
    if (opts.step) el.dataset.revealStep = String(opts.step)

    el.classList.add('reveal-init')
    getObserver().observe(el)

    // 兜底：万一观察器未回调，只要元素在视口内就强制显示
    el._revealTimer = setTimeout(() => {
      el._revealTimer = null
      const rect = el.getBoundingClientRect()
      const inViewport = rect.top < window.innerHeight && rect.bottom > 0
      if (inViewport) reveal(el, 0)
    }, FALLBACK_MS)
  },

  unmounted(el) {
    if (el._revealTimer) {
      clearTimeout(el._revealTimer)
      el._revealTimer = null
    }
    if (observer) observer.unobserve(el)
  }
}
