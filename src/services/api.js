import axios from "axios";
import { leerSesion, borrarSesion } from "../utils/sesion";


const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://54.144.155.111:3000/api/v1",
  timeout: 10000,
});

// Interceptor de petición: agrega el token JWT en cada llamada si hay sesión.
api.interceptors.request.use((config) => {
  const sesion = leerSesion();
  if (sesion?.token) {
    config.headers.Authorization = `Bearer ${sesion.token}`;
  }
  return config;
});


api.interceptors.response.use(
  (respuesta) => respuesta,
  (error) => {
    if (error.response?.status === 401 && leerSesion()) {
      borrarSesion();
      window.dispatchEvent(new Event("sesion-expirada"));
    }
    return Promise.reject(error);
  }
);

export default api;
