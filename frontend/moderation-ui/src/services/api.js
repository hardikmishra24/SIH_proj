import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

export const postsApi = {
  getPosts: () => api.get('/posts').then(res => res.data),
  getPostById: (id) => api.get(`/posts/${id}`).then(res => res.data),
  createPost: (data) => api.post('/posts', data).then(res => res.data),
  likePost: (id) => api.post(`/posts/${id}/like`).then(res => res.data),
};

export const commentsApi = {
  getComments: (postId) => api.get(`/posts/${postId}/comments`).then(res => res.data),
  getHistory: (limit = 100) => api.get(`/comments/history?limit=${limit}`).then(res => res.data),
  clearHistory: () => api.delete('/comments/history').then(res => res.data),
  createComment: (data) => api.post('/comments', data).then(res => res.data),
};

export const moderationApi = {
  analyze: (data) => api.post('/moderation/analyze', data).then(res => res.data),
  getConfig: () => api.get('/moderation/config').then(res => res.data),
};

export const dashboardApi = {
  getSummary: () => api.get('/dashboard/summary').then(res => res.data),
  getIncidents: (limit = 50) => api.get(`/dashboard/incidents?limit=${limit}`).then(res => res.data),
  getUsersAtRisk: () => api.get('/dashboard/users-at-risk').then(res => res.data),
  getToxicityTrends: () => api.get('/dashboard/toxicity-trends').then(res => res.data),
};

export const usersApi = {
  getUsers: () => api.get('/users').then(res => res.data),
};

export const demoApi = {
  getScenarios: () => api.get('/demo/scenarios').then(res => res.data),
  resetData: () => api.post('/demo/reset').then(res => res.data),
};

export default api;
