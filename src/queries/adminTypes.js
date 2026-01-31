import api from '../services/api';

export const getAdminTypes = (params) => api.get('/admin-type', { params }).then(res => res.results);

export const getFunctions = () => api.get('/function').then(res => res || res.results);

export const getPrivileges = (adminTypeId) => api.get(`/privileges?adminType=${adminTypeId}`).then(res => res.results);

export const createAdminType = (data) => api.post('/admin-type', data).then(res => res.results);

export const updateAdminType = (data) => api.patch('/admin-type/update', data).then(res => res.results);

export const deleteAdminType = (ids) => api.delete(`/admin-type/delete/${ids.join(',')}`).then(res => res.results);

export const togglePrivilege = (data) => api.post('/privilege/toggle', data).then(res => res.results);
