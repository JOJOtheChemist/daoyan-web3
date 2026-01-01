const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const sourceDir = '/Users/yeya/Documents/HBuilderProjects/建骞活动报名前端参考/中关村创坛海报';
const targetDir = '/Users/yeya/Documents/HBuilderProjects/建骞-中关村创坛小程序版/static/activity-temp';
const outputJsFile = path.join(targetDir, 'activities_data.js');

// Ensure target directory exists
if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
}

// Clean target directory to avoid old files
const existingFiles = fs.readdirSync(targetDir);
existingFiles.forEach(file => {
    if (file !== 'activities_data.js') {
        fs.unlinkSync(path.join(targetDir, file));
    }
});

const activities = [];

// Read subdirectories
const folders = fs.readdirSync(sourceDir).filter(f => f.startsWith('activity_'));

console.log(`Found ${folders.length} activity folders.`);

folders.forEach(folder => {
    const activityId = folder.replace('activity_', '');
    const folderPath = path.join(sourceDir, folder);
    const infoPath = path.join(folderPath, 'info.json');

    let imagePath = null;
    const extensions = ['.png', '.jpg', '.jfif'];
    for (const ext of extensions) {
        const potentialPath = path.join(sourceDir, `${activityId} (1)${ext}`);
        if (fs.existsSync(potentialPath)) {
            imagePath = potentialPath;
            break;
        }
    }

    if (fs.existsSync(infoPath) && imagePath) {
        try {
            const info = JSON.parse(fs.readFileSync(infoPath, 'utf8'));
            const targetImageName = `${folder}_cover.jpg`;
            const targetImagePath = path.join(targetDir, targetImageName);

            // Compress/Convert using sips
            try {
                execSync(`sips -s format jpeg -Z 1200 -s formatOptions 75 "${imagePath}" --out "${targetImagePath}"`, { stdio: 'ignore' });
                const stats = fs.statSync(targetImagePath);
                const originalStats = fs.statSync(imagePath);
                console.log(`Processed ${folder}: ${info.event_title} (${(originalStats.size / 1024 / 1024).toFixed(1)}MB -> ${(stats.size / 1024).toFixed(0)}KB)`);
            } catch (sipsError) {
                console.warn(`Sips failed for ${folder}, falling back to direct copy: ${sipsError.message}`);
                fs.copyFileSync(imagePath, targetImagePath);
            }

            activities.push({
                folder: folder,
                title: info.event_title,
                time: info.event_time,
                address: info.event_address,
                guests: info.guests || [],
                local_image_path: `/static/activity-temp/${targetImageName}`
            });
        } catch (e) {
            console.error(`Error processing ${folder}:`, e.message);
        }
    } else {
        console.warn(`Skipping ${folder}: info.json or image missing`);
    }
});

const jsContent = `export const activitiesData = ${JSON.stringify(activities, null, 2)};`;
fs.writeFileSync(outputJsFile, jsContent);

console.log(`\nSuccess! Generated ${activities.length} activity records with compressed images.`);
