import { getDb, saveDb, withDelay } from './db';

export const settingsService = {
  async get() {
    return withDelay(getDb().settings);
  },
  async update(patch) {
    const db = getDb();
    db.settings = { ...db.settings, ...patch };
    saveDb(db);
    return withDelay(db.settings);
  },
};
