import api from './axios';

export const getMenuItems = (categorySlug) =>
  api.get('/menu', { params: categorySlug ? { category: categorySlug } : {} });

export const getMenuItemById = (id) => api.get(`/menu/${id}`);
