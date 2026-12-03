/**
 * 构建收尾：为 GitHub Pages 补齐两个必需文件。
 *   404.html   —— 让 vue-router history 模式的深链接（如 /explore）可访问
 *   .nojekyll  —— 关闭 Jekyll 处理，避免下划线开头的文件被忽略
 */
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const dist = path.join(root, 'client', 'dist');

const index = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');

// 404 页需要把请求路径交给前端路由，所以直接复用 index.html
fs.writeFileSync(path.join(dist, '404.html'), index, 'utf8');
fs.writeFileSync(path.join(dist, '.nojekyll'), '', 'utf8');

console.log('已写入 dist/404.html 与 dist/.nojekyll');
