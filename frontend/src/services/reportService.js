import { getDb, saveDb, withDelay } from './db';

export const reportService = {
  async list() {
    const db = getDb();
    const reports = db.reports.map((report) => {
      const property = db.properties.find((item) => item.id === report.propertyId);
      return { ...report, property };
    });
    return withDelay(reports.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
  },

  async setStatus(id, status) {
    const db = getDb();
    const report = db.reports.find((item) => item.id === id);
    if (!report) throw new Error('Signalement introuvable');
    report.status = status;
    if (status === 'resolved') report.resolvedAt = new Date().toISOString().slice(0, 10);
    saveDb(db);
    return withDelay(report);
  },

  async create(payload) {
    const db = getDb();
    const report = {
      id: `r-${Date.now()}`,
      status: 'open',
      createdAt: new Date().toISOString().slice(0, 10),
      ...payload,
    };
    db.reports.unshift(report);
    saveDb(db);
    return withDelay(report);
  },
};
