/**
 * 写入类接口冒烟测试（只在浏览器端 localapi 上跑，避免污染真实数据库）。
 * 覆盖：发布评论、点赞、用户画像、预约跳转、路线规划。
 */
const path = require('path');
const fs = require('fs');
const { createRequire } = require('module');

const root = path.resolve(__dirname, '..');
const serverRequire = createRequire(path.join(root, 'server', 'package.json'));
const initSqlJs = serverRequire('sql.js');
const BASE = '/jingzhou-travel/';

const storage = new Map();
global.localStorage = {
  getItem: (k) => (storage.has(k) ? storage.get(k) : null),
  setItem: (k, v) => storage.set(k, String(v)),
  removeItem: (k) => storage.delete(k),
};
global.document = { querySelector: () => null, createElement: () => ({}), head: { appendChild() {} } };
global.window = {
  initSqlJs: () =>
    initSqlJs({
      locateFile: (f) => path.join(root, 'server', 'node_modules', 'sql.js', 'dist', f),
    }),
};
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

const checks = [];
function check(name, cond, extra = '') {
  checks.push({ name, ok: !!cond, extra });
  console.log(`${cond ? 'ok  ' : 'FAIL'} ${name}${extra ? ' — ' + extra : ''}`);
}

(async () => {
  const { handle } = await import(
    'file://' + path.join(root, 'client', 'src', 'localapi', 'index.js').replace(/\\/g, '/')
  );

  // 1. 发布评论
  const posted = await handle('post', '/api/comments', {}, {
    content_id: 4,
    nickname: '自动化测试',
    rating: 5,
    content: '这是一条用于验证静态部署写入链路的测试评论。',
  }, {});
  check('POST /api/comments 返回 code=0', posted.body && posted.body.code === 0, JSON.stringify(posted.body).slice(0, 120));

  // 2. 评论列表应能读到刚发的评论
  const list = await handle('get', '/api/comments/4', {}, null, {});
  const found = (list.body?.data?.list || []).some((c) => c.nickname === '自动化测试');
  check('评论写入后可读回', found, `共 ${list.body?.data?.list?.length ?? 0} 条`);

  // 3. 点赞
  const firstId = list.body?.data?.list?.[0]?.id;
  if (firstId) {
    const liked = await handle('post', `/api/comments/${firstId}/like`, {}, {}, {});
    check('POST /api/comments/:id/like', liked.body && liked.body.code === 0, JSON.stringify(liked.body).slice(0, 100));
  }

  // 4. 用户画像
  const profile = await handle('post', '/api/user/profile', {}, {
    id: 1,
    nickname: '测试用户',
    identity_type: 'student',
    interests: ['history', 'food'],
  }, {});
  check('POST /api/user/profile', profile.body && profile.body.code === 0, JSON.stringify(profile.body).slice(0, 100));

  // 5. 预约跳转：微信渠道返回指引页（原后端行为），其他渠道返回 302 目标地址
  const go = await handle('get', '/api/booking/go/4/wechat', {}, null, {});
  check(
    'GET /api/booking/go/:id/wechat 返回预约指引页',
    typeof go.body === 'string' && go.body.includes('预约指引'),
    typeof go.body === 'string' ? go.body.slice(0, 60) : JSON.stringify(go.body).slice(0, 80)
  );

  // 6. 路线规划（Nearby 页使用）
  const stops = await handle('get', '/api/geo/stops', {}, null, {});
  const ids = (stops.body?.data || []).slice(0, 3).map((s) => s.id);
  const route = await handle('post', '/api/geo/route', {}, { stops: ids }, {});
  check('POST /api/geo/route', route.body && route.body.code === 0, JSON.stringify(route.body).slice(0, 120));

  // 7. 无障碍路线
  const bench = await handle('get', '/api/accessibility/facilities', {}, null, {});
  const facs = bench.body?.data?.facilities || bench.body?.data || [];
  check('GET /api/accessibility/facilities 有数据', Array.isArray(facs) && facs.length > 0, `${facs.length} 条`);

  const failed = checks.filter((c) => !c.ok).length;
  console.log(`\n通过 ${checks.length - failed} / 失败 ${failed}`);
  process.exit(failed ? 1 : 0);
})();
