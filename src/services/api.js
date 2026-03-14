import axios from 'axios';

let API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';
if (!API_BASE_URL.endsWith('/api')) {
  API_BASE_URL = API_BASE_URL.replace(/\/$/, '') + '/api';
}

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('adminToken');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (err) => Promise.reject(err)
);

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('adminToken');
      localStorage.removeItem('adminUser');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export const adminAPI = {
  login: async (email, password) => {
    const { data } = await api.post('/admin/login', { email, password });
    return data;
  },

  getStats: async (period = 'monthly') => {
    const { data } = await api.get('/admin/stats', { params: { period } });
    return data;
  },

  listUsers: async (params = {}) => {
    const { data } = await api.get('/admin/users', { params });
    return data;
  },

  blockUser: async (userId) => {
    const { data } = await api.put(`/admin/users/${userId}/block`);
    return data;
  },

  unblockUser: async (userId) => {
    const { data } = await api.put(`/admin/users/${userId}/unblock`);
    return data;
  },

  getInactiveUsers: async (params = {}) => {
    const { data } = await api.get('/admin/users/inactive', { params });
    return data;
  },

  getBlockedUsers: async (params = {}) => {
    const { data } = await api.get('/admin/users/blocked', { params });
    return data;
  },
};

export default api;
