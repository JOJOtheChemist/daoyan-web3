const fs = require('fs');
const path = require('path');

const srcDir = '/Users/yeya/Documents/HBuilderProjects/建骞活动报名前端参考/中关村创坛海报';
const outputDir = '/Users/yeya/Documents/HBuilderProjects/建骞-中关村创坛小程序版/static/activity-temp';
const outputFile = path.join(outputDir, 'official_activities.js');

if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
}

const activities = [];

for (let i = 1; i <= 47; i++) {
    const folderName = `activity_${i.toString().padStart(2, '0')}`;
    const jsonPath = path.join(srcDir, folderName, 'info.json');

    if (fs.existsSync(jsonPath)) {
        try {
            const rawData = fs.readFileSync(jsonPath, 'utf8');
            const data = JSON.parse(rawData);

            // Format to match target structure
            // {
            //   "price": 0,
            //   "currency": "CNY",
            //   "status": 1,
            //   "type": "offline",
            //   "title": "AIGC内容创作技巧、IP打造商业实战交流会",
            //   "description": "AIGC内容创作技巧、IP打造商业实战交流会",
            //   "cover_image": "https://mp-acf0fccd-b0c4-47f7-bc1b-a0497d3ffe6a.cdn.bspapp.com/activity-temp/activity_01_cover.jpg",
            //   "start_date": 1731686400000,
            //   "location": {
            //     "name": "北京·中关村创业大街·车库咖啡",
            //     "address": "北京·中关村创业大街·车库咖啡"
            //   },
            //   "speakers": [...], // Raw names/titles to be processed by the button logic
            //   "tags": ["Hot"],
            //   "created_at": Date.now(),
            //   "updated_at": Date.now(),
            //   "end_date": ...
            // }

            const activity = {
                title: data.event_title,
                description: data.event_title,
                cover_image: `https://mp-acf0fccd-b0c4-47f7-bc1b-a0497d3ffe6a.cdn.bspapp.com/activity-temp/activity_${i.toString().padStart(2, '0')}_cover.jpg`,
                raw_time: data.event_time, // To be parsed during seeding
                location: {
                    name: data.event_address || '北京·中关村创业大街·车库咖啡',
                    address: data.event_address || '北京·中关村创业大街·车库咖啡'
                },
                raw_guests: data.guests || [], // To be processed into speaker IDs
                tags: ["Hot"],
                price: 0,
                currency: "CNY",
                status: 1,
                type: "offline",
                folder: folderName
            };

            activities.push(activity);
        } catch (e) {
            console.error(`Error parsing ${jsonPath}:`, e);
        }
    } else {
        console.warn(`File not found: ${jsonPath}`);
    }
}

const content = `export const officialActivities = ${JSON.stringify(activities, null, 2)};`;
fs.writeFileSync(outputFile, content);
console.log(`Successfully aggregated ${activities.length} activities to ${outputFile}`);
