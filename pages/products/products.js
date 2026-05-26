const api = require('../../utils/api.js')
const util = require('../../utils/util.js')

Page({
  data: {
    majorCategories: [],       // 一级分类列表
    minorCategories: [],       // 二级分类列表（当前选中大类的小类）
    selectedMajorId: null,     // 选中的一级分类ID
    selectedMinorId: null,     // 选中的二级分类ID
    categories: [],
    selectedCategoryId: null,
    products: [],
    pageNum: 1,
    pageSize: 10,
    total: 0,
    loading: false,
    keyword: ''
  },

  onLoad(options) {
    const dataToSet = {}
    if (options.keyword) {
      dataToSet.keyword = decodeURIComponent(options.keyword)
      const keyword = decodeURIComponent(options.keyword)
      wx.setNavigationBarTitle({ title: '搜索结果' })
    }

    if (options.majorCategoryId) {
      dataToSet.selectedMajorId = parseInt(options.majorCategoryId)
      if (options.categoryName) {
        wx.setNavigationBarTitle({ title: decodeURIComponent(options.categoryName) })
      }
    }
    if (options.categoryId) {
      // 兼容旧逻辑：直接传categoryId
      dataToSet.selectedMinorId = parseInt(options.categoryId)
    }
    if (options.categoryId) {
      dataToSet.selectedCategoryId = parseInt(options.categoryId)
      if (options.categoryName) {
        wx.setNavigationBarTitle({ title: decodeURIComponent(options.categoryName) })
      }
    }
    if (Object.keys(dataToSet).length > 0) {
      this.setData(dataToSet, () => {
        this.loadCategories()
        this.loadProducts()
      })
    } else {
      this.loadCategories()
      this.loadProducts()
    }
  },

  async loadCategories() {
    try {
      const res = await api.categories.tree()
      if (res.code === 200) {
        const majorCategories = res.data || []
        this.setData({ majorCategories })
        
        // 如果有选中的大类，加载其小类
        if (this.data.selectedMajorId) {
          this.loadMinorCategories(this.data.selectedMajorId)
        }
      }
    } catch (e) {
      console.error('加载分类失败', e)
    }
  },

  loadMinorCategories(majorId) {
    const { majorCategories } = this.data
    const major = majorCategories.find(item => item.id === majorId)
    if (major && major.children) {
      this.setData({ minorCategories: major.children })
    } else {
      this.setData({ minorCategories: [] })
    }
  },

  async loadProducts() {
    if (this.data.loading) return
    this.setData({ loading: true })
    try {
      const params = {
        pageNum: this.data.pageNum,
        pageSize: this.data.pageSize
      }
      if (this.data.keyword) {
        params.keyword = this.data.keyword
      }

      if (this.data.selectedMinorId) {
        // 优先使用小类ID
        params.categoryId = this.data.selectedMinorId
      } else if (this.data.selectedMajorId) {
        // 如果只选了大类，用大类ID
        params.categoryId = this.data.selectedMajorId
      }
      const res = await api.products.list(params)
      
      if (res.code === 200) {
        const products = this.data.pageNum === 1 ? res.data.records : [...this.data.products, ...res.data.records]
        this.setData({ 
          products,
          total: res.data.total,
          loading: false
        })
      }
    } catch (e) {
      this.setData({ loading: false })
      console.error('加载商品失败', e)
    }
  },

  onReachBottom() {
    if (this.data.products.length < this.data.total) {
      this.setData({ pageNum: this.data.pageNum + 1 })
      this.loadProducts()
    }
  },

  goProduct(e) {
    const { id } = e.currentTarget.dataset
    wx.navigateTo({ url: `/pages/productDetail/productDetail?id=${id}` })
  },

  onSearchInput(e) {
    this.setData({ keyword: e.detail.value })
  },

  onSearch(e) {
    const keyword = this.data.keyword.trim()
    this.setData({ keyword: keyword, products: [], pageNum: 1, loading: false })
    this.loadProducts()
  },

  onMajorCategoryChange(e) {
    const { id } = e.currentTarget.dataset
    this.setData({ 
      selectedMajorId: id,
      selectedMinorId: null,
      minorCategories: [],
      products: [],
      pageNum: 1,
      loading: false
    })
    
    // 加载该大类下的小类
    if (id) {
      this.loadMinorCategories(id)
    }
    
    this.loadProducts()
  },

  onMinorCategoryChange(e) {
    const { id } = e.currentTarget.dataset
    this.setData({ 
      selectedMinorId: id,
      products: [],
      pageNum: 1,
      loading: false
    })
    this.loadProducts()
  }
})
