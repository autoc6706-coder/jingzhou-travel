<template>
  <section class="booking-panel" v-if="booking" v-reveal="{ delay: 60 }">
    <!-- 头部：标题 + 预约状态徽标 -->
    <div class="bp-head">
      <h3 class="bp-title">
        <span class="bp-title-ico">🎫</span>
        门票预约
      </h3>
      <span class="bp-badge" :style="badgeStyle">{{ booking.typeLabel }}</span>
    </div>

    <!-- 票价 / 开放提示 -->
    <div class="bp-facts" v-if="booking.ticket || booking.closed">
      <div class="bp-fact" v-if="booking.ticket">
        <span class="bp-fact-k">票价</span>
        <span class="bp-fact-v">{{ booking.ticket }}</span>
      </div>
      <div class="bp-fact is-warn" v-if="booking.closed">
        <span class="bp-fact-k">开放提示</span>
        <span class="bp-fact-v">{{ booking.closed }}</span>
      </div>
    </div>

    <p class="bp-notice" v-if="booking.notice">{{ booking.notice }}</p>

    <!-- 主行动按钮：直达预约窗口 -->
    <button type="button" class="bp-cta" @click="onPrimary">
      <el-icon class="bp-cta-ico"><Ticket /></el-icon>
      <span class="bp-cta-text">{{ booking.cta }}</span>
      <el-icon class="bp-cta-arrow"><ArrowRight /></el-icon>
    </button>
    <p class="bp-cta-hint">{{ primaryHint }}</p>

    <!-- 官方预约窗口（微信公众号：站外无法直达，给名称 + 分步指引 + 一键复制） -->
    <div class="bp-wechat" v-if="wechatChannel">
      <div class="bp-wechat-head">
        <span class="bp-wechat-ico">📱</span>
        <div class="bp-wechat-meta">
          <strong class="bp-wechat-name">{{ wechatChannel.copy }}</strong>
          <em class="bp-wechat-sub">官方预约窗口 · 需在微信内打开</em>
        </div>
        <button type="button" class="bp-copy" @click="copyAccount($event)">
          <el-icon><CopyDocument /></el-icon>
          复制名称
        </button>
      </div>

      <ol class="bp-steps" v-if="wechatChannel.steps && wechatChannel.steps.length">
        <li v-for="(s, i) in wechatChannel.steps" :key="i">
          <b>{{ i + 1 }}</b>
          <span>{{ s }}</span>
        </li>
      </ol>
      <p class="bp-wechat-hint" v-else>{{ wechatChannel.hint }}</p>
    </div>

    <!-- 其他预订渠道 -->
    <div class="bp-channels" v-if="otherChannels.length">
      <span class="bp-channels-label">其他预订渠道</span>
      <div class="bp-grid">
        <button
          type="button"
          v-for="ch in otherChannels"
          :key="ch.key"
          class="bp-ch"
          :class="`is-${ch.kind}`"
          @click="openChannel(ch, $event)"
        >
          <span class="bp-ch-main">
            <el-icon class="bp-ch-ico"><component :is="iconOf(ch.kind)" /></el-icon>
            <span class="bp-ch-name">{{ ch.name }}</span>
          </span>
          <span class="bp-ch-sub">{{ ch.sub }}</span>
        </button>
      </div>
    </div>

    <!-- 出行提示 -->
    <p class="bp-tip" v-if="booking.tip">
      <span class="bp-tip-ico">💡</span>
      <span>{{ booking.tip }}</span>
    </p>

    <!-- 底部：分享预约链接 -->
    <div class="bp-foot">
      <button type="button" class="bp-link" @click="copyLink($event)">
        <el-icon><Link /></el-icon>
        复制预约链接
      </button>
      <span class="bp-source">链接指向官方 / 正规票务渠道</span>
    </div>
  </section>
</template>

<script setup>
import { computed } from 'vue'
import { ElMessage } from 'element-plus'
import {
  Ticket, ArrowRight, CopyDocument, Link,
  Shop, Phone, MapLocation, Promotion
} from '@element-plus/icons-vue'
import { celebrate } from '@/utils/celebrate'
import { resolveBookingGo } from '@/api/booking'

const props = defineProps({
  booking: { type: Object, default: null },
  contentId: { type: [Number, String], default: '' }
})

/* ---------------- 渠道分组 ---------------- */
const channels = computed(() => props.booking?.channels || [])
const wechatChannel = computed(() => channels.value.find((c) => c.key === 'wechat') || null)
const siteChannel = computed(() => channels.value.find((c) => c.kind === 'official') || null)
const otaChannels = computed(() => channels.value.filter((c) => c.kind === 'ota'))
const telChannel = computed(() => channels.value.find((c) => c.kind === 'tel') || null)
const mapChannel = computed(() => channels.value.find((c) => c.kind === 'map') || null)

// 微信官方渠道已在独立区块呈现，这里不再重复
const otherChannels = computed(() =>
  channels.value.filter((c) => c.key !== 'wechat' && c.kind !== 'official')
)

/* ---------------- 徽标配色 ---------------- */
const TONE = {
  warn: { fg: '#b45309', bg: '#fff7e6', bd: '#f2d69f' },
  primary: { fg: '#8B0000', bg: '#fdeeee', bd: '#efc9c9' },
  success: { fg: '#047857', bg: '#ecfdf5', bd: '#b3e3d1' },
  info: { fg: '#2F4F4F', bg: '#eff5f5', bd: '#cddcdc' }
}
const badgeStyle = computed(() => {
  const t = TONE[props.booking?.tone] || TONE.info
  return { color: t.fg, background: t.bg, borderColor: t.bd }
})

/* ---------------- 主按钮行为 ---------------- */
const primaryHint = computed(() => {
  const b = props.booking
  if (!b) return ''
  if (siteChannel.value) return '将打开景区官方购票页面'
  if (b.type === 'reserve' && wechatChannel.value) {
    return '免费场馆以官方公众号为唯一预约入口，点击即复制名称，再在微信中搜索'
  }
  if (otaChannels.value.length) return `将打开「${otaChannels.value[0].name}」预订页面`
  if (wechatChannel.value) return '官方渠道需在微信内完成预约'
  return '暂无在线预约渠道，建议电话咨询'
})

function iconOf(kind) {
  if (kind === 'ota') return Shop
  if (kind === 'tel') return Phone
  if (kind === 'map') return MapLocation
  return Promotion
}

/** 打开外部链接；被拦截或返回 null 时回退为当前页跳转 */
function openUrl(url) {
  if (!url) return
  if (url.startsWith('tel:')) {
    window.location.href = url
    return
  }
  const w = window.open(url, '_blank')
  if (w) {
    try {
      w.opener = null
    } catch (e) {
      /* 跨域时忽略 */
    }
  } else {
    window.location.href = url
  }
}

function onPrimary(e) {
  const b = props.booking
  if (!b) return
  // 1. 有官网（如方特）→ 直接进官方购票页
  if (siteChannel.value) {
    openUrl(siteChannel.value.url)
    return
  }
  // 2. 免费需预约（如博物馆）→ 官方公众号是唯一入口，复制名称并给出指引
  if (b.type === 'reserve' && wechatChannel.value) {
    copyAccount(e)
    return
  }
  // 3. 有票务平台 → 直达票务页
  if (otaChannels.value.length) {
    const c = otaChannels.value[0]
    celebrate(e.clientX, e.clientY, `正在打开${c.name}`)
    openUrl(c.url)
    return
  }
  // 4. 兜底：复制官方渠道名
  if (wechatChannel.value) copyAccount(e)
}

function openChannel(ch, e) {
  if (ch.kind === 'ota') {
    celebrate(e.clientX, e.clientY, `正在打开${ch.name}`)
  } else if (ch.kind === 'tel') {
    celebrate(e.clientX, e.clientY, '正在唤起拨号')
  }
  openUrl(ch.url)
}

/* ---------------- 复制能力（含非安全上下文降级） ---------------- */
async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch (e) {
    /* 继续走兜底 */
  }
  try {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.setAttribute('readonly', '')
    ta.style.cssText = 'position:fixed;top:-1000px;left:-1000px;opacity:0'
    document.body.appendChild(ta)
    ta.select()
    ta.setSelectionRange(0, ta.value.length)
    const ok = document.execCommand('copy')
    ta.remove()
    return ok
  } catch (e) {
    return false
  }
}

async function copyAccount(e) {
  const name = wechatChannel.value?.copy
  if (!name) return
  const ok = await copyText(name)
  if (ok) {
    celebrate(e.clientX, e.clientY, '已复制，去微信搜索')
    ElMessage.success(`已复制「${name}」，在微信搜索框粘贴即可进入官方预约窗口`)
  } else {
    ElMessage.info(`请手动复制公众号名称：${name}`)
  }
}

async function copyLink(e) {
  const b = props.booking
  if (!b || !b.primaryKey) {
    ElMessage.info('该内容暂无可分享的预约链接')
    return
  }
  // 静态部署下没有 302 跳转接口，直接解析出最终的官方/票务地址再分享
  const url = await resolveBookingGo(props.contentId, b.primaryKey)
  if (!url) {
    ElMessage.info('该内容暂无可分享的预约链接')
    return
  }
  const ok = await copyText(url)
  if (ok) {
    celebrate(e.clientX, e.clientY, '预约链接已复制')
    ElMessage.success('预约链接已复制，发给同伴可直接打开预约入口')
  } else {
    ElMessage.info(`预约链接：${url}`)
  }
}
</script>

<style scoped>
.booking-panel {
  margin-bottom: 28px;
  padding: 22px 24px 18px;
  background: linear-gradient(180deg, #fffdf8 0%, #ffffff 100%);
  border: 1px solid var(--border-gold);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
}

/* ---- 头部 ---- */
.bp-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 14px;
}

.bp-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

.bp-title-ico {
  font-size: 18px;
}

.bp-badge {
  font-size: 12px;
  font-weight: 700;
  padding: 4px 12px;
  border-radius: 9999px;
  border: 1px solid;
  white-space: nowrap;
}

/* ---- 事实行 ---- */
.bp-facts {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 12px;
}

.bp-fact {
  display: flex;
  gap: 10px;
  align-items: baseline;
  font-size: 14px;
  padding: 9px 14px;
  background: var(--bg-page);
  border-radius: var(--radius-sm);
}

.bp-fact.is-warn {
  background: #fff7e6;
}

.bp-fact-k {
  flex-shrink: 0;
  font-size: 12px;
  color: var(--text-muted);
}

.bp-fact-v {
  color: var(--text-primary);
  font-weight: 500;
  line-height: 1.6;
}

.bp-notice {
  font-size: 14px;
  line-height: 1.75;
  color: var(--text-secondary);
  margin: 0 0 16px;
}

/* ---- 主按钮 ---- */
.bp-cta {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 14px 20px;
  border: none;
  border-radius: var(--radius-md);
  background: linear-gradient(135deg, #8B0000, #B22222);
  color: #fff;
  font-size: 16px;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 6px 18px rgba(139, 0, 0, 0.26);
  transition: transform 0.22s cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 0.22s ease;
  will-change: transform;
}

.bp-cta:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 24px rgba(139, 0, 0, 0.32);
}

.bp-cta:active {
  transform: translateY(0) scale(0.99);
}

.bp-cta-ico,
.bp-cta-arrow {
  font-size: 18px;
}

.bp-cta-arrow {
  transition: transform 0.22s ease;
}

.bp-cta:hover .bp-cta-arrow {
  transform: translateX(4px);
}

.bp-cta-hint {
  font-size: 12px;
  color: var(--text-muted);
  text-align: center;
  margin: 10px 0 0;
  line-height: 1.6;
}

/* ---- 微信官方窗口 ---- */
.bp-wechat {
  margin-top: 18px;
  padding: 16px 16px 14px;
  background: #fdf6ec;
  border: 1px dashed var(--border-gold);
  border-radius: var(--radius-md);
}

.bp-wechat-head {
  display: flex;
  align-items: center;
  gap: 12px;
}

.bp-wechat-ico {
  font-size: 22px;
  line-height: 1;
}

.bp-wechat-meta {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.bp-wechat-name {
  font-size: 15px;
  font-weight: 700;
  color: var(--primary-color);
  word-break: break-all;
}

.bp-wechat-sub {
  font-size: 12px;
  font-style: normal;
  color: var(--text-muted);
}

.bp-copy {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 8px 14px;
  font-size: 13px;
  font-weight: 600;
  color: var(--primary-color);
  background: #fff;
  border: 1px solid var(--border-gold);
  border-radius: 9999px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.bp-copy:hover {
  background: var(--primary-color);
  color: #fff;
  border-color: var(--primary-color);
}

.bp-steps {
  list-style: none;
  margin: 14px 0 0;
  padding: 0;
  counter-reset: step;
}

.bp-steps li {
  display: flex;
  gap: 10px;
  font-size: 13px;
  line-height: 1.7;
  color: var(--text-secondary);
  margin-bottom: 8px;
}

.bp-steps li:last-child {
  margin-bottom: 0;
}

.bp-steps b {
  flex-shrink: 0;
  width: 20px;
  height: 20px;
  margin-top: 2px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: var(--primary-color);
  color: #fff;
  font-size: 11px;
  font-weight: 700;
}

.bp-wechat-hint {
  margin: 12px 0 0;
  font-size: 13px;
  line-height: 1.7;
  color: var(--text-secondary);
}

/* ---- 其他渠道 ---- */
.bp-channels {
  margin-top: 20px;
}

.bp-channels-label {
  display: block;
  font-size: 13px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 10px;
}

.bp-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.bp-ch {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 12px 14px;
  text-align: left;
  background: #fff;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: all 0.2s ease;
  font-family: inherit;
}

.bp-ch:hover {
  border-color: var(--primary-color);
  box-shadow: var(--shadow-sm);
  transform: translateY(-2px);
}

.bp-ch-main {
  display: flex;
  align-items: center;
  gap: 7px;
}

.bp-ch-ico {
  font-size: 15px;
  color: var(--primary-color);
}

.bp-ch-name {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
}

.bp-ch-sub {
  font-size: 12px;
  color: var(--text-muted);
  line-height: 1.5;
  padding-left: 22px;
}

/* ---- 提示 ---- */
.bp-tip {
  display: flex;
  gap: 8px;
  margin: 18px 0 0;
  padding: 12px 14px;
  background: #f1f7f7;
  border-left: 3px solid var(--accent-light);
  border-radius: var(--radius-sm);
  font-size: 13px;
  line-height: 1.75;
  color: var(--accent-color);
}

.bp-tip-ico {
  flex-shrink: 0;
}

/* ---- 底部 ---- */
.bp-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-top: 16px;
  padding-top: 14px;
  border-top: 1px dashed var(--border-color);
}

.bp-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 14px;
  font-size: 13px;
  font-weight: 600;
  color: var(--accent-color);
  background: #fff;
  border: 1px solid var(--border-color);
  border-radius: 9999px;
  cursor: pointer;
  transition: all 0.2s ease;
  font-family: inherit;
}

.bp-link:hover {
  border-color: var(--accent-color);
  background: #f1f7f7;
}

.bp-source {
  font-size: 12px;
  color: var(--text-muted);
}

@media (max-width: 600px) {
  .booking-panel {
    padding: 18px 16px 16px;
  }

  .bp-grid {
    grid-template-columns: 1fr;
  }

  .bp-cta {
    font-size: 15px;
    padding: 13px 16px;
  }

  .bp-wechat-head {
    flex-wrap: wrap;
  }

  .bp-copy {
    width: 100%;
    justify-content: center;
  }
}

@media (prefers-reduced-motion: reduce) {
  .bp-cta,
  .bp-ch,
  .bp-copy {
    transition: none;
  }

  .bp-cta:hover,
  .bp-ch:hover {
    transform: none;
  }
}
</style>
