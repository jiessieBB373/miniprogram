const api = require('../../utils/api.js')
const util = require('../../utils/util.js')

Page({
  data: {
    username: '',
    password: '',
    loading: false
  },

  onUsernameInput(e) {
    this.setData({ username: e.detail.value })
  },

  onPasswordInput(e) {
    this.setData({ password: e.detail.value })
  },

  async handleLogin() {
    const { username, password } = this.data
    if (!username) {
      util.showToast('请输入用户名')
      return
    }
    if (!password) {
      util.showToast('请输入密码')
      return
    }

    this.setData({ loading: true })
    try {
      const res = await api.auth.login({ username, password })
      if (res.code === 200) {
        const app = getApp()
        app.login(res.data.token, res.data)
        util.showSuccess('登录成功')
        setTimeout(() => {
          wx.switchTab({ url: '/pages/home/home' })
        }, 1000)
      }
    } catch (e) {
      console.error('登录失败', e)
    } finally {
      this.setData({ loading: false })
    }
  },

  // ========== 新增：微信登录 ==========
  handleWechatLogin() {
    wx.showLoading({ title: '登录中...' })
    wx.login({
      success: (res) => {
        if (res.code) {
          this.doWechatLogin(res.code)
        } else {
          wx.hideLoading()
          util.showToast('微信登录失败')
        }
      },
      fail: () => {
        wx.hideLoading()
        util.showToast('微信登录失败')
      }
    })
  },

  async doWechatLogin(code) {
    try {
      const res = await api.auth.wechatLogin({ code })
      wx.hideLoading()
      if (res.code === 200) {
        const app = getApp()
        app.login(res.data.token, res.data)
        util.showSuccess('登录成功')
        setTimeout(() => {
          wx.switchTab({ url: '/pages/home/home' })
        }, 1000)
      }
    } catch (e) {
      wx.hideLoading()
      if (e.code === 404) {
        wx.showModal({
          title: '提示',
          content: '该微信账号未绑定，请先使用账号密码登录后在"我的"页面绑定微信',
          showCancel: false
        })
      } else {
        util.showToast(e.message || '登录失败')
      }
    }
  },
  
  goRegister() {
    wx.navigateTo({ url: '/pages/register/register' })
  }
})
