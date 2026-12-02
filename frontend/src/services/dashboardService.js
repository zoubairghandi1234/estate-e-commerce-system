import api from './api';

export const dashboardService = {
  async getClientOverview() {
    const { data } = await api.get('/dashboard/client');
    return data;
  },

  async getOwnerOverview() {
    const { data } = await api.get('/dashboard/owner');
    return data;
  },

  async getAdminOverview() {
    const { data } = await api.get('/dashboard/admin');
    return data;
  },
};
