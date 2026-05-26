const util = require('./utils/util.js')
const api = require('./utils/api.js')

App({
  globalData: {
    userInfo: null,
    token: null,
    baseUrl: 'http://localhost:8080',
    adminMerchantId: null,
    adminMerchantName: null
  },
  
  onLaunch() {
    // 检查登录状态
    const token = wx.getStorageSync('token')
    const userInfo = wx.getStorageSync('userInfo')
    const adminMerchantId = wx.getStorageSync('adminMerchantId')
    const adminMerchantName = wx.getStorageSync('adminMerchantName')
    if (token) {
      this.globalData.token = token
      this.globalData.userInfo = userInfo
      this.globalData.adminMerchantId = adminMerchantId || null
      this.globalData.adminMerchantName = adminMerchantName || null
    }
  },
  
  // 登录
  login(token, userInfo) {
    this.globalData.token = token
    this.globalData.userInfo = userInfo
    this.globalData.adminMerchantId = null
    this.globalData.adminMerchantName = null
    wx.setStorageSync('token', token)
    wx.setStorageSync('userInfo', userInfo)
  },
  
  // 登出
  logout() {
    this.globalData.token = null
    this.globalData.userInfo = null
    this.globalData.adminMerchantId = null
    this.globalData.adminMerchantName = null
    wx.removeStorageSync('token')
    wx.removeStorageSync('userInfo')
  },

  setAdminMerchant(merchantId, merchantName) {
    this.globalData.adminMerchantId = merchantId
    this.globalData.adminMerchantName = merchantName
    wx.setStorageSync('adminMerchantId', merchantId)
    wx.setStorageSync('adminMerchantName', merchantName)
  },

  isAdmin() {
    return this.globalData.userInfo && this.globalData.userInfo.userType === 'ADMIN'
  },

  isMerchant() {
    return this.globalData.userInfo && this.globalData.userInfo.userType === 'MERCHANT'
  },

  isCustomer() {
    return this.globalData.userInfo && this.globalData.userInfo.userType === 'CUSTOMER'
  },

  getMerchantId() {
    const userInfo = this.globalData.userInfo
    if (!userInfo) return null
    if (userInfo.userType === 'ADMIN') {
      return this.globalData.adminMerchantId
    } else if (userInfo.userType === 'MERCHANT') {
      return userInfo.userId || userInfo.id
    } else if (userInfo.userType === 'CUSTOMER') {
      return userInfo.merchantId
    }
    return null
  },
  
  // 检查登录
  checkLogin() {
    return !!this.globalData.token
  }
})
