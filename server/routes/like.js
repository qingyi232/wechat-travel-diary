const express = require('express');
const { authMiddleware } = require('../middleware/auth');
const db = require('../database');
const router = express.Router();

router.post('/toggle/:diaryId', authMiddleware, (req, res) => {
  const diaryId = req.params.diaryId;
  const diary = db.prepare('SELECT * FROM diaries WHERE diaryId = ?').get(diaryId);
  if (!diary) {
    return res.status(404).json({ code: 404, message: '日记不存在' });
  }

  const existing = db.prepare('SELECT * FROM likes WHERE diaryId = ? AND userId = ?').get(diaryId, req.userId);

  if (existing) {
    db.prepare('DELETE FROM likes WHERE likeId = ?').run(existing.likeId);
    const { count } = db.prepare('SELECT COUNT(*) as count FROM likes WHERE diaryId = ?').get(diaryId);
    res.json({ code: 200, message: '取消点赞', data: { liked: false, likeCount: count } });
  } else {
    db.prepare('INSERT INTO likes (diaryId, userId) VALUES (?, ?)').run(diaryId, req.userId);
    const { count } = db.prepare('SELECT COUNT(*) as count FROM likes WHERE diaryId = ?').get(diaryId);
    res.json({ code: 200, message: '点赞成功', data: { liked: true, likeCount: count } });
  }
});

router.get('/status/:diaryId', authMiddleware, (req, res) => {
  const existing = db.prepare('SELECT * FROM likes WHERE diaryId = ? AND userId = ?').get(req.params.diaryId, req.userId);
  const { count } = db.prepare('SELECT COUNT(*) as count FROM likes WHERE diaryId = ?').get(req.params.diaryId);
  res.json({ code: 200, data: { liked: !!existing, likeCount: count } });
});

module.exports = router;
