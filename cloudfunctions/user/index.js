const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async (event, context) => {
  const { action } = event
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID

  switch (action) {
    case 'profile': return getProfile(openid)
    case 'update': return updateProfile(openid, event)
    case 'diaries': return getUserDiaries(openid)
    default: return { code: 400, message: '未知操作' }
  }
}

async function getProfile(openid) {
  const { data: users } = await db.collection('users').where({ openid }).get()
  if (users.length === 0) {
    return { code: 404, message: '用户不存在' }
  }

  const user = users[0]
  const { total: diaryCount } = await db.collection('diaries').where({ userOpenid: openid }).count()
  const { total: planCount } = await db.collection('travel_plans').where({ userOpenid: openid }).count()

  const { data: myDiaries } = await db.collection('diaries').where({ userOpenid: openid }).field({ _id: true }).get()
  const diaryIds = myDiaries.map(d => d._id)

  let likeReceived = 0
  if (diaryIds.length > 0) {
    const { total } = await db.collection('likes').where({
      diaryId: db.command.in(diaryIds)
    }).count()
    likeReceived = total
  }

  return {
    code: 200,
    data: {
      userId: user._id,
      openid: user.openid,
      nickname: user.nickname,
      avatar: user.avatar,
      phone: user.phone,
      diaryCount,
      planCount,
      likeReceived
    }
  }
}

async function updateProfile(openid, event) {
  const { nickname, avatar, phone } = event

  const { data: users } = await db.collection('users').where({ openid }).get()
  if (users.length === 0) {
    return { code: 404, message: '用户不存在' }
  }

  const user = users[0]
  await db.collection('users').doc(user._id).update({
    data: {
      nickname: nickname || user.nickname,
      avatar: avatar || user.avatar,
      phone: phone !== undefined ? phone : user.phone
    }
  })

  const { data: updated } = await db.collection('users').doc(user._id).get()
  return {
    code: 200,
    message: '更新成功',
    data: {
      userId: updated._id,
      openid: updated.openid,
      nickname: updated.nickname,
      avatar: updated.avatar,
      phone: updated.phone
    }
  }
}

async function getUserDiaries(openid) {
  const { data: diaries } = await db.collection('diaries')
    .where({ userOpenid: openid })
    .orderBy('createTime', 'desc')
    .get()

  const result = await Promise.all(diaries.map(async d => {
    const { total: likeCount } = await db.collection('likes').where({ diaryId: d._id }).count()
    const { total: commentCount } = await db.collection('comments').where({ diaryId: d._id }).count()
    return { ...d, diaryId: d._id, likeCount, commentCount }
  }))

  return { code: 200, data: result }
}
