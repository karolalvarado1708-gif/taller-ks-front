// Guarda y borra el token. Es lo único que va en localStorage.
const CLAVE = "token";

export function guardarToken(token) {
  localStorage.setItem(CLAVE, token);
}

export function obtenerToken() {
  return localStorage.getItem(CLAVE);
}

export function borrarToken() {
  localStorage.removeItem(CLAVE);
}

// Lee los datos del token (id, email, rol, exp). Devuelve null si no hay
// token, si está dañado o si ya venció (en esos casos lo borra).
export function leerSesion() {
  const token = obtenerToken();
  if (!token) return null;

  try {
    const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const relleno = "=".repeat((4 - (base64.length % 4)) % 4);
    const payload = JSON.parse(atob(base64 + relleno));
    if (!payload.exp || payload.exp * 1000 <= Date.now()) {
      borrarToken();
      return null;
    }
    return payload;
  } catch {
    borrarToken();
    return null;
  }
}
