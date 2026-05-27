const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

function calcDistance(lat1, lon1, lat2, lon2) {
  const R = 6371
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLon = (lon2 - lon1) * Math.PI / 180
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

exports.main = async (event, context) => {
  const { action } = event

  switch (action) {
    case 'list': return listRecs(event)
    case 'spots': return getSpotRecs(event)
    case 'food': return getFoodRecs(event)
    default: return listRecs(event)
  }
}

async function listRecs(event) {
  const { latitude, longitude, type, limit = 20 } = event

  let query = db.collection('recommendations')
  if (type) {
    query = query.where({ type })
  }

  const { data: recs } = await query.limit(100).get()
  let result = recs

  if (latitude && longitude) {
    const lat = parseFloat(latitude)
    const lng = parseFloat(longitude)
    result = recs.map(r => ({
      ...r,
      recId: r._id,
      distance: calcDistance(lat, lng, r.latitude, r.longitude)
    }))
    result.sort((a, b) => a.distance - b.distance)
  } else {
    result = recs.map(r => ({ ...r, recId: r._id }))
  }

  return { code: 200, data: result.slice(0, Number(limit)) }
}

async function getSpotRecs(event) {
  return listRecs({ ...event, type: 'spot', limit: event.limit || 10 })
}

async function getFoodRecs(event) {
  return listRecs({ ...event, type: 'food', limit: event.limit || 10 })
}
