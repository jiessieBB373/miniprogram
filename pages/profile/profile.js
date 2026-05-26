const app = getApp()
const api = require('../../utils/api.js')
const util = require('../../utils/util.js')
Page({
  data: {
    userInfo: null
  },

  onShow() {
    const userInfo = wx.getStorageSync('userInfo')
    this.setData({ userInfo })
    this.updateCartBadge()
  },

  // 更新购物车角标
  async updateCartBadge() {
    try {
      const res = await api.cart.count()
      if (res.code === 200 && res.data > 0) {
        wx.setTabBarBadge({ index: 1, text: String(res.data) })
      } else {
        wx.removeTabBarBadge({ index: 1 })
      }
    } catch (e) {
      wx.removeTabBarBadge({ index: 1 })
    }
  },

  goOrders(e) {
    const { type } = e.currentTarget.dataset
    if (type) {
      wx.navigateTo({ url: `/pages/orders/orders?status=${type}` })
    } else {
      wx.navigateTo({ url: '/pages/orders/orders' })
    }
  },

  // ========== 绑定微信 ==========
  handleWechatBind() {
    wx.showModal({
      title: '绑定微信',
      content: '确定要绑定当前微信账号吗？绑定后可以使用微信一键登录。',
      success: (res) => {
        if (res.confirm) {
          this.doWechatBind()
        }
      }
    })
  },

  doWechatBind() {
    wx.showLoading({ title: '绑定中...' })
  
    // 获取微信code
    wx.login({
      success: (loginRes) => {
        if (loginRes.code) {
          this.bindWechatCode(loginRes.code, '')
        } else {
          wx.hideLoading()
          util.showToast('获取微信code失败')
        }
      },
      fail: () => {
        wx.hideLoading()
        util.showToast('微信授权失败')
      }
    })
  },


  async bindWechatCode(code, avatarUrl) {
    try {
      const res = await api.auth.bindWechat({ code, avatarUrl })
      wx.hideLoading()
      if (res.code === 200) {
        // 更新本地用户信息
        const userInfo = wx.getStorageSync('userInfo')
        userInfo.wechatOpenId = res.data.wechatOpenId
        userInfo.avatarUrl = res.data.avatarUrl
        wx.setStorageSync('userInfo', userInfo)
        this.setData({ userInfo })
        util.showSuccess('绑定成功')
      }
    } catch (e) {
      wx.hideLoading()
      util.showToast(e.message || '绑定失败')
    }
  },

  handleLogout() {
    wx.showModal({
      title: '提示',
      content: '确定退出登录吗？',
      success: res => {
        if (res.confirm) {
          app.logout()
          wx.reLaunch({ url: '/pages/login/login' })
        }
      }
    })
  }
})
