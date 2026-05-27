const api = require('../../utils/api');
const app = getApp();

Page({
  data: {
    isEdit: false,
    diaryId: '',
    title: '',
    content: '',
    location: '',
    longitude: 0,
    latitude: 0,
    images: [],
    coverImage: ''
  },

  onLoad(options) {
    if (options.id) {
      this.setData({ isEdit: true, diaryId: options.id });
      wx.setNavigationBarTitle({ title: '编辑日记' });
      this.loadDiary(options.id);
    } else if (options.checkin) {
      wx.setNavigationBarTitle({ title: '地图打卡' });
      if (options.lng && options.lat) {
        this.setData({
          longitude: parseFloat(options.lng),
          latitude: parseFloat(options.lat),
          location: '打卡位置'
        });
        wx.chooseLocation({
          latitude: parseFloat(options.lat),
          longitude: parseFloat(options.lng),
          success: (res) => {
            this.setData({
              location: res.name || res.address || '打卡位置',
              longitude: res.longitude,
              latitude: res.latitude
            });
          }
        });
      } else {
        this.chooseLocation();
      }
    }
  },

  loadDiary(id) {
    api.getDiary(id).then(res => {
      if (res.code === 200) {
        const d = res.data;
        this.setData({
          title: d.title,
          content: d.content,
          location: d.location,
          longitude: d.longitude,
          latitude: d.latitude,
          coverImage: d.coverImage,
          images: d.media ? d.media.map(m => m.fileUrl) : []
        });
      }
    });
  },

  onInput(e) {
    const field = e.currentTarget.dataset.field;
    this.setData({ [field]: e.detail.value });
  },

  chooseImage() {
    wx.chooseMedia({
      count: 9 - this.data.images.length,
      mediaType: ['image'],
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const newImages = res.tempFiles.map(f => f.tempFilePath);
        this.setData({ images: this.data.images.concat(newImages) });
      }
    });
  },

  removeImage(e) {
    const index = e.currentTarget.dataset.index;
    const images = this.data.images;
    images.splice(index, 1);
    this.setData({ images });
  },

  chooseLocation() {
    wx.chooseLocation({
      success: (res) => {
        this.setData({
          location: res.name || res.address,
          longitude: res.longitude,
          latitude: res.latitude
        });
      },
      fail: () => {
        wx.getLocation({
          type: 'gcj02',
          success: (loc) => {
            this.setData({
              location: '当前位置',
              longitude: loc.longitude,
              latitude: loc.latitude
            });
          }
        });
      }
    });
  },

  onSubmit() {
    if (!this.data.title.trim()) {
      wx.showToast({ title: '请输入标题', icon: 'none' });
      return;
    }
    if (!this.data.content.trim()) {
      wx.showToast({ title: '请输入内容', icon: 'none' });
      return;
    }

    wx.showLoading({ title: '上传中...' });
    this.uploadImages(this.data.images).then(uploadedUrls => {
      wx.showLoading({ title: '发布中...' });
      const data = {
        title: this.data.title,
        content: this.data.content,
        location: this.data.location,
        longitude: this.data.longitude,
        latitude: this.data.latitude,
        coverImage: uploadedUrls[0] || this.data.coverImage,
        mediaList: uploadedUrls.map(url => ({ fileUrl: url, fileType: 'image' }))
      };

      const promise = this.data.isEdit
        ? api.updateDiary(this.data.diaryId, data)
        : api.createDiary(data);

      promise.then(res => {
        wx.hideLoading();
        if (res.code === 200) {
          wx.showToast({ title: this.data.isEdit ? '修改成功' : '发布成功', icon: 'success' });
          const pages = getCurrentPages();
          for (let i = pages.length - 2; i >= 0; i--) {
            if (pages[i] && pages[i].setData) {
              pages[i].setData({ needRefresh: true });
            }
          }
          setTimeout(() => wx.navigateBack(), 1000);
        }
      }).catch(() => {
        wx.hideLoading();
        wx.showToast({ title: '操作失败', icon: 'none' });
      });
    }).catch(() => {
      wx.hideLoading();
      wx.showToast({ title: '图片上传失败', icon: 'none' });
    });
  },

  uploadImages(images) {
    if (!images || images.length === 0) return Promise.resolve([]);
    const tasks = images.map(img => {
      if (img.startsWith('http') || img.startsWith('/uploads')) {
        return Promise.resolve(img);
      }
      return api.uploadFile(img).then(res => {
        if (res.code === 200) return res.data.fileUrl;
        return img;
      }).catch(() => img);
    });
    return Promise.all(tasks);
  }
});
