import { getDb, saveDb, withDelay } from './db';

export const recentService = {
  async getIds(userId) {
    return withDelay(getDb().recentViews[userId] || []);
  },

  record(userId, propertyId) {
    if (!userId) return;
    const db = getDb();
    const current = db.recentViews[userId] || [];
    db.recentViews[userId] = [propertyId, ...current.filter((id) => id !== propertyId)].slice(0, 8);
    saveDb(db);
  },
};
