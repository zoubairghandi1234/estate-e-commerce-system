import { getDb, saveDb, withDelay } from './db';

export const favoriteService = {
  async getIds(userId) {
    return withDelay(getDb().favorites[userId] || []);
  },

  async getAllForUser(userId) {
    const db = getDb();
    const ids = db.favorites[userId] || [];
    const items = db.properties.filter((property) => ids.includes(property.id));
    return withDelay(items);
  },

  async toggle(userId, propertyId) {
    const db = getDb();
    const current = db.favorites[userId] || [];
    const exists = current.includes(propertyId);
    db.favorites[userId] = exists
      ? current.filter((id) => id !== propertyId)
      : [...current, propertyId];
    saveDb(db);
    return withDelay({ favorited: !exists, ids: db.favorites[userId] });
  },

  async remove(userId, propertyId) {
    const db = getDb();
    db.favorites[userId] = (db.favorites[userId] || []).filter((id) => id !== propertyId);
    saveDb(db);
    return withDelay(db.favorites[userId]);
  },

  async count(userId) {
    return withDelay((getDb().favorites[userId] || []).length);
  },
};
