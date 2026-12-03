const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./db/database');
const contentRoutes = require('./routes/content');
const userRoutes = require('./routes/user');
const recommendRoutes = require('./routes/recommend');
const geoRoutes = require('./routes/geo');
const bookingRoutes = require('./routes/booking');
const commentRoutes = require('./routes/comments');
const accessibilityRoutes = require('./routes/accessibility');

const app = express();
const PORT = process.env.PORT || 3000;
const publicDir = path.join(__dirname, 'public');

// 中间件
app.use(cors());
app.use(express.json());

// ---------------- API 路由 ----------------
app.use('/api/content', contentRoutes);
app.use('/api/user', userRoutes);
app.use('/api/recommend', recommendRoutes);
app.use('/api/geo', geoRoutes);
app.use('/api/booking', bookingRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/accessibility', accessibilityRoutes);

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: '荆州文旅推送服务运行中' });
});

// ---------------- 前端静态资源（Vite 构建产物） ----------------
app.use(express.static(publicDir));

// SPA 回退：非 /api 的 GET 请求统一返回 index.html，支持 vue-router history 模式
app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next();
  if (req.path.startsWith('/api/')) return next();
  res.sendFile(path.join(publicDir, 'index.html'), (err) => {
    if (err) next(err);
  });
});

// 等待数据库就绪后再监听端口（sql.js 为异步初始化）
db.ready
  .then(() => {
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`🚀 服务器运行在 http://localhost:${PORT}`);
      console.log(`   局域网访问: http://<你的IP>:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('数据库初始化失败:', err);
    process.exit(1);
  });
