import request from './request'
import { handle } from '@/localapi/index.js'

// 获取某条内容的预约 / 购票信息
export function getBooking(id) {
  return request({
    url: `/booking/${id}`,
    method: 'get'
  })
}

/**
 * 生成预约直达链接（原后端 302 跳转到官方/票务渠道）。
 *
 * 静态部署没有 302，这里直接把目标地址解析出来，
 * 供分享链接与「复制预约链接」使用。
 */
export async function resolveBookingGo(id, channelKey) {
  try {
    const { body, redirect } = await handle('get', `/api/booking/go/${id}/${channelKey}`, {}, null, {})

    // 票务 / 官网 / 地图渠道：原后端是 302，直接给出目标地址
    if (redirect) return redirect

    // 微信公众号渠道：原后端返回指引页，静态版已预生成为 booking/<id>.html
    if (typeof body === 'string' && body.includes('预约指引')) {
      const base = import.meta.env.BASE_URL || '/'
      return new URL(`${String(base).replace(/^\//, '')}booking/${id}.html`, window.location.origin).href
    }

    return ''
  } catch (e) {
    console.error('解析预约链接失败:', e)
    return ''
  }
}

export function bookingGoUrl(id, channelKey) {
  const origin = typeof window !== 'undefined' ? window.location.origin : ''
  return `${origin}/api/booking/go/${id}/${channelKey}`
}
