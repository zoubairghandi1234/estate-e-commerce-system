import api from './api';

export const inquiryService = {
  async getForClient() {
    const { data } = await api.get('/inquiries');
    return data;
  },

  async getForOwner() {
    const { data } = await api.get('/inquiries');
    return data;
  },

  async getAll() {
    const { data } = await api.get('/inquiries');
    return data;
  },

  async create(payload) {
    const { data } = await api.post('/inquiries', {
      propertyId: payload.propertyId,
      subject: payload.subject,
      message: payload.message,
    });
    return data;
  },

  async reply(id, message) {
    const { data } = await api.post(`/inquiries/${id}/reply`, { message });
    return data;
  },

  async setStatus(id, status) {
    const { data } = await api.put(`/inquiries/${id}/status`, { status });
    return data;
  },

  async remove(id) {
    const { data } = await api.put(`/inquiries/${id}/status`, { status: 'closed' });
    return { id, ...data };
  },
};
