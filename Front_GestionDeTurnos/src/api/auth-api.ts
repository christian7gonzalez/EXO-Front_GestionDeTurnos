import api from "./utils/axios";
import { LoginRequest, LoginResponse } from "../models/Auth";

export const loginApi = async (data: LoginRequest): Promise<LoginResponse> => {
  // En desarrollo: baseURL = "/api", ruta = "/v1/Usuario/Login" → "/api/v1/Usuario/Login"
  // El proxy redirige a https://localhost:44393/api/v1/Usuario/Login
  const response = await api.post("/v1/Usuario/Login", data);
  return response.data;
};
