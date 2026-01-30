import axios from "axios";

// En desarrollo, usar el proxy de Vite para evitar CORS
// El proxy redirige /api a https://localhost:44393
// En producción, usar la URL del backend desde .env
const baseURL = import.meta.env.DEV 
  ? "/api" // ✅ Usa el proxy de Vite en desarrollo (evita CORS)
  : (import.meta.env.VITE_BACKEND_URL || "https://localhost:44393");

console.log("Base URL de la API:", baseURL);
console.log("Modo desarrollo:", import.meta.env.DEV);
console.log("VITE_BACKEND_URL:", import.meta.env.VITE_BACKEND_URL);

const api = axios.create({
  baseURL: baseURL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Interceptor para enviar token automáticamente
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Interceptor de respuesta para manejar errores
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expirado, limpiar y redirigir
      localStorage.removeItem("token");
      window.location.href = "/";
    }
    return Promise.reject(error);
  }
);

export default api;