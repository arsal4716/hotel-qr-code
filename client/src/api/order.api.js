import api from './axios';

export const createOrder = (payload) => api.post('/orders', payload);

export const getOrderById = (id) => api.get(`/orders/${id}`);

export const getActiveOrderForTable = (tableNumber) =>
  api.get(`/orders/table/${tableNumber}/active`);
