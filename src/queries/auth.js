import api from '../services/api';

export const loginAdmin = (data) => api.post('/auth/authenticate', data).then(res => res.results);
export const logout = () => api.post('/auth/logout').then(res => res.results);
