/**
 * 本地预览 GitHub Pages 产物：模拟 /jingzhou-travel/ 子路径 + SPA 回退。
 * 用法：node tools/serve-dist.mjs [port]
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const port = Number(process.argv[2] || 4173);
const base = '/jingzhou-travel/';
const dist = path.resolve(process.cwd(), 'client', 'dist');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.wasm': 'application/wasm',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.db': 'application/octet-stream',
};

const server = http.createServer((req, res) => {
  let urlPath = decodeURIComponent(req.url.split('?')[0]);

  if (!urlPath.startsWith(base)) {
    res.writeHead(302, { Location: base });
    res.end();
    return;
  }

  const rel = urlPath.slice(base.length) || 'index.html';
  let file = path.join(dist, rel);

  // 目录 -> index.html
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) {
    file = path.join(file, 'index.html');
  }

  // SPA 回退
  if (!fs.existsSync(file)) {
    file = path.join(dist, 'index.html');
  }

  const ext = path.extname(file).toLowerCase();
  const body = fs.readFileSync(file);
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
  res.end(body);
});

server.listen(port, () => {
  console.log(`preview: http://127.0.0.1:${port}${base}`);
});
