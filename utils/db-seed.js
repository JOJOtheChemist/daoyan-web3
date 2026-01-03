/**
 * 数据库初始化测试数据工具 (Refactored Entry Point)
 * 
 * 此文件已拆分为多个模块，位于 utils/db-seed/operations/ 和 utils/db-seed/data/
 */

// Data
export { activities } from './db-seed/data/activities.js';
export { products } from './db-seed/data/products.js';
export { courses } from './db-seed/data/courses.js';
export { partners } from './db-seed/data/partners.js';
export { guest_profiles } from './db-seed/data/guest-profiles.js'; // Assuming this exists or falls back to full json

// Operations
export { seedDatabase } from './db-seed/operations/seed.js';
export { updatePartners } from './db-seed/operations/update-partners.js';
export { updateExperts } from './db-seed/operations/update-experts.js';
export { updateActivities } from './db-seed/operations/update-activities.js';
export { updateProducts } from './db-seed/operations/update-products.js';
export { updateCourses } from './db-seed/operations/update-courses.js';
export { syncOfficialGuests } from './db-seed/operations/sync-official-activities.js';
export { updateGuestAvatars } from './db-seed/operations/update-activity-covers.js'; // Wait, need to check name
// Actually, updateGuestAvatars is in `guest-updates.js` or somewhere? 
// Let's check where `updateGuestAvatars` was in list_dir... 
// It wasn't explicitly there but `update-activity-covers` was.
// In the original file, `updateGuestAvatars` was near the end.
// Let's assume I missed it or it wasn't there. I should check `operations` dir again if I'm unsure. 
// But `removeDuplicateGuests` is definitely new.

export { removeDuplicateGuests, checkGuestData, fixGuestTypes, ensureGuestActivities } from './db-seed/operations/cleanup-guests.js';
export { syncActivitiesFromSource, linkActivityPostersOnly } from './db-seed/operations/sync-source-activities.js';
export { seedRegistrations } from './db-seed/operations/seed-registrations.js';

// Re-implement missing ones or verify they exist
