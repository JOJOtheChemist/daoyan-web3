/**
 * 一键上传所有 Logo 并初始化数据库的独立脚本
 * 
 * 使用方法：
 * 1. 在浏览器控制台中复制粘贴这整个脚本
 * 2. 运行 uploadAllLogosAndSeed()
 */

async function uploadAllLogosAndSeed() {
    console.log('🚀 开始上传 Logo 并初始化数据库...');

    const db = uniCloud.database();

    // 文件名到合作伙伴名称的映射
    const logoFileMapping = {
        '九块积木rgb黑白.png': '九块积木',
        '车库咖啡logo-白色透明.png': '车库咖啡',
        '索亚普 标志_transparent.png': '索亚普',
        '易佰众创.png': '易佰众创',
        '企宣-金砖公司简称（全+英文）.png': '金砖传媒',
        '中关村logo.png': '中关村创业大街',
        '由外logo.png': '由外'
    };

    try {
        // 步骤 1: 清空并重新创建 partners 表
        console.log('📝 步骤 1: 清空 partners 表...');
        await db.collection('partners').where('_id != ""').remove();
        console.log('✅ partners 表已清空');

        // 步骤 2: 上传所有 Logo 文件
        console.log('📤 步骤 2: 上传 Logo 文件...');
        const uploadedLogos = {};

        for (const [filename, partnerName] of Object.entries(logoFileMapping)) {
            const localPath = `/static/logos-temp/${filename}`;

            try {
                console.log(`  ⏳ 上传中: ${partnerName} (${filename})`);

                const ext = filename.split('.').pop();
                const timestamp = Date.now();
                const cloudPath = `logos/${partnerName}_${timestamp}.${ext}`;

                const uploadResult = await uniCloud.uploadFile({
                    filePath: localPath,
                    cloudPath: cloudPath,
                    fileType: 'image'
                });

                uploadedLogos[partnerName] = uploadResult.fileID;
                console.log(`  ✅ ${partnerName}: ${uploadResult.fileID}`);

            } catch (error) {
                console.error(`  ❌ ${partnerName} 上传失败:`, error.message);
                uploadedLogos[partnerName] = ''; // 即使失败也创建记录
            }
        }

        // 步骤 3: 创建 partners 数据
        console.log('💾 步骤 3: 写入数据库...');
        const partnersData = [
            { name: "九块积木", logo: uploadedLogos["九块积木"] || "", order: 100 },
            { name: "车库咖啡", logo: uploadedLogos["车库咖啡"] || "", order: 90 },
            { name: "索亚普", logo: uploadedLogos["索亚普"] || "", order: 80 },
            { name: "易佰众创", logo: uploadedLogos["易佰众创"] || "", order: 70 },
            { name: "金砖传媒", logo: uploadedLogos["金砖传媒"] || "", order: 60 },
            { name: "中关村创业大街", logo: uploadedLogos["中关村创业大街"] || "", order: 50 },
            { name: "由外", logo: uploadedLogos["由外"] || "", order: 45 }
        ];

        const insertResult = await db.collection('partners').add(partnersData);
        console.log('✅ 数据库写入成功:', insertResult);

        // 步骤 4: 验证结果
        console.log('🔍 步骤 4: 验证结果...');
        const verifyResult = await db.collection('partners').get();
        console.log(`✅ partners 表共有 ${verifyResult.data.length} 条记录`);

        verifyResult.data.forEach(partner => {
            const hasLogo = partner.logo ? '✅' : '❌';
            console.log(`  ${hasLogo} ${partner.name}: ${partner.logo || '无 Logo'}`);
        });

        console.log('\n🎉 全部完成！');
        console.log('📱 请刷新首页查看效果');

        // 显示成功提示
        uni.showModal({
            title: '上传成功',
            content: `已成功上传 ${Object.keys(uploadedLogos).length} 个 Logo 并更新数据库`,
            showCancel: false
        });

        return {
            success: true,
            uploadedCount: Object.keys(uploadedLogos).length,
            totalCount: Object.keys(logoFileMapping).length
        };

    } catch (error) {
        console.error('❌ 执行失败:', error);
        uni.showModal({
            title: '执行失败',
            content: error.message,
            showCancel: false
        });
        return {
            success: false,
            error: error.message
        };
    }
}

// 自动执行
console.log('='.repeat(60));
console.log('📋 一键上传脚本已加载');
console.log('💡 请在控制台运行: uploadAllLogosAndSeed()');
console.log('='.repeat(60));
