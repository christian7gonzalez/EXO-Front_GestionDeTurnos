
import axios from "axios";
import { logger } from "./logger";

/**
 * Tipos de errores que puede devolver la API
 */
export interface ApiError {
  message: string;
  errors?: Array<{ message: string; field?: string }>;
  title?: string;
  status?: number;
}

/**
 * Estructura de error del BFF
 */
export interface BFFError {
  errorCode: string;
  message: string;
  errors?: Record<string, string[]>;
  traceId?: string;
  timestamp?: string;
  path?: string;
}

/**
 * Extrae un mensaje de error legible de una respuesta de error de la API
 * Maneja diferentes formatos de error que puede devolver el backend
 */
export function getApiErrorMessage(err: unknown): string {
  // Log del error recibido para debugging
  logger.error("Error recibido en getApiErrorMessage:", err);
  // Si es un error de Axios (debe ser lo primero que verificamos)
  if (axios.isAxiosError(err)) {
    const response = err.response;
    
    if (!response) {
      return err.message || "Error de conexión. Verifica tu internet.";
    }

    const data = response.data;
    console.log(data);

    // Error como objeto (estructura del BFF)
    if (typeof data === "object" && data !== null) {
      // Formato del BFF con errorCode
      if ((data as BFFError).errorCode) {
        const bffError = data as BFFError;
        
        // VALIDATION_ERROR: extraer el primer mensaje de errors
        if (bffError.errorCode === "VALIDATION_ERROR" && bffError.errors) {
          const firstField = Object.keys(bffError.errors)[0];
          const firstError = bffError.errors[firstField];
          if (Array.isArray(firstError) && firstError.length > 0) {
            return firstError[0];
          }
        }
        
        // RESOURCE_NOT_FOUND: usar el message del BFF
        if (bffError.errorCode === "RESOURCE_NOT_FOUND" && bffError.message) {
          return bffError.message;
        }
        
        // Otros errorCodes: usar el message si existe
        if (bffError.message) {
          return bffError.message;
        }
      }

      // Formato con errors (ModelState de .NET o similar) - sin errorCode
      if (data.errors && typeof data.errors === "object" && !Array.isArray(data.errors)) {
        const firstKey = Object.keys(data.errors)[0];
        const firstVal = (data.errors as any)[firstKey];
        if (Array.isArray(firstVal) && firstVal.length > 0) {
          return firstVal[0];
        }
        if (typeof firstVal === "string") {
          return firstVal;
        }
      }

      // Formato con title (ProblemDetails de .NET)
      if (data.title) {
        return data.title;
      }

      // Formato con message genérico
      if (data.message && typeof data.message === "string") {
        // Si el message es "Request failed with status code X", no lo usamos
        if (!data.message.includes("Request failed with status code")) {
          return data.message;
        }
      }
    }

    // Error como string
    if (typeof data === "string") {
      // Si es el mensaje genérico de Axios, no lo usamos
      if (data.includes("Request failed with status code")) {
        // Continuar con el manejo de status codes
      } else {
        return data;
      }
    }

    // Error como array de strings
    if (Array.isArray(data)) {
      return data.join(" | ");
    }

    // Errores de servidor (500, 503, etc.)
    if (response.status >= 500) {
      return "Ocurrió un error inesperado, por favor reintente más tarde. " + + response.data.error;
    }

    // Errores 400 sin formato reconocido
    if (response.status === 400) {
      return "Ocurrió un error inesperado, por favor reintente más tarde. " + + response.data.error;
    }

    // Errores 404
    if (response.status === 404) {
      return "Ocurrió un error inesperado, por favor reintente más tarde. " + + response.data.error;
    }

    // Fallback genérico para otros errores
    return "Error generico: " + response.data.error;
  }

  // Si es un Error estándar (después de verificar Axios)
  if (err instanceof Error) {
    // Si el mensaje es el genérico de Axios, no lo usamos
    if (err.message.includes("Request failed with status code")) {
      return "Ocurrió un error inesperado, por favor reintente más tarde.";
    }
    return err.message;
  }

  // Fallback genérico
  return "Ocurrió un error inesperado, por favor reintente más tarde.";
}

/**
 * Procesa un error y devuelve un Error estándar con mensaje legible
 */
export function procesarError(err: unknown): Error {
  const message = getApiErrorMessage(err);
  return new Error(message);
}



