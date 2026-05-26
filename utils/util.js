/**
 * 工具函数
 */
const formatTime = date => {
  const year = date.getFullYear()
  const month = date.getMonth() + 1
  const day = date.getDate()
  const hour = date.getHours()
  const minute = date.getMinutes()
  const second = date.getSeconds()

  return `${[year, month, day].map(formatNumber).join('-')} ${[hour, minute, second].map(formatNumber).join(':')}`
}

const formatNumber = n => {
  n = n.toString()
  return n[1] ? n : `0${n}`
}

/**
 * 格式化金额
 */
const formatPrice = price => {
  if (!price) return '0.00'
  return parseFloat(price).toFixed(2)
}

/**
 * 获取状态名称
 */
const getOrderStatusName = status => {
  const statusMap = {
    'PENDING': '待处理',
    'CONFIRMED': '已确认',
    'DELIVERING': '配送中',
    'COMPLETED': '已完成',
    'CANCELLED': '已取消'
  }
  return statusMap[status] || status
}

/**
 * 获取状态颜色
 */
const getOrderStatusColor = status => {
  const colorMap = {
    'PENDING': '#faad14',
    'CONFIRMED': '#1890ff',
    'DELIVERING': '#52c41a',
    'COMPLETED': '#999999',
    'CANCELLED': '#ff4d4f'
  }
  return colorMap[status] || '#999'
}

/**
 * 显示加载
 */
const showLoading = (title = '加载中...') => {
  wx.showLoading({ title, mask: true })
}

/**
 * 隐藏加载
 */
const hideLoading = () => {
  wx.hideLoading()
}

/**
 * 显示提示
 */
const showToast = (title, icon = 'none') => {
  wx.showToast({ title, icon })
}

/**
 * 显示成功
 */
const showSuccess = (title = '操作成功') => {
  wx.showToast({ title, icon: 'success' })
}

/**
 * 显示失败
 */
const showError = (title = '操作失败') => {
  wx.showToast({ title, icon: 'error' })
}

/**
 * 确认对话框
 */
const showConfirm = (title, content) => {
  return new Promise((resolve, reject) => {
    wx.showModal({
      title,
      content,
      success: res => {
        if (res.confirm) {
          resolve()
        } else {
          reject(new Error('用户取消'))
        }
      }
    })
  })
}

module.exports = {
  formatTime,
  formatPrice,
  getOrderStatusName,
  getOrderStatusColor,
  showLoading,
  hideLoading,
  showToast,
  showSuccess,
  showError,
  showConfirm
}
