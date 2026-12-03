/**
 * 极简 Express 兼容层。
 *
 * 服务端路由只用到 router.get / router.post / req.params / req.query /
 * req.body / res.json / res.status / res.send / res.redirect，
 * 这里按同样语义实现，让 routes/*.js 可以原样在浏览器里跑。
 */

/** @type {{method: string, path: string, handler: Function}[]} */
const registry = [];

function createRouter() {
  const routes = [];

  const router = {
    _routes: routes,
    get(pathname, handler) {
      routes.push({ method: 'get', path: pathname, handler });
      return router;
    },
    post(pathname, handler) {
      routes.push({ method: 'post', path: pathname, handler });
      return router;
    },
    // 路由文件里没有用到中间件，留空实现避免报错
    use() {
      return router;
    },
  };

  return router;
}

/** 把子路由挂到前缀下，例如 /api/content + '/' => /api/content */
export function mount(prefix, router) {
  for (const r of router._routes) {
    const full = joinPath(prefix, r.path);
    registry.push({ method: r.method, path: full, handler: r.handler });
  }
}

function joinPath(prefix, sub) {
  if (!sub || sub === '/') return prefix.replace(/\/$/, '') || '/';
  const p = prefix.replace(/\/$/, '');
  const s = sub.startsWith('/') ? sub : `/${sub}`;
  return p + s;
}

/** 把 '/content/:id' 编译成匹配器 */
function compile(pattern) {
  const keys = [];
  const source = pattern
    .split('/')
    .map((seg) => {
      if (seg.startsWith(':')) {
        keys.push(seg.slice(1));
        return '([^/]+)';
      }
      return seg.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    })
    .join('/');
  return { regex: new RegExp(`^${source}/?$`), keys };
}

const compiled = new Map();
function matcherFor(pattern) {
  if (!compiled.has(pattern)) compiled.set(pattern, compile(pattern));
  return compiled.get(pattern);
}

/**
 * 分发一次请求。
 * @returns {{status:number, body:any, headers:object, redirect?:string}}
 */
export async function dispatch(method, rawPath, query = {}, body = null, headers = {}) {
  const m = String(method || 'get').toLowerCase();
  const pathname = rawPath.split('?')[0];

  // Express 按注册顺序匹配
  for (const route of registry) {
    if (route.method !== m) continue;
    const { regex, keys } = matcherFor(route.path);
    const hit = regex.exec(pathname);
    if (!hit) continue;

    const params = {};
    keys.forEach((k, i) => {
      params[k] = decodeURIComponent(hit[i + 1]);
    });

    return runHandler(route.handler, {
      method: m,
      path: pathname,
      params,
      // Express 的 query 值都是字符串或字符串数组，这里保持一致
      query: normalizeQuery(query),
      body: body || {},
      headers: lowerHeaders(headers),
      socket: { remoteAddress: 'browser' },
      get(name) {
        return lowerHeaders(headers)[String(name).toLowerCase()];
      },
    });
  }

  return { status: 404, body: { code: 404, message: '接口不存在' }, headers: {} };
}

function lowerHeaders(h) {
  const out = {};
  for (const [k, v] of Object.entries(h || {})) out[k.toLowerCase()] = v;
  return out;
}

function normalizeQuery(q) {
  const out = {};
  for (const [k, v] of Object.entries(q || {})) {
    if (v === undefined || v === null) continue;
    out[k] = String(v);
  }
  return out;
}

function runHandler(handler, req) {
  return new Promise((resolve) => {
    const state = { status: 200, body: undefined, headers: {}, redirect: undefined };
    let settled = false;

    const done = () => {
      if (settled) return;
      settled = true;
      resolve({ ...state });
    };

    const res = {
      status(code) {
        state.status = code;
        return res;
      },
      json(payload) {
        state.body = payload;
        done();
        return res;
      },
      send(payload) {
        state.body = payload;
        done();
        return res;
      },
      end(payload) {
        state.body = payload;
        done();
        return res;
      },
      redirect(codeOrUrl, maybeUrl) {
        state.redirect = maybeUrl || codeOrUrl;
        state.status = typeof codeOrUrl === 'number' ? codeOrUrl : 302;
        done();
        return res;
      },
      setHeader(k, v) {
        state.headers[k] = v;
        return res;
      },
      type() {
        return res;
      },
      set() {
        return res;
      },
      sendStatus(code) {
        state.status = code;
        done();
        return res;
      },
    };

    try {
      const result = handler(req, res);
      // 处理 async handler
      if (result && typeof result.then === 'function') {
        result.then(
          () => done(),
          (err) => {
            state.status = 500;
            state.body = { code: 500, message: String(err && err.message ? err.message : err) };
            done();
          }
        );
      }
    } catch (err) {
      state.status = 500;
      state.body = { code: 500, message: String(err && err.message ? err.message : err) };
      done();
    }
  });
}

const express = { Router: createRouter };
export default express;
