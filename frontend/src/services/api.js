import axios from 'axios';

const api = axios.create({
    baseURL: '/api', // Relative path for both dev proxy and prod
    // Headers removed to allow axios to set them automatically based on data/responseType
});

// Add a request interceptor to add the token if it exists
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export default api;
