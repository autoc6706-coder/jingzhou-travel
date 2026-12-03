import request from './request'

// 保存用户画像
export function saveUserProfile(data) {
  return request({
    url: '/user/profile',
    method: 'post',
    data
  })
}

// 获取用户画像
export function getUserProfile(id) {
  return request({
    url: `/user/profile/${id}`,
    method: 'get'
  })
}

// 用户操作（点赞/收藏/跳过）
export function userAction(data) {
  return request({
    url: '/user/action',
    method: 'post',
    data
  })
}

// 获取用户对内容的操作状态
export function getUserActionStatus(userId, contentId) {
  return request({
    url: `/user/action/${userId}/${contentId}`,
    method: 'get'
  })
}
