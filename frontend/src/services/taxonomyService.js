import api from './api';

export const taxonomyService = {
  async getCategories() {
    const { data } = await api.get('/categories');
    return data;
  },

  async getCities() {
    const { data } = await api.get('/cities');
    return data;
  },

  async addCategory(payload) {
    const { data } = await api.post('/admin/categories', {
      label: payload.label,
      plural: payload.plural,
      icon: payload.icon,
      description: payload.description,
    });
    return data;
  },

  async removeCategory(id) {
    const { data } = await api.delete(`/admin/categories/${encodeURIComponent(id)}`);
    return { id, ...data };
  },

  async addCity(payload) {
    const { data } = await api.post('/admin/cities', {
      name: payload.name,
      region: payload.region,
      image: payload.image,
      districts: payload.districts,
    });
    return data;
  },

  async removeCity(id) {
    const { data } = await api.delete(`/admin/cities/${encodeURIComponent(id)}`);
    return { id, ...data };
  },
};
