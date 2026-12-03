import __req0 from "../express-shim.js";
import __req1 from "../db.js";
import __req2 from "../data/booking-links.js";
import __req3 from "../data/gallery.js";
/* eslint-disable */
const express = __req0;
const router = express.Router();
const db = __req1;
const { getBooking, lightBooking } = __req2;
const galleries = __req3;

// 获取内容列表（支持分类、分页、搜索）
router.get('/', (req, res) => {
  const { category, page = 1, pageSize = 10, keyword, tag, sort = 'rating' } = req.query;
  
  let whereClauses = [];
  let params = [];
  
  if (category && category !== 'all') {
    whereClauses.push('category = ?');
    params.push(category);
  }
  
  if (keyword) {
    whereClauses.push('(title LIKE ? OR description LIKE ? OR tags LIKE ?)');
    const kw = `%${keyword}%`;
    params.push(kw, kw, kw);
  }
  
  if (tag) {
    whereClauses.push('tags LIKE ?');
    params.push(`%${tag}%`);
  }
  
  const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';
  
  // 排序
  let orderSql = 'rating DESC';
  if (sort === 'hot') {
    orderSql = 'view_count DESC';
  } else if (sort === 'new') {
    orderSql = 'created_at DESC';
  }
  
  // 总数
  const countStmt = db.prepare(`SELECT COUNT(*) as total FROM content ${whereSql}`);
  const { total } = countStmt.get(...params);
  
  // 分页
  const offset = (page - 1) * pageSize;
  const rows = db.prepare(`
    SELECT id, title, category, tags, description, image, location, rating, like_count, view_count
    FROM content
    ${whereSql}
    ORDER BY ${orderSql}
    LIMIT ? OFFSET ?
  `).all(...params, parseInt(pageSize), offset);
  
  res.json({
    code: 0,
    data: {
      list: rows.map((row) => ({
        ...row,
        booking: lightBooking(row.title, row.category)
      })),
      total,
      page: parseInt(page),
      pageSize: parseInt(pageSize)
    }
  });
});

// 获取内容详情
router.get('/:id', (req, res) => {
  const { id } = req.params;
  
  // 增加浏览量
  db.prepare('UPDATE content SET view_count = view_count + 1 WHERE id = ?').run(id);
  
  const content = db.prepare('SELECT * FROM content WHERE id = ?').get(id);
  
  if (!content) {
    return res.json({ code: 404, message: '内容不存在' });
  }
  
  res.json({
    code: 0,
    data: {
      ...content,
      // 预约 / 购票信息（详情页「门票预约」区块使用）
      booking: getBooking(content.title, content.category),
      // 实景图集（详情页「实景图集」区块使用，存储于 server/public/images/gallery/）
      gallery: galleries[content.title] || []
    }
  });
});

// 获取分类统计
router.get('/stats/categories', (req, res) => {
  const rows = db.prepare(`
    SELECT category, COUNT(*) as count
    FROM content
    GROUP BY category
  `).all();
  
  const categoryMap = {
    scenic: '文旅景点',
    food: '美食推荐',
    culture: '文化知识',
    news: '资讯活动'
  };
  
  const result = rows.map(r => ({
    key: r.category,
    name: categoryMap[r.category] || r.category,
    count: r.count
  }));
  
  res.json({
    code: 0,
    data: result
  });
});

// 获取热门标签
router.get('/stats/tags', (req, res) => {
  const rows = db.prepare('SELECT tags FROM content').all();
  
  const tagCount = {};
  rows.forEach(row => {
    if (row.tags) {
      row.tags.split(',').forEach(tag => {
        tag = tag.trim();
        tagCount[tag] = (tagCount[tag] || 0) + 1;
      });
    }
  });
  
  const topTags = Object.entries(tagCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 20)
    .map(([tag, count]) => ({ tag, count }));
  
  res.json({
    code: 0,
    data: topTags
  });
});

export default router;
