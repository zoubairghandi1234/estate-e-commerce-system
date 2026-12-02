import api from './api';

export const userService = {
  async list({ role } = {}) {
    const { data } = await api.get('/users/directory');
    return role ? data.filter((user) => user.role === role) : data;
  },

  async getById(id) {
    const users = await this.list();
    return users.find((user) => user.id === id) || null;
  },

  async setStatus(id, status) {
    const { data } = await api.patch(`/admin/users/${id}/status`, { status });
    return data;
  },

  async setRole(id, role) {
    const { data } = await api.patch(`/admin/users/${id}/role`, { role });
    return data;
  },

  async getStats() {
    const { data } = await api.get('/admin/owners');
    return data;
  },

  async getClientsWithActivity() {
    const { data } = await api.get('/admin/clients');
    return data;
  },
};
