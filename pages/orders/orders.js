const app = getApp()
const api = require('../../utils/api.js')
const util = require('../../utils/util.js')

Page({
  data: {
    orders: [],
    pageNum: 1,
    pageSize: 10,
    total: 0,
    loading: false,
    status: '', // '' | PENDING | CONFIRMED | DELIVERING | COMPLETED | CANCELLED
    userType: '',
    isMerchant: false,
    isCustomer: false,
    isAdmin: false
  },

  onLoad(options) {
    if (options.status) {
      this.setData({ status: options.status })
    }
    const userInfo = app.globalData.userInfo
    const userType = userInfo ? userInfo.userType : ''
    this.setData({
      userType,
      isMerchant: userType === 'MERCHANT',
      isCustomer: userType === 'CUSTOMER',
      isAdmin: userType === 'ADMIN'
    })
  },

  onShow() {
    if (!getApp().checkLogin()) {
      wx.redirectTo({ url: '/pages/login/login' })
      return
    }
    this.setData({ orders: [], pageNum: 1 })
    this.loadOrders()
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

  async loadOrders() {
    if (this.data.loading) return
    this.setData({ loading: true })
    try {
      const params = { pageNum: this.data.pageNum, pageSize: this.data.pageSize }
      if (this.data.status) {
        params.status = this.data.status
      }
      const res = await api.orders.list(params)
      if (res.code === 200) {
        const orders = this.data.pageNum === 1 ? res.data.records : [...this.data.orders, ...res.data.records]
        this.setData({
          orders,
          total: res.data.total,
          loading: false
        })
      }
    } catch (e) {
      this.setData({ loading: false })
    }
  },

  onReachBottom() {
    if (this.data.orders.length < this.data.total) {
      this.setData({ pageNum: this.data.pageNum + 1 })
      this.loadOrders()
    }
  },

  onStatusChange(e) {
    const status = e.currentTarget.dataset.status
    this.setData({ status, orders: [], pageNum: 1 })
    this.loadOrders()
  },

  goOrderDetail(e) {
    const { id } = e.currentTarget.dataset
    wx.navigateTo({ url: `/pages/orderDetail/orderDetail?id=${id}` })
  },

  async cancelOrder(e) {
    const { id } = e.currentTarget.dataset
    try {
      await util.showConfirm('提示', '确定取消该订单吗？')
      const res = await api.orders.cancel(id)
      if (res.code === 200) {
        util.showSuccess('订单已取消')
        this.setData({ orders: [], pageNum: 1 })
        this.loadOrders()
      }
    } catch (e) {
      if (e.message !== '用户取消') {
        console.error('取消订单失败', e)
      }
    }
  },
  async confirmOrder(e) {
    const { id } = e.currentTarget.dataset
    try {
      await util.showConfirm('提示', '确定接单吗？')
      const res = await api.orders.updateStatus(id, 'CONFIRMED')
      if (res.code === 200) {
        util.showSuccess('已接单')
        this.setData({ orders: [], pageNum: 1 })
        this.loadOrders()
      }
    } catch (e) { if (e.message !== '用户取消') console.error('接单失败', e) }
  },

  async deliverOrder(e) {
    const { id } = e.currentTarget.dataset
    try {
      await util.showConfirm('提示', '确定开始配送吗？')
      const res = await api.orders.updateStatus(id, 'DELIVERING')
      if (res.code === 200) {
        util.showSuccess('已开始配送')
        this.setData({ orders: [], pageNum: 1 })
        this.loadOrders()
      }
    } catch (e) { if (e.message !== '用户取消') console.error('配送失败', e) }
  },

  async completeOrder(e) {
    const { id } = e.currentTarget.dataset
    try {
      await util.showConfirm('提示', '确定完成订单吗？')
      const res = await api.orders.updateStatus(id, 'COMPLETED')
      if (res.code === 200) {
        util.showSuccess('订单已完成')
        this.setData({ orders: [], pageNum: 1 })
        this.loadOrders()
      }
    } catch (e) { if (e.message !== '用户取消') console.error('完成订单失败', e) }
  }
})
