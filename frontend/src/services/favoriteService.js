import api from './api';

async function ids() {
  const { data } = await api.get('/favorites');
  return data.ids;
}

export const favoriteService = {
  async getIds() {
    const { data } = await api.get('/favorites');
    return data.ids;
  },

  async getAllForUser() {
    const { data } = await api.get('/favorites');
    return data.items;
  },

  async toggle(_userId, propertyId) {
    const current = await ids();
    if (current.includes(propertyId)) {
      const { data } = await api.delete(`/favorites/${propertyId}`);
      return data;
    }
    const { data } = await api.post(`/favorites/${propertyId}`);
    return data;
  },

  async remove(_userId, propertyId) {
    const { data } = await api.delete(`/favorites/${propertyId}`);
    return data.ids;
  },

  async count() {
    return (await ids()).length;
  },
};
