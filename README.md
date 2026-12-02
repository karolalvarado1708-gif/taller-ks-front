# Taller KS · Página (front-end)

Página en HTML, CSS y JavaScript que consume la API del Taller KS con `fetch`.
`localStorage` solo guarda el token.

## Cómo abrirla

1. Enciende la API (repositorio `taller-api`) en http://localhost:3000.
2. Sirve esta carpeta en el puerto 5500, por ejemplo con la extensión **Live Server** de VS Code
   o con `python -m http.server 5500` dentro de la carpeta.
3. Abre http://localhost:5500 (o http://127.0.0.1:5500).

No funciona abriendo el archivo con doble clic (`file://`), porque usa módulos de JavaScript.

Si la API está en otra dirección, cámbiala en `js/config.js`.

## Estructura

```
proyecto-front/
├── index.html          login y registro
├── app.html            el CRUD
├── css/
├── images/
└── js/
    ├── config.js       la URL de la API
    ├── sesion.js       guarda y borra el token
    ├── pages/          DOM y eventos (index.page.js, app.page.js, dom.js)
    └── services/       aquí van todos los fetch
        ├── api.js              función común de fetch y manejo de errores
        ├── auth.service.js
        └── repuestos.service.js
```

## Qué hace cada endpoint en la página

| Acción en la página | Petición |
|---|---|
| Ver el inventario | GET /repuestos |
| Editar (abre el formulario) | GET /repuestos/:id |
| Nuevo repuesto | POST /repuestos |
| Guardar cambios | PUT /repuestos/:id |
| Activar / Desactivar | PATCH /repuestos/:id |
| Eliminar | DELETE /repuestos/:id |
