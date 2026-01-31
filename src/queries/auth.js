import api from '../services/api';

export const loginAdmin = (data) => api.post('/auth/authenticate', data).then(res => res.results);
