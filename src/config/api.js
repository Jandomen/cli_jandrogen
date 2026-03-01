const axios = require('axios');

const API_BASE_URL = process.env.API_URL || 'https://jandrogen-backend.onrender.com';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json'
  }
});

api.interceptors.response.use(
  response => response,
  error => {
    if (error.response) {
      const { status, data } = error.response;
      if (status === 401) throw new Error('🔒 Token de autenticación inválido o expirado. Haz login nuevamente.');
      if (status === 403) throw new Error('⛔ No tienes permisos para realizar esta acción.');
      if (status === 404) throw new Error('❌ Recurso no encontrado.');
      if (status === 500) throw new Error('💥 Error del servidor. Intenta más tarde.');
      throw new Error(data?.message || `Error ${status}: ${JSON.stringify(data)}`);
    }
    if (error.code === 'ECONNABORTED') throw new Error('⏱️ La solicitud tardó demasiado. Verifica tu conexión.');
    if (error.code === 'ENOTFOUND') throw new Error('🌐 No se pudo conectar al servidor. Verifica la URL.');
    throw new Error('❌ Error de conexión: ' + error.message);
  }
);

let authToken = null;

const setAuthToken = (token) => {
  authToken = token;
  if (token) {
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common['Authorization'];
  }
};

const getAuthToken = () => authToken;

module.exports = { api, setAuthToken, getAuthToken, API_BASE_URL };
