import api, { clearTokens, getAccessToken, getRefreshToken, setTokens } from './api';

export const authService = {
  async getSession() {
    if (!getAccessToken() && !getRefreshToken()) return null;
    try {
      const { data } = await api.get('/auth/me');
      return data;
    } catch {
      clearTokens();
      return null;
    }
  },

  async login(email, password) {
    const { data } = await api.post('/auth/login', { email, password });
    setTokens({ accessToken: data.accessToken, refreshToken: data.refreshToken });
    return data.user;
  },

  async register(payload) {
    const { data } = await api.post('/auth/register', {
      name: payload.name,
      email: payload.email,
      password: payload.password,
      phone: payload.phone,
      city: payload.city,
      role: payload.role === 'owner' ? 'owner' : 'client',
    });
    setTokens({ accessToken: data.accessToken, refreshToken: data.refreshToken });
    return data.user;
  },

  async logout() {
    const refreshToken = getRefreshToken();
    try {
      await api.post('/auth/logout', { refreshToken });
    } catch {
      // The local session is cleared even if the server is unreachable.
    } finally {
      clearTokens();
    }
  },

  async updateProfile(_userId, patch) {
    const { data } = await api.put('/auth/me', {
      name: patch.name,
      email: patch.email,
      phone: patch.phone,
      city: patch.city,
      preferredCity: patch.preferredCity,
      bio: patch.bio,
    });
    return data;
  },

  async changePassword(_userId, currentPassword, nextPassword) {
    const { data } = await api.post('/auth/change-password', { currentPassword, nextPassword });
    return data;
  },
};
