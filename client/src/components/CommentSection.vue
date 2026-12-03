<template>
  <div class="comment-section">
    <h3 class="section-title">游客点评</h3>

    <!-- 评分汇总 -->
    <div class="summary" v-if="summary.count > 0">
      <div class="score-box">
        <div class="score">{{ summary.avg }}</div>
        <el-rate :model-value="summary.avg" disabled allow-half size="small" />
        <div class="count">{{ summary.count }} 条点评</div>
      </div>
      <div class="dist">
        <div class="dist-row" v-for="star in [5, 4, 3, 2, 1]" :key="star">
          <span class="star-label">{{ star }} 星</span>
          <div class="bar">
            <div class="bar-fill" :style="{ width: distPercent(star) }"></div>
          </div>
          <span class="pct">{{ distPercent(star) }}</span>
        </div>
      </div>
    </div>

    <!-- 发布框 -->
    <div class="composer">
      <div class="composer-row">
        <el-input v-model="form.nickname" placeholder="昵称（可留空为「游客」）" maxlength="20" class="nick-input" />
        <div class="rate-box">
          <span class="rate-label">评分</span>
          <el-rate v-model="form.rating" />
        </div>
      </div>
      <el-input
        v-model="form.content"
        type="textarea"
        :rows="2"
        maxlength="500"
        show-word-limit
        placeholder="分享你的游玩体验…"
      />
      <div class="composer-foot">
        <span class="digest-note">预置点评均由公开平台评价要点整理，仅供出行参考</span>
        <el-button type="primary" size="small" :loading="posting" @click="submit">发布</el-button>
      </div>
    </div>

    <!-- 评论列表 -->
    <div class="list" v-loading="loading">
      <div class="item" v-for="c in list" :key="c.id">
        <div class="avatar" :class="{ digest: isDigest(c) }">{{ c.avatar }}</div>
        <div class="body">
          <div class="head">
            <span class="nick">{{ c.nickname }}</span>
            <el-rate :model-value="c.rating" disabled size="small" class="stars" />
            <span class="src-tag" v-if="isDigest(c)">综合公开点评整理</span>
          </div>
          <div class="text">{{ c.content }}</div>
          <div class="foot">
            <span class="time">{{ formatTime(c.created_at) }}</span>
            <span class="like-btn" :class="{ done: likedIds.has(c.id) }" @click="handleLike(c)">
              <el-icon><CaretTop /></el-icon>
              {{ c.likes > 0 ? c.likes : '赞' }}
            </span>
          </div>
        </div>
      </div>
      <div class="empty" v-if="!loading && list.length === 0">
        还没有点评，来抢沙发～
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { CaretTop } from '@element-plus/icons-vue'
import { getComments, postComment, likeComment } from '@/api/comments'

const props = defineProps({
  contentId: { type: [Number, String], required: true }
})

const list = ref([])
const summary = ref({ count: 0, avg: 0, dist: {} })
const loading = ref(false)
const posting = ref(false)
const likedIds = ref(new Set())
const form = reactive({ nickname: '', rating: 5, content: '' })

const isDigest = (c) => c.source === 'digest'

const distPercent = (star) => {
  const total = summary.value.count || 0
  if (!total) return '0%'
  const n = (summary.value.dist && summary.value.dist[star]) || 0
  return Math.round((n / total) * 100) + '%'
}

const formatTime = (t) => {
  if (!t) return ''
  return String(t).replace('T', ' ').slice(0, 10)
}

const fetchComments = async () => {
  loading.value = true
  try {
    const res = await getComments(props.contentId)
    if (res.code === 0) {
      list.value = res.data.list || []
      summary.value = res.data.summary || { count: 0, avg: 0, dist: {} }
    }
  } finally {
    loading.value = false
  }
}

const submit = async () => {
  if (!form.content.trim()) {
    ElMessage.warning('先写点什么吧')
    return
  }
  posting.value = true
  try {
    const res = await postComment({
      content_id: props.contentId,
      nickname: form.nickname,
      rating: form.rating,
      content: form.content
    })
    if (res.code === 0) {
      ElMessage.success('发布成功')
      form.content = ''
      list.value.unshift(res.data)
      summary.value.count++
      fetchComments()
    } else {
      ElMessage.warning(res.message || '发布失败')
    }
  } finally {
    posting.value = false
  }
}

const handleLike = async (c) => {
  if (likedIds.value.has(c.id)) return
  const res = await likeComment(c.id)
  if (res.code === 0) {
    c.likes = res.data.likes
    likedIds.value.add(c.id)
  }
}

onMounted(fetchComments)
</script>

<style scoped>
.comment-section {
  margin-bottom: 28px;
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.section-title::before {
  content: '';
  width: 3px;
  height: 18px;
  background: var(--primary-color);
  border-radius: 2px;
}

.summary {
  display: flex;
  gap: 28px;
  padding: 18px;
  background: var(--bg-page);
  border-radius: var(--radius-md);
  margin-bottom: 18px;
}

.score-box {
  text-align: center;
  flex-shrink: 0;
}

.score {
  font-size: 40px;
  font-weight: 700;
  color: var(--primary-color);
  line-height: 1.1;
}

.count {
  font-size: 12px;
  color: var(--text-muted);
  margin-top: 6px;
}

.dist {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 4px;
}

.dist-row {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: var(--text-muted);
}

.star-label {
  width: 26px;
  flex-shrink: 0;
}

.bar {
  flex: 1;
  height: 6px;
  border-radius: 3px;
  background: var(--border-color);
  overflow: hidden;
}

.bar-fill {
  height: 100%;
  border-radius: 3px;
  background: linear-gradient(90deg, #f7ba2a, #f5a623);
  transition: width 0.4s;
}

.pct {
  width: 34px;
  text-align: right;
  flex-shrink: 0;
}

.composer {
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  padding: 14px;
  margin-bottom: 20px;
}

.composer-row {
  display: flex;
  gap: 12px;
  align-items: center;
  margin-bottom: 10px;
  flex-wrap: wrap;
}

.nick-input {
  max-width: 220px;
}

.rate-box {
  display: flex;
  align-items: center;
  gap: 8px;
}

.rate-label {
  font-size: 13px;
  color: var(--text-muted);
}

.composer-foot {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 10px;
  gap: 10px;
  flex-wrap: wrap;
}

.digest-note {
  font-size: 11px;
  color: var(--text-muted);
}

.item {
  display: flex;
  gap: 12px;
  padding: 14px 0;
  border-bottom: 1px solid var(--border-color);
}

.item:last-child {
  border-bottom: none;
}

.avatar {
  flex-shrink: 0;
  width: 42px;
  height: 42px;
  border-radius: 50%;
  background: var(--bg-gold);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
}

.avatar.digest {
  background: #eef6f3;
}

.body {
  flex: 1;
  min-width: 0;
}

.head {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.nick {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
}

.src-tag {
  font-size: 10px;
  color: #8a9a94;
  background: #f0f4f2;
  border: 1px solid #dfe8e4;
  padding: 1px 8px;
  border-radius: 10px;
}

.text {
  margin-top: 6px;
  font-size: 14px;
  line-height: 1.7;
  color: var(--text-secondary);
  word-break: break-word;
}

.foot {
  margin-top: 8px;
  display: flex;
  align-items: center;
  gap: 16px;
}

.time {
  font-size: 12px;
  color: var(--text-muted);
}

.like-btn {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-size: 12px;
  color: var(--text-muted);
  cursor: pointer;
  user-select: none;
}

.like-btn:hover,
.like-btn.done {
  color: var(--primary-color);
}

.empty {
  text-align: center;
  color: var(--text-muted);
  font-size: 13px;
  padding: 24px 0;
}

@media (max-width: 600px) {
  .summary {
    flex-direction: column;
    gap: 14px;
  }

  .nick-input {
    max-width: none;
    flex: 1;
  }
}
</style>
