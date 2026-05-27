const express = require('express');
const { authMiddleware } = require('../middleware/auth');
const db = require('../database');
const router = express.Router();

router.get('/', authMiddleware, (req, res) => {
  const { page = 1, pageSize = 10 } = req.query;
  const offset = (page - 1) * pageSize;

  const plans = db.prepare(`
    SELECT p.*,
      (SELECT COUNT(*) FROM spots WHERE planId = p.planId) as spotCount
    FROM travel_plans p
    WHERE p.userId = ?
    ORDER BY p.createTime DESC
    LIMIT ? OFFSET ?
  `).all(req.userId, Number(pageSize), Number(offset));

  const { total } = db.prepare('SELECT COUNT(*) as total FROM travel_plans WHERE userId = ?').get(req.userId);

  res.json({ code: 200, data: { list: plans, total } });
});

router.get('/:id', authMiddleware, (req, res) => {
  const plan = db.prepare('SELECT * FROM travel_plans WHERE planId = ? AND userId = ?').get(req.params.id, req.userId);
  if (!plan) {
    return res.status(404).json({ code: 404, message: '行程不存在' });
  }

  const spots = db.prepare('SELECT * FROM spots WHERE planId = ? ORDER BY visitTime ASC').all(plan.planId);
  res.json({ code: 200, data: { ...plan, spots } });
});

router.post('/', authMiddleware, (req, res) => {
  const { title, startTime, endTime, description, coverImage, spots } = req.body;
  const result = db.prepare(
    'INSERT INTO travel_plans (userId, title, startTime, endTime, description, coverImage) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(req.userId, title, startTime || '', endTime || '', description || '', coverImage || '');
  const planId = result.lastInsertRowid;

  if (spots && spots.length > 0) {
    const spotStmt = db.prepare(
      'INSERT INTO spots (planId, spotName, address, longitude, latitude, visitTime, coverImage) VALUES (?, ?, ?, ?, ?, ?, ?)'
    );
    for (const s of spots) {
      spotStmt.run(planId, s.spotName, s.address || '', s.longitude || 0, s.latitude || 0, s.visitTime || '', s.coverImage || '');
    }
  }

  const plan = db.prepare('SELECT * FROM travel_plans WHERE planId = ?').get(planId);
  const planSpots = db.prepare('SELECT * FROM spots WHERE planId = ?').all(planId);
  res.json({ code: 200, message: '创建成功', data: { ...plan, spots: planSpots } });
});

router.put('/:id', authMiddleware, (req, res) => {
  const plan = db.prepare('SELECT * FROM travel_plans WHERE planId = ? AND userId = ?').get(req.params.id, req.userId);
  if (!plan) {
    return res.status(404).json({ code: 404, message: '行程不存在或无权修改' });
  }

  const { title, startTime, endTime, description, coverImage } = req.body;
  db.prepare(
    'UPDATE travel_plans SET title=?, startTime=?, endTime=?, description=?, coverImage=? WHERE planId=?'
  ).run(title || plan.title, startTime || plan.startTime, endTime || plan.endTime, description ?? plan.description, coverImage || plan.coverImage, req.params.id);

  const updated = db.prepare('SELECT * FROM travel_plans WHERE planId = ?').get(req.params.id);
  res.json({ code: 200, message: '更新成功', data: updated });
});

router.delete('/:id', authMiddleware, (req, res) => {
  const plan = db.prepare('SELECT * FROM travel_plans WHERE planId = ? AND userId = ?').get(req.params.id, req.userId);
  if (!plan) {
    return res.status(404).json({ code: 404, message: '行程不存在或无权删除' });
  }
  db.prepare('DELETE FROM spots WHERE planId = ?').run(req.params.id);
  db.prepare('DELETE FROM travel_plans WHERE planId = ?').run(req.params.id);
  res.json({ code: 200, message: '删除成功' });
});

router.post('/:id/spots', authMiddleware, (req, res) => {
  const plan = db.prepare('SELECT * FROM travel_plans WHERE planId = ? AND userId = ?').get(req.params.id, req.userId);
  if (!plan) {
    return res.status(404).json({ code: 404, message: '行程不存在' });
  }

  const { spotName, address, longitude, latitude, visitTime, coverImage } = req.body;
  const result = db.prepare(
    'INSERT INTO spots (planId, spotName, address, longitude, latitude, visitTime, coverImage) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).run(req.params.id, spotName, address || '', longitude || 0, latitude || 0, visitTime || '', coverImage || '');

  const spot = db.prepare('SELECT * FROM spots WHERE spotId = ?').get(result.lastInsertRowid);
  res.json({ code: 200, message: '添加景点成功', data: spot });
});

router.delete('/:id/spots/:spotId', authMiddleware, (req, res) => {
  db.prepare('DELETE FROM spots WHERE spotId = ? AND planId = ?').run(req.params.spotId, req.params.id);
  res.json({ code: 200, message: '删除景点成功' });
});

module.exports = router;
