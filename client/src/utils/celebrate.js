/**
 * celebrate() —— 原生 Canvas 彩带粒子 + 气泡反馈
 *
 * 设计要点：
 * - 不引入任何第三方粒子库，全部原生实现；
 * - 单例全屏 canvas（pointer-events: none），动画结束即销毁，零常驻开销；
 * - requestAnimationFrame + deltaTime 驱动，帧率与刷新率对齐（60fps）；
 * - 粒子数量按屏幕宽度自适应，移动端自动降档，保证触摸滚动顺畅；
 * - 尊重 prefers-reduced-motion：只弹气泡，不发射粒子。
 */

const COLORS = [
  '#22d3ee', '#34d399', '#fbbf24', '#f472b6',
  '#a78bfa', '#60a5fa', '#fb7185', '#FFD700'
]

let canvas = null
let ctx = null
let dpr = 1
let particles = []
let rafId = null
let lastTime = 0

function reducedMotion() {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

function particleBudget() {
  const w = window.innerWidth
  if (w < 480) return 36   // 移动端降档
  if (w < 900) return 56
  return 80
}

function ensureCanvas() {
  if (canvas) return
  canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  canvas.style.cssText =
    'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9999'
  document.body.appendChild(canvas)
  ctx = canvas.getContext('2d')
  resize()
  window.addEventListener('resize', resize, { passive: true })
}

function resize() {
  if (!canvas || !ctx) return
  dpr = Math.min(window.devicePixelRatio || 1, 2)
  canvas.width = Math.floor(window.innerWidth * dpr)
  canvas.height = Math.floor(window.innerHeight * dpr)
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
}

function teardown() {
  if (rafId) cancelAnimationFrame(rafId)
  rafId = null
  particles = []
  lastTime = 0
  if (canvas) {
    window.removeEventListener('resize', resize)
    canvas.remove()
    canvas = null
    ctx = null
  }
}

function spawn(x, y, count) {
  for (let i = 0; i < count; i++) {
    // 以点击点为圆心，向上方扇形喷射
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2.0
    const speed = 5 + Math.random() * 9
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed + (Math.random() - 0.5) * 3,
      vy: Math.sin(angle) * speed - Math.random() * 3,
      w: 5 + Math.random() * 7,
      h: 3 + Math.random() * 5,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.34,
      color: COLORS[(Math.random() * COLORS.length) | 0],
      life: 1,
      decay: 0.008 + Math.random() * 0.008
    })
  }
}

function frame(now) {
  if (!ctx || !canvas) return
  if (!lastTime) lastTime = now
  // deltaTime 归一化到 60fps，保证不同刷新率下速度一致
  const dt = Math.min((now - lastTime) / 16.667, 3)
  lastTime = now

  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i]
    p.vy += 0.32 * dt          // 重力
    p.vx *= 0.992              // 空气阻力
    p.vy *= 0.992
    p.x += p.vx * dt
    p.y += p.vy * dt
    p.rot += p.vr * dt
    p.life -= p.decay * dt

    if (p.life <= 0 || p.y > window.innerHeight + 60) {
      particles.splice(i, 1)
      continue
    }

    ctx.save()
    ctx.globalAlpha = Math.max(p.life, 0)
    ctx.translate(p.x, p.y)
    ctx.rotate(p.rot)
    ctx.fillStyle = p.color
    ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h)
    ctx.restore()
  }

  if (particles.length > 0) {
    rafId = requestAnimationFrame(frame)
  } else {
    teardown()
  }
}

/** 在 (x, y) 处发射一波彩带 */
function burst(x, y) {
  if (typeof document === 'undefined' || reducedMotion()) return
  ensureCanvas()
  resize()
  spawn(x, y, particleBudget())
  if (!rafId) {
    lastTime = 0
    rafId = requestAnimationFrame(frame)
  }
}

/** 在 (x, y) 附近弹出一个气泡提示 */
function bubble(x, y, text) {
  if (typeof document === 'undefined') return
  const el = document.createElement('div')
  el.textContent = text
  el.setAttribute('role', 'status')
  el.style.cssText = [
    'position:fixed',
    `left:${Math.round(x)}px`,
    `top:${Math.round(y)}px`,
    'transform:translate(-50%,-50%) scale(0.86)',
    'padding:8px 16px',
    'border-radius:9999px',
    'background:linear-gradient(135deg,#22d3ee,#34d399)',
    'color:#04241f',
    'font-size:13px',
    'font-weight:700',
    'white-space:nowrap',
    'pointer-events:none',
    'z-index:10000',
    'box-shadow:0 10px 30px rgba(16,185,129,.35)',
    'opacity:0',
    'will-change:transform,opacity'
  ].join(';')
  document.body.appendChild(el)

  if (reducedMotion()) {
    el.style.opacity = '1'
    setTimeout(() => el.remove(), 1200)
    return
  }

  requestAnimationFrame(() => {
    el.style.transition = 'transform .28s cubic-bezier(.2,.8,.2,1), opacity .28s ease'
    el.style.transform = 'translate(-50%,-160%) scale(1)'
    el.style.opacity = '1'
  })
  setTimeout(() => {
    el.style.transform = 'translate(-50%,-300%) scale(.9)'
    el.style.opacity = '0'
  }, 1000)
  setTimeout(() => el.remove(), 1500)
}

/** 一步到位：在鼠标位置发射彩带 + 弹出气泡 */
export function celebrate(x, y, text) {
  burst(x, y)
  bubble(x, y, text)
}

export { burst, bubble }
