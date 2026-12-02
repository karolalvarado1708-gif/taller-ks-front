// Ayudas de DOM compartidas por las páginas.

export function el(etiqueta, clase = "", texto = "") {
  const nodo = document.createElement(etiqueta);
  if (clase) nodo.className = clase;
  if (texto !== "") nodo.textContent = texto;
  return nodo;
}

export function mostrarAlerta(caja, texto, tipo = "") {
  caja.className = `alert ${tipo}`.trim();
  caja.textContent = texto;
  caja.hidden = false;
}

export function ocultarAlerta(caja) {
  caja.hidden = true;
  caja.textContent = "";
}

// Quita todos los errores de campo de un formulario.
export function limpiarErrores(formulario) {
  for (const campo of formulario.querySelectorAll(".field.invalid")) {
    campo.classList.remove("invalid");
    campo.querySelector(".err").textContent = "";
    campo.querySelector("[name]")?.removeAttribute("aria-invalid");
  }
}

// Pone cada mensaje debajo de su campo (se busca por el atributo name).
// Devuelve los mensajes que no corresponden a ningún campo (por ejemplo _general).
export function mostrarErrores(formulario, errores) {
  const sueltos = [];
  let primero = null;

  for (const [nombre, mensaje] of Object.entries(errores)) {
    const entrada = formulario.querySelector(`[name="${nombre}"]`);
    const campo = entrada?.closest(".field");
    if (!campo) {
      sueltos.push(mensaje);
      continue;
    }
    campo.classList.add("invalid");
    campo.querySelector(".err").textContent = mensaje;
    entrada.setAttribute("aria-invalid", "true");
    primero ??= entrada;
  }

  if (primero && primero.type !== "radio") primero.focus();
  return sueltos;
}

// Al escribir en un campo se quita su error.
export function quitarErrorAlEscribir(formulario) {
  formulario.addEventListener("input", (evento) => {
    const campo = evento.target.closest(".field");
    if (campo?.classList.contains("invalid")) {
      campo.classList.remove("invalid");
      campo.querySelector(".err").textContent = "";
    }
  });
}
