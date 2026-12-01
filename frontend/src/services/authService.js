import { getDb, saveDb, withDelay } from './db';
import { readStored, writeStored, removeStored } from '../utils/storage';

const SESSION_KEY = 'session';

function publicUser(user) {
  if (!user) return null;
  const { password, ...rest } = user;
  return rest;
}

export const authService = {
  getSession() {
    const session = readStored(SESSION_KEY, null);
    if (!session) return null;
    const db = getDb();
    const user = db.users.find((item) => item.id === session.id);
    return user ? publicUser(user) : null;
  },

  async login(email, password) {
    await new Promise((resolve) => setTimeout(resolve, 420));
    const db = getDb();
    const user = db.users.find((item) => item.email.toLowerCase() === email.toLowerCase().trim());
    if (!user) {
      throw new Error('Aucun compte ne correspond à cette adresse email.');
    }
    if (user.password !== password) {
      throw new Error('Mot de passe incorrect. Utilisez le mot de passe de démonstration.');
    }
    if (user.status === 'suspended') {
      throw new Error('Ce compte est suspendu. Contactez l’administration.');
    }
    writeStored(SESSION_KEY, { id: user.id, role: user.role, loggedAt: Date.now() });
    return publicUser(user);
  },

  async register({ name, email, password, role, phone, city }) {
    await new Promise((resolve) => setTimeout(resolve, 480));
    const db = getDb();
    const exists = db.users.some((item) => item.email.toLowerCase() === email.toLowerCase().trim());
    if (exists) {
      throw new Error('Un compte existe déjà avec cette adresse email.');
    }
    const user = {
      id: `u-${Date.now()}`,
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      role: role === 'owner' ? 'owner' : 'client',
      phone: phone || '',
      city: city || 'Casablanca',
      avatar: role === 'owner' ? '/images/avatars/u47.jpg' : '/images/avatars/u44.jpg',
      verified: false,
      memberSince: String(new Date().getFullYear()),
      status: 'active',
      preferredCity: city || 'Casablanca',
      jobTitle: role === 'owner' ? 'Propriétaire' : 'Client',
    };
    db.users.push(user);
    saveDb(db);
    writeStored(SESSION_KEY, { id: user.id, role: user.role, loggedAt: Date.now() });
    return publicUser(user);
  },

  logout() {
    removeStored(SESSION_KEY);
  },

  async updateProfile(userId, patch) {
    const db = getDb();
    const index = db.users.findIndex((item) => item.id === userId);
    if (index === -1) throw new Error('Utilisateur introuvable');
    db.users[index] = { ...db.users[index], ...patch, name: patch.name ?? db.users[index].name };
    saveDb(db);
    return withDelay(publicUser(db.users[index]));
  },

  async changePassword(userId, currentPassword, nextPassword) {
    const db = getDb();
    const user = db.users.find((item) => item.id === userId);
    if (!user) throw new Error('Utilisateur introuvable');
    if (user.password !== currentPassword) throw new Error('Le mot de passe actuel est incorrect.');
    user.password = nextPassword;
    saveDb(db);
    return withDelay({ ok: true });
  },
};
