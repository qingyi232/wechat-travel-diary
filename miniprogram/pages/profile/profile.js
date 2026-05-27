const api = require('../../utils/api');
const app = getApp();

Page({
  data: {
    userInfo: {},
    stats: {},
    myDiaries: [],
    albumPhotos: []
  },

  onShow() {
    if (!app.globalData.userInfo) {
      wx.reLaunch({ url: '/pages/login/login' });
      return;
    }
    this.loadProfile();
    this.loadMyDiaries();
  },

  loadProfile() {
    api.getUserProfile().then(res => {
      if (res.code === 200) {
        this.setData({
          userInfo: res.data,
          stats: {
            diaryCount: res.data.diaryCount,
            planCount: res.data.planCount,
            likeReceived: res.data.likeReceived
          }
        });
      }
    });
  },

  loadMyDiaries() {
    api.getUserDiaries().then(res => {
      if (res.code === 200) {
        this.setData({ myDiaries: res.data });
        this.extractAlbum(res.data);
      }
    });
  },

  extractAlbum(diaries) {
    const photos = [];
    diaries.forEach(d => {
      if (d.coverImage) photos.push(d.coverImage);
    });
    this.setData({ albumPhotos: photos });
  },

  changeAvatar() {
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const tempPath = res.tempFiles[0].tempFilePath;
        wx.showLoading({ title: '上传中...' });
        api.uploadFile(tempPath).then(r => {
          wx.hideLoading();
          if (r.code === 200) {
            const avatarUrl = r.data.fileUrl;
            api.updateProfile({ avatar: avatarUrl }).then(ur => {
              if (ur.code === 200) {
                wx.showToast({ title: '头像已更新', icon: 'success' });
                app.globalData.userInfo = ur.data;
                wx.setStorageSync('userInfo', ur.data);
                this.loadProfile();
              }
            });
          }
        }).catch(() => {
          wx.hideLoading();
          wx.showToast({ title: '上传失败', icon: 'none' });
        });
      }
    });
  },

  previewAlbum(e) {
    const index = e.currentTarget.dataset.index;
    wx.previewImage({
      current: this.data.albumPhotos[index],
      urls: this.data.albumPhotos
    });
  },

  shareApp() {
    wx.showShareMenu({
      withShareTicket: true,
      menus: ['shareAppMessage', 'shareTimeline']
    });
  },

  editProfile() {
    wx.showModal({
      title: '修改昵称',
      editable: true,
      placeholderText: '请输入新昵称',
      success: (res) => {
        if (res.confirm && res.content) {
          api.updateProfile({ nickname: res.content }).then(r => {
            if (r.code === 200) {
              wx.showToast({ title: '修改成功', icon: 'success' });
              app.globalData.userInfo = r.data;
              wx.setStorageSync('userInfo', r.data);
              this.loadProfile();
            }
          });
        }
      }
    });
  },

  goDiaryDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: '/pages/diary-detail/diary-detail?id=' + id });
  },

  goAbout() {
    wx.showModal({
      title: '关于系统',
      content: '基于微信小程序的多功能旅行日记系统\n版本: 1.0.0\n作者: 陈楚怡\n指导教师: 刘兴建',
      showCancel: false
    });
  },

  logout() {
    wx.showModal({
      title: '确认退出',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          wx.removeStorageSync('openid');
          wx.removeStorageSync('userInfo');
          app.globalData.openid = '';
          app.globalData.userInfo = null;
          wx.reLaunch({ url: '/pages/login/login' });
        }
      }
    });
  },

  onShareAppMessage() {
    return {
      title: '旅行日记 - 记录每一次旅行的美好',
      path: '/pages/login/login'
    };
  },

  onShareTimeline() {
    return {
      title: '旅行日记 - 记录每一次旅行的美好'
    };
  }
});
