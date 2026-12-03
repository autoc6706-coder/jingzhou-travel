<template>
  <div class="quiz-page">
    <div class="quiz-container card-chu">
      <!-- 顶部进度 -->
      <div class="quiz-header">
        <h2>了解你的兴趣偏好</h2>
        <p>回答几个简单问题，为你推荐最适合的荆州文旅美食</p>
        <div class="progress-bar">
          <div class="progress-fill" :style="{ width: progressPercent + '%' }"></div>
        </div>
        <span class="progress-text">第 {{ currentIndex + 1 }} / {{ questions.length }} 题</span>
      </div>

      <!-- 问题区域 -->
      <div class="quiz-body">
        <transition name="slide" mode="out-in">
          <div :key="currentIndex" class="question-card">
            <h3 class="question-title">{{ currentQuestion.question }}</h3>
            
            <div class="options-grid" v-if="currentQuestion.type === 'single'">
              <div 
                class="option-item"
                :class="{ selected: answers[currentQuestion.id] === opt.value }"
                v-for="opt in currentQuestion.options"
                :key="opt.value"
                @click="selectSingle(opt.value)"
              >
                <span class="option-icon" v-if="opt.icon">{{ opt.icon }}</span>
                <span class="option-label">{{ opt.label }}</span>
                <span class="option-check" v-if="answers[currentQuestion.id] === opt.value">
                  <el-icon><Check /></el-icon>
                </span>
              </div>
            </div>
            
            <div class="options-grid multi" v-else-if="currentQuestion.type === 'multiple'">
              <div 
                class="option-item"
                :class="{ selected: isMultiSelected(opt.value) }"
                v-for="opt in currentQuestion.options"
                :key="opt.value"
                @click="toggleMulti(opt.value)"
              >
                <span class="option-icon" v-if="opt.icon">{{ opt.icon }}</span>
                <span class="option-label">{{ opt.label }}</span>
                <span class="option-check multi" v-if="isMultiSelected(opt.value)">
                  <el-icon><Check /></el-icon>
                </span>
              </div>
            </div>
          </div>
        </transition>
      </div>

      <!-- 底部按钮 -->
      <div class="quiz-footer">
        <el-button 
          v-if="currentIndex > 0"
          @click="prevQuestion"
        >
          <el-icon><ArrowLeft /></el-icon>
          上一题
        </el-button>
        
        <div class="footer-right">
          <el-button 
            v-if="currentIndex < questions.length - 1"
            type="primary"
            :disabled="!canNext"
            @click="nextQuestion"
          >
            下一题
            <el-icon><ArrowRight /></el-icon>
          </el-button>
          
          <el-button 
            v-else
            type="primary"
            class="btn-gold"
            :disabled="!canNext"
            :loading="submitting"
            @click="submitQuiz"
          >
            生成专属推荐
            <el-icon><MagicStick /></el-icon>
          </el-button>
        </div>
      </div>
    </div>

    <!-- 完成动画 -->
    <transition name="fade">
      <div class="quiz-complete" v-if="showComplete">
        <div class="complete-card">
          <div class="complete-icon">🎉</div>
          <h2>画像生成成功！</h2>
          <p>正在为您计算专属推荐...</p>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Check, ArrowLeft, ArrowRight, MagicStick } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { getQuizQuestions } from '@/api/recommend'
import { useUserStore } from '@/store/user'

const router = useRouter()
const userStore = useUserStore()

const questions = ref([])
const currentIndex = ref(0)
const answers = ref({})
const submitting = ref(false)
const showComplete = ref(false)

const currentQuestion = computed(() => questions.value[currentIndex.value] || {})

const progressPercent = computed(() => {
  return ((currentIndex.value + 1) / questions.value.length) * 100
})

const canNext = computed(() => {
  const qId = currentQuestion.value.id
  if (!qId) return false
  const answer = answers.value[qId]
  if (currentQuestion.value.type === 'multiple') {
    return answer && answer.length > 0
  }
  return !!answer
})

const isMultiSelected = (value) => {
  const qId = currentQuestion.value.id
  const answer = answers.value[qId]
  return answer && answer.includes(value)
}

const selectSingle = (value) => {
  answers.value[currentQuestion.value.id] = value
}

const toggleMulti = (value) => {
  const qId = currentQuestion.value.id
  if (!answers.value[qId]) {
    answers.value[qId] = []
  }
  const idx = answers.value[qId].indexOf(value)
  if (idx > -1) {
    answers.value[qId].splice(idx, 1)
  } else {
    answers.value[qId].push(value)
  }
}

const nextQuestion = () => {
  if (currentIndex.value < questions.value.length - 1) {
    currentIndex.value++
  }
}

const prevQuestion = () => {
  if (currentIndex.value > 0) {
    currentIndex.value--
  }
}

const submitQuiz = async () => {
  submitting.value = true
  showComplete.value = true
  
  // 整理答案
  const identity_type = answers.value[1] || 'resident'
  const age_range = answers.value[2] || ''
  const interests = (answers.value[3] || []).join(',')
  
  try {
    const profileData = {
      identity_type,
      age_range,
      interests,
      city: '荆州'
    }
    
    if (userStore.userId) {
      profileData.id = userStore.userId
    }
    
    const res = await userStore.saveProfile(profileData)
    
    if (res.code === 0) {
      // 延迟一下展示动画
      setTimeout(() => {
        showComplete.value = false
        ElMessage.success('兴趣画像已生成！')
        router.push('/recommend')
      }, 1500)
    }
  } catch (e) {
    showComplete.value = false
    ElMessage.error('提交失败，请重试')
  } finally {
    submitting.value = false
  }
}

const fetchQuestions = async () => {
  const res = await getQuizQuestions()
  if (res.code === 0) {
    questions.value = res.data
    
    // 如果已有用户画像，回填答案
    if (userStore.userInfo) {
      const info = userStore.userInfo
      if (info.identity_type) answers.value[1] = info.identity_type
      if (info.age_range) answers.value[2] = info.age_range
      if (info.interests) answers.value[3] = info.interests.split(',')
    }
  }
}

onMounted(() => {
  fetchQuestions()
})
</script>

<style scoped>
.quiz-page {
  max-width: 700px;
  margin: 0 auto;
  padding: 20px 0;
}

.quiz-container {
  padding: 40px;
  display: flex;
  flex-direction: column;
  min-height: 500px;
}

.quiz-header {
  text-align: center;
  margin-bottom: 32px;
}

.quiz-header h2 {
  font-size: 24px;
  color: var(--primary-dark);
  margin-bottom: 8px;
}

.quiz-header p {
  font-size: 14px;
  color: var(--text-secondary);
  margin-bottom: 20px;
}

.progress-bar {
  width: 100%;
  height: 8px;
  background: var(--bg-page);
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 8px;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--primary-color), var(--secondary-color));
  border-radius: 4px;
  transition: width 0.4s ease;
}

.progress-text {
  font-size: 12px;
  color: var(--text-muted);
}

.quiz-body {
  flex: 1;
  padding: 20px 0;
}

.question-card {
  text-align: center;
}

.question-title {
  font-size: 20px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 32px;
}

.options-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.options-grid.multi {
  grid-template-columns: repeat(4, 1fr);
}

.option-item {
  position: relative;
  padding: 20px 16px;
  border: 2px solid var(--border-color);
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: all 0.3s;
  background: var(--bg-page);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.option-item:hover {
  border-color: var(--primary-light);
  background: var(--bg-gold);
}

.option-item.selected {
  border-color: var(--primary-color);
  background: linear-gradient(135deg, #FFF9E6, #FFEFD5);
}

.option-icon {
  font-size: 32px;
}

.option-label {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary);
}

.option-check {
  position: absolute;
  top: 8px;
  right: 8px;
  width: 22px;
  height: 22px;
  background: var(--primary-color);
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
}

.quiz-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 24px;
  border-top: 1px solid var(--border-color);
}

/* 完成动画 */
.quiz-complete {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.complete-card {
  background: white;
  padding: 48px 64px;
  border-radius: var(--radius-lg);
  text-align: center;
  animation: popIn 0.4s ease;
}

.complete-icon {
  font-size: 72px;
  margin-bottom: 16px;
  animation: bounce 1s ease infinite;
}

.complete-card h2 {
  font-size: 24px;
  color: var(--primary-dark);
  margin-bottom: 8px;
}

.complete-card p {
  color: var(--text-secondary);
}

@keyframes popIn {
  0% { transform: scale(0.8); opacity: 0; }
  100% { transform: scale(1); opacity: 1; }
}

@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
}

.slide-enter-active,
.slide-leave-active {
  transition: all 0.3s ease;
}

.slide-enter-from {
  opacity: 0;
  transform: translateX(30px);
}

.slide-leave-to {
  opacity: 0;
  transform: translateX(-30px);
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

@media (max-width: 600px) {
  .quiz-container {
    padding: 24px 20px;
  }
  
  .options-grid {
    grid-template-columns: 1fr;
  }
  
  .options-grid.multi {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .question-title {
    font-size: 18px;
  }
}
</style>
