import __req0 from "../express-shim.js";
import __req1 from "../db.js";
/* eslint-disable */
const express = __req0;
const router = express.Router();
const db = __req1;

// 根据用户画像获取推荐内容
router.get('/:user_id', (req, res) => {
  const { user_id } = req.params;
  const { limit = 10, category } = req.query;
  
  // 获取用户信息
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(user_id);
  
  if (!user) {
    // 用户不存在，返回热门推荐
    return getDefaultRecommend(parseInt(limit), category, res);
  }
  
  // 获取用户历史行为
  const actions = db.prepare(`
    SELECT content_id, action_type FROM user_actions
    WHERE user_id = ?
  `).all(user_id);
  
  // 计算用户兴趣标签权重
  const interestScores = {};
  
  // 用户明确填写的兴趣
  if (user.interests) {
    user.interests.split(',').forEach(tag => {
      tag = tag.trim();
      if (tag) {
        interestScores[tag] = (interestScores[tag] || 0) + 5;
      }
    });
  }
  
  // 根据身份类型增加权重
  const identityBoosts = {
    student: ['校园', '学习', '活动', '美食', '便宜', '打卡'],
    worker: ['美食', '休闲', '周末', '文化', '放松'],
    tourist: ['景点', '打卡', '美食', '文化', '历史'],
    resident: ['美食', '活动', '休闲', '资讯', '本地']
  };
  
  if (user.identity_type && identityBoosts[user.identity_type]) {
    identityBoosts[user.identity_type].forEach(tag => {
      interestScores[tag] = (interestScores[tag] || 0) + 3;
    });
  }
  
  // 根据年龄段调整
  const ageBoosts = {
    '18以下': ['亲子', '学生', '娱乐', '主题乐园'],
    '18-25': ['美食', '打卡', '娱乐', '社交', '活动'],
    '26-35': ['美食', '文化', '休闲', '运动'],
    '36-45': ['文化', '历史', '家庭', '亲子'],
    '45以上': ['文化', '历史', '公园', '养生', '传统']
  };
  
  if (user.age_range && ageBoosts[user.age_range]) {
    ageBoosts[user.age_range].forEach(tag => {
      interestScores[tag] = (interestScores[tag] || 0) + 2;
    });
  }
  
  // 用户行为加权
  const likedContentIds = actions.filter(a => a.action_type === 'like').map(a => a.content_id);
  const favoritedContentIds = actions.filter(a => a.action_type === 'favorite').map(a => a.content_id);
  const skippedContentIds = actions.filter(a => a.action_type === 'skip').map(a => a.content_id);
  
  // 从喜欢的内容中提取标签
  if (likedContentIds.length > 0) {
    const placeholders = likedContentIds.map(() => '?').join(',');
    const likedContents = db.prepare(
      `SELECT tags FROM content WHERE id IN (${placeholders})`
    ).all(...likedContentIds);
    
    likedContents.forEach(content => {
      if (content.tags) {
        content.tags.split(',').forEach(tag => {
          tag = tag.trim();
          interestScores[tag] = (interestScores[tag] || 0) + 4;
        });
      }
    });
  }
  
  // 从收藏的内容中提取标签（权重更高）
  if (favoritedContentIds.length > 0) {
    const placeholders = favoritedContentIds.map(() => '?').join(',');
    const favoritedContents = db.prepare(
      `SELECT tags FROM content WHERE id IN (${placeholders})`
    ).all(...favoritedContentIds);
    
    favoritedContents.forEach(content => {
      if (content.tags) {
        content.tags.split(',').forEach(tag => {
          tag = tag.trim();
          interestScores[tag] = (interestScores[tag] || 0) + 6;
        });
      }
    });
  }
  
  // 获取所有内容并计算推荐分数
  let whereClause = '';
  let params = [];
  
  if (category && category !== 'all') {
    whereClause = 'WHERE category = ?';
    params.push(category);
  }
  
  // 排除已跳过的内容
  if (skippedContentIds.length > 0) {
    const skipPlaceholders = skippedContentIds.map(() => '?').join(',');
    whereClause += whereClause ? ` AND id NOT IN (${skipPlaceholders})` : `WHERE id NOT IN (${skipPlaceholders})`;
    params.push(...skippedContentIds);
  }
  
  const allContent = db.prepare(`
    SELECT * FROM content
    ${whereClause}
    ORDER BY rating DESC
  `).all(...params);
  
  // 计算每条内容的推荐分数
  const scoredContent = allContent.map(content => {
    let score = content.rating * 2; // 基础分数
    
    // 标签匹配度
    if (content.tags) {
      const tags = content.tags.split(',');
      tags.forEach(tag => {
        tag = tag.trim();
        if (interestScores[tag]) {
          score += interestScores[tag];
        }
      });
    }
    
    // 热度加成
    score += Math.log(content.view_count + 1) * 0.5;
    
    // 点赞数加成
    score += Math.log(content.like_count + 1) * 0.3;
    
    return { ...content, score };
  });
  
  // 按推荐分数排序
  scoredContent.sort((a, b) => b.score - a.score);
  
  // 返回推荐结果
  const recommendations = scoredContent.slice(0, parseInt(limit));
  
  // 生成推荐理由
  const recommendationsWithReason = recommendations.map(item => {
    let reasons = [];
    
    if (item.tags) {
      const matchedTags = item.tags.split(',').filter(tag => {
        tag = tag.trim();
        return interestScores[tag] && interestScores[tag] >= 3;
      });
      if (matchedTags.length > 0) {
        reasons.push(`符合您对「${matchedTags.slice(0, 2).join('、')}」的兴趣`);
      }
    }
    
    if (item.rating >= 4.5) {
      reasons.push('荆州高人气推荐');
    }
    
    if (reasons.length === 0) {
      reasons.push('为您精选推荐');
    }
    
    return {
      ...item,
      recommend_reason: reasons.join(' · ')
    };
  });
  
  res.json({
    code: 0,
    data: {
      user_id: parseInt(user_id),
      user_profile: {
        identity_type: user.identity_type,
        age_range: user.age_range,
        interests: user.interests
      },
      total: scoredContent.length,
      list: recommendationsWithReason
    }
  });
});

// 默认推荐（无用户画像时）
function getDefaultRecommend(limit, category, res) {
  let whereClause = '';
  let params = [];
  
  if (category && category !== 'all') {
    whereClause = 'WHERE category = ?';
    params.push(category);
  }
  
  const recommendations = db.prepare(`
    SELECT * FROM content
    ${whereClause}
    ORDER BY rating DESC, view_count DESC
    LIMIT ?
  `).all(...params, limit);
  
  const result = recommendations.map(item => ({
    ...item,
    recommend_reason: '荆州人气推荐 · 评分优异'
  }));
  
  res.json({
    code: 0,
    data: {
      user_id: null,
      user_profile: null,
      total: result.length,
      list: result
    }
  });
}

// 获取猜你喜欢的问卷问题
router.get('/quiz/questions', (req, res) => {
  const questions = [
    {
      id: 1,
      question: '你现在的身份是？',
      type: 'single',
      options: [
        { value: 'student', label: '学生党', icon: '🎓' },
        { value: 'worker', label: '上班族', icon: '💼' },
        { value: 'tourist', label: '来旅游', icon: '🧳' },
        { value: 'resident', label: '本地居民', icon: '🏠' }
      ]
    },
    {
      id: 2,
      question: '你的年龄段是？',
      type: 'single',
      options: [
        { value: '18以下', label: '18岁以下' },
        { value: '18-25', label: '18-25岁' },
        { value: '26-35', label: '26-35岁' },
        { value: '36-45', label: '36-45岁' },
        { value: '45以上', label: '45岁以上' }
      ]
    },
    {
      id: 3,
      question: '你对哪些内容比较感兴趣？（可多选）',
      type: 'multiple',
      options: [
        { value: '历史', label: '历史古迹', icon: '🏛️' },
        { value: '美食', label: '特色美食', icon: '🍜' },
        { value: '文化', label: '文化知识', icon: '📚' },
        { value: '打卡', label: '网红打卡', icon: '📸' },
        { value: '亲子', label: '亲子遛娃', icon: '👨‍👩‍👧' },
        { value: '户外', label: '户外活动', icon: '🌳' },
        { value: '活动', label: '活动资讯', icon: '🎉' },
        { value: '传统', label: '传统文化', icon: '🎭' }
      ]
    }
  ];
  
  res.json({
    code: 0,
    data: questions
  });
});

export default router;
