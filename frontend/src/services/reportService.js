import api from './api';

export const reportService = {
  async list() {
    const { data } = await api.get('/admin/reports');
    return data;
  },

  async setStatus(id, status) {
    const { data } = await api.put(`/admin/reports/${id}/status`, { status });
    return data;
  },

  async create(payload) {
    const { data } = await api.post('/reports', {
      propertyId: payload.propertyId,
      reason: payload.reason,
      details: payload.details || '',
    });
    return data;
  },
};
