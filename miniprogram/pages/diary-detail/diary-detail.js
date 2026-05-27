const api = require('../../utils/api');
const util = require('../../utils/util');
const app = getApp();

Page({
  data: {
    diary: null,
    comments: [],
    liked: false,
    likeCount: 0,
    commentText: '',
    isOwner: false
  },

  onLoad(options) {
    if (options.id) {
      this.diaryId = options.id;
      this.loadDiary(options.id);
      this.loadComments(options.id);
      this.loadLikeStatus(options.id);
    }
  },

  onShow() {
    if (this.data.needRefresh && this.diaryId) {
      this.loadDiary(this.diaryId);
      this.loadComments(this.diaryId);
      this.loadLikeStatus(this.diaryId);
      this.setData({ needRefresh: false });
    }
  },

  loadDiary(id) {
    api.getDiary(id).then(res => {
      if (res.code === 200) {
        const diary = {
          ...res.data,
          timeAgo: util.timeAgo(res.data.createTime)
        };
        const userInfo = app.globalData.userInfo;
        this.setData({
          diary,
          isOwner: userInfo && userInfo.userId === diary.userId
        });
      }
    });
  },

  loadComments(diaryId) {
    const id = diaryId || this.data.diary.diaryId;
    api.getComments(id).then(res => {
      if (res.code === 200) {
        const comments = res.data.list.map(c => ({
          ...c,
          timeAgo: util.timeAgo(c.createTime)
        }));
        this.setData({ comments });
      }
    });
  },

  loadLikeStatus(diaryId) {
    const id = diaryId || this.data.diary.diaryId;
    api.getLikeStatus(id).then(res => {
      if (res.code === 200) {
        this.setData({
          liked: res.data.liked,
          likeCount: res.data.likeCount
        });
      }
    });
  },

  toggleLike() {
    api.toggleLike(this.data.diary.diaryId).then(res => {
      if (res.code === 200) {
        this.setData({
          liked: res.data.liked,
          likeCount: res.data.likeCount
        });
      }
    });
  },

  onCommentInput(e) {
    this.setData({ commentText: e.detail.value });
  },

  submitComment() {
    const content = this.data.commentText.trim();
    if (!content) return;

    api.addComment(this.data.diary.diaryId, content).then(res => {
      if (res.code === 200) {
        this.setData({ commentText: '' });
        this.loadComments();
        wx.showToast({ title: '评论成功', icon: 'success' });
      }
    }).catch(() => {
      wx.showToast({ title: '评论失败', icon: 'none' });
    });
  },

  previewImage(e) {
    const current = e.currentTarget.dataset.url;
    const urls = this.data.diary.media.map(m => m.fileUrl);
    wx.previewImage({ current, urls });
  },

  scrollToComments() {
    wx.pageScrollTo({ selector: '#comment-section', duration: 300 });
  },

  editDiary() {
    wx.navigateTo({ url: '/pages/diary-edit/diary-edit?id=' + this.data.diary.diaryId });
  },

  deleteDiary() {
    wx.showModal({
      title: '确认删除',
      content: '删除后不可恢复，确定删除这篇日记吗？',
      success: (res) => {
        if (res.confirm) {
          api.deleteDiary(this.data.diary.diaryId).then(r => {
            if (r.code === 200) {
              wx.showToast({ title: '已删除', icon: 'success' });
              const pages = getCurrentPages();
              if (pages.length > 1) {
                const prevPage = pages[pages.length - 2];
                if (prevPage.setData) prevPage.setData({ needRefresh: true });
              }
              setTimeout(() => wx.navigateBack(), 800);
            }
          });
        }
      }
    });
  },

  shareDiary() {
    wx.showShareMenu({
      withShareTicket: true,
      menus: ['shareAppMessage', 'shareTimeline']
    });
  },

  onShareAppMessage() {
    const d = this.data.diary;
    return {
      title: d ? d.title : '旅行日记',
      path: '/pages/diary-detail/diary-detail?id=' + (d ? d.diaryId : ''),
      imageUrl: d ? d.coverImage : ''
    };
  },

  onShareTimeline() {
    const d = this.data.diary;
    return {
      title: d ? d.title : '旅行日记',
      imageUrl: d ? d.coverImage : ''
    };
  }
});
