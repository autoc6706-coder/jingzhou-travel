import request from './request'

// 获取推荐内容
export function getRecommendations(userId, params) {
  return request({
    url: `/recommend/${userId}`,
    method: 'get',
    params
  })
}

// 获取问卷问题
export function getQuizQuestions() {
  return request({
    url: '/recommend/quiz/questions',
    method: 'get'
  })
}
