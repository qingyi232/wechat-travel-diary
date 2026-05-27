const express = require('express');
const { authMiddleware } = require('../middleware/auth');
const db = require('../database');
const router = express.Router();

router.get('/profile', authMiddleware, (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE userId = ?').get(req.userId);
  if (!user) {
    return res.status(404).json({ code: 404, message: '用户不存在' });
  }

  const { diaryCount } = db.prepare('SELECT COUNT(*) as diaryCount FROM diaries WHERE userId = ?').get(req.userId);
  const { planCount } = db.prepare('SELECT COUNT(*) as planCount FROM travel_plans WHERE userId = ?').get(req.userId);
  const { likeCount } = db.prepare(`
    SELECT COUNT(*) as likeCount FROM likes
    WHERE diaryId IN (SELECT diaryId FROM diaries WHERE userId = ?)
  `).get(req.userId);

  res.json({
    code: 200,
    data: {
      ...user,
      diaryCount,
      planCount,
      likeReceived: likeCount
    }
  });
});

router.put('/profile', authMiddleware, (req, res) => {
  const { nickname, avatar, phone } = req.body;
  const user = db.prepare('SELECT * FROM users WHERE userId = ?').get(req.userId);
  if (!user) {
    return res.status(404).json({ code: 404, message: '用户不存在' });
  }

  db.prepare('UPDATE users SET nickname=?, avatar=?, phone=? WHERE userId=?')
    .run(nickname || user.nickname, avatar || user.avatar, phone ?? user.phone, req.userId);

  const updated = db.prepare('SELECT * FROM users WHERE userId = ?').get(req.userId);
  res.json({ code: 200, message: '更新成功', data: updated });
});

router.get('/diaries', authMiddleware, (req, res) => {
  const diaries = db.prepare(`
    SELECT d.*,
      (SELECT COUNT(*) FROM likes WHERE diaryId = d.diaryId) as likeCount,
      (SELECT COUNT(*) FROM comments WHERE diaryId = d.diaryId) as commentCount
    FROM diaries d
    WHERE d.userId = ?
    ORDER BY d.createTime DESC
  `).all(req.userId);

  res.json({ code: 200, data: diaries });
});

module.exports = router;
