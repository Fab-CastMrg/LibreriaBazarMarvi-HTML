/*
 * Roles, permisos y usuarios del sistema interno de Librería Bazar Marvi.
 * Lo usan acceso.html (script.js) y los módulos internos (auth-guard.js).
 *
 * Al ser un sitio estático (GitHub Pages), estas credenciales son visibles en el
 * código: sirven para separar la parte pública de la interna y para organizar
 * permisos en la demostración, no como seguridad real. Para producción se
 * necesita un backend que valide usuarios y permisos.
 */
const MARVI_MODULES = {
  "ventas.html": "Ventas",
  "administracion.html": "Administración",
  "inventario.html": "Inventario",
  "gerencia.html": "Gerencia",
};

// El primer módulo de cada lista es la página de inicio del rol.
const MARVI_ROLES = {
  administrador: {
    label: "Administrador",
    modules: ["ventas.html", "administracion.html", "inventario.html", "gerencia.html"],
  },
  gerente: {
    label: "Gerente",
    modules: ["gerencia.html", "ventas.html", "inventario.html"],
  },
  almacen: {
    label: "Encargado de almacén",
    modules: ["inventario.html"],
  },
  vendedor: {
    label: "Vendedor",
    modules: ["ventas.html"],
  },
};

const MARVI_USERS = [
  { user: "admin", password: "marvi2026", name: "Administrador", role: "administrador" },
  { user: "gerente", password: "gerente2026", name: "Gerente", role: "gerente" },
  { user: "almacen", password: "almacen2026", name: "Encargado de almacén", role: "almacen" },
  { user: "ventas", password: "ventas2026", name: "Vendedor", role: "vendedor" },
];

function marviCanAccess(role, page) {
  return Boolean(MARVI_ROLES[role]?.modules.includes(page));
}

function marviHomePage(role) {
  return MARVI_ROLES[role]?.modules[0] ?? "acceso.html";
}
