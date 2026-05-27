const express = require('express');
const { authMiddleware } = require('../middleware/auth');
const db = require('../database');
const router = express.Router();

router.get('/diary/:diaryId', (req, res) => {
  const { page = 1, pageSize = 20 } = req.query;
  const offset = (page - 1) * pageSize;

  const comments = db.prepare(`
    SELECT c.*, u.nickname, u.avatar
    FROM comments c
    LEFT JOIN users u ON c.userId = u.userId
    WHERE c.diaryId = ?
    ORDER BY c.createTime DESC
    LIMIT ? OFFSET ?
  `).all(req.params.diaryId, Number(pageSize), Number(offset));

  const { total } = db.prepare('SELECT COUNT(*) as total FROM comments WHERE diaryId = ?').get(req.params.diaryId);

  res.json({ code: 200, data: { list: comments, total } });
});

router.post('/diary/:diaryId', authMiddleware, (req, res) => {
  const { content } = req.body;
  if (!content || !content.trim()) {
    return res.status(400).json({ code: 400, message: '评论内容不能为空' });
  }

  const diary = db.prepare('SELECT * FROM diaries WHERE diaryId = ?').get(req.params.diaryId);
  if (!diary) {
    return res.status(404).json({ code: 404, message: '日记不存在' });
  }

  const result = db.prepare('INSERT INTO comments (diaryId, userId, content) VALUES (?, ?, ?)')
    .run(req.params.diaryId, req.userId, content.trim());

  const comment = db.prepare(`
    SELECT c.*, u.nickname, u.avatar
    FROM comments c
    LEFT JOIN users u ON c.userId = u.userId
    WHERE c.commentId = ?
  `).get(result.lastInsertRowid);

  res.json({ code: 200, message: '评论成功', data: comment });
});

router.delete('/:commentId', authMiddleware, (req, res) => {
  const comment = db.prepare('SELECT * FROM comments WHERE commentId = ? AND userId = ?').get(req.params.commentId, req.userId);
  if (!comment) {
    return res.status(404).json({ code: 404, message: '评论不存在或无权删除' });
  }
  db.prepare('DELETE FROM comments WHERE commentId = ?').run(req.params.commentId);
  res.json({ code: 200, message: '删除成功' });
});

module.exports = router;
