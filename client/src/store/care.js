import { defineStore } from 'pinia'

/**
 * 关怀模式状态（适老化 + 无障碍辅助）
 *
 * - elderMode   长辈模式：全局大字体、加大点击区域
 * - voiceAssist 语音播报：开启后可通过工具条/页面按钮朗读内容
 * - emergencyContact 紧急联系人（一键呼叫用）
 *
 * 所有偏好持久化在 localStorage，不影响任何既有功能，
 * 关闭后界面与原版完全一致。
 */
export const useCareStore = defineStore('care', {
  state: () => ({
    elderMode: localStorage.getItem('jz_care_elder') === '1',
    voiceAssist: localStorage.getItem('jz_care_voice') === '1',
    emergencyContact: localStorage.getItem('jz_care_contact') || ''
  }),

  actions: {
    toggleElderMode() {
      this.elderMode = !this.elderMode
      localStorage.setItem('jz_care_elder', this.elderMode ? '1' : '0')
      this.applyElderClass()
      if (this.elderMode && this.voiceAssist) {
        this.speak('长辈模式已开启，字体已放大。愿您看得清楚，用得舒心。')
      }
    },

    toggleVoiceAssist() {
      this.voiceAssist = !this.voiceAssist
      localStorage.setItem('jz_care_voice', this.voiceAssist ? '1' : '0')
      if (this.voiceAssist) {
        this.speak('语音播报已开启。您可以在各页面点击播报按钮，听我为您介绍内容。')
      } else {
        this.stopSpeak()
      }
    },

    setEmergencyContact(phone) {
      this.emergencyContact = String(phone || '').trim()
      localStorage.setItem('jz_care_contact', this.emergencyContact)
    },

    /** 给 <html> 挂上 / 摘下长辈模式 class（main.css 中的 elder-mode 规则生效） */
    applyElderClass() {
      if (typeof document === 'undefined') return
      document.documentElement.classList.toggle('elder-mode', this.elderMode)
    },

    /**
     * 语音播报（Web Speech API，浏览器原生能力，无需额外服务）
     * @param {string} text 要朗读的文字
     */
    speak(text) {
      if (typeof window === 'undefined' || !window.speechSynthesis) return
      window.speechSynthesis.cancel()
      const utter = new SpeechSynthesisUtterance(text)
      utter.lang = 'zh-CN'
      utter.rate = this.elderMode ? 0.85 : 0.95 // 长辈模式语速更缓
      utter.pitch = 1
      window.speechSynthesis.speak(utter)
    },

    stopSpeak() {
      if (typeof window === 'undefined' || !window.speechSynthesis) return
      window.speechSynthesis.cancel()
    }
  }
})
