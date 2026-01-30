export type LoginRequest = {
  email: string;
  password: string;
};

export type LoginResponse = {
  idUsuario: string;
  nombre: string;
  apellido: string;
  email: string;
  token: string;
};

