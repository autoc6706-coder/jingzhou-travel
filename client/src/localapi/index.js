/**
 * 浏览器端 API 入口：把 server/routes/*.js 原样挂载起来，
 * 对外只暴露一个 handle(method, path, query, body, headers)。
 */
import db from './db.js';
import { mount, dispatch } from './express-shim.js';

import contentRoutes from './routes/content.js';
import userRoutes from './routes/user.js';
import recommendRoutes from './routes/recommend.js';
import geoRoutes from './routes/geo.js';
import bookingRoutes from './routes/booking.js';
import commentsRoutes from './routes/comments.js';
import accessibilityRoutes from './routes/accessibility.js';

let mounted = false;

function ensureMounted() {
  if (mounted) return;
  mount('/api/content', contentRoutes);
  mount('/api/user', userRoutes);
  mount('/api/recommend', recommendRoutes);
  mount('/api/geo', geoRoutes);
  mount('/api/booking', bookingRoutes);
  mount('/api/comments', commentsRoutes);
  mount('/api/accessibility', accessibilityRoutes);
  mounted = true;
}

/** 等待数据库就绪后再分发请求 */
export async function handle(method, path, query, body, headers) {
  await db.ready;
  ensureMounted();
  return dispatch(method, path, query, body, headers);
}

export { db };
