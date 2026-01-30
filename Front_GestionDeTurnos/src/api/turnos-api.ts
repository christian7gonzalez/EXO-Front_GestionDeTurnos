import api from "./utils/axios";
import { Turno } from "../models/Turno";

export const getTurnos = async (): Promise<Turno[]> => {
  const response = await api.get("/turnos");
  return response.data;
};

export const crearTurno = async (turno: Turno) => {
  const response = await api.post("/turnos", turno);
  return response.data;
};
