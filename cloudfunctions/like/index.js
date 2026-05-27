const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async (event, context) => {
  const { action } = event
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID

  switch (action) {
    case 'toggle': return toggleLike(openid, event)
    case 'status': return getLikeStatus(openid, event)
    default: return { code: 400, message: '未知操作' }
  }
}

async function toggleLike(openid, event) {
  const { diaryId } = event

  const { data: existing } = await db.collection('likes').where({
    diaryId,
    userOpenid: openid
  }).get()

  if (existing.length > 0) {
    await db.collection('likes').doc(existing[0]._id).remove()
    const { total } = await db.collection('likes').where({ diaryId }).count()
    return { code: 200, message: '取消点赞', data: { liked: false, likeCount: total } }
  } else {
    await db.collection('likes').add({
      data: {
        diaryId,
        userOpenid: openid,
        createTime: db.serverDate()
      }
    })
    const { total } = await db.collection('likes').where({ diaryId }).count()
    return { code: 200, message: '点赞成功', data: { liked: true, likeCount: total } }
  }
}

async function getLikeStatus(openid, event) {
  const { diaryId } = event

  const { data: existing } = await db.collection('likes').where({
    diaryId,
    userOpenid: openid
  }).get()

  const { total } = await db.collection('likes').where({ diaryId }).count()

  return {
    code: 200,
    data: { liked: existing.length > 0, likeCount: total }
  }
}
