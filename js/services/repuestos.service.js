import { peticion } from "./api.js";

const RUTA = "/repuestos";

export const listar = () => peticion(RUTA);                                                    // GET
export const obtener = (id) => peticion(`${RUTA}/${id}`);                                      // GET por id
export const crear = (datos) => peticion(RUTA, { method: "POST", body: datos, protegida: true });            // POST
export const reemplazar = (id, datos) => peticion(`${RUTA}/${id}`, { method: "PUT", body: datos, protegida: true });   // PUT
export const modificar = (id, cambios) => peticion(`${RUTA}/${id}`, { method: "PATCH", body: cambios, protegida: true }); // PATCH
export const eliminar = (id) => peticion(`${RUTA}/${id}`, { method: "DELETE", protegida: true });            // DELETE
