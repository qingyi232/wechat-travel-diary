function callCloud(name, data = {}) {
  return wx.cloud.callFunction({ name, data }).then(res => res.result).catch(err => {
    console.error('云函数调用失败:', name, err);
    return { code: 500, message: '网络请求失败' };
  });
}

module.exports = {
  login(data) { return callCloud('login', { action: 'login', ...data }); },
  loginTest(userId) { return callCloud('login', { action: 'loginTest', testId: userId }); },

  getDiaries(params) { return callCloud('diary', { action: 'list', ...params }); },
  getDiary(id) { return callCloud('diary', { action: 'detail', id }); },
  createDiary(data) { return callCloud('diary', { action: 'create', ...data }); },
  updateDiary(id, data) { return callCloud('diary', { action: 'update', id, ...data }); },
  deleteDiary(id) { return callCloud('diary', { action: 'delete', id }); },

  getComments(diaryId) { return callCloud('comment', { action: 'list', diaryId }); },
  addComment(diaryId, content) { return callCloud('comment', { action: 'add', diaryId, content }); },
  deleteComment(commentId) { return callCloud('comment', { action: 'delete', commentId }); },

  toggleLike(diaryId) { return callCloud('like', { action: 'toggle', diaryId }); },
  getLikeStatus(diaryId) { return callCloud('like', { action: 'status', diaryId }); },

  getPlans(params) { return callCloud('plan', { action: 'list', ...params }); },
  getPlan(id) { return callCloud('plan', { action: 'detail', id }); },
  createPlan(data) { return callCloud('plan', { action: 'create', ...data }); },
  updatePlan(id, data) { return callCloud('plan', { action: 'update', id, ...data }); },
  deletePlan(id) { return callCloud('plan', { action: 'delete', id }); },
  addSpot(planId, data) { return callCloud('plan', { action: 'addSpot', planId, ...data }); },
  deleteSpot(planId, spotId) { return callCloud('plan', { action: 'deleteSpot', planId, spotId }); },

  getRecommendations(params) { return callCloud('recommend', { action: 'list', ...params }); },
  getSpotRecs(params) { return callCloud('recommend', { action: 'spots', ...params }); },
  getFoodRecs(params) { return callCloud('recommend', { action: 'food', ...params }); },

  getUserProfile() { return callCloud('user', { action: 'profile' }); },
  updateProfile(data) { return callCloud('user', { action: 'update', ...data }); },
  getUserDiaries() { return callCloud('user', { action: 'diaries' }); },

  uploadFile(filePath) {
    const ext = filePath.split('.').pop();
    const cloudPath = 'uploads/' + Date.now() + '-' + Math.random().toString(36).substr(2, 8) + '.' + ext;
    return wx.cloud.uploadFile({
      cloudPath,
      filePath
    }).then(res => {
      const fileType = /mp4|mov/i.test(ext) ? 'video' : 'image';
      return { code: 200, message: '上传成功', data: { fileUrl: res.fileID, fileType } };
    }).catch(err => {
      console.error('云存储上传失败:', err);
      return { code: 500, message: '上传失败' };
    });
  }
};
