import request from './request'

// 荆州中心点与主题定义
export function getGeoCenter() {
  return request({ url: '/geo/center', method: 'get' })
}

// 全部可规划站点（含坐标）
export function getGeoStops() {
  return request({ url: '/geo/stops', method: 'get' })
}

// 按主题就近推荐（lat/lng/perTheme）
export function getNearby(params) {
  return request({ url: '/geo/nearby', method: 'get', params })
}

// 生成游览路线
export function planRoute(data) {
  return request({ url: '/geo/route', method: 'post', data })
}
