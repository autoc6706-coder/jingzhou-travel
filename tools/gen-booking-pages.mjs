/**
 * 预生成「微信公众号预约指引」静态页。
 *
 * 原后端 /api/booking/go/:id/wechat 会动态返回一张 HTML 指引页；
 * 静态托管没有后端，这里在构建前把这些页面导出成 booking/<id>.html，
 * 让「复制预约链接」分享出去的地址依然能打开。
 *
 * 依赖：本地后端需运行在 http://localhost:3000
 */
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const outDir = path.join(root, 'client', 'public', 'booking');
const API = 'http://localhost:3000';

async function getJson(p) {
  const res = await fetch(`${API}${p}`);
  if (!res.ok) throw new Error(`${p} -> HTTP ${res.status}`);
  return res.json();
}

(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  for (const f of fs.readdirSync(outDir)) fs.unlinkSync(path.join(outDir, f));

  const { data } = await getJson('/api/content?page=1&pageSize=200');
  const list = data.list || [];
  let saved = 0;

  for (const item of list) {
    const res = await fetch(`${API}/api/booking/go/${item.id}/wechat`);
    if (!res.ok) continue;
    const type = res.headers.get('content-type') || '';
    if (!type.includes('text/html')) continue; // 该渠道是 302 跳转，不需要静态页
    const html = await res.text();
    fs.writeFileSync(path.join(outDir, `${item.id}.html`), html, 'utf8');
    saved += 1;
  }

  console.log(`已生成 ${saved} 个预约指引页 -> client/public/booking/`);
})();
