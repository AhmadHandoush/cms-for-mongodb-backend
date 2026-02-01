import api from '../services/api';

export const getRooms = (params) => api.get('/rooms', { params }).then(res => res.results);

export const getRoom = (id) => api.get(`/rooms/${id}`).then(res => res.results || res);

export const createRoom = (formData) => api.post('/rooms', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
}).then(res => res);

export const updateRoom = (formData) => api.put('/rooms/update', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
}).then(res => res);

export const deleteRoom = (ids) => api.delete(`/rooms/delete/${ids.join(',')}`).then(res => res);
