import api from './api'

export const occurrenceApi = {
  listNearby: ({ lat, lng, radius = 2000, category, status = 'ACTIVE' }) =>
    api.get('/occurrences', { params: { lat, lng, radius, category, status } }).then(r => r.data),

  getById: (id) =>
    api.get(`/occurrences/${id}`).then(r => r.data),

  create: (data) =>
    api.post('/occurrences', data).then(r => r.data),

  approve: (id) =>
    api.patch(`/occurrences/${id}/approve`).then(r => r.data),

  reject: (id) =>
    api.patch(`/occurrences/${id}/reject`).then(r => r.data),

  vote: (id, vote) =>
    api.post(`/occurrences/${id}/vote`, { vote }).then(r => r.data),
}

export const categoryApi = {
  list: () => api.get('/categories').then(r => r.data),
}

export const userApi = {
  myOccurrences: () => api.get('/users/me/occurrences').then(r => r.data),
  updateProfile: (data) => api.patch('/users/me', data).then(r => r.data),
}
