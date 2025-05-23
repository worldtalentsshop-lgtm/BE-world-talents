import api from './api';

const authService = {
  login: (email, password) => {
    return api.post('/auth/login', { email, password });
  },

  register: (userData) => {
    return api.post('/auth/register', userData);
  },

  logout: () => {
    return api.post('/auth/logout');
  },

  getMe: () => {
    return api.get('/auth/me').catch(error => {
      // If the request fails, remove the token
      if (error.response?.status === 401) {
        localStorage.removeItem('token');
      }
      throw error;
    });
  },

  forgotPassword: (email) => {
    return api.post('/auth/forgot-password', { email });
  },

  resetPassword: (token, password) => {
    return api.post(`/auth/reset-password/${token}`, { password });
  },

  verifyEmail: (token) => {
    return api.get(`/auth/verify-email/${token}`);
  },

  changePassword: (currentPassword, newPassword) => {
    return api.put('/auth/change-password', { currentPassword, newPassword });
  },

  refreshToken: (token) => {
    return api.post('/auth/refresh-token', { token });
  },
};

export default authService;
