import axios from 'axios';
export const api = axios.create({ baseURL: '/api' });
export const msg = e => e.response?.data?.message || 'Could not reach the server. Try again.';
