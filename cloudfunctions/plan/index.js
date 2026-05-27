const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async (event, context) => {
  const { action } = event
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID

  switch (action) {
    case 'list': return listPlans(openid, event)
    case 'detail': return getPlan(openid, event)
    case 'create': return createPlan(openid, event)
    case 'update': return updatePlan(openid, event)
    case 'delete': return deletePlan(openid, event)
    case 'addSpot': return addSpot(openid, event)
    case 'deleteSpot': return deleteSpot(openid, event)
    default: return { code: 400, message: '未知操作' }
  }
}

async function listPlans(openid, event) {
  const { page = 1, pageSize = 10 } = event
  const skip = (page - 1) * pageSize

  const { total } = await db.collection('travel_plans').where({ userOpenid: openid }).count()

  const { data: plans } = await db.collection('travel_plans')
    .where({ userOpenid: openid })
    .orderBy('createTime', 'desc')
    .skip(skip)
    .limit(Number(pageSize))
    .get()

  const plansWithSpotCount = await Promise.all(plans.map(async p => {
    const { total: spotCount } = await db.collection('spots').where({ planId: p._id }).count()
    return { ...p, planId: p._id, spotCount }
  }))

  return { code: 200, data: { list: plansWithSpotCount, total } }
}

async function getPlan(openid, event) {
  const { id } = event

  const { data: plan } = await db.collection('travel_plans').doc(id).get().catch(() => ({ data: null }))
  if (!plan || plan.userOpenid !== openid) {
    return { code: 404, message: '行程不存在' }
  }

  const { data: spots } = await db.collection('spots')
    .where({ planId: id })
    .orderBy('visitTime', 'asc')
    .get()

  return {
    code: 200,
    data: {
      ...plan,
      planId: plan._id,
      spots: spots.map(s => ({ ...s, spotId: s._id }))
    }
  }
}

async function createPlan(openid, event) {
  const { title, startTime, endTime, description, coverImage, spots } = event

  const res = await db.collection('travel_plans').add({
    data: {
      userOpenid: openid,
      title,
      startTime: startTime || '',
      endTime: endTime || '',
      description: description || '',
      coverImage: coverImage || '',
      createTime: db.serverDate()
    }
  })

  if (spots && spots.length > 0) {
    for (const s of spots) {
      await db.collection('spots').add({
        data: {
          planId: res._id,
          spotName: s.spotName,
          address: s.address || '',
          longitude: s.longitude || 0,
          latitude: s.latitude || 0,
          visitTime: s.visitTime || '',
          coverImage: s.coverImage || ''
        }
      })
    }
  }

  const { data: plan } = await db.collection('travel_plans').doc(res._id).get()
  const { data: planSpots } = await db.collection('spots').where({ planId: res._id }).get()

  return {
    code: 200,
    message: '创建成功',
    data: {
      ...plan,
      planId: plan._id,
      spots: planSpots.map(s => ({ ...s, spotId: s._id }))
    }
  }
}

async function updatePlan(openid, event) {
  const { id, title, startTime, endTime, description, coverImage } = event

  const { data: plan } = await db.collection('travel_plans').doc(id).get().catch(() => ({ data: null }))
  if (!plan || plan.userOpenid !== openid) {
    return { code: 404, message: '行程不存在或无权修改' }
  }

  await db.collection('travel_plans').doc(id).update({
    data: {
      title: title || plan.title,
      startTime: startTime || plan.startTime,
      endTime: endTime || plan.endTime,
      description: description !== undefined ? description : plan.description,
      coverImage: coverImage || plan.coverImage
    }
  })

  const { data: updated } = await db.collection('travel_plans').doc(id).get()
  return { code: 200, message: '更新成功', data: { ...updated, planId: updated._id } }
}

async function deletePlan(openid, event) {
  const { id } = event

  const { data: plan } = await db.collection('travel_plans').doc(id).get().catch(() => ({ data: null }))
  if (!plan || plan.userOpenid !== openid) {
    return { code: 404, message: '行程不存在或无权删除' }
  }

  await db.collection('spots').where({ planId: id }).remove()
  await db.collection('travel_plans').doc(id).remove()

  return { code: 200, message: '删除成功' }
}

async function addSpot(openid, event) {
  const { planId, spotName, address, longitude, latitude, visitTime, coverImage } = event

  const { data: plan } = await db.collection('travel_plans').doc(planId).get().catch(() => ({ data: null }))
  if (!plan || plan.userOpenid !== openid) {
    return { code: 404, message: '行程不存在' }
  }

  const res = await db.collection('spots').add({
    data: {
      planId,
      spotName,
      address: address || '',
      longitude: longitude || 0,
      latitude: latitude || 0,
      visitTime: visitTime || '',
      coverImage: coverImage || ''
    }
  })

  const { data: spot } = await db.collection('spots').doc(res._id).get()
  return { code: 200, message: '添加景点成功', data: { ...spot, spotId: spot._id } }
}

async function deleteSpot(openid, event) {
  const { planId, spotId } = event

  const { data: plan } = await db.collection('travel_plans').doc(planId).get().catch(() => ({ data: null }))
  if (!plan || plan.userOpenid !== openid) {
    return { code: 404, message: '行程不存在' }
  }

  await db.collection('spots').doc(spotId).remove()
  return { code: 200, message: '删除景点成功' }
}
