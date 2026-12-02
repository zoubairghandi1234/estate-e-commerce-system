import api from './api';

export const visitService = {
  async getForClient() {
    const { data } = await api.get('/visits');
    return data;
  },

  async getForOwner() {
    const { data } = await api.get('/visits');
    return data;
  },

  async getAll() {
    const { data } = await api.get('/visits');
    return data;
  },

  async create(payload) {
    const { data } = await api.post('/visits', {
      propertyId: payload.propertyId,
      date: payload.date,
      time: payload.time,
      note: payload.note || '',
    });
    return data;
  },

  async setStatus(id, status) {
    const { data } = await api.put(`/visits/${id}/status`, { status });
    return data;
  },

  async remove(id) {
    const { data } = await api.put(`/visits/${id}/status`, { status: 'cancelled' });
    return { id, ...data };
  },
};
