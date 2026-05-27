# 基于微信小程序的多功能旅行日记系统

## 项目简介
一个清新自然风格的旅行日记微信小程序，支持旅行日记发布、评论点赞、行程规划、景点管理、基于经纬度的附近推荐（景点+美食）等功能。

## 技术栈
- **前端**: 微信小程序原生开发 (WXML + WXSS + JS)
- **后端**: Node.js + Express
- **数据库**: SQLite (better-sqlite3)
- **认证**: JWT Token

## 项目结构
```
├── server/                  # 后端服务
│   ├── app.js               # 入口文件
│   ├── database.js           # 数据库初始化
│   ├── seed.js               # 示例数据
│   ├── middleware/auth.js     # JWT认证中间件
│   └── routes/               # API路由
│       ├── auth.js           # 登录认证
│       ├── diary.js          # 日记CRUD
│       ├── comment.js        # 评论
│       ├── like.js           # 点赞
│       ├── plan.js           # 行程规划
│       ├── recommend.js      # 推荐（景点+美食）
│       ├── user.js           # 用户信息
│       └── upload.js         # 文件上传
├── miniprogram/             # 微信小程序前端
│   ├── app.js / app.json / app.wxss
│   ├── utils/               # 工具函数
│   │   ├── api.js           # API请求封装
│   │   └── util.js          # 通用工具
│   └── pages/               # 页面
│       ├── login/           # 登录页
│       ├── index/           # 首页（日记+推荐）
│       ├── diary-detail/    # 日记详情（评论/点赞）
│       ├── diary-edit/      # 写日记/编辑
│       ├── trip/            # 行程列表
│       ├── trip-detail/     # 行程详情（景点管理）
│       └── profile/         # 个人中心
└── README.md
```

## 快速启动

### 1. 启动后端服务
```bash
cd server
npm install
node seed.js      # 插入示例数据
node app.js        # 启动服务 (默认端口3000)
```

### 2. 生成TabBar图标
```bash
cd miniprogram
node generate-icons.js
```

### 3. 打开微信小程序
1. 打开微信开发者工具
2. 导入项目，选择 `miniprogram` 目录
3. 在项目设置中勾选"不校验合法域名"
4. AppID可使用测试号或填入自己的AppID

## 示例数据
系统内置3个测试用户和丰富的示例数据：
- **旅行小达人** - 发布了丽江古城、鼓浪屿等日记
- **摄影爱好者** - 发布了西湖日落、张家界等日记
- **美食探索家** - 发布了成都美食、桂林山水等日记

推荐数据包含全国各地热门景点和美食，支持基于经纬度的距离排序。

## UI设计
- 主色: #3A7D6A (森林绿)
- 辅色: #E8A87C (暖珊瑚)
- 背景: #FAFAF8 (暖白色)
- 风格: 清新自然、高级感
