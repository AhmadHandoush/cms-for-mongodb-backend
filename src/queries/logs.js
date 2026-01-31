import api from '../services/api';

export const getLogs = (params) => api.get('/user-log', { params }).then(res => res.results);
