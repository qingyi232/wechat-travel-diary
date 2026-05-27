const db = require('./database');

async function seed() {
await db.init();
console.log('数据库初始化完成，开始插入示例数据...');

db.exec('DELETE FROM recommendations');
db.exec('DELETE FROM media');
db.exec('DELETE FROM comments');
db.exec('DELETE FROM likes');
db.exec('DELETE FROM spots');
db.exec('DELETE FROM travel_plans');
db.exec('DELETE FROM diaries');
db.exec('DELETE FROM users');

const insertUser = db.prepare('INSERT INTO users (openid, nickname, avatar, phone) VALUES (?, ?, ?, ?)');
const users = [
  ['wx_user001', '旅行小达人', 'https://picsum.photos/seed/face1/100/100', '13800001111'],
  ['wx_user002', '摄影爱好者', 'https://picsum.photos/seed/face2/100/100', '13800002222'],
  ['wx_user003', '美食探索家', 'https://picsum.photos/seed/face3/100/100', '13800003333'],
];
for (const u of users) insertUser.run(...u);

const insertDiary = db.prepare('INSERT INTO diaries (userId, title, content, location, longitude, latitude, coverImage, createTime) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
const diaries = [
  [1, '丽江古城漫步记', '清晨的丽江古城，石板路上还残留着昨夜细雨的痕迹。穿过四方街，沿着流水声走进小巷，两旁是古朴的纳西族民居，屋檐下挂着红灯笼。在一家安静的茶馆坐下，点了一壶普洱，看着远处的玉龙雪山在晨光中渐渐清晰。这就是我向往已久的慢生活。', '云南丽江', 100.2337, 26.8724, 'https://picsum.photos/seed/lijiang/600/400', '2026-03-15 09:30:00'],
  [1, '厦门鼓浪屿一日游', '清晨乘船来到鼓浪屿，海风轻拂面颊，远处的日光岩在阳光下熠熠生辉。岛上的小路蜿蜒曲折，每个转角都是惊喜——百年老洋房、幽静的花园、还有飘出琴声的咖啡馆。中午在一家海鲜大排档品尝了地道的沙茶面和海蛎煎，味道鲜美至极。', '福建厦门', 118.0660, 24.4493, 'https://picsum.photos/seed/beach/600/400', '2026-03-20 10:00:00'],
  [2, '西湖日落时分', '傍晚时分，漫步在西湖断桥边，夕阳将整个湖面染成了金色。远处的雷峰塔在余晖中显得格外庄严，几只白鹭从湖面掠过。沿着苏堤慢慢走着，两旁的柳树随风摇曳，桃花已经开了大半。用相机记录下这一刻，每一帧都是最美的画卷。', '浙江杭州', 120.1485, 30.2597, 'https://picsum.photos/seed/westlake/600/400', '2026-03-25 17:30:00'],
  [2, '张家界玻璃桥探险', '站在张家界大峡谷玻璃桥上，脚下是300米深的峡谷，心跳加速到极限。鼓起勇气低头看去，翠绿的山谷和蜿蜒的溪流尽收眼底。远处的石柱群如同天然的水墨画，云雾缭绕间仿佛置身仙境。这里的每一座山峰都有自己的故事，大自然的鬼斧神工令人叹为观止。', '湖南张家界', 110.4793, 29.1174, 'https://picsum.photos/seed/mountain/600/400', '2026-04-01 14:00:00'],
  [3, '成都美食之旅', '来成都的第一顿就直奔火锅店！牛油锅底咕噜冒泡，毛肚七上八下涮得恰到好处，蘸上油碟一口入魂。饭后去了宽窄巷子，三大炮、糖油果子、兔头……每走几步就忍不住停下来尝一口。夜晚的春熙路灯火通明，在太古里喝了一杯手冲咖啡，这座城市的烟火气让人着迷。', '四川成都', 104.0668, 30.5728, 'https://picsum.photos/seed/food/600/400', '2026-04-05 12:00:00'],
  [3, '桂林山水甲天下', '乘竹筏漂流在漓江上，两岸的喀斯特地貌如同一幅展开的山水长卷。碧绿的江水清澈见底，倒映着形态各异的山峰。到了兴坪古镇，发现这里就是20元人民币背面的风景。坐在江边的石凳上，吃着当地的啤酒鱼，看着渔翁撒网，时间仿佛静止了。', '广西桂林', 110.2910, 25.2742, 'https://picsum.photos/seed/river/600/400', '2026-04-08 11:00:00'],
];
for (const d of diaries) insertDiary.run(...d);

const insertMedia = db.prepare('INSERT INTO media (diaryId, fileUrl, fileType) VALUES (?, ?, ?)');
const mediaData = [
  [1, 'https://picsum.photos/seed/lijiang/600/400', 'image'],
  [1, 'https://picsum.photos/seed/oldtown/600/400', 'image'],
  [2, 'https://picsum.photos/seed/beach/600/400', 'image'],
  [2, 'https://picsum.photos/seed/seaside/600/400', 'image'],
  [3, 'https://picsum.photos/seed/westlake/600/400', 'image'],
  [4, 'https://picsum.photos/seed/mountain/600/400', 'image'],
  [4, 'https://picsum.photos/seed/snowmtn/600/400', 'image'],
  [5, 'https://picsum.photos/seed/food/600/400', 'image'],
  [5, 'https://picsum.photos/seed/dishes/600/400', 'image'],
  [6, 'https://picsum.photos/seed/river/600/400', 'image'],
];
for (const m of mediaData) insertMedia.run(...m);

const insertComment = db.prepare('INSERT INTO comments (diaryId, userId, content, createTime) VALUES (?, ?, ?, ?)');
const commentsData = [
  [1, 2, '拍得太美了！丽江真的是一个让人心静的地方', '2026-03-15 12:00:00'],
  [1, 3, '下次我也要去！请问住宿推荐哪里？', '2026-03-15 14:30:00'],
  [2, 1, '鼓浪屿的海风一定很舒服吧~', '2026-03-20 15:00:00'],
  [2, 3, '沙茶面是我的最爱！厦门的小吃太多了', '2026-03-20 16:00:00'],
  [3, 1, '西湖的日落确实美，上次去也被震撼到了', '2026-03-25 20:00:00'],
  [3, 3, '断桥残雪什么时候去最好？', '2026-03-26 09:00:00'],
  [4, 1, '玻璃桥我不敢走，太刺激了！', '2026-04-01 18:00:00'],
  [5, 1, '成都的火锅绝了！看得我流口水', '2026-04-05 18:00:00'],
  [5, 2, '宽窄巷子的小吃是真的多，每次去都吃撑', '2026-04-05 19:00:00'],
  [6, 1, '桂林山水真的名不虚传，收藏了！', '2026-04-08 15:00:00'],
  [6, 2, '兴坪古镇超出片的，推荐去！', '2026-04-08 16:30:00'],
];
for (const c of commentsData) insertComment.run(...c);

const insertLike = db.prepare('INSERT INTO likes (diaryId, userId) VALUES (?, ?)');
const likesData = [
  [1, 2], [1, 3], [2, 1], [2, 3], [3, 1], [3, 3],
  [4, 1], [4, 3], [5, 1], [5, 2], [6, 1], [6, 2], [6, 3],
];
for (const l of likesData) insertLike.run(...l);

const insertPlan = db.prepare('INSERT INTO travel_plans (userId, title, startTime, endTime, description, coverImage) VALUES (?, ?, ?, ?, ?, ?)');
const plans = [
  [1, '云南七日深度游', '2026-05-01', '2026-05-07', '从昆明出发，途经大理、丽江、香格里拉，感受彩云之南的独特魅力', 'https://picsum.photos/seed/yunnan/600/400'],
  [1, '福建海岸线三日游', '2026-04-15', '2026-04-17', '探索福建最美海岸线，从厦门到泉州，品味闽南文化', 'https://picsum.photos/seed/beach/600/400'],
  [2, '川西自驾五日行', '2026-06-01', '2026-06-05', '从成都出发，走318国道，途经康定、新都桥、稻城亚丁', 'https://picsum.photos/seed/roadtrip/600/400'],
  [3, '江南水乡周末游', '2026-04-20', '2026-04-21', '周末两天游览苏州园林和周庄古镇，感受江南水乡韵味', 'https://picsum.photos/seed/garden/600/400'],
];
for (const p of plans) insertPlan.run(...p);

const insertSpot = db.prepare('INSERT INTO spots (planId, spotName, address, longitude, latitude, visitTime, coverImage) VALUES (?, ?, ?, ?, ?, ?, ?)');
const spotsData = [
  [1, '昆明翠湖公园', '云南省昆明市五华区翠湖南路', 102.7103, 25.0449, '2026-05-01 09:00', 'https://picsum.photos/seed/yunnan/400/300'],
  [1, '大理古城', '云南省大理白族自治州大理市', 100.1694, 25.6065, '2026-05-02 10:00', 'https://picsum.photos/seed/oldtown/400/300'],
  [1, '洱海环湖', '云南省大理市环海路', 100.1853, 25.6896, '2026-05-03 08:00', 'https://picsum.photos/seed/alpinelake/400/300'],
  [1, '丽江古城', '云南省丽江市古城区', 100.2337, 26.8724, '2026-05-04 09:00', 'https://picsum.photos/seed/lijiang/400/300'],
  [1, '玉龙雪山', '云南省丽江市玉龙纳西族自治县', 100.1833, 27.0833, '2026-05-05 07:00', 'https://picsum.photos/seed/snowmtn/400/300'],
  [2, '厦门鼓浪屿', '福建省厦门市思明区鼓浪屿', 118.0660, 24.4493, '2026-04-15 09:00', 'https://picsum.photos/seed/beach/400/300'],
  [2, '厦门南普陀寺', '福建省厦门市思明区思明南路515号', 118.0900, 24.4400, '2026-04-16 10:00', 'https://picsum.photos/seed/templepark/400/300'],
  [2, '泉州开元寺', '福建省泉州市鲤城区西街176号', 118.5884, 24.9134, '2026-04-17 09:00', 'https://picsum.photos/seed/temple/400/300'],
  [3, '康定情歌城', '四川省甘孜藏族自治州康定市', 101.9571, 30.0555, '2026-06-01 14:00', 'https://picsum.photos/seed/roadtrip/400/300'],
  [3, '新都桥', '四川省甘孜藏族自治州康定市新都桥镇', 101.4908, 30.0624, '2026-06-02 08:00', 'https://picsum.photos/seed/forest/400/300'],
  [3, '稻城亚丁', '四川省甘孜藏族自治州稻城县', 100.2979, 28.4379, '2026-06-03 07:00', 'https://picsum.photos/seed/mountain/400/300'],
  [4, '拙政园', '江苏省苏州市姑苏区东北街178号', 120.6305, 31.3249, '2026-04-20 09:00', 'https://picsum.photos/seed/garden/400/300'],
  [4, '周庄古镇', '江苏省苏州市昆山市周庄镇', 120.8474, 31.1145, '2026-04-21 09:00', 'https://picsum.photos/seed/watertown/400/300'],
];
for (const s of spotsData) insertSpot.run(...s);

const insertRec = db.prepare('INSERT INTO recommendations (type, name, description, address, longitude, latitude, coverImage, rating, category) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
const recommendations = [
  ['spot', '故宫博物院', '中国明清两代的皇家宫殿，世界文化遗产', '北京市东城区景山前街4号', 116.3972, 39.9169, 'https://picsum.photos/seed/palace/400/300', 4.9, '历史古迹'],
  ['spot', '外滩', '上海最具标志性的景点，万国建筑博览群', '上海市黄浦区中山东一路', 121.4905, 31.2396, 'https://picsum.photos/seed/cityscape/400/300', 4.7, '城市地标'],
  ['spot', '西湖', '杭州最著名的风景区，世界文化遗产', '浙江省杭州市西湖区', 120.1485, 30.2597, 'https://picsum.photos/seed/westlake/400/300', 4.8, '自然风光'],
  ['spot', '兵马俑', '世界第八大奇迹，秦始皇陵博物院', '陕西省西安市临潼区', 109.2785, 34.3841, 'https://picsum.photos/seed/temple/400/300', 4.8, '历史古迹'],
  ['spot', '洱海', '大理最美的高原湖泊，环湖骑行胜地', '云南省大理白族自治州大理市', 100.1853, 25.6896, 'https://picsum.photos/seed/alpinelake/400/300', 4.7, '自然风光'],
  ['spot', '鼓浪屿', '厦门标志性景点，万国建筑博物馆', '福建省厦门市思明区鼓浪屿', 118.0660, 24.4493, 'https://picsum.photos/seed/beach/400/300', 4.6, '海岛风光'],
  ['spot', '张家界国家森林公园', '阿凡达取景地，世界自然遗产', '湖南省张家界市武陵源区', 110.4793, 29.1174, 'https://picsum.photos/seed/mountain/400/300', 4.9, '自然风光'],
  ['spot', '漓江', '桂林山水甲天下的精华所在', '广西壮族自治区桂林市', 110.2910, 25.2742, 'https://picsum.photos/seed/river/400/300', 4.8, '自然风光'],
  ['food', '北京烤鸭', '正宗北京烤鸭，外酥里嫩，皮脆肉香，配以薄饼和葱丝', '北京市东城区前门大街', 116.3975, 39.8990, 'https://picsum.photos/seed/food/400/300', 4.8, '特色美食'],
  ['food', '成都火锅', '麻辣鲜香的四川火锅，毛肚鸭肠必点', '四川省成都市锦江区春熙路', 104.0817, 30.6571, 'https://picsum.photos/seed/dishes/400/300', 4.9, '特色美食'],
  ['food', '杭州西湖醋鱼', '杭帮菜代表，鲜嫩酸甜，回味无穷', '浙江省杭州市上城区河坊街', 120.1690, 30.2420, 'https://picsum.photos/seed/seafood/400/300', 4.6, '地方名菜'],
  ['food', '西安肉夹馍', '陕西传统小吃，外酥里嫩的白吉馍夹着腊汁肉', '陕西省西安市莲湖区回民街', 108.9455, 34.2612, 'https://picsum.photos/seed/sandwich/400/300', 4.7, '传统小吃'],
  ['food', '厦门沙茶面', '闽南特色面食，浓郁的沙茶酱汤底搭配海鲜', '福建省厦门市思明区中山路', 118.0819, 24.4534, 'https://picsum.photos/seed/noodle/400/300', 4.5, '地方小吃'],
  ['food', '云南过桥米线', '滚烫的高汤配上各种鲜料，米线爽滑入味', '云南省昆明市五华区南屏街', 102.7123, 25.0289, 'https://picsum.photos/seed/ricenoodle/400/300', 4.7, '地方名吃'],
  ['food', '长沙臭豆腐', '外焦里嫩，闻着臭吃着香的长沙特色小吃', '湖南省长沙市天心区坡子街', 112.9724, 28.1918, 'https://picsum.photos/seed/tofu/400/300', 4.5, '特色小吃'],
  ['food', '广州早茶', '粤式点心大全，虾饺、叉烧包、流沙包样样经典', '广东省广州市越秀区上下九步行街', 113.2532, 23.1291, 'https://picsum.photos/seed/dimsum/400/300', 4.8, '传统美食'],
  ['spot', '黄山', '五岳归来不看山，黄山归来不看岳', '安徽省黄山市黄山区', 118.1694, 30.1333, 'https://picsum.photos/seed/snowmtn/400/300', 4.9, '自然风光'],
  ['spot', '九寨沟', '人间仙境，五彩斑斓的海子和瀑布', '四川省阿坝藏族羌族自治州九寨沟县', 103.9166, 33.2600, 'https://picsum.photos/seed/forest/400/300', 4.9, '自然风光'],
];
for (const r of recommendations) insertRec.run(...r);

console.log('示例数据插入完成！');
console.log('- 用户: 3个');
console.log('- 日记: 6篇');
console.log('- 评论: 11条');
console.log('- 点赞: 13条');
console.log('- 行程: 4个');
console.log('- 景点: 13个');
console.log('- 推荐: 18条（10景点+8美食）');
console.log('- 媒体: 10张');
db.save();
}

seed().catch(err => { console.error('数据插入失败:', err); process.exit(1); });
