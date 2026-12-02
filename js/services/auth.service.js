import { peticion } from "./api.js";

export function registrar(email, password) {
  return peticion("/registro", { method: "POST", body: { email, password } });
}

// Devuelve { token }
export function iniciarSesion(email, password) {
  return peticion("/login", { method: "POST", body: { email, password } });
}
