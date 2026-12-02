import api from './api';

export const recentService = {
  async getIds() {
    const { data } = await api.get('/recent-views');
    return data;
  },

  record(_userId, propertyId) {
    api.post(`/recent-views/${propertyId}`).catch(() => {});
  },
};
