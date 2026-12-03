# 楚韵荆州 · 文旅美食智能推荐平台

荆州文旅 Copilot —— 面向游客与本地居民的文旅 / 美食 / 无障碍出行推荐应用。

前端 Vue 3 + Vite + Element Plus，后端 Express + SQLite（`sql.js`）。

---

## 线上地址

- 演示站点（GitHub Pages）：`https://<你的用户名>.github.io/jingzhou-travel/`

> GitHub Pages 只能托管静态文件，所以浏览版把后端逻辑搬到了浏览器里跑：
> `sql.js` 加载打包好的 SQLite 快照，`server/routes/*.js` 原样复用，
> 查询、筛选、推荐、路线规划、评论全部可用，数据落在 localStorage。

---

## 目录结构

```
client/                     前端（Vue 3 + Vite）
  src/
    views/                  页面：首页 / 发现 / 定位 / 推荐 / 问卷 / 我的 / 详情 / 无障碍
    components/             组件：预约面板、评论区、路线地图……
    api/                    接口层（静态版已切到 localapi）
    localapi/               浏览器端 API 运行时
      express-shim.js       极简 Express 兼容层（Router / req / res）
      db.js                 sql.js 数据层（读 jingzhou.db，写 localStorage）
      routes/               由 server/routes/*.js 自动转换而来，勿手改
      data/                 由 server/db/*.js 自动转换而来，勿手改
  public/
    data/jingzhou.db        SQLite 数据快照
    vendor/sql-wasm.js      sql.js 运行时（含 wasm）
    images/                 实景图（106 张）
    booking/                预生成的微信公众号预约指引页
server/                     原始 Express 后端（本地开发 / 自建服务器用）
tools/                      构建与测试脚本
```

---

## 本地开发

```bash
# 1. 后端（默认 http://localhost:3000）
cd server && npm install && npm start

# 2. 前端（默认 http://localhost:5173）
cd client && npm install --ignore-scripts && npm run dev
```

> Windows 上如果 `npm install` 因 esbuild 的 postinstall 报 `spawn EPERM`，
> 加 `--ignore-scripts` 即可（esbuild 的二进制由平台包直接提供）。

前端开发时请求走的是 `client/src/localapi`，不再依赖后端进程；
`server/` 只在需要重建数据 / 真实写库时使用。

---

## 构建静态站点

```bash
# 0. 首次构建前：把图片 / 数据库 / sql.js 同步到 client/public
node tools/sync-static-assets.mjs

# 1. 打包（仓库名不是 jingzhou-travel 时，用 VITE_BASE 覆盖子路径）
cd client
VITE_BASE=/jingzhou-travel/ node ../node_modules/vite/bin/vite.js build
cd ..

# 2. 补齐 Pages 需要的 404.html 与 .nojekyll
node tools/finalize-dist.mjs
```

产物在 `client/dist/`。

### 数据更新后需要重新生成的内容

```bash
# 数据库快照 + 图片 + sql.js
node tools/sync-static-assets.mjs

# 预约指引页（需要后端在 3000 端口运行）
node tools/gen-booking-pages.mjs

# 若改过 server/routes 或 server/db，重新生成浏览器端 ESM 版本
node tools/gen-localapi.mjs
```

---

## 测试

```bash
# 接口一致性：同一批请求分别打真实后端与 localapi，逐字段比对
node tools/test-localapi.cjs

# 写入链路：发评论 / 点赞 / 用户画像 / 路线规划 / 预约跳转
node tools/test-localapi-post.cjs
```

---

## 部署到 GitHub Pages

推 `gh-pages` 分支即可自动发布（GitHub 检测到该分支会自动启用 Pages）。

```bash
git subtree push --prefix client/dist origin gh-pages
# 或在 dist 目录里单独初始化一个分支推送
```

---

## 说明

- 站点为纯静态：用户评论、收藏等写入只保存在**当前浏览器**（localStorage），
  换设备/清缓存后回到初始数据。需要真实多人共享数据时请部署 `server/`。
- 图片来源于公开网络，仅作赛事演示用途。
