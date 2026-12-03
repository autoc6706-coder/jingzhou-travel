import { defineStore } from 'pinia'
import { saveUserProfile, getUserProfile } from '@/api/user'

export const useUserStore = defineStore('user', {
  state: () => ({
    userId: localStorage.getItem('jz_user_id') || null,
    userInfo: null,
    favorites: [],
    likes: []
  }),
  
  getters: {
    isLoggedIn: (state) => !!state.userId,
    hasProfile: (state) => {
      return state.userInfo && state.userInfo.identity_type
    }
  },
  
  actions: {
    // 创建或更新用户画像
    async saveProfile(profileData) {
      if (this.userId) {
        profileData.id = this.userId
      }
      
      const res = await saveUserProfile(profileData)
      
      if (res.code === 0) {
        this.userId = res.data.id
        this.userInfo = res.data
        localStorage.setItem('jz_user_id', res.data.id)
      }
      
      return res
    },
    
    // 获取用户详情
    async fetchProfile() {
      if (!this.userId) return null
      
      const res = await getUserProfile(this.userId)
      if (res.code === 0) {
        this.userInfo = res.data
        this.favorites = res.data.favorites || []
        this.likes = res.data.likes || []
      }
      return res
    },
    
    // 设置用户ID
    setUserId(id) {
      this.userId = id
      localStorage.setItem('jz_user_id', id)
    },
    
    // 退出
    logout() {
      this.userId = null
      this.userInfo = null
      this.favorites = []
      this.likes = []
      localStorage.removeItem('jz_user_id')
    }
  }
})
