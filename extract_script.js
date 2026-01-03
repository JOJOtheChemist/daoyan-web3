const fs = require('fs');
const path = require('path');

const sourceDir = '/Users/yeya/Documents/HBuilderProjects/建骞活动报名前端参考/中关村创坛海报';
const outputFile = '/Users/yeya/Documents/HBuilderProjects/建骞-中关村创坛小程序版/utils/db-seed/data/source-activity-map.js';

const result = [];

try {
    const dirs = fs.readdirSync(sourceDir);

    dirs.forEach(dir => {
        if (!dir.startsWith('activity_')) return;

        const infoPath = path.join(sourceDir, dir, 'info.json');
        if (fs.existsSync(infoPath)) {
            try {
                const content = fs.readFileSync(infoPath, 'utf-8');
                const data = JSON.parse(content);

                if (data.event_title) {
                    const guests = (data.guests || []).map(g => ({
                        name: g.name,
                        title: g.title
                    })).filter(g => g.name);

                    result.push({
                        dir: dir, // e.g. "activity_01"
                        title: data.event_title,
                        time: data.event_time,
                        address: data.event_address,
                        guests: guests
                    });
                }
            } catch (e) {
                console.error(`Error parsing ${infoPath}:`, e.message);
            }
        }
    });

    const fileContent = `export const sourceActivityMap = ${JSON.stringify(result, null, 4)};`;

    fs.writeFileSync(outputFile, fileContent);
    console.log(`Successfully generated map with ${result.length} activities to ${outputFile}`);

} catch (e) {
    console.error('Fatal Error:', e);
}
