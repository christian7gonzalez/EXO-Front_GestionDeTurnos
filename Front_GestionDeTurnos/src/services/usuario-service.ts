import { loginApi } from "../api/auth-api";

export const login = async (email: string, password: string) => {
  // Aquí podrías agregar validaciones de front
  if (!email || !password) {
    throw new Error("Email y contraseña son obligatorios");
  }

  const response = await loginApi({ email, password });

  // Guardar token en localStorage
  localStorage.setItem("token", response.token);
  console.log("Token guardado:", response.token);

  return response.token;
};

export const logout = () => {
  localStorage.removeItem("token");
};

export default login;
