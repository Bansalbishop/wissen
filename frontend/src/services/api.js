import axios from 'axios';

const API = axios.create({
    baseURL: 'http://localhost:5000/api',
    withCredentials: true, // send httpOnly JWT cookie on every request
});

// Response interceptor – redirect to login on 401
API.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// ── Auth ──────────────────────────────────────────────
export const login = (data) => API.post('/auth/login', data);
export const register = (data) => API.post('/auth/signup', data);
export const logout = () => API.post('/auth/logout');
export const checkAuth = () => API.get('/auth/check');

// ── Bookings ──────────────────────────────────────────
export const bookSeat = (date) => API.post('/bookings', { date });
export const cancelBooking = (date) => API.post('/bookings/cancel', { date });
export const getAvailability = (date) => API.get(`/bookings/availability?date=${date}`);

export default API;
