import api from './api';

// Thin wrappers over FastAPI endpoints. All responses are JSON.

export const auth = {
  me: () => api.get('/api/auth/me').then(r => r.data),
};

export const dashboard = {
  overview: () => api.get('/api/analytics/overview').then(r => r.data),
  cashFlow: () => api.get('/api/analytics/cash-flow').then(r => r.data),
  expenses: () => api.get('/api/analytics/expenses').then(r => r.data),
};

export const transactions = {
  list: (params) => api.get('/api/transactions', { params }).then(r => r.data),
  get: (id) => api.get(`/api/transactions/${id}`).then(r => r.data),
  create: (body) => api.post('/api/transactions', body).then(r => r.data),
  update: (id, body) => api.put(`/api/transactions/${id}`, body).then(r => r.data),
  remove: (id) => api.delete(`/api/transactions/${id}`),
  categories: () => api.get('/api/transactions/categories').then(r => r.data),
  exportUrl: (params) => `/api/transactions/export/csv?${new URLSearchParams(params)}`,
};

export const importsApi = {
  upload: (file) => {
    const fd = new FormData();
    fd.append('file', file);
    return api.post('/api/imports/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } }).then(r => r.data);
  },
  list: () => api.get('/api/imports').then(r => r.data),
  preview: (id) => api.get(`/api/imports/${id}/preview`).then(r => r.data),
  confirm: (id, body) => api.post(`/api/imports/${id}/confirm`, body).then(r => r.data),
};

export const receivables = {
  list: () => api.get('/api/receivables').then(r => r.data),
  create: (body) => api.post('/api/receivables', body).then(r => r.data),
  refresh: (id) => api.put(`/api/receivables/${id}`).then(r => r.data),
  recordPayment: (body) => api.post('/api/payments', body).then(r => r.data),
};

export const customers = {
  list: (search) => api.get('/api/customers', { params: { search } }).then(r => r.data),
  create: (body) => api.post('/api/customers', body).then(r => r.data),
};

export const payables = {
  list: () => api.get('/api/payables').then(r => r.data),
  create: (body) => api.post('/api/payables', body).then(r => r.data),
  update: (id, body) => api.put(`/api/payables/${id}`, body).then(r => r.data),
  pay: (id, body) => api.post(`/api/payables/${id}/pay`, { ...body, payable_id: id }).then(r => r.data),
};

export const suppliers = {
  list: (search) => api.get('/api/suppliers', { params: { search } }).then(r => r.data),
  create: (body) => api.post('/api/suppliers', body).then(r => r.data),
};

export const forecast = {
  train: (horizon_months = 3) => api.post('/api/forecast/train', { horizon_months }).then(r => r.data),
  get: () => api.get('/api/forecast').then(r => r.data),
  metrics: () => api.get('/api/forecast/metrics').then(r => r.data),
};

export const workingCapital = {
  get: () => api.get('/api/working-capital').then(r => r.data),
  adjust: (body) => api.post('/api/working-capital/adjustments', body).then(r => r.data),
};

export const health = {
  get: () => api.get('/api/financial-health').then(r => r.data),
  calculate: (body) => api.post('/api/financial-health/calculate', body || {}).then(r => r.data),
};

export const insightsApi = {
  list: () => api.get('/api/insights').then(r => r.data),
  generate: () => api.post('/api/insights/generate').then(r => r.data),
};

export const anomaliesApi = {
  list: () => api.get('/api/anomalies').then(r => r.data),
  detect: () => api.post('/api/anomalies/detect').then(r => r.data),
  review: (id, review_status) => api.put(`/api/anomalies/${id}/review?review_status=${review_status}`).then(r => r.data),
};

export const notificationsApi = {
  list: () => api.get('/api/notifications').then(r => r.data),
  unreadCount: () => api.get('/api/notifications/unread-count').then(r => r.data),
  markRead: (id) => api.post(`/api/notifications/${id}/read`).then(r => r.data),
  markAllRead: () => api.post('/api/notifications/read-all').then(r => r.data),
};

export const reportsApi = {
  list: () => api.get('/api/reports').then(r => r.data),
  exportUrl: (type, format, params = {}) =>
    `/api/reports/export?type=${type}&format=${format}&${new URLSearchParams(params)}`,
  powerbiUrl: '/api/reports/powerbi',
};

export const businessApi = {
  get: () => api.get('/api/businesses/me').then(r => r.data),
  update: (body) => api.put('/api/businesses/me', body).then(r => r.data),
};
