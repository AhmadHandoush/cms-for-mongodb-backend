import api from '../services/api';

export const getCountries = (params) => api.get('/countries', { params }).then(res => res.results);

export const createCountry = (formData) => api.post('/countries', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
}).then(res => res.results);

export const updateCountry = (formData) => api.patch('/countries/update', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
}).then(res => res.results);

export const deleteCountry = (ids) => api.delete(`/countries/delete/${ids.join(',')}`).then(res => res.results);
