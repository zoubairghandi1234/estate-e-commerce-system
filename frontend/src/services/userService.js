import { getDb, saveDb, withDelay, clone } from './db';

function publicUser(user) {
  const { password, ...rest } = user;
  return rest;
}

export const userService = {
  async list({ role } = {}) {
    const users = getDb().users.filter((user) => (role ? user.role === role : true));
    return withDelay(users.map(publicUser));
  },

  async getById(id) {
    const user = getDb().users.find((item) => item.id === id);
    return withDelay(user ? publicUser(user) : null);
  },

  async setStatus(id, status) {
    const db = getDb();
    const user = db.users.find((item) => item.id === id);
    if (!user) throw new Error('Utilisateur introuvable');
    user.status = status;
    saveDb(db);
    return withDelay(publicUser(user));
  },

  async setRole(id, role) {
    const db = getDb();
    const user = db.users.find((item) => item.id === id);
    if (!user) throw new Error('Utilisateur introuvable');
    user.role = role;
    user.jobTitle = role === 'owner' ? 'Propriétaire' : role === 'admin' ? 'Administrateur' : 'Client';
    saveDb(db);
    return withDelay(publicUser(user));
  },

  getByIdSync(id) {
    const user = getDb().users.find((item) => item.id === id);
    return user ? publicUser(user) : null;
  },

  async getStats() {
    const db = getDb();
    const properties = db.properties;
    const owners = db.users.filter((user) => user.role === 'owner');
    return withDelay(
      owners.map((owner) => {
        const owned = properties.filter((property) => property.ownerId === owner.id);
        return {
          ...publicUser(owner),
          propertyCount: owned.length,
          publishedCount: owned.filter((property) => property.status === 'published').length,
          pendingCount: owned.filter((property) => property.status === 'pending').length,
        };
      }),
    );
  },

  async getClientsWithActivity() {
    const db = getDb();
    const clients = db.users.filter((user) => user.role === 'client');
    return withDelay(
      clients.map((client) => ({
        ...publicUser(client),
        inquiryCount: db.inquiries.filter((inquiry) => inquiry.clientId === client.id).length,
        visitCount: db.visits.filter((visit) => visit.clientId === client.id).length,
        favoriteCount: (db.favorites[client.id] || []).length,
      })),
    );
  },

  getUsersSync() {
    return clone(getDb().users.map(publicUser));
  },
};
