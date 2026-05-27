const api = require('../../utils/api');
const util = require('../../utils/util');
const app = getApp();

Page({
  data: {
    diaries: [],
    spotRecs: [],
    foodRecs: [],
    recTab: 'spot',
    locationName: '',
    latitude: 0,
    longitude: 0,
    page: 1,
    pageSize: 10,
    loading: false,
    noMore: false
  },

  onLoad() {
    if (!app.globalData.userInfo) {
      wx.reLaunch({ url: '/pages/login/login' });
      return;
    }
    this.getLocation();
    this.loadDiaries();
  },

  onShow() {
    if (this.data.needRefresh) {
      this.setData({ diaries: [], page: 1, noMore: false, needRefresh: false });
      this.loadDiaries();
    }
  },

  onPullDownRefresh() {
    this.setData({ diaries: [], page: 1, noMore: false });
    this.loadDiaries().then(() => wx.stopPullDownRefresh());
  },

  onReachBottom() {
    if (!this.data.noMore && !this.data.loading) {
      this.loadDiaries();
    }
  },

  getLocation() {
    wx.getLocation({
      type: 'gcj02',
      isHighAccuracy: false,
      success: (res) => {
        this.setData({
          latitude: res.latitude,
          longitude: res.longitude,
          locationName: '当前位置'
        });
        this.loadRecommendations();
      },
      fail: () => {
        this.setData({
          latitude: 30.5728,
          longitude: 104.0668,
          locationName: '成都市（默认定位）'
        });
        this.loadRecommendations();
      }
    });
  },

  loadDiaries() {
    if (this.data.loading || this.data.noMore) return Promise.resolve();
    this.setData({ loading: true });

    return api.getDiaries({ page: this.data.page, pageSize: this.data.pageSize }).then(res => {
      if (res.code === 200) {
        const list = res.data.list.map(d => ({
          ...d,
          timeAgo: util.timeAgo(d.createTime)
        }));
        const newDiaries = this.data.diaries.concat(list);
        this.setData({
          diaries: newDiaries,
          page: this.data.page + 1,
          noMore: newDiaries.length >= res.data.total,
          loading: false
        });
      }
    }).catch(() => {
      this.setData({ loading: false });
    });
  },

  loadRecommendations() {
    const params = {
      latitude: this.data.latitude,
      longitude: this.data.longitude,
      limit: 10
    };

    api.getSpotRecs(params).then(res => {
      if (res.code === 200) {
        const spots = res.data.map(r => ({
          ...r,
          distanceText: r.distance ? util.formatDistance(r.distance) : ''
        }));
        this.setData({ spotRecs: spots });
      }
    });

    api.getFoodRecs(params).then(res => {
      if (res.code === 200) {
        const food = res.data.map(r => ({
          ...r,
          distanceText: r.distance ? util.formatDistance(r.distance) : ''
        }));
        this.setData({ foodRecs: food });
      }
    });
  },

  switchRecTab(e) {
    this.setData({ recTab: e.currentTarget.dataset.tab });
  },

  goDiaryDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: '/pages/diary-detail/diary-detail?id=' + id });
  },

  goCreateDiary() {
    wx.navigateTo({ url: '/pages/diary-edit/diary-edit' });
  },

  mapCheckin() {
    wx.getLocation({
      type: 'gcj02',
      success: (loc) => {
        wx.navigateTo({
          url: '/pages/diary-edit/diary-edit?lng=' + loc.longitude + '&lat=' + loc.latitude + '&checkin=1'
        });
      },
      fail: () => {
        wx.navigateTo({ url: '/pages/diary-edit/diary-edit?checkin=1' });
      }
    });
  },

  onRecImageError(e) {
    const idx = e.currentTarget.dataset.index;
    const tab = e.currentTarget.dataset.tab;
    const key = tab === 'food' ? 'foodRecs' : 'spotRecs';
    const list = this.data[key];
    if (list[idx]) {
      list[idx].coverImage = '/images/placeholder.svg';
      this.setData({ [key]: list });
    }
  },

  onDiaryImageError(e) {
    const idx = e.currentTarget.dataset.index;
    const diaries = this.data.diaries;
    if (diaries[idx]) {
      diaries[idx].coverImage = '';
      diaries[idx].media = [];
      this.setData({ diaries });
    }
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
