const api = require('../../utils/api.js')
const util = require('../../utils/util.js')
const regionData = require('../../utils/region.js')

Page({
  data: {
    items: [],
    totalAmount: 0,
    contactName: '',
    contactPhone: '',
    province: '',
    city: '',
    district: '',
    detailAddress: '',
    remark: '',
    baseUrl: 'http://localhost:8080',
    regionIndex: [0, 0, 0],
    multiArray: [[], [], []]
  },

  onLoad(options) {
    if (options.items) {
      const items = JSON.parse(decodeURIComponent(options.items))
      this.setData({ items, totalAmount: options.total || 0 })
    }
    const userInfo = wx.getStorageSync('userInfo')
    if (userInfo) {
      this.setData({
        contactName: userInfo.realName || userInfo.username,
        contactPhone: userInfo.phone || ''
      })
    }
    // 初始化省市区数据
    this.initRegionData()
  },

  initRegionData() {
    const provinces = regionData.provinces
    const cities = regionData.cities[provinces[0]] || []
    const districts = regionData.districts[cities[0]] || []
    this.setData({
      'multiArray[0]': provinces,
      'multiArray[1]': cities,
      'multiArray[2]': districts
    })
  },

  onContactNameInput(e) { this.setData({ contactName: e.detail.value }) },
  onContactPhoneInput(e) { this.setData({ contactPhone: e.detail.value }) },
  onDetailAddressInput(e) { this.setData({ detailAddress: e.detail.value }) },
  onRemarkInput(e) { this.setData({ remark: e.detail.value }) },

  bindMultiPickerColumnChange(e) {
    const column = e.detail.column
    const value = e.detail.value
    const regionIndex = this.data.regionIndex
    regionIndex[column] = value

    if (column === 0) {
      // 省份变化，更新城市和区县
      const province = regionData.provinces[value]
      const cities = regionData.cities[province] || []
      const districts = regionData.districts[cities[0]] || []
      this.setData({
        'multiArray[1]': cities,
        'multiArray[2]': districts,
        regionIndex: [value, 0, 0]
      })
    } else if (column === 1) {
      // 城市变化，更新区县
      const province = regionData.provinces[regionIndex[0]]
      const cities = regionData.cities[province] || []
      const districts = regionData.districts[cities[value]] || []
      this.setData({
        'multiArray[2]': districts,
        regionIndex: [regionIndex[0], value, 0]
      })
    } else {
      this.setData({ regionIndex })
    }
  },

  bindMultiPickerChange(e) {
    const regionIndex = e.detail.value
    const province = regionData.provinces[regionIndex[0]]
    const cities = regionData.cities[province] || []
    const city = cities[regionIndex[1]]
    const districts = regionData.districts[city] || []
    const district = districts[regionIndex[2]]
    
    this.setData({
      province,
      city,
      district,
      regionIndex
    })
  },

  async submitOrder() {
    const { items, contactName, contactPhone, province, city, district, detailAddress } = this.data
    if (!contactName) { util.showToast('请输入收货人'); return }
    if (!contactPhone) { util.showToast('请输入联系电话'); return }
    if (!province || !city || !district) { util.showToast('请选择省市区'); return }
    if (!detailAddress) { util.showToast('请输入详细地址'); return }

    const deliveryAddress = `${province} ${city} ${district} ${detailAddress}`
    const orderData = {
      items: items.map(item => ({ productId: item.productId, quantity: item.quantity })),
      contactName, contactPhone, deliveryAddress, remark: this.data.remark
    }

    try {
      wx.showLoading({ title: '提交中...' })
      const res = await api.orders.create(orderData)
      if (res.code === 200) {
        // 从数据库删除已下单的购物车商品
        const productIds = items.map(i => i.productId)
        await api.cart.removeOrdered(productIds)
        wx.hideLoading()
        util.showSuccess('下单成功')
        setTimeout(() => { wx.switchTab({ url: '/pages/orders/orders' }) }, 1500)
      }
    } catch (e) { 
      wx.hideLoading() 
      console.error('下单失败', e)
    }
  }
})
