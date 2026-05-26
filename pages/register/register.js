const api = require('../../utils/api.js')

Page({
  data: {
    username: '',
    password: '',
    confirmPassword: '',
    realName: '',
    phone: '',
    shopName: '',
    shopAddress: '',
    loading: false
  },

  onUsernameInput(e) {
    this.setData({ username: e.detail.value })
  },

  onPasswordInput(e) {
    this.setData({ password: e.detail.value })
  },

  onConfirmPasswordInput(e) {
    this.setData({ confirmPassword: e.detail.value })
  },

  onRealNameInput(e) {
    this.setData({ realName: e.detail.value })
  },

  onPhoneInput(e) {
    this.setData({ phone: e.detail.value })
  },

  onShopNameInput(e) {
    this.setData({ shopName: e.detail.value })
  },

  onShopAddressInput(e) {
    this.setData({ shopAddress: e.detail.value })
  },

  async handleRegister() {
    const { username, password, confirmPassword, realName, phone, shopName, shopAddress } = this.data

    // 表单验证
    if (!username) {
      wx.showToast({ title: '请输入用户名', icon: 'none' })
      return
    }
    if (!password) {
      wx.showToast({ title: '请输入密码', icon: 'none' })
      return
    }
    if (password !== confirmPassword) {
      wx.showToast({ title: '两次密码不一致', icon: 'none' })
      return
    }
    if (!realName) {
      wx.showToast({ title: '请输入真实姓名', icon: 'none' })
      return
    }
    if (!phone) {
      wx.showToast({ title: '请输入联系电话', icon: 'none' })
      return
    }
    if (!shopName) {
      wx.showToast({ title: '请输入店铺名称', icon: 'none' })
      return
    }

    this.setData({ loading: true })

    try {
      const res = await api.auth.register({
        username,
        password,
        realName,
        phone,
        shopName,
        shopAddress,
        userType: 'MERCHANT',
        status: 1
      })

      if (res.code === 200) {
        wx.showToast({ title: '注册成功', icon: 'success' })
        setTimeout(() => {
          wx.navigateBack()
        }, 1500)
      }
    } catch (e) {
      console.error('注册失败', e)
    } finally {
      this.setData({ loading: false })
    }
  },

  goLogin() {
    wx.navigateBack()
  }
})
