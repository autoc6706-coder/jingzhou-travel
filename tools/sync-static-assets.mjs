/**
 * 同步静态资源到 client/public（这些目录不入库，由本脚本生成）。
 *
 *   server/public/images  ->  client/public/images
 *   server/db/jingzhou.db ->  client/public/data/jingzhou.db
 *   sql.js dist           ->  client/public/vendor/sql-wasm.{js,wasm}
 *
 * 用法：node tools/sync-static-assets.mjs
 */
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const publicDir = path.join(root, 'client', 'public');

function copyDir(src, dst) {
  if (!fs.existsSync(src)) throw new Error(`源目录不存在: ${src}`);
  fs.rmSync(dst, { recursive: true, force: true });
  fs.cpSync(src, dst, { recursive: true });
}

function findSqlJsDist() {
  const candidates = [
    path.join(root, 'server', 'node_modules', 'sql.js', 'dist'),
    path.join(root, 'client', 'node_modules', 'sql.js', 'dist'),
  ];
  const hit = candidates.find((p) => fs.existsSync(p));
  if (!hit) throw new Error('找不到 sql.js，请先在 server/ 或 client/ 执行 npm install');
  return hit;
}

// 1. 图片
copyDir(path.join(root, 'server', 'public', 'images'), path.join(publicDir, 'images'));
console.log('✓ images');

// 2. 数据库快照
const dbSrc = path.join(root, 'server', 'db', 'jingzhou.db');
if (!fs.existsSync(dbSrc)) throw new Error('找不到 server/db/jingzhou.db');
fs.mkdirSync(path.join(publicDir, 'data'), { recursive: true });
fs.copyFileSync(dbSrc, path.join(publicDir, 'data', 'jingzhou.db'));
console.log('✓ data/jingzhou.db');

// 3. sql.js 运行时
const sqlDist = findSqlJsDist();
fs.mkdirSync(path.join(publicDir, 'vendor'), { recursive: true });
for (const f of ['sql-wasm.js', 'sql-wasm.wasm']) {
  fs.copyFileSync(path.join(sqlDist, f), path.join(publicDir, 'vendor', f));
}
console.log('✓ vendor/sql-wasm.{js,wasm}');

console.log('\n静态资源同步完成。');
