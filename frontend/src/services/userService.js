import api from './api';

const userService = {
  getAllUsers: (params) => {
    return api.get('/users', { params });
  },

  getUserById: (id) => {
    return api.get(`/users/${id}`);
  },

  updateUser: (id, userData) => {
    return api.put(`/users/${id}`, userData);
  },

  deleteUser: (id) => {
    return api.delete(`/users/${id}`);
  },

  getUserStats: (id) => {
    return api.get(`/users/${id}/stats`);
  }
};

export default userService;