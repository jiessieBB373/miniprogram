/**
 * API 请求封装
 */
// 修改后（正确）
const getBaseUrl = () => {
  try {
    const app = getApp()  // 在函数内部调用，此时App已初始化
    return app.globalData.baseUrl
  } catch (e) {
    return 'http://localhost:8080'  // 兜底
  }
}

const request = (options) => {
  return new Promise((resolve, reject) => {
    const token = wx.getStorageSync('token')
    const header = { 'Content-Type': 'application/json' }
    if (token) header['Authorization'] = `Bearer ${token}`
    
    let url = options.url
    if (options.addMerchantId !== false) {
      const adminMerchantId = wx.getStorageSync('adminMerchantId')
      const app = getApp()
      const userInfo = app.globalData.userInfo
      let merchantId = null
      if (userInfo && userInfo.userType === 'ADMIN' && adminMerchantId) {
        // 管理员：使用选中的商户ID
        merchantId = adminMerchantId
      } else if (userInfo && userInfo.userType === 'MERCHANT') {
        // 商户：使用自己的ID
        merchantId = userInfo.userId || userInfo.id
      } else if (userInfo && userInfo.userType === 'CUSTOMER') {
        // 客户：使用绑定的商户ID
        merchantId = userInfo.merchantId
      }
      if (merchantId) {
        const separator = url.includes('?') ? '&' : '?'
        url = `${url}${separator}adminMerchantId=${merchantId}`
        console.log("url" + url)
      }
    }
    wx.request({
      url: getBaseUrl() + options.url,
      method: options.method || 'GET',
      data: options.data || {},
      header: {
        'Content-Type': 'application/json',
        'Authorization': token ? `Bearer ${token}` : ''
      },
      success: res => {
        if (res.data.code === 200) {
          resolve(res.data)
        } else if (res.data.code === 401) {
          // 未登录，跳转到登录页
          wx.removeStorageSync('token')
          wx.removeStorageSync('userInfo')
          wx.reLaunch({ url: '/pages/login/login' })
          reject(res.data)
        } else {
          wx.showToast({
            title: res.data.message || '请求失败',
            icon: 'none'
          })
          reject(res.data)
        }
      },
      fail: err => {
        wx.showToast({
          title: '网络请求失败',
          icon: 'none'
        })
        reject(err)
      }
    })
  })
}

const merchant = {
  list: (params) => request({ url: '/merchants', data: params }),
  getAll: () => request({ url: '/merchants/all', addMerchantId: false }),
  getById: (id) => request({ url: `/merchants/${id}` })
}

/**
 * 认证相关
 */
const auth = {
  login: (data) => request({ url: '/auth/login', method: 'POST', data }),
  register: (data) => request({ url: '/auth/register', method: 'POST', data }),
  getUserInfo: () => request({ url: '/auth/info' }),
  // 新增
  wechatLogin: (data) => request({ url: '/auth/wechat-login', method: 'POST', data }),
  bindWechat: (data) => request({ url: '/auth/bind-wechat', method: 'POST', data })
}

/**
 * 商品相关
 */
const products = {
  list: (params) => {
    const app = getApp()
    const adminMerchantId = wx.getStorageSync('adminMerchantId')
    const userInfo = app.globalData.userInfo
    if (userInfo && userInfo.userType === 'ADMIN' && adminMerchantId) {
      params.adminMerchantId = Number(adminMerchantId)
    }
    return request({ url: '/products', data: params, addMerchantId: false })
  },
  detail: (id) => request({ url: `/products/${id}` }),
  byCategory: (categoryId, params) => request({ url: `/products/category/${categoryId}`, data: params }),
  search: (keyword, params) => request({ url: '/products/search', data: { keyword, ...params } })
}

/**
 * 分类相关
 */
const categories = {
  list: () => request({ url: '/categories' }),
  listAll: () => request({ url: '/categories/all' }),
  byType: (type) => request({ url: `/categories/type/${type}` }),
  // ==================== 新增：两级分类接口 ====================
  tree: () => request({ url: '/categories/tree' }),
  byLevel: (level) => {
    const app = getApp()
    const merchantId = app.getMerchantId()
    let url = `/categories/level/${level}`
    if (merchantId) {
      url += '?adminMerchantId=' + merchantId
    }
    return request({ url: url, addMerchantId: false })  // addMerchantId: false 避免重复拼接
  },
  children: (parentId) => request({ url: `/categories/children/${parentId}` })
}

/**
 * 订单相关
 */
const orders = {
  list: (params) => request({ url: '/orders', data: params }),
  detail: (id) => request({ url: `/orders/${id}` }),
  create: (data) => request({ url: '/orders', method: 'POST', data }),
  cancel: (id) => request({ url: `/orders/${id}/cancel`, method: 'PUT' }),
  updateStatus: (id, status) => request({ url: `/orders/${id}/status?status=${status}`, method: 'PUT' }),
  recent: () => request({ url: '/orders/recent' })
}

/**
 * 购物车相关
 */
const cart = {
  list: () => request({ url: '/cart' }),
  add: (data) => request({ url: '/cart', method: 'POST', data }),
  updateQuantity: (id, quantity) => request({ url: `/cart/${id}`, method: 'PUT', data: { quantity } }),
  remove: (id) => request({ url: `/cart/${id}`, method: 'DELETE' }),
  clear: () => request({ url: '/cart/clear', method: 'DELETE' }),
  count: () => request({ url: '/cart/count' }),
  removeOrdered: (productIds) => request({ url: '/cart/removeOrdered', method: 'POST', data: { productIds } })
}

module.exports = {
  request,
  merchant,
  auth,
  products,
  categories,
  orders,
  cart
}
