import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

export const getCurrentUser = () => api.get('/api/auth/me');
export const signIn = (data) => api.post('/api/auth/login', data);
export const signUp = (data) => api.post('/api/auth/signup', data);
export const signOut = () => api.post('/api/auth/logout');

export const getEntries = () => api.get('/api/work-entries');
export const importGuestEntries = (entries) =>
  api.post('/api/work-entries/import', { entries });
export const createEntry = (data) => api.post('/api/work-entries', data);
export const updateEntry = (id, data) =>
  api.put(`/api/work-entries/${id}`, data);
export const deleteEntry = (id) => api.delete(`/api/work-entries/${id}`);