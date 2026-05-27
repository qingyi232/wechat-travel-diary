const api = require('../../utils/api');
const app = getApp();

Page({
  data: {
    showTestLogin: true
  },

  onLoad() {
    if (app.globalData.userInfo) {
      wx.switchTab({ url: '/pages/index/index' });
    }
  },

  onChooseAvatar(e) {
    const avatarUrl = e.detail.avatarUrl || '';
    this.doLogin({ avatarUrl: avatarUrl });
  },

  onTestLogin(e) {
    const userId = e.currentTarget.dataset.id;
    wx.showLoading({ title: '登录中...' });
    api.loginTest(userId).then(res => {
      wx.hideLoading();
      if (res.code === 200) {
        app.globalData.openid = res.data.openid;
        app.globalData.userInfo = res.data.userInfo;
        wx.setStorageSync('openid', res.data.openid);
        wx.setStorageSync('userInfo', res.data.userInfo);
        wx.switchTab({ url: '/pages/index/index' });
      } else {
        wx.showToast({ title: res.message || '登录失败', icon: 'none' });
      }
    }).catch(err => {
      wx.hideLoading();
      wx.showToast({ title: '登录失败', icon: 'none' });
    });
  },

  doLogin(params) {
    wx.showLoading({ title: '登录中...' });
    api.login(params).then(res => {
      wx.hideLoading();
      if (res.code === 200) {
        app.globalData.openid = res.data.openid;
        app.globalData.userInfo = res.data.userInfo;
        wx.setStorageSync('openid', res.data.openid);
        wx.setStorageSync('userInfo', res.data.userInfo);
        wx.switchTab({ url: '/pages/index/index' });
      } else {
        wx.showToast({ title: res.message || '登录失败', icon: 'none' });
      }
    }).catch(err => {
      wx.hideLoading();
      wx.showToast({ title: '登录失败', icon: 'none' });
    });
  }
});
