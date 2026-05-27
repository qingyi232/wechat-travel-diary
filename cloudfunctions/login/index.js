const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async (event, context) => {
  const { action } = event
  const wxContext = cloud.getWXContext()

  if (action === 'loginTest') {
    return loginTest(event)
  }
  return login(wxContext, event)
}

async function login(wxContext, event) {
  const openid = wxContext.OPENID
  const { nickName, avatarUrl } = event

  const { data } = await db.collection('users').where({ openid }).get()

  let user
  if (data.length === 0) {
    const res = await db.collection('users').add({
      data: {
        openid,
        nickname: nickName || '旅行者',
        avatar: avatarUrl || '',
        phone: '',
        createTime: db.serverDate()
      }
    })
    const result = await db.collection('users').doc(res._id).get()
    user = result.data
  } else {
    user = data[0]
    if (nickName || avatarUrl) {
      await db.collection('users').doc(user._id).update({
        data: {
          nickname: nickName || user.nickname,
          avatar: avatarUrl || user.avatar
        }
      })
      const result = await db.collection('users').doc(user._id).get()
      user = result.data
    }
  }

  return {
    code: 200,
    message: '登录成功',
    data: {
      openid,
      userInfo: {
        userId: user._id,
        openid: user.openid,
        nickname: user.nickname,
        avatar: user.avatar,
        phone: user.phone
      }
    }
  }
}

async function loginTest(event) {
  const { testId } = event
  const testOpenids = {
    1: 'wx_user001',
    2: 'wx_user002',
    3: 'wx_user003'
  }
  const openid = testOpenids[testId]
  if (!openid) {
    return { code: 404, message: '测试用户不存在' }
  }

  const { data } = await db.collection('users').where({ openid }).get()
  if (data.length === 0) {
    return { code: 404, message: '测试用户不存在，请先运行seed初始化数据' }
  }

  const user = data[0]
  return {
    code: 200,
    message: '测试登录成功',
    data: {
      openid,
      userInfo: {
        userId: user._id,
        openid: user.openid,
        nickname: user.nickname,
        avatar: user.avatar,
        phone: user.phone
      }
    }
  }
}
