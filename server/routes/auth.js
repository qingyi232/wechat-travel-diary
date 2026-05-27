const express = require('express');
const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../middleware/auth');
const db = require('../database');
const router = express.Router();

router.post('/login', (req, res) => {
  const { code, nickName, avatarUrl } = req.body;
  const openid = 'wx_' + (code || Date.now().toString(36) + Math.random().toString(36).substr(2, 6));

  let user = db.prepare('SELECT * FROM users WHERE openid = ?').get(openid);
  if (!user) {
    const stmt = db.prepare('INSERT INTO users (openid, nickname, avatar) VALUES (?, ?, ?)');
    const result = stmt.run(openid, nickName || '旅行者', avatarUrl || '');
    user = db.prepare('SELECT * FROM users WHERE userId = ?').get(result.lastInsertRowid);
  } else if (nickName || avatarUrl) {
    db.prepare('UPDATE users SET nickname = COALESCE(?, nickname), avatar = COALESCE(?, avatar) WHERE userId = ?')
      .run(nickName || null, avatarUrl || null, user.userId);
    user = db.prepare('SELECT * FROM users WHERE userId = ?').get(user.userId);
  }

  const token = jwt.sign({ userId: user.userId, openid: user.openid }, JWT_SECRET, { expiresIn: '30d' });

  res.json({
    code: 200,
    message: '登录成功',
    data: { token, userInfo: user }
  });
});

router.post('/login-test', (req, res) => {
  const { userId } = req.body;
  const user = db.prepare('SELECT * FROM users WHERE userId = ?').get(userId || 1);
  if (!user) {
    return res.status(404).json({ code: 404, message: '用户不存在' });
  }
  const token = jwt.sign({ userId: user.userId, openid: user.openid }, JWT_SECRET, { expiresIn: '30d' });
  res.json({
    code: 200,
    message: '测试登录成功',
    data: { token, userInfo: user }
  });
});

module.exports = router;
