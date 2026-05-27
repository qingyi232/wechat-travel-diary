const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

async function clearCollection(name) {
  const { total } = await db.collection(name).count()
  if (total > 0) {
    const batchSize = 100
    for (let i = 0; i < total; i += batchSize) {
      const { data } = await db.collection(name).skip(i).limit(batchSize).get()
      for (const doc of data) {
        await db.collection(name).doc(doc._id).remove()
      }
    }
  }
}

exports.main = async (event, context) => {
  const collections = ['users', 'diaries', 'comments', 'likes', 'travel_plans', 'spots', 'recommendations']

  for (const col of collections) {
    await clearCollection(col)
  }

  const userIds = []
  const users = [
    { openid: 'wx_user001', nickname: '旅行小达人', avatar: 'https://picsum.photos/seed/face1/100/100', phone: '13800001111' },
    { openid: 'wx_user002', nickname: '摄影爱好者', avatar: 'https://picsum.photos/seed/face2/100/100', phone: '13800002222' },
    { openid: 'wx_user003', nickname: '美食探索家', avatar: 'https://picsum.photos/seed/face3/100/100', phone: '13800003333' }
  ]
  for (const u of users) {
    const res = await db.collection('users').add({ data: { ...u, createTime: db.serverDate() } })
    userIds.push(res._id)
  }

  const diaryIds = []
  const diaries = [
    { userOpenid: 'wx_user001', title: '丽江古城漫步记', content: '清晨的丽江古城，石板路上还残留着昨夜细雨的痕迹。穿过四方街，沿着流水声走进小巷，两旁是古朴的纳西族民居，屋檐下挂着红灯笼。在一家安静的茶馆坐下，点了一壶普洱，看着远处的玉龙雪山在晨光中渐渐清晰。这就是我向往已久的慢生活。', location: '云南丽江', longitude: 100.2337, latitude: 26.8724, coverImage: 'https://picsum.photos/seed/lijiang/600/400', media: [{fileUrl: 'https://picsum.photos/seed/lijiang/600/400', fileType: 'image'}, {fileUrl: 'https://picsum.photos/seed/oldtown/600/400', fileType: 'image'}], createTime: new Date('2026-03-15 09:30:00') },
    { userOpenid: 'wx_user001', title: '厦门鼓浪屿一日游', content: '清晨乘船来到鼓浪屿，海风轻拂面颊，远处的日光岩在阳光下熠熠生辉。岛上的小路蜿蜒曲折，每个转角都是惊喜——百年老洋房、幽静的花园、还有飘出琴声的咖啡馆。中午在一家海鲜大排档品尝了地道的沙茶面和海蛎煎，味道鲜美至极。', location: '福建厦门', longitude: 118.0660, latitude: 24.4493, coverImage: 'https://picsum.photos/seed/beach/600/400', media: [{fileUrl: 'https://picsum.photos/seed/beach/600/400', fileType: 'image'}, {fileUrl: 'https://picsum.photos/seed/seaside/600/400', fileType: 'image'}], createTime: new Date('2026-03-20 10:00:00') },
    { userOpenid: 'wx_user002', title: '西湖日落时分', content: '傍晚时分，漫步在西湖断桥边，夕阳将整个湖面染成了金色。远处的雷峰塔在余晖中显得格外庄严，几只白鹭从湖面掠过。沿着苏堤慢慢走着，两旁的柳树随风摇曳，桃花已经开了大半。用相机记录下这一刻，每一帧都是最美的画卷。', location: '浙江杭州', longitude: 120.1485, latitude: 30.2597, coverImage: 'https://picsum.photos/seed/westlake/600/400', media: [{fileUrl: 'https://picsum.photos/seed/westlake/600/400', fileType: 'image'}], createTime: new Date('2026-03-25 17:30:00') },
    { userOpenid: 'wx_user002', title: '张家界玻璃桥探险', content: '站在张家界大峡谷玻璃桥上，脚下是300米深的峡谷，心跳加速到极限。鼓起勇气低头看去，翠绿的山谷和蜿蜒的溪流尽收眼底。远处的石柱群如同天然的水墨画，云雾缭绕间仿佛置身仙境。', location: '湖南张家界', longitude: 110.4793, latitude: 29.1174, coverImage: 'https://picsum.photos/seed/mountain/600/400', media: [{fileUrl: 'https://picsum.photos/seed/mountain/600/400', fileType: 'image'}, {fileUrl: 'https://picsum.photos/seed/snowmtn/600/400', fileType: 'image'}], createTime: new Date('2026-04-01 14:00:00') },
    { userOpenid: 'wx_user003', title: '成都美食之旅', content: '来成都的第一顿就直奔火锅店！牛油锅底咕噜冒泡，毛肚七上八下涮得恰到好处，蘸上油碟一口入魂。饭后去了宽窄巷子，三大炮、糖油果子、兔头……每走几步就忍不住停下来尝一口。', location: '四川成都', longitude: 104.0668, latitude: 30.5728, coverImage: 'https://picsum.photos/seed/food/600/400', media: [{fileUrl: 'https://picsum.photos/seed/food/600/400', fileType: 'image'}, {fileUrl: 'https://picsum.photos/seed/dishes/600/400', fileType: 'image'}], createTime: new Date('2026-04-05 12:00:00') },
    { userOpenid: 'wx_user003', title: '桂林山水甲天下', content: '乘竹筏漂流在漓江上，两岸的喀斯特地貌如同一幅展开的山水长卷。碧绿的江水清澈见底，倒映着形态各异的山峰。到了兴坪古镇，发现这里就是20元人民币背面的风景。', location: '广西桂林', longitude: 110.2910, latitude: 25.2742, coverImage: 'https://picsum.photos/seed/river/600/400', media: [{fileUrl: 'https://picsum.photos/seed/river/600/400', fileType: 'image'}], createTime: new Date('2026-04-08 11:00:00') }
  ]
  for (const d of diaries) {
    const res = await db.collection('diaries').add({ data: d })
    diaryIds.push(res._id)
  }

  const comments = [
    { diaryId: diaryIds[0], userOpenid: 'wx_user002', content: '丽江真的太美了！照片拍得好棒', createTime: new Date('2026-03-15 12:00:00') },
    { diaryId: diaryIds[0], userOpenid: 'wx_user003', content: '下次去一定要试试古城的鲜花饼', createTime: new Date('2026-03-15 14:00:00') },
    { diaryId: diaryIds[1], userOpenid: 'wx_user002', content: '鼓浪屿的建筑真的很有特色', createTime: new Date('2026-03-21 09:00:00') },
    { diaryId: diaryIds[1], userOpenid: 'wx_user003', content: '沙茶面是厦门必吃的！', createTime: new Date('2026-03-21 10:00:00') },
    { diaryId: diaryIds[2], userOpenid: 'wx_user001', content: '西湖的日落太美了', createTime: new Date('2026-03-26 08:00:00') },
    { diaryId: diaryIds[2], userOpenid: 'wx_user003', content: '断桥残雪的意境真好', createTime: new Date('2026-03-26 10:00:00') },
    { diaryId: diaryIds[3], userOpenid: 'wx_user001', content: '玻璃桥我不敢走哈哈', createTime: new Date('2026-04-02 09:00:00') },
    { diaryId: diaryIds[4], userOpenid: 'wx_user001', content: '成都火锅yyds！', createTime: new Date('2026-04-06 09:00:00') },
    { diaryId: diaryIds[4], userOpenid: 'wx_user002', content: '宽窄巷子真的很有氛围', createTime: new Date('2026-04-06 10:30:00') },
    { diaryId: diaryIds[5], userOpenid: 'wx_user001', content: '漓江漂流必须体验一次', createTime: new Date('2026-04-09 08:00:00') },
    { diaryId: diaryIds[5], userOpenid: 'wx_user002', content: '20元人民币同款打卡！', createTime: new Date('2026-04-09 09:30:00') }
  ]
  for (const c of comments) {
    await db.collection('comments').add({ data: c })
  }

  const likes = [
    { diaryId: diaryIds[0], userOpenid: 'wx_user002' }, { diaryId: diaryIds[0], userOpenid: 'wx_user003' },
    { diaryId: diaryIds[1], userOpenid: 'wx_user002' }, { diaryId: diaryIds[1], userOpenid: 'wx_user003' },
    { diaryId: diaryIds[2], userOpenid: 'wx_user001' }, { diaryId: diaryIds[2], userOpenid: 'wx_user003' },
    { diaryId: diaryIds[3], userOpenid: 'wx_user001' }, { diaryId: diaryIds[3], userOpenid: 'wx_user003' },
    { diaryId: diaryIds[4], userOpenid: 'wx_user001' }, { diaryId: diaryIds[4], userOpenid: 'wx_user002' },
    { diaryId: diaryIds[5], userOpenid: 'wx_user001' }, { diaryId: diaryIds[5], userOpenid: 'wx_user002' },
    { diaryId: diaryIds[5], userOpenid: 'wx_user003' }
  ]
  for (const l of likes) {
    await db.collection('likes').add({ data: { ...l, createTime: db.serverDate() } })
  }

  const planIds = []
  const plans = [
    { userOpenid: 'wx_user001', title: '云南七日深度游', startTime: '2026-05-01', endTime: '2026-05-07', description: '从昆明出发，途经大理、丽江、香格里拉', coverImage: 'https://picsum.photos/seed/yunnan/600/400' },
    { userOpenid: 'wx_user001', title: '福建海岸线三日游', startTime: '2026-04-15', endTime: '2026-04-17', description: '探索福建最美海岸线，从厦门到泉州', coverImage: 'https://picsum.photos/seed/beach/600/400' },
    { userOpenid: 'wx_user002', title: '川西自驾五日行', startTime: '2026-06-01', endTime: '2026-06-05', description: '从成都出发，走318国道，途经康定、新都桥、稻城亚丁', coverImage: 'https://picsum.photos/seed/roadtrip/600/400' },
    { userOpenid: 'wx_user003', title: '江南水乡周末游', startTime: '2026-04-20', endTime: '2026-04-21', description: '周末两天游览苏州园林和周庄古镇', coverImage: 'https://picsum.photos/seed/garden/600/400' }
  ]
  for (const p of plans) {
    const res = await db.collection('travel_plans').add({ data: { ...p, createTime: db.serverDate() } })
    planIds.push(res._id)
  }

  const spots = [
    { planId: planIds[0], spotName: '昆明翠湖公园', address: '云南省昆明市五华区翠湖南路', longitude: 102.7103, latitude: 25.0449, visitTime: '2026-05-01 09:00', coverImage: 'https://picsum.photos/seed/yunnan/400/300' },
    { planId: planIds[0], spotName: '大理古城', address: '云南省大理白族自治州大理市', longitude: 100.1694, latitude: 25.6065, visitTime: '2026-05-02 10:00', coverImage: 'https://picsum.photos/seed/oldtown/400/300' },
    { planId: planIds[0], spotName: '洱海环湖', address: '云南省大理市环海路', longitude: 100.1853, latitude: 25.6896, visitTime: '2026-05-03 08:00', coverImage: 'https://picsum.photos/seed/alpinelake/400/300' },
    { planId: planIds[0], spotName: '丽江古城', address: '云南省丽江市古城区', longitude: 100.2337, latitude: 26.8724, visitTime: '2026-05-04 09:00', coverImage: 'https://picsum.photos/seed/lijiang/400/300' },
    { planId: planIds[0], spotName: '玉龙雪山', address: '云南省丽江市玉龙纳西族自治县', longitude: 100.1833, latitude: 27.0833, visitTime: '2026-05-05 07:00', coverImage: 'https://picsum.photos/seed/snowmtn/400/300' },
    { planId: planIds[1], spotName: '厦门鼓浪屿', address: '福建省厦门市思明区鼓浪屿', longitude: 118.0660, latitude: 24.4493, visitTime: '2026-04-15 09:00', coverImage: 'https://picsum.photos/seed/beach/400/300' },
    { planId: planIds[1], spotName: '厦门南普陀寺', address: '福建省厦门市思明区思明南路515号', longitude: 118.0900, latitude: 24.4400, visitTime: '2026-04-16 10:00', coverImage: 'https://picsum.photos/seed/templepark/400/300' },
    { planId: planIds[1], spotName: '泉州开元寺', address: '福建省泉州市鲤城区西街176号', longitude: 118.5884, latitude: 24.9134, visitTime: '2026-04-17 09:00', coverImage: 'https://picsum.photos/seed/temple/400/300' },
    { planId: planIds[2], spotName: '康定情歌城', address: '四川省甘孜藏族自治州康定市', longitude: 101.9571, latitude: 30.0555, visitTime: '2026-06-01 14:00', coverImage: 'https://picsum.photos/seed/roadtrip/400/300' },
    { planId: planIds[2], spotName: '新都桥', address: '四川省甘孜藏族自治州康定市新都桥镇', longitude: 101.4908, latitude: 30.0624, visitTime: '2026-06-02 08:00', coverImage: 'https://picsum.photos/seed/forest/400/300' },
    { planId: planIds[2], spotName: '稻城亚丁', address: '四川省甘孜藏族自治州稻城县', longitude: 100.2979, latitude: 28.4379, visitTime: '2026-06-03 07:00', coverImage: 'https://picsum.photos/seed/mountain/400/300' },
    { planId: planIds[3], spotName: '拙政园', address: '江苏省苏州市姑苏区东北街178号', longitude: 120.6305, latitude: 31.3249, visitTime: '2026-04-20 09:00', coverImage: 'https://picsum.photos/seed/garden/400/300' },
    { planId: planIds[3], spotName: '周庄古镇', address: '江苏省苏州市昆山市周庄镇', longitude: 120.8474, latitude: 31.1145, visitTime: '2026-04-21 09:00', coverImage: 'https://picsum.photos/seed/watertown/400/300' }
  ]
  for (const s of spots) {
    await db.collection('spots').add({ data: s })
  }

  const recommendations = [
    { type: 'spot', name: '故宫博物院', description: '中国明清两代的皇家宫殿，世界文化遗产', address: '北京市东城区景山前街4号', longitude: 116.3972, latitude: 39.9169, coverImage: 'https://picsum.photos/seed/palace/400/300', rating: 4.9, category: '历史古迹' },
    { type: 'spot', name: '外滩', description: '上海最具标志性的景点，万国建筑博览群', address: '上海市黄浦区中山东一路', longitude: 121.4905, latitude: 31.2396, coverImage: 'https://picsum.photos/seed/cityscape/400/300', rating: 4.7, category: '城市地标' },
    { type: 'spot', name: '西湖', description: '杭州最著名的风景区，世界文化遗产', address: '浙江省杭州市西湖区', longitude: 120.1485, latitude: 30.2597, coverImage: 'https://picsum.photos/seed/westlake/400/300', rating: 4.8, category: '自然风光' },
    { type: 'spot', name: '兵马俑', description: '世界第八大奇迹，秦始皇陵博物院', address: '陕西省西安市临潼区', longitude: 109.2785, latitude: 34.3841, coverImage: 'https://picsum.photos/seed/temple/400/300', rating: 4.8, category: '历史古迹' },
    { type: 'spot', name: '洱海', description: '大理最美的高原湖泊，环湖骑行胜地', address: '云南省大理白族自治州大理市', longitude: 100.1853, latitude: 25.6896, coverImage: 'https://picsum.photos/seed/alpinelake/400/300', rating: 4.7, category: '自然风光' },
    { type: 'spot', name: '鼓浪屿', description: '厦门标志性景点，万国建筑博物馆', address: '福建省厦门市思明区鼓浪屿', longitude: 118.0660, latitude: 24.4493, coverImage: 'https://picsum.photos/seed/beach/400/300', rating: 4.6, category: '海岛风光' },
    { type: 'spot', name: '张家界国家森林公园', description: '阿凡达取景地，世界自然遗产', address: '湖南省张家界市武陵源区', longitude: 110.4793, latitude: 29.1174, coverImage: 'https://picsum.photos/seed/mountain/400/300', rating: 4.9, category: '自然风光' },
    { type: 'spot', name: '漓江', description: '桂林山水甲天下的精华所在', address: '广西壮族自治区桂林市', longitude: 110.2910, latitude: 25.2742, coverImage: 'https://picsum.photos/seed/river/400/300', rating: 4.8, category: '自然风光' },
    { type: 'spot', name: '黄山', description: '五岳归来不看山，黄山归来不看岳', address: '安徽省黄山市黄山区', longitude: 118.1694, latitude: 30.1333, coverImage: 'https://picsum.photos/seed/snowmtn/400/300', rating: 4.9, category: '自然风光' },
    { type: 'spot', name: '九寨沟', description: '人间仙境，五彩斑斓的海子和瀑布', address: '四川省阿坝藏族羌族自治州九寨沟县', longitude: 103.9166, latitude: 33.2600, coverImage: 'https://picsum.photos/seed/forest/400/300', rating: 4.9, category: '自然风光' },
    { type: 'food', name: '北京烤鸭', description: '正宗北京烤鸭，外酥里嫩，皮脆肉香', address: '北京市东城区前门大街', longitude: 116.3975, latitude: 39.8990, coverImage: 'https://picsum.photos/seed/food/400/300', rating: 4.8, category: '特色美食' },
    { type: 'food', name: '成都火锅', description: '麻辣鲜香的四川火锅，毛肚鸭肠必点', address: '四川省成都市锦江区春熙路', longitude: 104.0817, latitude: 30.6571, coverImage: 'https://picsum.photos/seed/dishes/400/300', rating: 4.9, category: '特色美食' },
    { type: 'food', name: '杭州西湖醋鱼', description: '杭帮菜代表，鲜嫩酸甜，回味无穷', address: '浙江省杭州市上城区河坊街', longitude: 120.1690, latitude: 30.2420, coverImage: 'https://picsum.photos/seed/seafood/400/300', rating: 4.6, category: '地方名菜' },
    { type: 'food', name: '西安肉夹馍', description: '陕西传统小吃，外酥里嫩的白吉馍', address: '陕西省西安市莲湖区回民街', longitude: 108.9455, latitude: 34.2612, coverImage: 'https://picsum.photos/seed/sandwich/400/300', rating: 4.7, category: '传统小吃' },
    { type: 'food', name: '厦门沙茶面', description: '闽南特色面食，浓郁的沙茶酱汤底', address: '福建省厦门市思明区中山路', longitude: 118.0819, latitude: 24.4534, coverImage: 'https://picsum.photos/seed/noodle/400/300', rating: 4.5, category: '地方小吃' },
    { type: 'food', name: '云南过桥米线', description: '滚烫的高汤配上各种鲜料，米线爽滑入味', address: '云南省昆明市五华区南屏街', longitude: 102.7123, latitude: 25.0289, coverImage: 'https://picsum.photos/seed/ricenoodle/400/300', rating: 4.7, category: '地方名吃' },
    { type: 'food', name: '长沙臭豆腐', description: '外焦里嫩，闻着臭吃着香', address: '湖南省长沙市天心区坡子街', longitude: 112.9724, latitude: 28.1918, coverImage: 'https://picsum.photos/seed/tofu/400/300', rating: 4.5, category: '特色小吃' },
    { type: 'food', name: '广州早茶', description: '粤式点心大全，虾饺叉烧包样样经典', address: '广东省广州市越秀区上下九步行街', longitude: 113.2532, latitude: 23.1291, coverImage: 'https://picsum.photos/seed/dimsum/400/300', rating: 4.8, category: '传统美食' }
  ]
  for (const r of recommendations) {
    await db.collection('recommendations').add({ data: r })
  }

  return {
    code: 200,
    message: '示例数据初始化完成',
    data: {
      users: users.length,
      diaries: diaries.length,
      comments: comments.length,
      likes: likes.length,
      plans: plans.length,
      spots: spots.length,
      recommendations: recommendations.length
    }
  }
}
