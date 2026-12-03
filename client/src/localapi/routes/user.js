import __req0 from "../express-shim.js";
import __req1 from "../db.js";
/* eslint-disable */
const express = __req0;
const router = express.Router();
const db = __req1;

// 创建/更新用户画像
router.post('/profile', (req, res) => {
  const {
    nickname,
    identity_type,
    age_range,
    interests,
    city,
    district,
    school,
    major,
    grade,
    occupation
  } = req.body;
  
  // 检查是否有用户ID
  const { id } = req.body;
  
  if (id) {
    // 更新用户
    const stmt = db.prepare(`
      UPDATE users SET
        nickname = COALESCE(?, nickname),
        identity_type = COALESCE(?, identity_type),
        age_range = COALESCE(?, age_range),
        interests = COALESCE(?, interests),
        city = COALESCE(?, city),
        district = COALESCE(?, district),
        school = COALESCE(?, school),
        major = COALESCE(?, major),
        grade = COALESCE(?, grade),
        occupation = COALESCE(?, occupation),
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `);
    stmt.run(
      nickname, identity_type, age_range, interests, city,
      district, school, major, grade, occupation, id
    );
    
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
    res.json({ code: 0, data: user, message: '用户画像已更新' });
  } else {
    // 创建新用户
    const stmt = db.prepare(`
      INSERT INTO users (nickname, identity_type, age_range, interests, city, district, school, major, grade, occupation)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const result = stmt.run(
      nickname || '荆州用户',
      identity_type || 'resident',
      age_range || '',
      interests || '',
      city || '荆州',
      district || '',
      school || '',
      major || '',
      grade || '',
      occupation || ''
    );
    
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(result.lastInsertRowid);
    res.json({ code: 0, data: user, message: '用户画像已创建' });
  }
});

// 获取用户画像
router.get('/profile/:id', (req, res) => {
  const { id } = req.params;
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
  
  if (!user) {
    return res.json({ code: 404, message: '用户不存在' });
  }
  
  // 获取用户收藏列表
  const favorites = db.prepare(`
    SELECT c.* FROM content c
    INNER JOIN user_actions ua ON c.id = ua.content_id
    WHERE ua.user_id = ? AND ua.action_type = 'favorite'
    ORDER BY ua.created_at DESC
  `).all(id);
  
  // 获取用户点赞列表
  const likes = db.prepare(`
    SELECT c.* FROM content c
    INNER JOIN user_actions ua ON c.id = ua.content_id
    WHERE ua.user_id = ? AND ua.action_type = 'like'
    ORDER BY ua.created_at DESC
  `).all(id);
  
  res.json({
    code: 0,
    data: {
      ...user,
      favorites,
      likes
    }
  });
});

// 用户操作（点赞/收藏/跳过）
router.post('/action', (req, res) => {
  const { user_id, content_id, action_type } = req.body;
  
  if (!user_id || !content_id || !action_type) {
    return res.json({ code: 400, message: '参数不完整' });
  }
  
  // 检查是否已有该操作
  const existing = db.prepare(`
    SELECT id FROM user_actions
    WHERE user_id = ? AND content_id = ? AND action_type = ?
  `).get(user_id, content_id, action_type);
  
  if (existing) {
    // 取消操作
    db.prepare(`
      DELETE FROM user_actions
      WHERE user_id = ? AND content_id = ? AND action_type = ?
    `).run(user_id, content_id, action_type);
    
    // 更新计数
    if (action_type === 'like') {
      db.prepare('UPDATE content SET like_count = like_count - 1 WHERE id = ?').run(content_id);
    }
    
    res.json({ code: 0, data: { action: 'cancel' }, message: '已取消' });
  } else {
    // 添加操作
    db.prepare(`
      INSERT INTO user_actions (user_id, content_id, action_type)
      VALUES (?, ?, ?)
    `).run(user_id, content_id, action_type);
    
    // 更新计数
    if (action_type === 'like') {
      db.prepare('UPDATE content SET like_count = like_count + 1 WHERE id = ?').run(content_id);
    }
    
    res.json({ code: 0, data: { action: 'add' }, message: '操作成功' });
  }
});

// 检查用户对某内容的操作状态
router.get('/action/:user_id/:content_id', (req, res) => {
  const { user_id, content_id } = req.params;
  
  const actions = db.prepare(`
    SELECT action_type FROM user_actions
    WHERE user_id = ? AND content_id = ?
  `).all(user_id, content_id);
  
  const result = {
    like: false,
    favorite: false,
    skip: false
  };
  
  actions.forEach(a => {
    result[a.action_type] = true;
  });
  
  res.json({ code: 0, data: result });
});

export default router;
