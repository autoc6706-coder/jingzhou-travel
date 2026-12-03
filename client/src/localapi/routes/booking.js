import __req0 from "../express-shim.js";
import __req1 from "../db.js";
import __req2 from "../data/booking-links.js";
/* eslint-disable */
const express = __req0;
const router = express.Router();
const db = __req1;
const { getBooking } = __req2;

/**
 * 允许跳转的外部域名白名单
 * 目的：/go 端点对外暴露跳转能力，必须防止被改造成开放重定向（open redirect）。
 */
const ALLOWED_HOSTS = [
  'you.ctrip.com',
  'm.ctrip.com',
  'www.ly.com',
  'm.ly.com',
  'www.meituan.com',
  'uri.amap.com',
  'jingzhou.fangte.com',
  'www.fangte.com'
];

function isAllowed(url) {
  try {
    const u = new URL(url);
    if (u.protocol === 'https:' || u.protocol === 'http:') {
      return ALLOWED_HOSTS.includes(u.hostname);
    }
    // 电话协议单独放行
    if (u.protocol === 'tel:') return true;
    return false;
  } catch (e) {
    return false;
  }
}

/** 读取内容基础信息（供预约接口复用） */
function loadContent(id) {
  return db.prepare('SELECT id, title, category FROM content WHERE id = ?').get(id);
}

// 获取某条内容的预约信息
router.get('/:id', (req, res) => {
  const content = loadContent(req.params.id);
  if (!content) {
    return res.status(404).json({ code: 404, message: '内容不存在' });
  }
  res.json({
    code: 0,
    data: {
      contentId: content.id,
      title: content.title,
      ...getBooking(content.title, content.category)
    }
  });
});

/**
 * 预约直达跳转：/api/booking/go/:id/:channel
 * - 票务 / 官网 / 地图类渠道 → 302 直达目标页（链接干净、可直接分享）
 * - 微信公众号类渠道（无法站外直达）→ 返回一张轻量指引页，含公众号名称与分步说明
 */
router.get('/go/:id/:channel', (req, res) => {
  const content = loadContent(req.params.id);
  if (!content) {
    return res.status(404).send('内容不存在');
  }

  const booking = getBooking(content.title, content.category);
  const channel = booking.channels.find((c) => c.key === req.params.channel);

  if (!channel) {
    return res.status(404).send('预约渠道不存在');
  }

  if (channel.url && isAllowed(channel.url)) {
    return res.redirect(302, channel.url);
  }

  // 微信公众号：给出可照做的指引页
  res.type('html').send(wechatGuidePage(content.title, channel));
});

function escapeHtml(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function wechatGuidePage(title, channel) {
  const steps = (channel.steps && channel.steps.length
    ? channel.steps
    : [
        `在微信中搜索并关注公众号「${channel.copy}」`,
        '进入公众号，在底部菜单栏找到预约 / 预订入口',
        '选择日期与场次，填写实名信息后提交'
      ])
    .map((s, i) => `<li><b>${i + 1}.</b> ${escapeHtml(s)}</li>`)
    .join('');

  return `<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(title)} · 预约指引</title>
<style>
  body{margin:0;padding:32px 20px;font:15px/1.75 -apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif;
       background:#f7f5f2;color:#2b2b2b;display:flex;justify-content:center}
  .card{max-width:520px;width:100%;background:#fff;border-radius:16px;padding:28px 26px;
        box-shadow:0 12px 32px rgba(139,0,0,.10);border-top:4px solid #8B0000}
  h1{font-size:19px;margin:0 0 6px}
  .sub{color:#8a8a8a;font-size:13px;margin-bottom:20px}
  .acct{display:inline-flex;align-items:center;gap:8px;background:#fdf3e7;color:#8B0000;
        font-weight:700;padding:10px 16px;border-radius:10px;font-size:16px;margin-bottom:8px;
        border:1px dashed rgba(139,0,0,.35);word-break:break-all}
  ol{padding-left:20px;margin:14px 0 0}
  li{margin-bottom:10px}
  .warn{margin-top:22px;padding:12px 14px;background:#fff8e6;border-left:3px solid #f0b429;
        border-radius:8px;font-size:13px;color:#7a5b00}
  code{background:#f2f2f2;padding:2px 6px;border-radius:4px}
</style></head><body>
<div class="card">
  <h1>${escapeHtml(title)} · 官方预约</h1>
  <div class="sub">该渠道为微信公众号，需要在微信内打开</div>
  <div class="acct">📱 ${escapeHtml(channel.copy || channel.name)}</div>
  <ol>${steps}</ol>
  <div class="warn">
    微信公众号无法从浏览器直接唤起，请在微信中搜索上方名称进入官方预约窗口。
    若无法进入，可返回详情页使用「携程旅行」等其他渠道完成预订。
  </div>
</div></body></html>`;
}

export default router;
