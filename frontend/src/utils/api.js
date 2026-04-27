import axios from 'axios'

const api = axios.create({
  baseURL: 'http://localhost:8000',
  timeout: 10000,
})

export const fetchNotifications = (limit = 100, status = 'all') =>
  api.get(`/api/notifications?limit=${limit}&status=${status}`).then(r => r.data)

export const fetchStats = () =>
  api.get('/api/stats/summary').then(r => r.data)

export const fetchTimeline = () =>
  api.get('/api/stats/timeline').then(r => r.data)

export const fetchMode = () =>
  api.get('/api/context/mode').then(r => r.data)

export const setMode = (mode) =>
  api.post('/api/context/mode', { mode }).then(r => r.data)

export const resetMode = () =>
  api.delete('/api/context/mode').then(r => r.data)

export const submitFeedback = (id, action) =>
  api.post(`/api/notifications/${id}/feedback`, { action }).then(r => r.data)

export const fetchPreferences = () =>
  api.get('/api/preferences').then(r => r.data)

export const blacklistSource = (source) =>
  api.post(`/api/preferences/${source}/blacklist`).then(r => r.data)

export const unblacklistSource = (source) =>
  api.delete(`/api/preferences/${source}/blacklist`).then(r => r.data)

export const unblockSender = (sender) =>
  api.delete(`/api/preferences/senders/${encodeURIComponent(sender)}`).then(r => r.data)

export const resetPreferences = () =>
  api.post('/api/preferences/reset').then(r => r.data)

export const fetchAllModes = () =>
  api.get('/api/context/all-modes').then(r => r.data)

export default api
