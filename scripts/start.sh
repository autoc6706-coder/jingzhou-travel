#!/usr/bin/env bash
# ============================================================
# 楚韵荆州 · 单端口一键启动（Linux / macOS）
#   后端 Express 同时托管前端构建产物，只需一个端口
#   用法： bash scripts/start.sh        默认 3000
#          PORT=8080 bash scripts/start.sh
# ============================================================
set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT/server"

if [ ! -d node_modules ]; then
  echo "==> 首次运行，安装后端依赖（express / cors / sql.js）..."
  npm install --omit=dev --registry=https://registry.npmmirror.com
fi

export PORT="${PORT:-3000}"
echo "==> 启动：http://localhost:${PORT}  （局域网/手机：http://<本机IP>:${PORT}）"
exec node app.js
