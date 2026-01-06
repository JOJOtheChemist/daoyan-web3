'use strict';
const db = uniCloud.database();
const dbCmd = db.command;

exports.main = async (event, context) => {
    const userData = event.userData;

    if (!userData) {
        return {
            errCode: 'PARAM_ERROR',
            errMsg: 'User data is required'
        }
    }

    // Identify user by openid
    const openid = userData.wx_openid && userData.wx_openid['mp-weixin'];
    if (!openid) {
        return {
            errCode: 'PARAM_ERROR',
            errMsg: 'wx_openid.mp-weixin is required'
        }
    }

    const collection = db.collection('uni-id-users');

    // Check if user exists
    const userRes = await collection.where({
        "wx_openid.mp-weixin": openid
    }).get();

    let res;
    if (userRes.data && userRes.data.length > 0) {
        // Update existing user
        const userId = userRes.data[0]._id;
        // Ensure 'student' is in role/type if needed, or just overwrite as requested
        // The user said "I need to change to student user info", so we update with the provided data.
        // We should probably merge or overwrite.
        // Let's overwrite fields but keep _id.
        delete userData._id; // Ensure we don't overwrite _id with a different one if matched by openid

        res = await collection.doc(userId).update(userData);
    } else {
        // Insert new user
        res = await collection.add(userData);
    }

    return {
        errCode: 0,
        errMsg: 'Success',
        result: res
    }
};
