import api from './api';

export const settingsService = {
  async get() {
    const { data } = await api.get('/settings');
    return data;
  },
  async update(patch) {
    const { data } = await api.put('/admin/settings', patch);
    return data;
  },
};
