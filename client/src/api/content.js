import request from './request'

// 获取内容列表
export function getContentList(params) {
  return request({
    url: '/content',
    method: 'get',
    params
  })
}

// 获取内容详情
export function getContentDetail(id) {
  return request({
    url: `/content/${id}`,
    method: 'get'
  })
}

// 获取分类统计
export function getCategoryStats() {
  return request({
    url: '/content/stats/categories',
    method: 'get'
  })
}

// 获取热门标签
export function getHotTags() {
  return request({
    url: '/content/stats/tags',
    method: 'get'
  })
}
