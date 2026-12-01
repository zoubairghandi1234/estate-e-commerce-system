import { getDb, saveDb, withDelay } from './db';

const today = () => new Date().toISOString().slice(0, 10);

export const inquiryService = {
  async getForClient(clientId) {
    const items = getDb()
      .inquiries.filter((inquiry) => inquiry.clientId === clientId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return withDelay(items);
  },

  async getForOwner(ownerId) {
    const items = getDb()
      .inquiries.filter((inquiry) => inquiry.ownerId === ownerId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return withDelay(items);
  },

  async getAll() {
    const items = [...getDb().inquiries].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return withDelay(items);
  },

  async create(payload) {
    const db = getDb();
    const inquiry = {
      id: `i-${Date.now()}`,
      status: 'sent',
      createdAt: today(),
      reply: null,
      repliedAt: null,
      ...payload,
    };
    db.inquiries.unshift(inquiry);
    saveDb(db);
    return withDelay(inquiry);
  },

  async reply(id, message) {
    const db = getDb();
    const inquiry = db.inquiries.find((item) => item.id === id);
    if (!inquiry) throw new Error('Demande introuvable');
    inquiry.status = 'replied';
    inquiry.reply = message;
    inquiry.repliedAt = today();
    saveDb(db);
    return withDelay(inquiry);
  },

  async setStatus(id, status) {
    const db = getDb();
    const inquiry = db.inquiries.find((item) => item.id === id);
    if (!inquiry) throw new Error('Demande introuvable');
    inquiry.status = status;
    saveDb(db);
    return withDelay(inquiry);
  },

  async remove(id) {
    const db = getDb();
    db.inquiries = db.inquiries.filter((item) => item.id !== id);
    saveDb(db);
    return withDelay({ id });
  },
};
