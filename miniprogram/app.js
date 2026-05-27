App({
  globalData: {
    userInfo: null,
    openid: ''
  },
  onLaunch() {
    if (!wx.cloud) {
      console.error('请使用 2.2.3 或以上的基础库以使用云能力');
      return;
    }
    wx.cloud.init({
      traceUser: true
    });
    const userInfo = wx.getStorageSync('userInfo');
    const openid = wx.getStorageSync('openid');
    if (userInfo) {
      this.globalData.userInfo = userInfo;
      this.globalData.openid = openid;
    }
  }
});
