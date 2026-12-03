/**
 * 把 server/ 下的 CommonJS 路由与数据模块转换成浏览器可用的 ESM，
 * 输出到 client/src/localapi/。
 *
 * 转换规则：
 *   require('x')  ->  __reqN（并在文件头插入 import __reqN from '解析后的路径'）
 *   module.exports = X  ->  export default X
 *
 * 这样 routes/*.js 里原有的 Express 写法可以逐字保留，
 * 由 express-shim.js 提供 Router / req / res 的最小实现。
 */
import fs from 'node:fs';
import path from 'node:path';

const here = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
const root = path.resolve(here, '..');
const serverDir = path.join(root, 'server');
const outDir = path.join(root, 'client', 'src', 'localapi');

/** 源文件 -> 输出文件 */
const JOBS = [
  ['routes/content.js', 'routes/content.js'],
  ['routes/user.js', 'routes/user.js'],
  ['routes/recommend.js', 'routes/recommend.js'],
  ['routes/geo.js', 'routes/geo.js'],
  ['routes/booking.js', 'routes/booking.js'],
  ['routes/comments.js', 'routes/comments.js'],
  ['routes/accessibility.js', 'routes/accessibility.js'],
  ['db/geo-coords.js', 'data/geo-coords.js'],
  ['db/gallery.js', 'data/gallery.js'],
  ['db/accessibility-data.js', 'data/accessibility-data.js'],
  ['db/booking-links.js', 'data/booking-links.js'],
  ['utils/geo.js', 'geo-utils.js'],
];

/** 服务端模块说明符 -> 输出目录中的相对位置（相对 localapi/） */
const TARGETS = {
  express: 'express-shim.js',
  '../db/database': 'db.js',
  '../utils/geo': 'geo-utils.js',
  '../db/geo-coords': 'data/geo-coords.js',
  '../db/booking-links': 'data/booking-links.js',
  '../db/gallery': 'data/gallery.js',
  '../db/accessibility-data': 'data/accessibility-data.js',
  './geo-coords': 'data/geo-coords.js',
};

function relSpecifier(fromFile, targetRel) {
  const fromDir = path.posix.dirname(fromFile);
  let rel = path.posix.relative(fromDir, targetRel);
  if (!rel.startsWith('.')) rel = './' + rel;
  return rel;
}

function transform(source, outRel) {
  const imports = [];
  let n = 0;

  // require('...') -> __reqN
  let out = source.replace(/require\(\s*(['"])([^'"]+)\1\s*\)/g, (_m, _q, spec) => {
    const target = TARGETS[spec];
    if (!target) throw new Error(`未映射的 require: ${spec}（来自 ${outRel}）`);
    const name = `__req${n++}`;
    imports.push(`import ${name} from ${JSON.stringify(relSpecifier(outRel, target))};`);
    return name;
  });

  // module.exports = ... -> export default ...
  out = out.replace(/^module\.exports\s*=\s*/m, 'export default ');

  // `export default { arm } ;` 这种整体导出写法合法，无需额外处理
  const header = imports.length ? imports.join('\n') + '\n' : '';
  return `${header}/* eslint-disable */\n${out}`;
}

fs.mkdirSync(outDir, { recursive: true });

for (const [from, to] of JOBS) {
  const src = fs.readFileSync(path.join(serverDir, from), 'utf8');
  const dst = path.join(outDir, to);
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.writeFileSync(dst, transform(src, to), 'utf8');
  console.log(`✓ ${from} -> localapi/${to}`);
}

console.log('\n生成完成。');
