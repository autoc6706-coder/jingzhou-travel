# ============================================================
# 楚韵荆州 · 单容器镜像（前端产物 + API + SQLite(WASM)）
# 构建： docker build -t jingzhou-travel .
# 运行： docker run -d -p 3000:3000 --name jz jingzhou-travel
# 手机访问： http://<服务器IP>:3000
# ============================================================
FROM node:20-alpine

ENV NODE_ENV=production \
    PORT=3000

WORKDIR /app

# 1) 先装依赖（利用镜像层缓存）
COPY server/package.json server/package-lock.json ./server/
RUN cd server && npm install --omit=dev --registry=https://registry.npmmirror.com

# 2) 拷贝后端源码（含 db 种子库与前端产物 server/public）
COPY server ./server

# 3) 数据目录可写（sql.js 会把内存库导回 jingzhou.db）
VOLUME ["/app/server/db"]

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=3s --start-period=10s \
  CMD wget -qO- http://127.0.0.1:3000/api/health || exit 1

CMD ["node", "server/app.js"]
