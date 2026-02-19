import axios from 'axios';

const api = axios.create({
    timeout: 10000,
});

// Port mapping for microservices
export const SERVICES = {
    USER: 'http://localhost:8001',
    PRODUCT: 'http://localhost:8002',
    CART: 'http://localhost:8003',
    DELIVERY: 'http://localhost:8004',
};


// Add JWT token to requests if available
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor for error handling
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            // Potential redirect to login if not already there
        }
        return Promise.reject(error);
    }
);

export default api;
