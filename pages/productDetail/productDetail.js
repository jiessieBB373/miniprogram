const api = require('../../utils/api.js')
const util = require('../../utils/util.js')
const app = getApp()

Page({
  data: {
    product: null,
    quantity: 1,
    loading: true
  },

  onLoad(options) {
    this.loadProduct(options.id)
  },

  async loadProduct(id) {
    try {
      const res = await api.products.detail(id)
      if (res.code === 200) {
        this.setData({ 
          product: res.data,
          loading: false,
          quantity: res.data.minQuantity || 1
        })
      }
    } catch (e) {
      util.showError('加载失败')
      this.setData({ loading: false })
    }
  },

  // 减少数量
  decrease() {
    const { quantity, product } = this.data
    const minQty = product.minQuantity || 1
    if (quantity > minQty) {
      this.setData({ quantity: quantity - 1 })
    }
  },

  // 增加数量
  increase() {
    const { quantity, product } = this.data
    if (quantity < product.stock) {
      this.setData({ quantity: quantity + 1 })
    } else {
      util.showToast('库存不足')
    }
  },

  // 数量输入
  onQuantityInput(e) {
    let quantity = parseInt(e.detail.value) || this.data.product.minQuantity || 1
    const max = this.data.product.stock
    const min = this.data.product.minQuantity || 1
    quantity = Math.max(min, Math.min(max, quantity))
    this.setData({ quantity })
  },

  // 加入购物车
  async addToCart() {
    const { product, quantity } = this.data

      // 调试：检查 api 对象
    console.log('api对象:', api)
    console.log('api.cart:', api.cart)
    
    try {
      const res = await api.cart.add({ productId: product.id, quantity })
      if (res.code === 200) {
        wx.showToast({ title: '已加入购物车', icon: 'success' })
        // 更新tabBar购物车数量
        const countRes = await api.cart.count()
        if (countRes.code === 200 && countRes.data > 0) {
          wx.setTabBarBadge({ index: 1, text: String(countRes.data) })
        }
      }
    } catch (e) {
      console.error('加入购物车失败', e)
    }
  },

  // 立即下单
  buyNow() {
    const { product, quantity } = this.data
    const orderItem = [{
      productId: product.id,
      productName: product.name,
      productImage: product.imageUrl,
      price: product.wholesalePrice || product.retailPrice,
      unit: product.unit,
      quantity: quantity,
      selected: true
    }]
    const totalAmount = (orderItem[0].price * quantity).toFixed(2)
    wx.navigateTo({
      url: `/pages/cart/checkout?items=${encodeURIComponent(JSON.stringify(orderItem))}&total=${totalAmount}&direct=1`
    })
  }
})
