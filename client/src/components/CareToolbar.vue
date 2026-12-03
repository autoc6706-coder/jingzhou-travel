<template>
  <!-- 关怀工具条：全局浮动，可随时收起，不影响原有页面布局 -->
  <div class="care-toolbar" :class="{ collapsed, 'elder-on': care.elderMode }">
    <!-- 收起状态：只留一个关怀入口 -->
    <button
      v-if="collapsed"
      class="care-fab"
      @click="collapsed = false"
      aria-label="打开关怀工具条"
      title="关怀服务"
    >
      <span class="care-fab-icon">💗</span>
      <span class="care-fab-text">关怀</span>
    </button>

    <template v-else>
      <div class="care-panel">
        <div class="care-panel-title">
          <span>关怀服务</span>
          <button class="care-collapse" @click="collapsed = true" aria-label="收起工具条">收起</button>
        </div>

        <button class="care-btn" @click="goAccessible">
          <span class="care-btn-icon">♿</span>
          <span class="care-btn-label">无障碍服务</span>
        </button>

        <button class="care-btn" :class="{ active: care.elderMode }" @click="care.toggleElderMode()">
          <span class="care-btn-icon">🔍</span>
          <span class="care-btn-label">{{ care.elderMode ? '退出长辈模式' : '长辈模式' }}</span>
        </button>

        <button class="care-btn" :class="{ active: care.voiceAssist }" @click="care.toggleVoiceAssist()">
          <span class="care-btn-icon">🔊</span>
          <span class="care-btn-label">{{ care.voiceAssist ? '关闭语音播报' : '语音播报' }}</span>
        </button>

        <button class="care-btn care-sos" @click="sosOpen = !sosOpen">
          <span class="care-btn-icon">📞</span>
          <span class="care-btn-label">一键呼叫</span>
        </button>
      </div>

      <!-- 一键呼叫面板 -->
      <transition name="care-pop">
        <div v-if="sosOpen" class="sos-panel">
          <p class="sos-tip">需要帮助时，轻点即可拨出。我们一直在您身边。</p>

          <a
            v-for="h in hotlines"
            :key="h.key"
            class="sos-item"
            :href="`tel:${h.number}`"
          >
            <span class="sos-name">{{ h.name }}</span>
            <span class="sos-number">{{ h.phone || h.number }}</span>
            <span class="sos-desc">{{ h.desc }}</span>
          </a>

          <div class="sos-contact">
            <p class="sos-contact-title">紧急联系人（家人 / 朋友）</p>
            <div v-if="care.emergencyContact" class="sos-contact-row">
              <a class="sos-item sos-item-family" :href="`tel:${care.emergencyContact}`">
                <span class="sos-name">拨打给 TA</span>
                <span class="sos-number">{{ care.emergencyContact }}</span>
              </a>
              <button class="sos-edit" @click="editingContact = true">修改</button>
            </div>
            <div v-if="!care.emergencyContact || editingContact" class="sos-contact-form">
              <input
                v-model="contactInput"
                type="tel"
                maxlength="11"
                placeholder="请输入手机号码"
                aria-label="紧急联系人手机号码"
              />
              <button class="sos-save" @click="saveContact">保存</button>
            </div>
          </div>
        </div>
      </transition>
    </template>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useCareStore } from '@/store/care'
import { getCareOverview } from '@/api/accessibility'

const router = useRouter()
const care = useCareStore()

const collapsed = ref(false)
const sosOpen = ref(false)
const editingContact = ref(false)
const contactInput = ref('')
const hotlines = ref([
  { key: 'scenic', name: '荆州文旅服务热线', number: '0716-8468110', desc: '游览咨询与协助' },
  { key: 'emergency', name: '紧急医疗救援', number: '120', desc: '身体不适时请立即拨打' },
  { key: 'police', name: '报警求助', number: '110', desc: '紧急安全情况' }
])

onMounted(async () => {
  care.applyElderClass()
  try {
    const res = await getCareOverview()
    if (res.code === 0 && res.data.hotlines) hotlines.value = res.data.hotlines
  } catch (e) {
    /* 热线拉取失败时使用内置兜底，不影响其他功能 */
  }
})

const goAccessible = () => {
  router.push('/accessibility')
}

const saveContact = () => {
  const phone = contactInput.value.trim()
  if (!/^1\d{10}$/.test(phone) && !/^\d{3,4}-?\d{7,8}$/.test(phone)) {
    alert('请输入有效的手机号或座机号，方便紧急时一键拨通。')
    return
  }
  care.setEmergencyContact(phone)
  editingContact.value = false
  if (care.voiceAssist) care.speak('紧急联系人已保存。')
}
</script>

<style scoped>
.care-toolbar {
  position: fixed;
  right: 16px;
  bottom: 96px;
  z-index: 900;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 10px;
}

/* 收起后的圆形入口 */
.care-fab {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  border: none;
  background: linear-gradient(135deg, var(--secondary-color), var(--secondary-light));
  box-shadow: var(--shadow-md);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  color: var(--primary-dark);
  font-weight: 700;
}

.care-fab-icon { font-size: 22px; }
.care-fab-text { font-size: 12px; }

/* 展开面板 */
.care-panel {
  background: var(--bg-card);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-md);
  border: 1px solid var(--border-gold);
  padding: 10px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 168px;
}

.care-panel-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 13px;
  font-weight: 700;
  color: var(--primary-dark);
  padding: 0 4px 4px;
  border-bottom: 1px dashed var(--border-color);
}

.care-collapse {
  border: none;
  background: none;
  color: var(--text-muted);
  font-size: 12px;
  cursor: pointer;
}

.care-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  border: 1px solid var(--border-color);
  background: var(--bg-page);
  border-radius: var(--radius-md);
  padding: 10px 12px;
  cursor: pointer;
  font-size: 14px;
  color: var(--text-primary);
  transition: all 0.2s;
}

.care-btn:hover { border-color: var(--secondary-color); }

.care-btn.active {
  background: linear-gradient(135deg, var(--secondary-color), var(--secondary-light));
  border-color: var(--secondary-color);
  color: var(--primary-dark);
  font-weight: 700;
}

.care-btn-icon { font-size: 18px; }

.care-sos {
  background: linear-gradient(135deg, #c62828, #e53935);
  border-color: #c62828;
  color: #fff;
  font-weight: 700;
}

/* 一键呼叫面板 */
.sos-panel {
  width: 280px;
  background: var(--bg-card);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
  border: 1px solid var(--border-gold);
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 60vh;
  overflow-y: auto;
}

.sos-tip {
  font-size: 13px;
  color: var(--text-secondary);
  background: var(--bg-gold);
  border-radius: var(--radius-sm);
  padding: 8px 10px;
}

.sos-item {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 2px 8px;
  padding: 10px 12px;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-color);
  text-decoration: none;
  color: var(--text-primary);
  transition: all 0.2s;
}

.sos-item:hover { border-color: var(--primary-light); background: var(--bg-gold); }

.sos-name { font-weight: 700; font-size: 14px; }
.sos-number { font-weight: 700; color: var(--primary-color); font-size: 15px; }
.sos-desc { grid-column: 1 / -1; font-size: 12px; color: var(--text-muted); }

.sos-contact { border-top: 1px dashed var(--border-color); padding-top: 10px; }
.sos-contact-title { font-size: 13px; font-weight: 700; color: var(--primary-dark); margin-bottom: 8px; }
.sos-contact-row { display: flex; gap: 8px; align-items: stretch; }
.sos-item-family { flex: 1; }

.sos-edit {
  border: 1px solid var(--border-color);
  background: none;
  border-radius: var(--radius-md);
  padding: 0 10px;
  cursor: pointer;
  color: var(--text-secondary);
}

.sos-contact-form { display: flex; gap: 8px; }

.sos-contact-form input {
  flex: 1;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  padding: 10px 12px;
  font-size: 15px;
  letter-spacing: 1px;
}

.sos-save {
  border: none;
  background: var(--primary-color);
  color: #fff;
  border-radius: var(--radius-md);
  padding: 0 14px;
  cursor: pointer;
  font-weight: 600;
}

/* 长辈模式下放大工具条 */
.elder-on .care-btn { font-size: 17px; padding: 14px; }
.elder-on .care-panel { width: 200px; }
.elder-on .sos-panel { width: 320px; }
.elder-on .sos-name { font-size: 17px; }
.elder-on .sos-number { font-size: 18px; }
.elder-on .sos-desc { font-size: 14px; }

.care-pop-enter-active, .care-pop-leave-active { transition: all 0.25s ease; }
.care-pop-enter-from, .care-pop-leave-to { opacity: 0; transform: translateY(8px); }

@media (max-width: 768px) {
  .care-toolbar { right: 12px; bottom: 76px; }
  .sos-panel { width: min(320px, calc(100vw - 32px)); }
}
</style>
