import apiClient from './apiClient';

/* ---------------------------------- auth ---------------------------------- */
export const authApi = {
  login: (credentials) => apiClient.post('/auth/login', credentials).then((r) => r.data.data),
  me: () => apiClient.get('/auth/me').then((r) => r.data.data),
  changePassword: (payload) => apiClient.put('/auth/password', payload).then((r) => r.data),
  updateProfile: (payload) => apiClient.put('/auth/profile', payload).then((r) => r.data.data),
};

/* -------------------------------- projects -------------------------------- */
export const projectsApi = {
  list: (params) => apiClient.get('/projects', { params }).then((r) => r.data),
  getBySlug: (slug) => apiClient.get(`/projects/slug/${slug}`).then((r) => r.data.data),
  adminList: (params) => apiClient.get('/projects/admin', { params }).then((r) => r.data),
  adminGet: (id) => apiClient.get(`/projects/admin/${id}`).then((r) => r.data.data),
  create: (payload) => apiClient.post('/projects', payload).then((r) => r.data.data),
  update: (id, payload) => apiClient.put(`/projects/${id}`, payload).then((r) => r.data.data),
  remove: (id) => apiClient.delete(`/projects/${id}`).then((r) => r.data),
  toggleFeatured: (id, featured) =>
    apiClient.patch(`/projects/${id}/featured`, { featured }).then((r) => r.data.data),
};

/* -------------------------------- services -------------------------------- */
export const servicesApi = {
  list: (params) => apiClient.get('/services', { params }).then((r) => r.data.data),
  create: (payload) => apiClient.post('/services', payload).then((r) => r.data.data),
  update: (id, payload) => apiClient.put(`/services/${id}`, payload).then((r) => r.data.data),
  remove: (id) => apiClient.delete(`/services/${id}`).then((r) => r.data),
};

/* ------------------------------ testimonials ------------------------------ */
export const testimonialsApi = {
  list: (params) => apiClient.get('/testimonials', { params }).then((r) => r.data),
  create: (payload) => apiClient.post('/testimonials', payload).then((r) => r.data.data),
  update: (id, payload) => apiClient.put(`/testimonials/${id}`, payload).then((r) => r.data.data),
  remove: (id) => apiClient.delete(`/testimonials/${id}`).then((r) => r.data),
};

/* -------------------------------- enquiries ------------------------------- */
export const enquiriesApi = {
  create: (payload) => apiClient.post('/enquiries', payload).then((r) => r.data),
  list: (params) => apiClient.get('/enquiries', { params }).then((r) => r.data),
  update: (id, payload) => apiClient.put(`/enquiries/${id}`, payload).then((r) => r.data.data),
  remove: (id) => apiClient.delete(`/enquiries/${id}`).then((r) => r.data),
};

/* -------------------------------- categories ------------------------------ */
export const categoriesApi = {
  list: () => apiClient.get('/categories').then((r) => r.data.data),
  create: (payload) => apiClient.post('/categories', payload).then((r) => r.data.data),
  update: (id, payload) => apiClient.put(`/categories/${id}`, payload).then((r) => r.data.data),
  remove: (id) => apiClient.delete(`/categories/${id}`).then((r) => r.data),
};

/* --------------------------------- settings ------------------------------- */
export const settingsApi = {
  get: () => apiClient.get('/settings').then((r) => r.data.data),
  update: (payload) => apiClient.put('/settings', payload).then((r) => r.data.data),
};

/* ---------------------------------- uploads ------------------------------- */
export const uploadsApi = {
  uploadImages: (files, onProgress) => {
    const formData = new FormData();
    Array.from(files).forEach((file) => formData.append('images', file));
    return apiClient
      .post('/uploads', formData, {
        onUploadProgress: (event) => {
          if (onProgress && event.total) {
            onProgress(Math.round((event.loaded * 100) / event.total));
          }
        },
      })
      .then((r) => r.data.data);
  },
};

/* -------------------------------- dashboard ------------------------------- */
export const dashboardApi = {
  stats: () => apiClient.get('/admin/stats').then((r) => r.data.data),
};
