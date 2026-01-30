import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import { ThemeProvider } from "@mui/material";
import theme from "./theme.ts";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import ErrorBoundary from "./components/error-boundary";

// Configuración de QueryClient con defaults globales
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Reintentar 1 vez en caso de error (útil para errores de red temporales)
      retry: 1,
      // Los datos se consideran "frescos" por 5 minutos
      staleTime: 5 * 60 * 1000,
      // Los datos en caché se mantienen por 10 minutos
      gcTime: 10 * 60 * 1000,
      // No refetch automático al enfocar la ventana (evita requests innecesarios)
      refetchOnWindowFocus: false,
      // No refetch al reconectar (puedes cambiar a true si lo necesitas)
      refetchOnReconnect: true,
    },
    mutations: {
      // Las mutations no deben reintentar automáticamente
      retry: false,
    },
  },
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ErrorBoundary>
      <ThemeProvider theme={theme}>
        <QueryClientProvider client={queryClient}>
          <App />
          {/* React Query DevTools solo en desarrollo */}
          {import.meta.env.DEV && <ReactQueryDevtools initialIsOpen={false} />}
        </QueryClientProvider>
      </ThemeProvider>
    </ErrorBoundary>
  </StrictMode>
);
