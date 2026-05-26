const app = getApp()
const api = require('../../utils/api.js')
const util = require('../../utils/util.js')

Page({
  data: {
    // ==================== 修改：只保留一级分类 ====================
    majorCategories: [],
    hotProducts: [],
    recentOrders: [],
    searchKeyword: '',
    // ==================== 删除：isCategoryExpanded 不再需要 ====================
    showAdminMask: false,
    merchantList: [],
    selectedMerchantName: '',
    isAdmin: false,
    baseUrl: ''
  },

  onLoad() {
    this.setData({ baseUrl: app.globalData.baseUrl })
    this.loadData()
  },

  onShow() {
    // 检查登录状态
    if (!getApp().checkLogin()) {
      wx.redirectTo({ url: '/pages/login/login' })
    }

    // 更新购物车角标
    this.updateCartBadge()
    this.loadRecentOrders()
    this.checkAdminMerchant()
  },

  checkAdminMerchant() {
    const isAdmin = app.isAdmin()
    this.setData({ isAdmin })

    if (isAdmin) {
      const adminMerchantId = app.globalData.adminMerchantId
      const adminMerchantName = app.globalData.adminMerchantName

      if (adminMerchantId) {
        this.setData({ showAdminMask: false, selectedMerchantName: adminMerchantName || '' })
      } else {
        this.loadMerchantList()
        this.setData({ showAdminMask: true })
      }
    } else {
      this.setData({ showAdminMask: false })
    }
  },

  async loadMerchantList() {
    try {
      wx.showLoading({ title: '加载中...' })
      const res = await api.merchant.getAll()
      wx.hideLoading()
      if (res.code === 200) this.setData({ merchantList: res.data || [] })
    } catch (e) {
      wx.hideLoading()
      wx.showToast({ title: '加载商户列表失败', icon: 'none' })
    }
  },

  selectMerchant(e) {
    const { id, name } = e.currentTarget.dataset
  console.log('选择商户:', id, name)
  
  // 设置管理员选中的商户
  app.setAdminMerchant(id, name)
  
  // 更新页面状态
  this.setData({
    showAdminMask: false,
    selectedMerchantName: name,
    // 清空旧数据
    majorCategories: [],
    hotProducts: [],
    recentOrders: []
  })
  
  // 延迟加载数据，确保 globalData 已更新
  setTimeout(() => {
    this.loadData()
    this.loadRecentOrders()
    this.updateCartBadge()
  }, 100)
  },

  changeMerchant() {
    // 清空当前商户数据
  this.setData({
    majorCategories: [],
    hotProducts: [],
    recentOrders: []
  })
  this.loadMerchantList()
  this.setData({ showAdminMask: true })
  },

  checkAndLoad() {
    if (!app.checkLogin()) {
      wx.redirectTo({ url: '/pages/login/login' })
      return
    }
    if (app.isAdmin() && !app.globalData.adminMerchantId) {
      this.loadMerchantList()
      this.setData({ showAdminMask: true })
    } else {
      this.loadData()
      this.loadRecentOrders()
    }
  },

  onSearchInput(e) {
    const keyword = e.detail.value.trim()
    this.setData({ searchKeyword: keyword, searchFocus: true, hasSearched: false })
    
    if (this.data.searchTimer) {
      clearTimeout(this.data.searchTimer)
    }

    if (!keyword) {
      this.setData({ searchResults: [] })
      return
    }

    const timer = setTimeout(() => {
      this.doSearch(keyword)
    }, 500)
    this.setData({ searchTimer: timer })
  },

  async doSearch(keyword) {
    this.setData({ searchLoading: true, hasSearched: true })
    try {
      const res = await api.products.search(keyword, { pageNum: 1, pageSize: 10 })
      if (res.code === 200) {
        this.setData({ searchResults: res.data.records || [], searchLoading: false })
      }
    } catch (e) {
      this.setData({ searchLoading: false })
    }
  },

  onSearch() {
    const keyword = this.data.searchKeyword.trim()
    if (keyword) {
      this.setData({ searchFocus: false, searchResults: [], hasSearched: false })
      wx.navigateTo({ url: '/pages/products/products?keyword=' + encodeURIComponent(keyword) })
    }
  },

  closeSearch() {
    this.setData({ searchResults: [], searchFocus: false, hasSearched: false })
  },

  goProduct(e) {
    const id = e.currentTarget.dataset.id
    this.setData({ searchKeyword: '', searchResults: [], searchFocus: false })
    wx.navigateTo({ url: '/pages/productDetail/productDetail?id=' + id })
  },

  // ==================== 删除：toggleCategoryExpand 不再需要 ====================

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

  async loadData() {
    if (app.isAdmin() && !app.globalData.adminMerchantId){
      console.log('管理员未选择商户，不加载数据')
      return
    } 

    console.log('加载数据，当前商户ID:', app.getMerchantId())
    try {
      // ==================== 修改：调用 tree 接口获取一级分类 ====================
      const categoryRes = await api.categories.byLevel(1)
    console.log('分类返回:', JSON.stringify(categoryRes))
      if (categoryRes.code === 200) {
        // tree 接口返回的是一级分类数组，每个包含 children（小类）
        this.setData({ majorCategories: categoryRes.data || [] })
      }

      // 加载热门商品
      const productRes = await api.products.list({ pageNum: 1, pageSize: 10})
      console.log('商品返回:', productRes)
      if (productRes.code === 200) {
        this.setData({ hotProducts: productRes.data.records })
      }
    } catch (e) {
      console.error('加载数据失败', e)
    }
  },

  async loadRecentOrders() {
    try {
      const res = await api.orders.recent()
      if (res.code === 200) {
        this.setData({ recentOrders: res.data.slice(0, 3) })
      }
    } catch (e) {
      console.error('加载订单失败', e)
    }
  },

  // ==================== 修改：点击分类跳转，传递一级分类ID ====================
  goCategory(e) {
    const id = e.currentTarget.dataset.id
    const name = e.currentTarget.dataset.name
    if (!id) {
      wx.showToast({ title: '分类加载失败', icon: 'none' })
      return
    }
    wx.navigateTo({
      url: '/pages/products/products?majorCategoryId=' + id + '&categoryName=' + encodeURIComponent(name || '')
    })
  },

  // ==================== 新增：点击更多，跳转到商品列表页 ====================
  goAllCategories() {
    wx.navigateTo({
      url: '/pages/products/products'
    })
  },

  goOrderDetail(e) {
    const { id } = e.currentTarget.dataset
    wx.navigateTo({ url: `/pages/orderDetail/orderDetail?id=${id}` })
  }
})