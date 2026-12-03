/**
 * axios 兼容的请求层 —— 静态部署版的替换实现。
 *
 * 原项目把请求打到 Express 后端；在 GitHub Pages 这类纯静态托管上
 * 没有 Node 进程，所以这里改成调用 localapi（浏览器内 sql.js + 原始路由逻辑），
 * 对外接口与原来完全一致：request(config) / request.get / request.post，
 * 且返回值已经是 response.data，并沿用原来的错误兜底结构。
 */
import { handle } from '@/localapi/index.js'

function parseQueryString(qs) {
  const out = {}
  if (!qs) return out
  for (const [k, v] of new URLSearchParams(qs).entries()) out[k] = v
  return out
}

async function run(config) {
  const method = String(config.method || 'get').toLowerCase()
  const rawUrl = config.url || '/'
  const withPrefix = rawUrl.startsWith('/api') ? rawUrl : `/api${rawUrl}`
  const [pathPart, queryString] = withPrefix.split('?')

  const query = { ...parseQueryString(queryString) }
  if (config.params) {
    for (const [k, v] of Object.entries(config.params)) {
      if (v !== undefined && v !== null) query[k] = v
    }
  }

  const headers = { ...(config.headers || {}) }
  const userId = localStorage.getItem('jz_user_id')
  if (userId) headers['X-User-Id'] = userId

  try {
    const { status, body, redirect } = await handle(
      method,
      pathPart,
      query,
      config.data,
      headers
    )

    // 预约跳转：原后端是 302，这里把目标地址回传给调用方
    if (redirect) return { code: 0, data: { url: redirect } }

    if (status >= 400) {
      console.error(`请求错误: ${method.toUpperCase()} ${pathPart} -> ${status}`)
      return {
        code: -1,
        message: (body && body.message) || '网络错误',
        data: null
      }
    }

    return body
  } catch (err) {
    console.error('请求错误:', err)
    return { code: -1, message: '网络错误', data: null }
  }
}

function request(config) {
  if (typeof config === 'string') return run({ url: config })
  return run(config)
}

request.get = (url, config = {}) => run({ ...config, url, method: 'get' })
request.post = (url, data, config = {}) => run({ ...config, url, method: 'post', data })
request.put = (url, data, config = {}) => run({ ...config, url, method: 'put', data })
request.delete = (url, config = {}) => run({ ...config, url, method: 'delete' })

export default request
