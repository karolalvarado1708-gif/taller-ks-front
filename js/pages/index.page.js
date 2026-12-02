import { guardarToken, leerSesion } from "../sesion.js";
import { registrar, iniciarSesion } from "../services/auth.service.js";
import {
  mostrarAlerta, ocultarAlerta, limpiarErrores, mostrarErrores, quitarErrorAlEscribir,
} from "./dom.js";

// Si ya hay sesión, se va directo al inventario.
if (leerSesion()) location.replace("app.html");

const alerta = document.querySelector("#alerta");
const vistaLogin = document.querySelector("#vistaLogin");
const vistaRegistro = document.querySelector("#vistaRegistro");
const formLogin = document.querySelector("#formLogin");
const formRegistro = document.querySelector("#formRegistro");

quitarErrorAlEscribir(formLogin);
quitarErrorAlEscribir(formRegistro);

function mostrarVista(nombre) {
  vistaLogin.hidden = nombre !== "login";
  vistaRegistro.hidden = nombre !== "registro";
  ocultarAlerta(alerta);
  limpiarErrores(formLogin);
  limpiarErrores(formRegistro);
}

if (new URLSearchParams(location.search).get("sesion") === "expirada") {
  mostrarAlerta(alerta, "Tu sesión venció. Inicia sesión de nuevo.", "error");
}

document.querySelector("#irRegistro").addEventListener("click", () => mostrarVista("registro"));
document.querySelector("#irLogin").addEventListener("click", () => mostrarVista("login"));

// Muestra los errores que devolvió la API: cada uno debajo de su campo.
function manejarError(error, formulario) {
  if (error.status === 400) {
    const sueltos = mostrarErrores(formulario, error.errores);
    mostrarAlerta(alerta, sueltos.join(" ") || "Revisa los campos señalados.", "error");
  } else {
    mostrarAlerta(alerta, error.message, "error");
  }
}

formLogin.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  limpiarErrores(formLogin);
  ocultarAlerta(alerta);

  const boton = formLogin.querySelector("button[type=submit]");
  boton.disabled = true;
  try {
    const { token } = await iniciarSesion(formLogin.email.value.trim(), formLogin.password.value);
    guardarToken(token);
    location.href = "app.html";
  } catch (error) {
    manejarError(error, formLogin);
  } finally {
    boton.disabled = false;
  }
});

formRegistro.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  limpiarErrores(formRegistro);
  ocultarAlerta(alerta);

  const email = formRegistro.email.value.trim();
  const password = formRegistro.password.value;

  // Esta es la única comprobación del front: la API no recibe la confirmación.
  if (password !== formRegistro.confirmar.value) {
    mostrarErrores(formRegistro, { confirmar: "Las contraseñas no coinciden." });
    return;
  }

  const boton = formRegistro.querySelector("button[type=submit]");
  boton.disabled = true;
  try {
    await registrar(email, password);
    formRegistro.reset();
    mostrarVista("login");
    formLogin.email.value = email;
    formLogin.password.focus();
    mostrarAlerta(alerta, "Cuenta creada. Ahora inicia sesión.", "ok");
  } catch (error) {
    manejarError(error, formRegistro);
  } finally {
    boton.disabled = false;
  }
});
