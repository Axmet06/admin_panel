import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
});

// Add interceptor for auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    if (config.headers.set) {
      config.headers.set('Authorization', `Token ${token}`);
    } else {
      config.headers.Authorization = `Token ${token}`;
    }
  }
  return config;
});

// Add interceptor to handle 401 errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      // Only redirect if not already on login page
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  login: (credentials) => api.post('/auth/login/', credentials),
};

export const categoriesApi = {
  list: (page = 1) => api.get('/categories/', { params: { page } }),
  create: (data) => api.post('/categories/', data),
  update: (id, data) => api.put(`/categories/${id}/`, data),
  patch: (id, data) => api.patch(`/categories/${id}/`, data),
  delete: (id) => api.delete(`/categories/${id}/`),
  toggleActive: (id) => api.post(`/categories/${id}/toggle_active/`),
};

export const productsApi = {
  list: (page = 1) => api.get('/products/', { params: { page } }),
  create: (data) => api.post('/products/', data),
  update: (id, data) => api.put(`/products/${id}/`, data),
  patch: (id, data) => api.patch(`/products/${id}/`, data),
  delete: (id) => api.delete(`/products/${id}/`),
  toggleActive: (id) => api.post(`/products/${id}/toggle_active/`),
};

export const filtersApi = {
  list: (page = 1) => api.get('/filters/', { params: { page } }),
  create: (data) => api.post('/filters/', data),
  update: (id, data) => api.put(`/filters/${id}/`, data),
  delete: (id) => api.delete(`/filters/${id}/`),
};

export const filterValuesApi = {
  list: (page = 1) => api.get('/filter-values/', { params: { page } }),
  create: (data) => api.post('/filter-values/', data),
  update: (id, data) => api.put(`/filter-values/${id}/`, data),
  delete: (id) => api.delete(`/filter-values/${id}/`),
};

export const productPhotosApi = {
  list: (page = 1) => api.get('/product-photos/', { params: { page } }),
  create: (data) => api.post('/product-photos/', data), // multipart/form-data
  update: (id, data) => api.put(`/product-photos/${id}/`, data),
  delete: (id) => api.delete(`/product-photos/${id}/`),
  setMain: (id) => api.post(`/product-photos/${id}/set_main/`),
  reorder: (data) => api.post('/product-photos/reorder/', data),
};

export const productTabsApi = {
  list: (page = 1) => api.get('/product-tabs/', { params: { page } }),
  create: (data) => api.post('/product-tabs/', data),
  update: (id, data) => api.put(`/product-tabs/${id}/`, data),
  delete: (id) => api.delete(`/product-tabs/${id}/`),
  reorder: (data) => api.post('/product-tabs/reorder/', data),
};

export default api;
