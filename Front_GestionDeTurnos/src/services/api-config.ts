// src/lib/services/api-config.ts
import axios, { type AxiosInstance, type AxiosResponse } from "axios";
import { useGlobalStore } from "../stores/global";
import { procesarError } from "../api/utils/error-handler";
import { logger } from "../api/utils/logger";

const BASE_URL = import.meta.env.VITE_BACKEND_URL;

// Crear instancia de axios con configuración base
const axiosInstance: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 30000, // 30 segundos
  headers: {
    "Content-Type": "application/json",
  },
});

/**
 * Obtiene los headers de autenticación desde el store
 */
const getAuthHeaders = (): Record<string, string> => {
  try {
    const { user } = useGlobalStore.getState();
    if (user?.token) {
      return { Authorization: `Bearer ${user.token}` };
    }
  } catch (error) {
    logger.warn("Error al obtener token del store:", error);
  }
  return {};
};

// Interceptor de request: agrega token automáticamente
axiosInstance.interceptors.request.use(
  (config) => {
    const authHeaders = getAuthHeaders();
    if (authHeaders.Authorization) {
      config.headers.Authorization = authHeaders.Authorization;
    }
    
    // Log en desarrollo
    if (import.meta.env.DEV) {
      logger.debug("Request:", {
        method: config.method?.toUpperCase(),
        url: config.url,
        params: config.params,
      });
    }
    
    return config;
  },
  (error) => {
    logger.error("Error en request interceptor:", error);
    return Promise.reject(error);
  }
);

// Interceptor de response: maneja errores globalmente
axiosInstance.interceptors.response.use(
  (response: AxiosResponse) => {
    // Log en desarrollo
    if (import.meta.env.DEV) {
      logger.debug("Response:", {
        status: response.status,
        url: response.config.url,
      });
    }
    return response;
  },
  async (error) => {
    // Manejo de errores HTTP
    if (axios.isAxiosError(error)) {
      const status = error.response?.status;
      
      // 401: No autorizado - token expirado o inválido
      if (status === 401) {
        logger.warn("Token expirado o inválido. Redirigiendo a login...");
        // Limpiar estado y redirigir a login
        try {
          const { resetCargaDatosState } = useGlobalStore.getState();
          resetCargaDatosState();
        } catch {}
        
        // Solo redirigir si no estamos ya en login
        if (window.location.pathname !== "/" && window.location.pathname !== "/registro") {
          window.location.href = "/";
        }
      }
      
      // 403: Prohibido
      if (status === 403) {
        logger.warn("Acceso prohibido");
      }
      
      // 500: Error del servidor
      if (status === 500) {
        logger.error("Error del servidor:", error.response?.data);
      }
    }
    
    return Promise.reject(error);
  }
);

/**
 * API wrapper con métodos HTTP
 * Todos los métodos procesan errores automáticamente
 */
const api = {
  get: async <T = any>(url: string, params: Record<string, any> = {}, headers: Record<string, string> = {}): Promise<T> => {
    try {
      const response = await axiosInstance.get<T>(url, {
        params,
        headers,
      });
      return response.data;
    } catch (err) {
      throw procesarError(err);
    }
  },

  post: async <T = any>(url: string, data: any = {}, headers: Record<string, string> = {}, config: { params?: Record<string, any> } = {}): Promise<T> => {
    try {
      const response = await axiosInstance.post<T>(url, data, {
        headers,
        params: config.params,
      });
      return response.data;
    } catch (err) {
      // No procesar el error aquí, dejarlo como error de Axios para que el componente pueda acceder a response.data
      throw err;
    }
  },

  put: async <T = any>(url: string, data: any = {}, headers: Record<string, string> = {}): Promise<T> => {
    try {
      const response = await axiosInstance.put<T>(url, data, {
        headers,
      });
      return response.data;
    } catch (err) {
      // No procesar el error aquí, dejarlo como error de Axios para que el componente pueda acceder a response.data
      throw err;
    }
  },

  delete: async <T = any>(url: string, params: Record<string, any> = {}, headers: Record<string, string> = {}): Promise<T> => {
    try {
      const response = await axiosInstance.delete<T>(url, {
        params,
        headers,
      });
      return response.data;
    } catch (err) {
      throw procesarError(err);
    }
  },
};

export default api;
export { axiosInstance };
