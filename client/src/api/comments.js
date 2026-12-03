import request from './request'

/** 获取某内容的评论列表与评分汇总 */
export function getComments(contentId) {
  return request.get(`/comments/${contentId}`)
}

/** 发布评论 */
export function postComment(data) {
  return request.post('/comments', data)
}

/** 评论点赞 */
export function likeComment(id) {
  return request.post(`/comments/${id}/like`)
}
