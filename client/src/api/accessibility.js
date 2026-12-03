import request from './request'

/** 无障碍服务总览：设施类型 / 等级说明 / 服务热线 */
export function getCareOverview() {
  return request.get('/accessibility/overview')
}

/** 查询无障碍设施点位（可按类型筛选、按距离排序） */
export function getCareFacilities(params = {}) {
  return request.get('/accessibility/facilities', { params })
}

/** 轮椅友好站点清单 */
export function getFriendlyStops(params = {}) {
  return request.get('/accessibility/friendly-stops', { params })
}

/** 生成轮椅友好路线（自动避开台阶多、通行困难的站点） */
export function planAccessibleRoute(data = {}) {
  return request.post('/accessibility/route', data)
}
