const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()
const _ = db.command
const $ = db.command.aggregate

exports.main = async (event, context) => {
  const { action } = event
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID

  switch (action) {
    case 'list': return listDiaries(event)
    case 'detail': return getDiary(event)
    case 'create': return createDiary(openid, event)
    case 'update': return updateDiary(openid, event)
    case 'delete': return deleteDiary(openid, event)
    default: return { code: 400, message: '未知操作' }
  }
}

async function listDiaries(event) {
  const { page = 1, pageSize = 10, userId } = event
  const skip = (page - 1) * pageSize

  let matchCondition = {}
  if (userId) {
    matchCondition.userOpenid = userId
  }

  const { total } = await db.collection('diaries').where(matchCondition).count()

  const { list } = await db.collection('diaries')
    .aggregate()
    .match(matchCondition)
    .sort({ createTime: -1 })
    .skip(skip)
    .limit(Number(pageSize))
    .lookup({
      from: 'users',
      localField: 'userOpenid',
      foreignField: 'openid',
      as: 'authorInfo'
    })
    .lookup({
      from: 'likes',
      localField: '_id',
      foreignField: 'diaryId',
      as: 'likeList'
    })
    .lookup({
      from: 'comments',
      localField: '_id',
      foreignField: 'diaryId',
      as: 'commentList'
    })
    .addFields({
      nickname: $.arrayElemAt(['$authorInfo.nickname', 0]),
      avatar: $.arrayElemAt(['$authorInfo.avatar', 0]),
      likeCount: $.size('$likeList'),
      commentCount: $.size('$commentList')
    })
    .project({
      authorInfo: 0,
      likeList: 0,
      commentList: 0
    })
    .end()

  return {
    code: 200,
    data: {
      list: list.map(d => ({ ...d, diaryId: d._id })),
      total,
      page: Number(page),
      pageSize: Number(pageSize)
    }
  }
}

async function getDiary(event) {
  const { id } = event

  const { data: diary } = await db.collection('diaries').doc(id).get()
  if (!diary) {
    return { code: 404, message: '日记不存在' }
  }

  const { data: author } = await db.collection('users').where({ openid: diary.userOpenid }).get()
  const { total: likeCount } = await db.collection('likes').where({ diaryId: id }).count()
  const { total: commentCount } = await db.collection('comments').where({ diaryId: id }).count()

  return {
    code: 200,
    data: {
      ...diary,
      diaryId: diary._id,
      nickname: author.length > 0 ? author[0].nickname : '未知用户',
      avatar: author.length > 0 ? author[0].avatar : '',
      likeCount,
      commentCount
    }
  }
}

async function createDiary(openid, event) {
  const { title, content, location, longitude, latitude, coverImage, mediaList } = event

  const res = await db.collection('diaries').add({
    data: {
      userOpenid: openid,
      title,
      content: content || '',
      location: location || '',
      longitude: longitude || 0,
      latitude: latitude || 0,
      coverImage: coverImage || '',
      media: (mediaList || []).map(m => ({
        fileUrl: m.fileUrl,
        fileType: m.fileType || 'image'
      })),
      createTime: db.serverDate()
    }
  })

  const { data: diary } = await db.collection('diaries').doc(res._id).get()
  return {
    code: 200,
    message: '发布成功',
    data: { ...diary, diaryId: diary._id }
  }
}

async function updateDiary(openid, event) {
  const { id, title, content, location, longitude, latitude, coverImage, mediaList } = event

  const { data: diary } = await db.collection('diaries').doc(id).get()
  if (!diary || diary.userOpenid !== openid) {
    return { code: 404, message: '日记不存在或无权修改' }
  }

  const updateData = {
    title: title || diary.title,
    content: content !== undefined ? content : diary.content,
    location: location || diary.location,
    longitude: longitude !== undefined ? longitude : diary.longitude,
    latitude: latitude !== undefined ? latitude : diary.latitude,
    coverImage: coverImage || diary.coverImage
  }
  if (mediaList) {
    updateData.media = mediaList.map(m => ({
      fileUrl: m.fileUrl,
      fileType: m.fileType || 'image'
    }))
  }

  await db.collection('diaries').doc(id).update({ data: updateData })

  const { data: updated } = await db.collection('diaries').doc(id).get()
  return {
    code: 200,
    message: '更新成功',
    data: { ...updated, diaryId: updated._id }
  }
}

async function deleteDiary(openid, event) {
  const { id } = event

  const { data: diary } = await db.collection('diaries').doc(id).get()
  if (!diary || diary.userOpenid !== openid) {
    return { code: 404, message: '日记不存在或无权删除' }
  }

  await db.collection('comments').where({ diaryId: id }).remove()
  await db.collection('likes').where({ diaryId: id }).remove()
  await db.collection('diaries').doc(id).remove()

  return { code: 200, message: '删除成功' }
}
