const api = require('../../utils/api.js')
const util = require('../../utils/util.js')

Page({
  data: {
    order: null,
    loading: true,
    baseUrl: 'http://localhost:8080'
  },

  onLoad(options) {
    this.loadOrderDetail(options.id)
  },

  async loadOrderDetail(id) {
    try {
      const res = await api.orders.detail(id)
      if (res.code === 200) {
        this.setData({ order: res.data, loading: false })
      }
    } catch (e) {
      util.showError('加载失败')
      this.setData({ loading: false })
    }
  },

  async cancelOrder() {
    try {
      await util.showConfirm('提示', '确定取消该订单吗？')
      const res = await api.orders.cancel(this.data.order.id)
      if (res.code === 200) {
        util.showSuccess('订单已取消')
        this.loadOrderDetail(this.data.order.id)
      }
    } catch (e) {
      if (e.message !== '用户取消') {
        console.error('取消订单失败', e)
      }
    }
  },

  callPhone() {
    if (this.data.order.contactPhone) {
      wx.makePhoneCall({ phoneNumber: this.data.order.contactPhone })
    }
  }
})
