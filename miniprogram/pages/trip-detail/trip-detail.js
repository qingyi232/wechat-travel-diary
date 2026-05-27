const api = require('../../utils/api');
const app = getApp();

Page({
  data: {
    plan: null,
    spots: [],
    showForm: false,
    spotName: '',
    spotAddress: '',
    spotLng: 0,
    spotLat: 0,
    spotVisitTime: ''
  },

  onLoad(options) {
    if (options.id) {
      this.loadPlan(options.id);
    }
  },

  loadPlan(id) {
    const planId = id || this.data.plan.planId;
    api.getPlan(planId).then(res => {
      if (res.code === 200) {
        wx.setNavigationBarTitle({ title: res.data.title });
        this.setData({
          plan: res.data,
          spots: res.data.spots || []
        });
      }
    });
  },

  showSpotForm() {
    this.setData({
      showForm: true,
      spotName: '',
      spotAddress: '',
      spotLng: 0,
      spotLat: 0,
      spotVisitTime: ''
    });
  },

  hideSpotForm() {
    this.setData({ showForm: false });
  },

  onSpotInput(e) {
    const field = e.currentTarget.dataset.field;
    this.setData({ [field]: e.detail.value });
  },

  onSpotDateChange(e) {
    this.setData({ spotVisitTime: e.detail.value });
  },

  chooseSpotLocation() {
    wx.chooseLocation({
      success: (res) => {
        this.setData({
          spotAddress: res.name || res.address || this.data.spotAddress,
          spotLng: res.longitude,
          spotLat: res.latitude
        });
      },
      fail: () => {
        wx.getLocation({
          type: 'gcj02',
          success: (loc) => {
            this.setData({
              spotLng: loc.longitude,
              spotLat: loc.latitude
            });
          }
        });
      }
    });
  },

  submitSpot() {
    if (!this.data.spotName.trim()) {
      wx.showToast({ title: '请输入景点名称', icon: 'none' });
      return;
    }

    wx.showLoading({ title: '添加中...' });
    api.addSpot(this.data.plan.planId, {
      spotName: this.data.spotName,
      address: this.data.spotAddress,
      longitude: this.data.spotLng,
      latitude: this.data.spotLat,
      visitTime: this.data.spotVisitTime
    }).then(res => {
      wx.hideLoading();
      if (res.code === 200) {
        wx.showToast({ title: '添加成功', icon: 'success' });
        this.setData({ showForm: false });
        this.loadPlan();
      }
    }).catch(() => {
      wx.hideLoading();
      wx.showToast({ title: '添加失败', icon: 'none' });
    });
  },

  deleteSpot(e) {
    const spotId = e.currentTarget.dataset.id;
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这个景点吗？',
      success: (res) => {
        if (res.confirm) {
          api.deleteSpot(this.data.plan.planId, spotId).then(() => {
            wx.showToast({ title: '已删除', icon: 'success' });
            this.loadPlan();
          });
        }
      }
    });
  }
});
