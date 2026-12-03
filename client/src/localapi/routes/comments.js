import __req0 from "../express-shim.js";
import __req1 from "../db.js";
/* eslint-disable */
/**
 * 评论接口
 *   GET  /api/comments/:contentId          某内容的评论列表 + 评分汇总
 *   POST /api/comments                     发布评论
 *   POST /api/comments/:id/like            评论点赞
 */
const express = __req0;
const router = express.Router();
const db = __req1;

// 简单脏话/敏感词过滤（发布内容中出现则拒绝）
const BANNED_WORDS = ['赌博', '代开发票', '加微信卖', 'porn', 'fuck', '傻逼', '操你'];

// 简单限频：同一 IP 30 秒内只允许发一条
const lastPostAt = new Map();
const POST_INTERVAL_MS = 30 * 1000;

function cleanText(str, maxLen) {
  return String(str || '').trim().slice(0, maxLen);
}

/** 评论列表 + 汇总 */
router.get('/:contentId', (req, res) => {
  const { contentId } = req.params;

  const list = db.prepare(`
    SELECT id, nickname, avatar, rating, content, likes, source, created_at
    FROM comments
    WHERE content_id = ?
    ORDER BY created_at DESC, id DESC
    LIMIT 100
  `).all(contentId);

  const agg = db.prepare(`
    SELECT COUNT(*) AS count, IFNULL(AVG(rating), 0) AS avg
    FROM comments WHERE content_id = ?
  `).get(contentId) || { count: 0, avg: 0 };

  const rows = db.prepare(`
    SELECT rating, COUNT(*) AS n FROM comments WHERE content_id = ? GROUP BY rating
  `).all(contentId);

  const dist = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  rows.forEach((r) => { dist[r.rating] = r.n; });

  res.json({
    code: 0,
    data: {
      list,
      summary: {
        count: agg.count,
        avg: Math.round(Number(agg.avg) * 10) / 10,
        dist
      }
    }
  });
});

/** 发布评论 */
router.post('/', (req, res) => {
  const { content_id, nickname, rating, content } = req.body || {};

  if (!content_id) return res.json({ code: 1, message: '缺少内容 ID' });

  const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'anon';
  const now = Date.now();
  const last = lastPostAt.get(ip) || 0;
  if (now - last < POST_INTERVAL_MS) {
    return res.json({ code: 2, message: '发布太频繁，稍后再试' });
  }

  const text = cleanText(content, 500);
  if (!text || text.length < 2) {
    return res.json({ code: 3, message: '评论内容太短' });
  }
  const name = cleanText(nickname, 20) || '游客';
  const score = Math.min(5, Math.max(1, Number(rating) || 5));
  const lower = text.toLowerCase();
  if (BANNED_WORDS.some((w) => lower.includes(w))) {
    return res.json({ code: 4, message: '评论包含不允许的内容' });
  }

  const exists = db.prepare('SELECT id FROM content WHERE id = ?').get(content_id);
  if (!exists) return res.json({ code: 5, message: '内容不存在' });

  const result = db.prepare(`
    INSERT INTO comments (content_id, nickname, avatar, rating, content, likes, source)
    VALUES (?, ?, ?, ?, ?, 0, 'user')
  `).run(content_id, name, '💬', score, text);

  lastPostAt.set(ip, now);

  const row = db.prepare(`
    SELECT id, nickname, avatar, rating, content, likes, source, created_at
    FROM comments WHERE id = ?
  `).get(result.lastInsertRowid);

  res.json({ code: 0, message: '发布成功', data: row });
});

/** 评论点赞 */
router.post('/:id/like', (req, res) => {
  const { id } = req.params;
  db.prepare('UPDATE comments SET likes = likes + 1 WHERE id = ?').run(id);
  const row = db.prepare('SELECT id, likes FROM comments WHERE id = ?').get(id);
  if (!row) return res.json({ code: 1, message: '评论不存在' });
  res.json({ code: 0, data: row });
});

export default router;
