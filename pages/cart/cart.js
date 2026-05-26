const api = require('../../utils/api.js')
const util = require('../../utils/util.js')

Page({
  data: {
    cart: [],
    selectedAll: false,
    totalAmount: 0,
    loading: false
  },

  onShow() {
    this.loadCart()
  },

  async loadCart() {
    this.setData({ loading: true })
    try {
      const res = await api.cart.list()
      if (res.code === 200) {
        const cart = (res.data || []).map(item => ({
          ...item,
          selected: false,
          price: Number(item.price)
        }))
        this.setData({ cart, loading: false })
        this.calculateTotal()
      }
    } catch (e) {
      console.error('加载购物车失败', e)
      this.setData({ loading: false })
    }
    this.updateBadge()
  },

  // 计算总价
  calculateTotal() {
    const { cart } = this.data
    let totalAmount = 0
    cart.forEach(item => {
      if (item.selected) {
        totalAmount += item.price * item.quantity
      }
    })
    this.setData({ totalAmount: totalAmount.toFixed(2) })
  },

  // 选择单个
  selectItem(e) {
    const { index } = e.currentTarget.dataset
    const cart = this.data.cart
    cart[index].selected = !cart[index].selected
    
    const selectedAll = cart.length > 0 && cart.every(item => item.selected)
    this.setData({ cart, selectedAll })
    this.calculateTotal()
  },

  // 全选/取消全选
  selectAll() {
    const selectedAll = !this.data.selectedAll
    const cart = this.data.cart.map(item => ({ ...item, selected: selectedAll }))
    this.setData({ cart, selectedAll })
    this.calculateTotal()
  },

  // 减少数量
  async decrease(e) {
    const { index } = e.currentTarget.dataset
    const cart = this.data.cart
    const item = cart[index]
    const minQty = item.minQuantity || 1
    if (item.quantity > minQty) {
      const newQty = item.quantity - 1
      cart[index].quantity = newQty
      this.setData({ cart })
      this.calculateTotal()
      try {
        await api.cart.updateQuantity(item.id, newQty)
      } catch (e) {
        console.error('更新失败', e)
      }
    }
  },

  // 增加数量
  async increase(e) {
    const { index } = e.currentTarget.dataset
    const cart = this.data.cart
    const item = cart[index]
    if (item.quantity < item.stock) {
      const newQty = item.quantity + 1
      cart[index].quantity = newQty
      this.setData({ cart })
      this.calculateTotal()
      try {
        await api.cart.updateQuantity(item.id, newQty)
      } catch (e) {
        console.error('更新失败', e)
      }
    } else {
      wx.showToast({ title: '库存不足', icon: 'none' })
    }
  },

  // 删除商品
  removeItem(e) {
    const { index } = e.currentTarget.dataset
    const item = this.data.cart[index]
    wx.showModal({
      title: '提示',
      content: '确定删除该商品？',
      success: async res => {
        if (res.confirm) {
          try {
            await api.cart.remove(item.id)
            const cart = this.data.cart
            cart.splice(index, 1)
            this.setData({ cart })
            this.calculateTotal()
            this.updateBadge()
          } catch (e) {
            console.error('删除失败', e)
          }
        }
      }
    })
  },

  // 更新tabBar角标
  async updateBadge() {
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

  // 结算
  checkout() {
    const selectedItems = this.data.cart.filter(item => item.selected)
    if (selectedItems.length === 0) {
      wx.showToast({ title: '请选择商品', icon: 'none' })
      return
    }
    
    let totalAmount = 0
    selectedItems.forEach(item => {
      totalAmount += item.price * item.quantity
    })
    
    wx.navigateTo({
      url: `/pages/cart/checkout?items=${encodeURIComponent(JSON.stringify(selectedItems))}&total=${totalAmount}`
    })
  },

  // 清空购物车
  clearCart() {
    wx.showModal({
      title: '提示',
      content: '确定清空购物车？',
      success: async res => {
        if (res.confirm) {
          try {
            await api.cart.clear()
            this.setData({ cart: [], totalAmount: 0, selectedAll: false })
            this.updateBadge()
          } catch (e) {
            console.error('清空失败', e)
          }
        }
      }
    })
  },

  // 去逛逛
  goShop() {
    wx.navigateTo({ url: '/pages/products/products' })
  }
})
