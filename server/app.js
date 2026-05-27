const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./database');

const app = express();
const PORT = 3000;

async function start() {
  await db.init();
  console.log('数据库初始化完成');

  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

  app.use('/api/auth', require('./routes/auth'));
  app.use('/api/diaries', require('./routes/diary'));
  app.use('/api/comments', require('./routes/comment'));
  app.use('/api/likes', require('./routes/like'));
  app.use('/api/plans', require('./routes/plan'));
  app.use('/api/recommendations', require('./routes/recommend'));
  app.use('/api/user', require('./routes/user'));
  app.use('/api/upload', require('./routes/upload'));

  app.get('/api/health', (req, res) => {
    res.json({ code: 200, message: '服务运行正常', timestamp: new Date().toISOString() });
  });

  app.use((err, req, res, next) => {
    console.error('服务器错误:', err);
    res.status(500).json({ code: 500, message: '服务器内部错误' });
  });

  app.listen(PORT, () => {
    console.log(`旅行日记后端服务已启动: http://localhost:${PORT}`);
    console.log(`API文档: http://localhost:${PORT}/api/health`);
  });
}

start().catch(err => {
  console.error('启动失败:', err);
  process.exit(1);
});
