/**
 * useGeolocation —— 浏览器实时定位封装
 *
 * 覆盖的能力：
 * - 一次性定位 getCurrentPosition（带超时与精度要求）
 * - 实时跟踪 watchPosition（可随时停止），每帧更新坐标与精度
 * - 完整的降级路径：不支持 / 非安全上下文(非 HTTPS) / 用户拒绝 / 定位超时 / 定位失败
 * - 降级后可用「荆州古城」作为兜底起点，保证功能永远可用，不会卡死
 *
 * 隐私说明：坐标只保存在浏览器内存与本次请求参数中，不写库、不上报、不做持久化。
 */
import { ref, onBeforeUnmount } from 'vue'

/** 荆州古城（古城墙一带），定位不可用时的兜底起点 */
export const JINGZHOU_FALLBACK = { lat: 30.3512, lng: 112.1958, name: '荆州古城' }

const ERROR_TEXT = {
  1: '你拒绝了定位授权，可在浏览器地址栏的权限设置中重新开启',
  2: '暂时获取不到位置信息（信号弱或被系统限制）',
  3: '定位超时，请到开阔处或稍后重试'
}

export function useGeolocation() {
  /** idle | locating | success | denied | unavailable | timeout | unsupported | insecure | error */
  const status = ref('idle')
  const coords = ref(null) // { lat, lng, accuracy }
  const message = ref('')
  const updatedAt = ref(null)
  const watching = ref(false)
  /** gps：来自设备定位；fallback：使用的兜底中心点 */
  const source = ref('gps')

  let watchId = null

  const isSupported = () =>
    typeof navigator !== 'undefined' && 'geolocation' in navigator && !!navigator.geolocation

  /** 定位 API 仅在 HTTPS 或 localhost 下可用 */
  const isSecure = () => {
    if (typeof window === 'undefined') return false
    if (window.isSecureContext) return true
    const h = window.location.hostname
    return h === 'localhost' || h === '127.0.0.1'
  }

  function applyPosition(pos, isWatch) {
    const c = pos.coords
    coords.value = {
      lat: Number(c.latitude.toFixed(6)),
      lng: Number(c.longitude.toFixed(6)),
      accuracy: Math.round(c.accuracy || 0)
    }
    status.value = 'success'
    source.value = 'gps'
    updatedAt.value = Date.now()
    message.value = isWatch ? '正在实时跟踪你的位置' : '定位成功'
  }

  function applyError(err) {
    const code = err && err.code
    if (code === 1) status.value = 'denied'
    else if (code === 2) status.value = 'unavailable'
    else if (code === 3) status.value = 'timeout'
    else status.value = 'error'
    message.value = ERROR_TEXT[code] || '定位失败，请稍后重试'
  }

  /** 一次性定位 */
  function locate(options = {}) {
    if (!isSupported()) {
      status.value = 'unsupported'
      message.value = '当前浏览器不支持定位，可先使用荆州古城作为起点'
      return Promise.resolve(null)
    }
    if (!isSecure()) {
      status.value = 'insecure'
      message.value = '非 HTTPS 环境下浏览器会禁用定位，可先使用荆州古城作为起点'
      return Promise.resolve(null)
    }

    status.value = 'locating'
    message.value = '正在获取你的位置…'

    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          applyPosition(pos, false)
          resolve(coords.value)
        },
        (err) => {
          applyError(err)
          resolve(null)
        },
        {
          enableHighAccuracy: options.highAccuracy !== false,
          timeout: options.timeout || 12000,
          maximumAge: options.maximumAge ?? 30000
        }
      )
    })
  }

  /** 开启实时跟踪 */
  function startWatch(options = {}) {
    if (!isSupported() || !isSecure()) {
      locate(options)
      return
    }
    if (watching.value) return

    status.value = 'locating'
    message.value = '正在开启实时定位…'
    watching.value = true

    watchId = navigator.geolocation.watchPosition(
      (pos) => applyPosition(pos, true),
      (err) => {
        applyError(err)
        stopWatch()
      },
      {
        enableHighAccuracy: options.highAccuracy !== false,
        timeout: options.timeout || 15000,
        maximumAge: options.maximumAge ?? 5000
      }
    )
  }

  /** 停止实时跟踪（保留最后一次坐标） */
  function stopWatch() {
    if (watchId !== null && isSupported()) {
      navigator.geolocation.clearWatch(watchId)
    }
    watchId = null
    watching.value = false
    if (status.value === 'success') message.value = '已停止实时跟踪（保留最后一次坐标）'
  }

  /** 使用荆州古城作为兜底起点 */
  function useFallback() {
    stopWatch()
    coords.value = { lat: JINGZHOU_FALLBACK.lat, lng: JINGZHOU_FALLBACK.lng, accuracy: 0 }
    source.value = 'fallback'
    status.value = 'success'
    updatedAt.value = Date.now()
    message.value = '已使用荆州古城作为起点'
  }

  /**
   * 直接指定坐标。
   * 用于分享行程链接（?lat=&lng=）、演示场景，或用户想手动换个起点。
   */
  function setManual(lat, lng, label = '指定位置') {
    stopWatch()
    coords.value = { lat: Number(lat), lng: Number(lng), accuracy: 0 }
    source.value = 'manual'
    status.value = 'success'
    updatedAt.value = Date.now()
    message.value = `已使用${label}`
  }

  /** 重置到未定位状态 */
  function reset() {
    stopWatch()
    coords.value = null
    status.value = 'idle'
    message.value = ''
    updatedAt.value = null
    source.value = 'gps'
  }

  onBeforeUnmount(() => {
    if (watchId !== null && isSupported()) navigator.geolocation.clearWatch(watchId)
  })

  return {
    status,
    coords,
    message,
    updatedAt,
    watching,
    source,
    locate,
    startWatch,
    stopWatch,
    useFallback,
    setManual,
    reset,
    isSupported,
    isSecure
  }
}
