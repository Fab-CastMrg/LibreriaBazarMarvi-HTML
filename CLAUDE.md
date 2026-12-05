# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Qué es

Sistema web de Librería Bazar Marvi (UI y textos en español): sitio público + módulos internos (Ventas, Administración, Inventario, Gerencia). Es **HTML/CSS/JS estático**, sin build, sin gestor de paquetes, sin tests ni linter. Se despliega en GitHub Pages (`.nojekyll`). Para probarlo, abre los `.html` en el navegador o sirve la carpeta con cualquier servidor estático (p. ej. `python -m http.server`).

## Arquitectura

- **Un HTML + un JS + un CSS por módulo** (`ventas.*`, `administracion.*`, `inventario.*`, `gerencia.*`, `sitio.*` para `index.html`, `script.js`/`styles.css` para `acceso.html`). No hay módulos ES ni bundler: cada página carga sus scripts con `<script src>`.
- **Datos compartidos sin backend**: el catálogo vive en `localStorage["marvi-products"]`. Cada módulo (ventas, administración, inventario, gerencia, sitio público) lee/escribe esa clave y se sincroniza con el evento `storage` entre pestañas. Productos se identifican por `code` (código de barras), nunca por posición o nombre; al editar hay que preservar campos no editados (`stock`, `minStock`, etc.).
- **El catálogo inicial (`initialProducts`) está duplicado** en `ventas.js`, `administracion.js`, `inventario.js`, `gerencia.js` y `sitio.js` (se usa cuando localStorage está vacío). Si cambias productos o campos iniciales, actualiza todos. Imágenes en `assets/products/` (con `placeholder.svg`).
- **Autenticación/roles (demo, no segura)**: `roles.js` define `MARVI_MODULES`, `MARVI_ROLES` (módulos permitidos por rol; el primero es la página de inicio) y `MARVI_USERS` con credenciales en claro. `acceso.html` + `script.js` hacen el login y guardan la sesión en `sessionStorage["marvi-session"]` (8 h). Los módulos internos cargan `roles.js` y `auth-guard.js` en el `<head>`: redirige a `acceso.html?next=...` sin sesión, o a la página de inicio del rol sin permiso, y elimina del menú (`.sales-nav`) los módulos no permitidos. Para añadir un módulo: registrarlo en `MARVI_MODULES` y en los roles.
- **Accesibilidad compartida**: `accessibility-toggle.js` + `accessibility.css` (panel flotante de tamaño de texto, paleta accesible, etc.) se incluyen en todas las páginas; detalle en `ACCESIBILIDAD.md`. Mantener WCAG: labels, `aria-*`, regiones live (`announce()` en ventas), foco, reduced-motion.
- Ventas calcula el IGV **incluido** en el precio (commit "el precio ya incluye IGV"). El texto de catálogo se inserta como HTML mediante `escapeHTML()` (duplicada en cada módulo): úsala siempre.

## Convenciones (de `.github/skills/marvi-web-system/SKILL.md`)

- Bootstrap **5.3.3** vía CDN, cargado una sola vez por página, con los hashes de integridad existentes. Preferir clases/componentes Bootstrap (grid, navbar, forms, cards, modals…) antes que CSS propio; el CSS propio queda para identidad de marca (colores, logo, tipografía Roboto Slab) y accesibilidad. No redefinir Bootstrap globalmente.
- Mantener el encabezado de `ventas.html`/`ventas.css` (fondo naranja, marca MARVI + subtítulo del módulo a la izquierda, enlaces Ventas/Administración/Inventario/Gerencia con el activo marcado, logo a la derecha, colapsable en móvil) en todos los módulos.
- No cambiar colores, logo, nombres de módulos ni la lógica existente salvo petición expresa. `<img>` siempre con `alt` útil.

## Grafo de conocimiento

`graphify-out/` (sin versionar) contiene un grafo del código (`GRAPH_REPORT.md`, `graph.json`); consúltalo con `/graphify` antes de buscar a mano.

## Git
- Al terminar cada tarea completada, haz un commit con un mensaje descriptivo en español.
- Un commit por cambio lógico, no mezcles temas.
- Nunca hagas push ni borres ramas sin que yo lo pida.