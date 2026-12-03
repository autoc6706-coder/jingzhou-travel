/**
 * 静态版接口一致性测试。
 *
 * 同一批请求分别发给：
 *   A. 真实 Express 后端（http://localhost:3000）
 *   B. 浏览器端 localapi（sql.js + 原始路由逻辑）
 * 然后逐字段对比，确保静态部署后的数据与线上完全一致。
 *
 * 用法：node tools/test-localapi.cjs
 */
const path = require('path');
const fs = require('fs');
const http = require('http');
const { createRequire } = require('module');

const root = path.resolve(__dirname, '..');
const serverRequire = createRequire(path.join(root, 'server', 'package.json'));
const initSqlJs = serverRequire('sql.js');

const BASE = '/jingzhou-travel/';

/* ---------------- 浏览器环境垫片 ---------------- */
const storage = new Map();

global.localStorage = {
  getItem: (k) => (storage.has(k) ? storage.get(k) : null),
  setItem: (k, v) => storage.set(k, String(v)),
  removeItem: (k) => storage.delete(k),
};

global.document = {
  querySelector: () => null,
  createElement: () => ({ dataset: {}, set src(v) {}, addEventListener() {} }),
  head: { appendChild() {} },
};

global.window = {
  initSqlJs: (opts = {}) =>
    initSqlJs({
      locateFile: (file) =>
        path.join(root, 'server', 'node_modules', 'sql.js', 'dist', file),
    }),
};

// db.js 用 fetch(DB_URL) 拉数据库；这里映射到 client/public
global.fetch = async (url) => {
  const rel = String(url).replace(BASE, '').replace(/^\//, '');
  const file = path.join(root, 'client', 'public', rel);
  if (!fs.existsSync(file)) return { ok: false, status: 404 };
  return {
    ok: true,
    status: 200,
    arrayBuffer: async () => {
      const buf = fs.readFileSync(file);
      return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
    },
  };
};

/* ---------------- 工具 ---------------- */
function getLive(basePath) {
  return new Promise((resolve, reject) => {
    http
      .get(`http://localhost:3000${basePath}`, (res) => {
        let data = '';
        res.on('data', (c) => (data += c));
        res.on('end', () => {
          try {
            resolve(JSON.parse(data));
          } catch (e) {
            resolve(data);
          }
        });
      })
      .on('error', reject);
  });
}

/** 递归比较；返回第一处差异描述，null 表示一致 */
function diff(a, b, pathStr = '') {
  if (a === b) return null;
  if (typeof a !== typeof b) {
    return `${pathStr}: 类型不同 ${typeof a} vs ${typeof b}`;
  }
  if (a === null || b === null) return `${pathStr}: ${JSON.stringify(a)} vs ${JSON.stringify(b)}`;
  if (typeof a !== 'object') {
    return `${pathStr}: ${JSON.stringify(a)} vs ${JSON.stringify(b)}`;
  }
  if (Array.isArray(a) !== Array.isArray(b)) return `${pathStr}: 数组/对象不匹配`;
  if (Array.isArray(a)) {
    if (a.length !== b.length) return `${pathStr}: 长度 ${a.length} vs ${b.length}`;
    for (let i = 0; i < a.length; i += 1) {
      const d = diff(a[i], b[i], `${pathStr}[${i}]`);
      if (d) return d;
    }
    return null;
  }
  const ka = Object.keys(a);
  const kb = Object.keys(b);
  for (const k of ka) {
    if (!(k in b)) return `${pathStr}.${k}: 仅后端存在`;
    const d = diff(a[k], b[k], `${pathStr}.${k}`);
    if (d) return d;
  }
  for (const k of kb) {
    if (!(k in a)) return `${pathStr}.${k}: 仅静态版存在`;
  }
  return null;
}

/* ---------------- 用例 ---------------- */
const CASES = [
  ['GET', '/api/content?page=1&pageSize=5'],
  ['GET', '/api/content?page=2&pageSize=3'],
  ['GET', '/api/content?category=food&page=1&pageSize=10'],
  ['GET', '/api/content?keyword=古城&page=1&pageSize=10'],
  ['GET', '/api/content?tag=博物馆&page=1&pageSize=10'],
  ['GET', '/api/content?sort=rating&page=1&pageSize=6'],
  ['GET', '/api/content/1'],
  ['GET', '/api/content/4'],
  ['GET', '/api/content/9'],
  ['GET', '/api/content/12'],
  ['GET', '/api/content/stats/categories'],
  ['GET', '/api/content/stats/tags'],
  ['GET', '/api/geo/center'],
  ['GET', '/api/geo/stops'],
  ['GET', '/api/geo/nearby?lat=30.3512&lng=112.1958'],
  ['GET', '/api/geo/nearby?lat=30.32&lng=112.24&perTheme=2'],
  ['GET', '/api/comments/1'],
  ['GET', '/api/comments/4'],
  ['GET', '/api/booking/4'],
  ['GET', '/api/booking/1'],
  ['GET', '/api/accessibility/overview'],
  ['GET', '/api/accessibility/facilities'],
  ['GET', '/api/accessibility/friendly-stops'],
  ['GET', '/api/recommend/quiz/questions'],
  ['GET', '/api/recommend/1'],
];

(async () => {
  const { handle } = await import(
    'file://' + path.join(root, 'client', 'src', 'localapi', 'index.js').replace(/\\/g, '/')
  );

  let pass = 0;
  let fail = 0;

  for (const [method, url] of CASES) {
    const [pathPart, qs] = url.split('?');
    const query = {};
    if (qs) for (const [k, v] of new URLSearchParams(qs)) query[k] = v;

    let live;
    try {
      live = await getLive(url);
    } catch (e) {
      console.log(`SKIP ${url}  (后端未启动: ${e.message})`);
      continue;
    }

    const res = await handle(method.toLowerCase(), pathPart, query, null, {});
    const d = diff(live, res.body);

    if (d) {
      fail += 1;
      console.log(`FAIL ${url}`);
      console.log(`     ${d}`);
    } else {
      pass += 1;
      console.log(`ok   ${url}`);
    }
  }

  console.log(`\n通过 ${pass} / 失败 ${fail}`);
  process.exit(fail ? 1 : 0);
})();
