const api = require('../../utils/api');
const app = getApp();

Page({
  data: {
    plans: [],
    loading: false,
    showForm: false,
    editingPlanId: null,
    formTitle: '',
    formStartTime: '',
    formEndTime: '',
    formDesc: ''
  },

  onLoad() {
    if (!app.globalData.userInfo) {
      wx.reLaunch({ url: '/pages/login/login' });
      return;
    }
  },

  onShow() {
    this.loadPlans();
  },

  onPullDownRefresh() {
    this.loadPlans().then(() => wx.stopPullDownRefresh());
  },

  loadPlans() {
    this.setData({ loading: true });
    return api.getPlans({ page: 1, pageSize: 50 }).then(res => {
      if (res.code === 200) {
        this.setData({ plans: res.data.list, loading: false });
      }
    }).catch(() => {
      this.setData({ loading: false });
    });
  },

  showCreateForm() {
    this.setData({
      showForm: true,
      editingPlanId: null,
      formTitle: '',
      formStartTime: '',
      formEndTime: '',
      formDesc: ''
    });
  },

  hideCreateForm() {
    this.setData({ showForm: false });
  },

  onFormInput(e) {
    const field = e.currentTarget.dataset.field;
    this.setData({ [field]: e.detail.value });
  },

  onDateChange(e) {
    const field = e.currentTarget.dataset.field;
    this.setData({ [field]: e.detail.value });
  },

  submitPlan() {
    if (!this.data.formTitle.trim()) {
      wx.showToast({ title: '请输入行程名称', icon: 'none' });
      return;
    }

    wx.showLoading({ title: '保存中...' });
    const data = {
      title: this.data.formTitle,
      startTime: this.data.formStartTime,
      endTime: this.data.formEndTime,
      description: this.data.formDesc
    };

    const promise = this.data.editingPlanId
      ? api.updatePlan(this.data.editingPlanId, data)
      : api.createPlan(data);

    promise.then(res => {
      wx.hideLoading();
      if (res.code === 200) {
        wx.showToast({ title: '保存成功', icon: 'success' });
        this.setData({ showForm: false });
        this.loadPlans();
      }
    }).catch(() => {
      wx.hideLoading();
      wx.showToast({ title: '保存失败', icon: 'none' });
    });
  },

  goTripDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: '/pages/trip-detail/trip-detail?id=' + id });
  },

  onTripAction(e) {
    const id = e.currentTarget.dataset.id;
    const plan = this.data.plans.find(p => p.planId === id);
    wx.showActionSheet({
      itemList: ['编辑行程', '删除行程'],
      success: (res) => {
        if (res.tapIndex === 0) {
          this.setData({
            showForm: true,
            editingPlanId: id,
            formTitle: plan.title,
            formStartTime: plan.startTime,
            formEndTime: plan.endTime,
            formDesc: plan.description
          });
        } else if (res.tapIndex === 1) {
          wx.showModal({
            title: '确认删除',
            content: '删除后不可恢复',
            success: (modalRes) => {
              if (modalRes.confirm) {
                api.deletePlan(id).then(() => {
                  wx.showToast({ title: '已删除', icon: 'success' });
                  this.loadPlans();
                });
              }
            }
          });
        }
      }
    });
  }
});
