const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()
const $ = db.command.aggregate

exports.main = async (event, context) => {
  const { action } = event
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID

  switch (action) {
    case 'list': return listComments(event)
    case 'add': return addComment(openid, event)
    case 'delete': return deleteComment(openid, event)
    default: return { code: 400, message: '未知操作' }
  }
}

async function listComments(event) {
  const { diaryId, page = 1, pageSize = 20 } = event
  const skip = (page - 1) * pageSize

  const { total } = await db.collection('comments').where({ diaryId }).count()

  const { list } = await db.collection('comments')
    .aggregate()
    .match({ diaryId })
    .sort({ createTime: -1 })
    .skip(skip)
    .limit(Number(pageSize))
    .lookup({
      from: 'users',
      localField: 'userOpenid',
      foreignField: 'openid',
      as: 'authorInfo'
    })
    .addFields({
      nickname: $.arrayElemAt(['$authorInfo.nickname', 0]),
      avatar: $.arrayElemAt(['$authorInfo.avatar', 0])
    })
    .project({ authorInfo: 0 })
    .end()

  return {
    code: 200,
    data: {
      list: list.map(c => ({ ...c, commentId: c._id })),
      total
    }
  }
}

async function addComment(openid, event) {
  const { diaryId, content } = event
  if (!content || !content.trim()) {
    return { code: 400, message: '评论内容不能为空' }
  }

  const { data: diaries } = await db.collection('diaries').doc(diaryId).get().catch(() => ({ data: null }))
  if (!diaries) {
    return { code: 404, message: '日记不存在' }
  }

  const res = await db.collection('comments').add({
    data: {
      diaryId,
      userOpenid: openid,
      content: content.trim(),
      createTime: db.serverDate()
    }
  })

  const { data: user } = await db.collection('users').where({ openid }).get()
  return {
    code: 200,
    message: '评论成功',
    data: {
      commentId: res._id,
      _id: res._id,
      diaryId,
      userOpenid: openid,
      content: content.trim(),
      nickname: user.length > 0 ? user[0].nickname : '未知用户',
      avatar: user.length > 0 ? user[0].avatar : ''
    }
  }
}

async function deleteComment(openid, event) {
  const { commentId } = event

  const { data: comment } = await db.collection('comments').doc(commentId).get().catch(() => ({ data: null }))
  if (!comment || comment.userOpenid !== openid) {
    return { code: 404, message: '评论不存在或无权删除' }
  }

  await db.collection('comments').doc(commentId).remove()
  return { code: 200, message: '删除成功' }
}
