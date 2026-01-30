import { getTurnos as getTurnosApi, crearTurno as crearTurnoApi } from "../api/turnos-api";
import { Turno } from "../models/Turno";

export const getTurnos = async (): Promise<Turno[]> => {
  const turnos = await getTurnosApi();

  // Ejemplo de regla de negocio: filtrar solo turnos pendientes
  return turnos.filter((t) => t.estado === "Pendiente");
};

export const crearTurno = async (turno: Turno) => {
  // Aquí podrías validar que la fecha no sea pasada
  if (new Date(turno.fechaTurno) < new Date()) {
    throw new Error("No se puede crear un turno en el pasado");
  }

  return await crearTurnoApi(turno);
};

export const getCountTurnosByAdmin = async (idUsuario?: string) => {
  // Stub: return some count
  return { total: 10, pendientes: 5 };
};

export default {
  getTurnos,
  crearTurno,
  getCountTurnosByAdmin,
};
