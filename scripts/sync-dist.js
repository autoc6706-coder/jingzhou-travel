/**
 * 同步前端构建产物：client/dist -> server/public
 *
 * server/app.js 托管的是 server/public，所以每次 `npm run build` 之后执行本脚本即可。
 *
 *   node scripts/sync-dist.js
 *
 * 注意：server/public/images/（实景图集 + 景点头图）不参与前端打包，
 *       属于后端静态资源，同步时会原样保留，不会删除。
 */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const src = path.join(root, 'client', 'dist');
const dst = path.join(root, 'server', 'public');

// 这些目录/文件由后端维护，同步前端产物时必须保留
const PRESERVE = new Set(['images']);

if (!fs.existsSync(src)) {
  console.error('未找到 client/dist，请先执行：npm run build');
  process.exit(1);
}

fs.mkdirSync(dst, { recursive: true });

let copied = 0;
for (const item of fs.readdirSync(src)) {
  if (PRESERVE.has(item)) continue;
  const from = path.join(src, item);
  const to = path.join(dst, item);
  fs.rmSync(to, { recursive: true, force: true });
  fs.cpSync(from, to, { recursive: true });
  copied += 1;
}

console.log(`已同步 client/dist -> server/public（${copied} 项，已保留 images/）`);
