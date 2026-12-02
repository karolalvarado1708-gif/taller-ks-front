import { leerSesion, borrarToken } from "../sesion.js";
import { CATEGORIAS, SIN_FOTO } from "../config.js";
import * as repuestosService from "../services/repuestos.service.js";
import {
  el, mostrarAlerta, ocultarAlerta, limpiarErrores, mostrarErrores, quitarErrorAlEscribir,
} from "./dom.js";

const sesion = leerSesion();

if (!sesion) {
  location.replace("index.html");
} else {
  iniciar();
}

function iniciar() {
  /* ---------- Referencias al DOM ---------- */
  const $ = (id) => document.getElementById(id);
  const vistaLista = $("vistaLista");
  const vistaForm = $("vistaForm");
  const formulario = $("repuestoForm");
  const listaAlerta = $("listaAlerta");
  const formAlerta = $("formAlerta");
  const btnGuardar = $("btnGuardar");

  /* ---------- Estado ---------- */
  let repuestos = [];
  let idEnEdicion = null;      // null = creando
  let repuestoAEliminar = null;

  /* ---------- Sesión ---------- */
  $("usuarioEmail").textContent = sesion.email;
  $("avatar").textContent = sesion.email.slice(0, 2).toUpperCase();

  function cerrarSesion() {
    borrarToken();
    location.replace("index.html");
  }
  $("btnSalir").addEventListener("click", cerrarSesion);
  $("btnSalirMenu").addEventListener("click", cerrarSesion);

  // Si la API responde 401 el token ya no sirve: se vuelve al login.
  function manejarError(error, caja) {
    if (error.status === 401) {
      borrarToken();
      location.replace("index.html?sesion=expirada");
      return;
    }
    mostrarAlerta(caja, error.message, "error");
  }

  /* ---------- Menú lateral (celular) ---------- */
  $("menuBtn").addEventListener("click", () => {
    const abierto = $("sidebar").classList.toggle("open");
    $("menuBtn").setAttribute("aria-expanded", abierto);
  });

  /* ---------- Categorías ---------- */
  for (const categoria of CATEGORIAS) {
    $("cat").append(new Option(categoria, categoria));
    $("categoria").append(new Option(categoria, categoria));
  }

  /* ---------- Cambio de vista ---------- */
  function mostrarVista(nombre) {
    const enLista = nombre === "lista";
    vistaLista.hidden = !enLista;
    vistaForm.hidden = enLista;
    $("navLista").classList.toggle("active", enLista);
    $("navNuevo").classList.toggle("active", !enLista && idEnEdicion === null);
    $("sidebar").classList.remove("open");
    window.scrollTo({ top: 0 });
  }

  /* =====================================================
     LISTA  (GET /repuestos)
     ===================================================== */
  const esStockBajo = (r) => r.stock < r.stock_minimo;

  async function cargarRepuestos() {
    try {
      repuestos = await repuestosService.listar();
      pintarTabla();
    } catch (error) {
      repuestos = [];
      pintarTabla();
      manejarError(error, listaAlerta);
    }
  }

  function filtrar() {
    const texto = $("q").value.trim().toLowerCase();
    const categoria = $("cat").value;
    const soloBajo = $("lowBtn").getAttribute("aria-pressed") === "true";

    return repuestos.filter((r) => {
      if (texto && ![r.nombre, r.sku, r.marca].some((t) => t.toLowerCase().includes(texto))) return false;
      if (categoria && r.categoria !== categoria) return false;
      if (soloBajo && !esStockBajo(r)) return false;
      return true;
    });
  }

  function crearCelda(titulo, contenido) {
    const celda = el("div");
    celda.append(el("span", "lbl", titulo), contenido);
    return celda;
  }

  function crearCeldaRepuesto(r) {
    const imagen = el("img", "thumb");
    imagen.src = r.foto || SIN_FOTO;
    imagen.alt = `${r.nombre} ${r.marca}`;
    imagen.width = 56;
    imagen.height = 56;
    imagen.loading = "lazy";
    imagen.addEventListener("error", () => { imagen.src = SIN_FOTO; }, { once: true });

    const textos = el("div");
    textos.append(
      el("div", "name", r.nombre),
      el("div", "sku", `${r.sku} · ${r.marca} · ${r.categoria}`),
      r.estado === "inactivo" ? el("span", "badge off", "Inactivo") : el("span", "badge", "Activo"),
    );

    const celda = el("div", "item");
    celda.append(imagen, textos);
    return celda;
  }

  function crearCeldaStock(r) {
    const bajo = esStockBajo(r);
    const celda = crearCelda("STOCK", `${r.stock} uds. `);
    celda.append(
      el("span", bajo ? "badge low" : "badge", bajo ? "Stock bajo" : "Disponible"),
      el("span", "min", `Mín. ${r.stock_minimo}`),
    );
    return celda;
  }

  function crearBoton(texto, accion, clase = "link") {
    const boton = el("button", clase, texto);
    boton.type = "button";
    boton.dataset.accion = accion;
    return boton;
  }

  function crearFila(r) {
    const fila = el("article", "tr");
    fila.dataset.id = r.id;

    const acciones = el("div", "acts");
    acciones.append(
      crearBoton("Editar", "editar"),
      crearBoton(r.estado === "activo" ? "Desactivar" : "Activar", "estado"),
      crearBoton("Eliminar", "eliminar", "link del"),
    );

    fila.append(
      crearCeldaRepuesto(r),
      crearCelda("COMPATIBILIDAD", document.createTextNode(r.compatibilidad)),
      crearCelda("PRECIO COP", el("b", "", `$ ${r.precio.toLocaleString("es-CO")}`)),
      crearCeldaStock(r),
      crearCelda("UBICACIÓN", document.createTextNode(r.ubicacion)),
      acciones,
    );
    return fila;
  }

  function pintarTabla() {
    for (const fila of document.querySelectorAll("#table .tr[data-id]")) fila.remove();

    const visibles = filtrar();
    for (const r of visibles) $("empty").before(crearFila(r));

    const unidades = repuestos.reduce((suma, r) => suma + r.stock, 0);
    const bajos = repuestos.filter(esStockBajo).length;

    $("empty").hidden = visibles.length > 0;
    $("count").textContent = `Mostrando ${visibles.length} de ${repuestos.length} repuestos`;
    $("stRef").textContent = repuestos.length;
    $("stUni").textContent = unidades;
    $("stLow").textContent = bajos;

    $("lowAlert").hidden = bajos === 0;
    $("lowAlert").textContent = `${bajos} ${bajos === 1 ? "repuesto está" : "repuestos están"} por debajo del stock mínimo.`;
  }

  $("q").addEventListener("input", pintarTabla);
  $("cat").addEventListener("change", pintarTabla);
  $("lowBtn").addEventListener("click", () => {
    const activo = $("lowBtn").getAttribute("aria-pressed") === "true";
    $("lowBtn").setAttribute("aria-pressed", !activo);
    pintarTabla();
  });

  /* =====================================================
     FORMULARIO  (POST /repuestos, PUT /repuestos/:id)
     ===================================================== */
  quitarErrorAlEscribir(formulario);

  const CAMPOS_TEXTO = [
    "sku", "nombre", "categoria", "marca", "compatibilidad",
    "stock", "stock_minimo", "ubicacion", "proveedor", "descripcion", "foto",
  ];

  function actualizarVistaPrevia() {
    $("preview").src = formulario.foto.value.trim() || SIN_FOTO;
  }
  $("preview").addEventListener("error", () => { $("preview").src = SIN_FOTO; });
  formulario.foto.addEventListener("input", actualizarVistaPrevia);

  function abrirFormulario(repuesto = null) {
    formulario.reset();
    limpiarErrores(formulario);
    ocultarAlerta(formAlerta);
    idEnEdicion = repuesto ? repuesto.id : null;

    if (repuesto) {
      for (const campo of CAMPOS_TEXTO) formulario[campo].value = repuesto[campo] ?? "";
      formulario.precio.value = repuesto.precio.toLocaleString("es-CO");
      formulario.estado.value = repuesto.estado;
      formulario.sku.readOnly = true;
      $("formKicker").textContent = `MODO EDICIÓN · ${repuesto.sku}`;
      $("formTitulo").textContent = "Editar repuesto";
      $("formSub").textContent = `Actualiza la información de ${repuesto.nombre}.`;
      btnGuardar.textContent = "Guardar cambios";
      $("migas").textContent = "Editar repuesto";
    } else {
      formulario.sku.readOnly = false;
      $("formKicker").textContent = "ALTA DE REPUESTO";
      $("formTitulo").textContent = "Registrar nuevo repuesto";
      $("formSub").textContent = "Completa la información para agregar una nueva referencia al inventario.";
      btnGuardar.textContent = "Guardar repuesto";
      $("migas").textContent = "Registrar nuevo repuesto";
    }

    actualizarVistaPrevia();
    mostrarVista("form");
    (repuesto ? formulario.nombre : formulario.sku).focus();
  }

  function volverALista(mensajeOk = "") {
    idEnEdicion = null;
    $("migas").textContent = "Repuestos guardados";
    mostrarVista("lista");
    if (mensajeOk) mostrarAlerta(listaAlerta, mensajeOk, "ok");
    else ocultarAlerta(listaAlerta);
  }

  // Convierte "38.000" en 38000. Un campo vacío no se envía (la API avisa que falta).
  function leerNumero(texto) {
    const limpio = texto.trim().replace(/\./g, "");
    return limpio === "" ? undefined : Number(limpio);
  }

  function leerFormulario() {
    return {
      sku: formulario.sku.value.trim(),
      nombre: formulario.nombre.value.trim(),
      categoria: formulario.categoria.value,
      marca: formulario.marca.value.trim(),
      compatibilidad: formulario.compatibilidad.value.trim(),
      precio: leerNumero(formulario.precio.value),
      stock: leerNumero(formulario.stock.value),
      stock_minimo: leerNumero(formulario.stock_minimo.value),
      ubicacion: formulario.ubicacion.value.trim(),
      proveedor: formulario.proveedor.value.trim(),
      descripcion: formulario.descripcion.value.trim(),
      estado: formulario.estado.value,
      foto: formulario.foto.value.trim(),
    };
  }

  formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    limpiarErrores(formulario);
    ocultarAlerta(formAlerta);
    btnGuardar.disabled = true;

    const datos = leerFormulario();
    const editando = idEnEdicion !== null;

    try {
      if (editando) await repuestosService.reemplazar(idEnEdicion, datos);   // PUT
      else await repuestosService.crear(datos);                              // POST

      volverALista(editando ? "Repuesto actualizado correctamente." : "Repuesto creado correctamente.");
      await cargarRepuestos();
    } catch (error) {
      if (error.status === 400) {
        // Un mensaje debajo de cada campo con error
        const sueltos = mostrarErrores(formulario, error.errores);
        mostrarAlerta(
          formAlerta,
          sueltos.join(" ") || "No se pudo guardar el repuesto. Corrige los campos señalados.",
          "error",
        );
        formAlerta.scrollIntoView({ behavior: "smooth", block: "center" });
      } else if (error.status === 404) {
        mostrarAlerta(formAlerta, "Ese repuesto ya no existe. Vuelve al inventario.", "error");
      } else {
        manejarError(error, formAlerta);
      }
    } finally {
      btnGuardar.disabled = false;
    }
  });

  $("btnNuevo").addEventListener("click", () => abrirFormulario());
  $("navNuevo").addEventListener("click", () => abrirFormulario());
  $("navLista").addEventListener("click", () => volverALista());
  $("btnVolver").addEventListener("click", () => volverALista());
  $("btnCancelar").addEventListener("click", () => volverALista());

  /* =====================================================
     ACCIONES DE LA TABLA
       Editar    -> GET /repuestos/:id
       Desactivar-> PATCH /repuestos/:id
       Eliminar  -> DELETE /repuestos/:id
     ===================================================== */
  $("table").addEventListener("click", async (evento) => {
    const boton = evento.target.closest("button[data-accion]");
    if (!boton) return;

    const id = Number(boton.closest(".tr").dataset.id);
    const repuesto = repuestos.find((r) => r.id === id);
    ocultarAlerta(listaAlerta);

    if (boton.dataset.accion === "editar") {
      try {
        abrirFormulario(await repuestosService.obtener(id));
      } catch (error) {
        if (error.status === 404) {
          mostrarAlerta(listaAlerta, "Ese repuesto ya no existe.", "error");
          await cargarRepuestos();
        } else {
          manejarError(error, listaAlerta);
        }
      }
    }

    if (boton.dataset.accion === "estado") {
      const nuevo = repuesto.estado === "activo" ? "inactivo" : "activo";
      try {
        await repuestosService.modificar(id, { estado: nuevo });
        await cargarRepuestos();
        mostrarAlerta(listaAlerta, `${repuesto.nombre} ahora está ${nuevo}.`, "ok");
      } catch (error) {
        manejarError(error, listaAlerta);
      }
    }

    if (boton.dataset.accion === "eliminar") {
      repuestoAEliminar = repuesto;
      const info = $("mInfo");
      info.replaceChildren(
        el("b", "", repuesto.nombre),
        el("br"),
        document.createTextNode(`${repuesto.sku} · ${repuesto.marca} · ${repuesto.categoria}`),
        el("br"),
        document.createTextNode(`${repuesto.stock} unidades · Mínimo ${repuesto.stock_minimo}`),
      );
      $("modal").classList.add("open");
      $("mCancel").focus();
    }
  });

  function cerrarModal() {
    $("modal").classList.remove("open");
    repuestoAEliminar = null;
  }

  $("mCancel").addEventListener("click", cerrarModal);
  $("modal").addEventListener("click", (evento) => {
    if (evento.target === $("modal")) cerrarModal();
  });
  document.addEventListener("keydown", (evento) => {
    if (evento.key === "Escape") {
      cerrarModal();
      $("sidebar").classList.remove("open");
    }
  });

  $("mOk").addEventListener("click", async () => {
    const objetivo = repuestoAEliminar;
    cerrarModal();
    try {
      await repuestosService.eliminar(objetivo.id);
      await cargarRepuestos();
      mostrarAlerta(listaAlerta, `"${objetivo.nombre}" se eliminó correctamente.`, "ok");
    } catch (error) {
      if (error.status === 404) {
        await cargarRepuestos();
        mostrarAlerta(listaAlerta, "Ese repuesto ya había sido eliminado.", "error");
      } else {
        manejarError(error, listaAlerta);
      }
    }
  });

  /* ---------- Arranque ---------- */
  cargarRepuestos();
}
