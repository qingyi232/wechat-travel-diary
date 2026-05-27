const express = require('express');
const { authMiddleware } = require('../middleware/auth');
const db = require('../database');
const router = express.Router();

router.get('/', (req, res) => {
  const { page = 1, pageSize = 10, userId } = req.query;
  const offset = (page - 1) * pageSize;

  let sql = `
    SELECT d.*, u.nickname, u.avatar,
      (SELECT COUNT(*) FROM likes WHERE diaryId = d.diaryId) as likeCount,
      (SELECT COUNT(*) FROM comments WHERE diaryId = d.diaryId) as commentCount
    FROM diaries d
    LEFT JOIN users u ON d.userId = u.userId
  `;
  const params = [];
  if (userId) {
    sql += ' WHERE d.userId = ?';
    params.push(userId);
  }
  sql += ' ORDER BY d.createTime DESC LIMIT ? OFFSET ?';
  params.push(Number(pageSize), Number(offset));

  const diaries = db.prepare(sql).all(...params);

  const diariesWithMedia = diaries.map(diary => {
    const media = db.prepare('SELECT * FROM media WHERE diaryId = ?').all(diary.diaryId);
    return { ...diary, media };
  });

  let countSql = 'SELECT COUNT(*) as total FROM diaries';
  const countParams = [];
  if (userId) {
    countSql += ' WHERE userId = ?';
    countParams.push(userId);
  }
  const { total } = db.prepare(countSql).get(...countParams);

  res.json({
    code: 200,
    data: {
      list: diariesWithMedia,
      total,
      page: Number(page),
      pageSize: Number(pageSize)
    }
  });
});

router.get('/:id', (req, res) => {
  const diary = db.prepare(`
    SELECT d.*, u.nickname, u.avatar,
      (SELECT COUNT(*) FROM likes WHERE diaryId = d.diaryId) as likeCount,
      (SELECT COUNT(*) FROM comments WHERE diaryId = d.diaryId) as commentCount
    FROM diaries d
    LEFT JOIN users u ON d.userId = u.userId
    WHERE d.diaryId = ?
  `).get(req.params.id);

  if (!diary) {
    return res.status(404).json({ code: 404, message: '日记不存在' });
  }

  const media = db.prepare('SELECT * FROM media WHERE diaryId = ?').all(diary.diaryId);
  res.json({ code: 200, data: { ...diary, media } });
});

router.post('/', authMiddleware, (req, res) => {
  const { title, content, location, longitude, latitude, coverImage, mediaList } = req.body;
  const stmt = db.prepare(
    'INSERT INTO diaries (userId, title, content, location, longitude, latitude, coverImage) VALUES (?, ?, ?, ?, ?, ?, ?)'
  );
  const result = stmt.run(req.userId, title, content || '', location || '', longitude || 0, latitude || 0, coverImage || '');
  const diaryId = result.lastInsertRowid;

  if (mediaList && mediaList.length > 0) {
    const mediaStmt = db.prepare('INSERT INTO media (diaryId, fileUrl, fileType) VALUES (?, ?, ?)');
    for (const m of mediaList) {
      mediaStmt.run(diaryId, m.fileUrl, m.fileType || 'image');
    }
  }

  const diary = db.prepare('SELECT * FROM diaries WHERE diaryId = ?').get(diaryId);
  const media = db.prepare('SELECT * FROM media WHERE diaryId = ?').all(diaryId);
  res.json({ code: 200, message: '发布成功', data: { ...diary, media } });
});

router.put('/:id', authMiddleware, (req, res) => {
  const diary = db.prepare('SELECT * FROM diaries WHERE diaryId = ? AND userId = ?').get(req.params.id, req.userId);
  if (!diary) {
    return res.status(404).json({ code: 404, message: '日记不存在或无权修改' });
  }

  const { title, content, location, longitude, latitude, coverImage, mediaList } = req.body;
  db.prepare(
    'UPDATE diaries SET title=?, content=?, location=?, longitude=?, latitude=?, coverImage=? WHERE diaryId=?'
  ).run(
    title || diary.title, content ?? diary.content, location || diary.location,
    longitude ?? diary.longitude, latitude ?? diary.latitude, coverImage || diary.coverImage,
    req.params.id
  );

  if (mediaList) {
    db.prepare('DELETE FROM media WHERE diaryId = ?').run(req.params.id);
    const mediaStmt = db.prepare('INSERT INTO media (diaryId, fileUrl, fileType) VALUES (?, ?, ?)');
    for (const m of mediaList) {
      mediaStmt.run(req.params.id, m.fileUrl, m.fileType || 'image');
    }
  }

  const updated = db.prepare('SELECT * FROM diaries WHERE diaryId = ?').get(req.params.id);
  const media = db.prepare('SELECT * FROM media WHERE diaryId = ?').all(req.params.id);
  res.json({ code: 200, message: '更新成功', data: { ...updated, media } });
});

router.delete('/:id', authMiddleware, (req, res) => {
  const diary = db.prepare('SELECT * FROM diaries WHERE diaryId = ? AND userId = ?').get(req.params.id, req.userId);
  if (!diary) {
    return res.status(404).json({ code: 404, message: '日记不存在或无权删除' });
  }

  db.prepare('DELETE FROM media WHERE diaryId = ?').run(req.params.id);
  db.prepare('DELETE FROM comments WHERE diaryId = ?').run(req.params.id);
  db.prepare('DELETE FROM likes WHERE diaryId = ?').run(req.params.id);
  db.prepare('DELETE FROM diaries WHERE diaryId = ?').run(req.params.id);

  res.json({ code: 200, message: '删除成功' });
});

module.exports = router;
