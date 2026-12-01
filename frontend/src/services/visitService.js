import { getDb, saveDb, withDelay } from './db';

const today = () => new Date().toISOString().slice(0, 10);

export const visitService = {
  async getForClient(clientId) {
    const items = getDb()
      .visits.filter((visit) => visit.clientId === clientId)
      .sort((a, b) => new Date(`${b.date}T${b.time}`) - new Date(`${a.date}T${a.time}`));
    return withDelay(items);
  },

  async getForOwner(ownerId) {
    const items = getDb()
      .visits.filter((visit) => visit.ownerId === ownerId)
      .sort((a, b) => new Date(`${b.date}T${b.time}`) - new Date(`${a.date}T${a.time}`));
    return withDelay(items);
  },

  async getAll() {
    const items = [...getDb().visits].sort(
      (a, b) => new Date(`${b.date}T${b.time}`) - new Date(`${a.date}T${a.time}`),
    );
    return withDelay(items);
  },

  async create(payload) {
    const db = getDb();
    const visit = {
      id: `v-${Date.now()}`,
      status: 'pending',
      createdAt: today(),
      ...payload,
    };
    db.visits.unshift(visit);
    saveDb(db);
    return withDelay(visit);
  },

  async setStatus(id, status) {
    const db = getDb();
    const visit = db.visits.find((item) => item.id === id);
    if (!visit) throw new Error('Demande de visite introuvable');
    visit.status = status;
    saveDb(db);
    return withDelay(visit);
  },

  async remove(id) {
    const db = getDb();
    db.visits = db.visits.filter((item) => item.id !== id);
    saveDb(db);
    return withDelay({ id });
  },
};
