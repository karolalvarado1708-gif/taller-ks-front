// Función común para todos los fetch de los servicios.
import { API_URL } from "../config.js";
import { obtenerToken } from "../sesion.js";

export class ApiError extends Error {
  constructor(mensaje, status, errores = {}) {
    super(mensaje);
    this.status = status;
    this.errores = errores; // { campo: mensaje } cuando la API responde 400
  }
}

export async function peticion(ruta, { method = "GET", body, protegida = false } = {}) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (protegida) headers.Authorization = `Bearer ${obtenerToken()}`;

  let respuesta;
  try {
    respuesta = await fetch(`${API_URL}${ruta}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError("No se pudo conectar con la API. Verifica que esté encendida.", 0);
  }

  if (respuesta.status === 204) return null;

  const datos = await respuesta.json().catch(() => ({}));

  if (!respuesta.ok) {
    throw new ApiError(datos.error ?? `Error ${respuesta.status}`, respuesta.status, datos.errores ?? {});
  }
  return datos;
}
