import api from './api';

const dashboardService = {
  getDashboardStats: () => {
    return api.get('/dashboard/stats');
  }
};

export default dashboardService;
