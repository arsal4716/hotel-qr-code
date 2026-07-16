import api from "./axios";

export const AuthAPI = {
  login: (payload) => api.post("/auth/login", payload),
  me: () => api.get("/auth/me"),
  register: (payload) => api.post("/auth/register", payload),
};

export const CategoriesAPI = {
  list: () => api.get("/categories"),
  create: (formData) =>
    api.post("/categories", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  update: (id, formData) =>
    api.put(`/categories/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  remove: (id) => api.delete(`/categories/${id}`),
};

export const MenuAPI = {
  list: (params) => api.get("/menu", { params }),
  get: (id) => api.get(`/menu/${id}`),
  create: (formData) =>
    api.post("/menu", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  update: (id, formData) =>
    api.put(`/menu/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  remove: (id) => api.delete(`/menu/${id}`),
};

export const TablesAPI = {
  list: () => api.get("/tables"),
  create: (payload) => api.post("/tables", payload),
  update: (id, payload) => api.put(`/tables/${id}`, payload),
  remove: (id) => api.delete(`/tables/${id}`),
  qrcode: (id) => api.get(`/tables/${id}/qrcode`),
};

export const OrdersAPI = {
  list: (params) => api.get("/orders", { params }),
  get: (id) => api.get(`/orders/${id}`),
  updateStatus: (id, status) => api.patch(`/orders/${id}/status`, { status }),
  remove: (id) => api.delete(`/orders/${id}`),
};

export const DashboardAPI = {
  summary: () => api.get("/dashboard/summary"),
  analytics: () => api.get("/dashboard/analytics"),
};

export const OffersAPI = {
  list: () => api.get("/offers"),
  create: (formData) =>
    api.post("/offers", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  update: (id, formData) =>
    api.put(`/offers/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  remove: (id) => api.delete(`/offers/${id}`),
};

export const SlidersAPI = {
  list: () => api.get("/sliders"),
  create: (formData) =>
    api.post("/sliders", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  update: (id, formData) =>
    api.put(`/sliders/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  remove: (id) => api.delete(`/sliders/${id}`),
};

export const SettingsAPI = {
  get: () => api.get("/settings"),
  update: (payload) => api.put("/settings", payload),
};
