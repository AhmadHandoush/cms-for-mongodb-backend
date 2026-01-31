import api from '../services/api';

export const getAdmins = (params) => api.get('/admins', { params }).then(res => res.results);

export const createAdmin = (formData) => api.post('/admins', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
}).then(res => res.results);

export const updateAdmin = (formData) => api.patch('/admins/update', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
}).then(res => res.results);

export const deleteAdmin = (ids) => api.delete(`/admins/delete/${ids.join(',')}`).then(res => res.results);
