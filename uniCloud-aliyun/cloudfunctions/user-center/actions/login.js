
module.exports = {
    /**
     * 微信登录
     */
    async loginByWeixin(ctx, { code }) {
        if (!code) {
            return { code: -1, message: '缺少参数 code' }
        }

        // [IMPORTANT] 请在此处替换为您小程序的 AppSecret
        const APPID = 'wx57bdd59a7a3a3e9f'
        const SECRET = 'de106a6f68e226e62d2271ed0b655b18'
        const url = `https://api.weixin.qq.com/sns/jscode2session?appid=${APPID}&secret=${SECRET}&js_code=${code}&grant_type=authorization_code`

        const wxRes = await uniCloud.httpclient.request(url, {
            method: 'GET',
            dataType: 'json'
        })

        if (wxRes.data.errcode) {
            return {
                code: -1,
                message: '微信登录失败: ' + (wxRes.data.errmsg || wxRes.data.errcode)
            }
        }

        const { openid } = wxRes.data
        const db = uniCloud.database()
        const usersCollection = db.collection('uni-id-users')

        // 查找用户
        let userQuery = await usersCollection.where({
            'wx_openid.mp-weixin': openid
        }).get()

        let uid
        let isNewUser = false
        let userInfo = {}

        if (userQuery.data.length === 0) {
            // 新用户注册
            isNewUser = true
            const newUser = {
                wx_openid: { 'mp-weixin': openid },
                nickname: '用户' + openid.substr(-6),
                avatar: '',
                role: ['user'],
                register_date: Date.now(),
                last_login_date: Date.now()
            }
            const addRes = await usersCollection.add(newUser)
            uid = addRes.id
            userInfo = { ...newUser, _id: uid }
        } else {
            // 老用户登录
            uid = userQuery.data[0]._id
            userInfo = userQuery.data[0]
            await usersCollection.doc(uid).update({
                last_login_date: Date.now()
            })
        }

        // 生成 Token
        const token = Buffer.from(JSON.stringify({
            uid,
            openid,
            timestamp: Date.now()
        })).toString('base64')

        return {
            code: 0,
            message: isNewUser ? '注册成功' : '登录成功',
            data: {
                token,
                uid,
                isNewUser,
                userInfo: {
                    uid: userInfo._id,
                    nickname: userInfo.nickname,
                    avatar: userInfo.avatar,
                    role: userInfo.role
                }
            }
        }
    }
}
