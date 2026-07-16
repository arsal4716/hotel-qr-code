import api from './axios';

export const getTables = () => api.get('/tables');

export const getTableByNumber = (tableNumber) =>
  api.get(`/tables/number/${tableNumber}`);
