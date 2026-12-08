import axios from 'axios';

const baseURL = process.env.EXPO_PUBLIC_URL_API;

if (!baseURL) {
  console.warn('Configura EXPO_PUBLIC_URL_API en el archivo .env');
}

const api = axios.create({
  baseURL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;