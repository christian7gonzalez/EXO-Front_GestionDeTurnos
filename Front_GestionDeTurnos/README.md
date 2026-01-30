Front_GestionDeTurnos

Frontend para gestionar turnos y citas, hecho con React, TypeScript y Vite.
Permite manejar usuarios, calendarios, bloqueos y feriados, todo desde un dashboard responsive.

Descripción
Esta app te deja:
Loguearte y mantener sesión.

Navegar entre módulos desde un dashboard responsive.

Es ideal para mostrar un flujo completo de login → dashboard.
Proximamente se finalizar con el modulo de Turnos.

Tecnologías
React 18 - Framework principal
TypeScript - Tipado seguro
Vite - Dev server y build rápido
Material-UI (MUI) - Componentes UI bonitos y responsivos
Zustand - Manejo de estado global
TanStack Query - Para manejar queries API y cache
Axios - Cliente HTTP con token automático
React Router - Para rutas y navegación

Características Clave
Login/Logout con token JWT
Dashboard con módulos dinámicos
Navegación responsive (mobile/desktop)
Gestión de turnos y calendarios
Manejo centralizado de errores
Logging en consola para debugging
Proxy de desarrollo para evitar problemas de CORS

Autenticación
Token JWT guardado en localStorage
Axios agrega el token a cada request automáticamente
Si el token expira (401), se limpia y te redirige al login