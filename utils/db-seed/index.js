/**
 * 数据库初始化工具 - 主入口
 * 
 * 重构后的模块化结构:
 * - data/ 存放所有数据
 * - operations/ 存放所有操作函数
 */

// 导出所有数据
export { activities } from './data/activities.js';
export { guest_profiles } from './data/guest-profiles.js';
export { partners } from './data/partners.js';
export { products } from './data/products.js';
export { courses } from './data/courses.js';

// 导出所有操作函数
export { seedDatabase } from './operations/seed.js';
export { updatePartners } from './operations/update-partners.js';
export { updateExperts } from './operations/update-experts.js';
export { updateActivities } from './operations/update-activities.js';
export { updateProducts } from './operations/update-products.js';
export { updateCourses } from './operations/update-courses.js';
export { uploadLogoFile, updatePartnersLogos, getAllPartners } from './operations/update-partners-logos.js';
export { batchUploadLogosFromTemp } from './operations/batch-upload-logos.js';
export { updateGuestsFromReference } from './operations/update-guests-from-reference.js';
export { updateActivityCovers } from './operations/update-activity-covers.js';
export { syncOfficialActivities } from './operations/sync-official-activities.js';


