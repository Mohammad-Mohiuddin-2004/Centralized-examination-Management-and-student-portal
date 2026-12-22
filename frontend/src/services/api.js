import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor: attach JWT token if present
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: handle 401 session expiration
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// --- AUTH API ---
export const authApi = {
  login: (username, password, role) => api.post('/auth/login', { username, password, role }),
  getMe: () => api.get('/auth/me'),
};

// --- STUDENTS API ---
export const studentsApi = {
  getAll: (params) => api.get('/students/', { params }),
  getById: (id) => api.get(`/students/${id}`),
  create: (data) => api.post('/students/', data),
  update: (id, data) => api.put(`/students/${id}`, data),
  delete: (id) => api.delete(`/students/${id}`),
  bulkUpload: (formData) => api.post('/students/bulk-upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
};

// --- BLOCKS & ROOMS API ---
export const blocksApi = {
  getBlocks: () => api.get('/blocks/'),
  createBlock: (data) => api.post('/blocks/', data),
  updateBlock: (id, data) => api.put(`/blocks/${id}`, data),
  deleteBlock: (id) => api.delete(`/blocks/${id}`),
  
  getRooms: (params) => api.get('/rooms/', { params }),
  createRoom: (data) => api.post('/rooms/', data),
  updateRoom: (id, data) => api.put(`/rooms/${id}`, data),
  deleteRoom: (id) => api.delete(`/rooms/${id}`),
};

// --- EXAMS & TIMETABLE API ---
export const examsApi = {
  getAll: (params) => api.get('/exams/', { params }),
  getById: (id) => api.get(`/exams/${id}`),
  getMyTimetable: () => api.get('/exams/my-timetable'),
  create: (data) => api.post('/exams/', data),
  update: (id, data) => api.put(`/exams/${id}`, data),
  delete: (id) => api.delete(`/exams/${id}`),
  bulkUpload: (formData) => api.post('/exams/bulk-upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
};

// --- SEAT ALLOTMENT API ---
export const allotmentsApi = {
  generate: (data) => api.post('/allotments/generate', data),
  getAll: (params) => api.get('/allotments/', { params }),
  getMyAllotment: () => api.get('/allotments/my-allotment'),
  manualChange: (data) => api.put('/allotments/manual-change', data),
  clear: (examId) => api.delete(`/allotments/clear/${examId}`),
  getRoomSheet: (examId, roomId) => api.get(`/allotments/room-sheet/${examId}/${roomId}`),
  getExportUrl: (examId, format = 'xlsx') => {
    let url = `${API_BASE_URL}/allotments/export?format=${format}`;
    if (examId) url += `&exam_id=${examId}`;
    return url;
  }
};

// --- ANALYTICS API ---
export const analyticsApi = {
  getOverview: () => api.get('/analytics/overview'),
};

export default api;
