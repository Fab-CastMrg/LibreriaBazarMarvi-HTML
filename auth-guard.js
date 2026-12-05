/*
 * Protección de los módulos internos (Ventas, Administración, Inventario, Gerencia).
 * Requiere roles.js cargado antes. Se carga en el <head> para redirigir antes de
 * mostrar contenido si no hay sesión o si el rol no tiene permiso para el módulo.
 * La sesión vive en sessionStorage: se cierra sola al cerrar el navegador.
 */
(() => {
  const SESSION_KEY = "marvi-session";
  const FLASH_KEY = "marvi-flash";
  const SESSION_MAX_AGE = 8 * 60 * 60 * 1000; // una jornada de 8 horas

  function readSession() {
    try {
      const session = JSON.parse(sessionStorage.getItem(SESSION_KEY));
      if (
        session &&
        session.user &&
        MARVI_ROLES[session.role] &&
        Date.now() - Number(session.loginAt) < SESSION_MAX_AGE
      ) {
        return session;
      }
    } catch (error) {
      console.error("No se pudo leer la sesión.", error);
    }
    return null;
  }

  const currentPage = window.location.pathname.split("/").pop() || "ventas.html";
  const session = readSession();

  // Sin sesión válida: al inicio de sesión, recordando a dónde quería ir.
  if (!session) {
    sessionStorage.removeItem(SESSION_KEY);
    window.location.replace(`acceso.html?next=${encodeURIComponent(currentPage)}`);
    return;
  }

  // Con sesión, pero sin permiso para este módulo: a la página de inicio de su rol.
  if (!marviCanAccess(session.role, currentPage)) {
    sessionStorage.setItem(
      FLASH_KEY,
      `Tu rol (${MARVI_ROLES[session.role].label}) no tiene acceso al módulo ${MARVI_MODULES[currentPage] ?? currentPage}.`,
    );
    window.location.replace(marviHomePage(session.role));
    return;
  }

  // Oculta de inmediato los enlaces a módulos no permitidos (evita que aparezcan un instante).
  const hiddenLinks = Object.keys(MARVI_MODULES)
    .filter((page) => !marviCanAccess(session.role, page))
    .map((page) => `.sales-nav a[href="${page}"]`);
  if (hiddenLinks.length) {
    const style = document.createElement("style");
    style.textContent = `${hiddenLinks.join(",")} { display: none !important; }`;
    document.head.append(style);
  }

  document.addEventListener("DOMContentLoaded", () => {
    // Quita del menú los módulos a los que el rol no tiene acceso.
    document.querySelectorAll(".sales-nav a.nav-link[href]").forEach((link) => {
      const page = link.getAttribute("href");
      if (MARVI_MODULES[page] && !marviCanAccess(session.role, page)) {
        link.closest(".nav-item")?.remove();
      }
    });

    document.querySelectorAll("[data-marvi-user]").forEach((element) => {
      element.textContent = `${session.name} (${MARVI_ROLES[session.role].label})`;
    });

    document.querySelectorAll("[data-marvi-logout]").forEach((button) => {
      button.addEventListener("click", () => {
        sessionStorage.removeItem(SESSION_KEY);
        window.location.replace("acceso.html");
      });
    });

    // Aviso temporal si se intentó entrar a un módulo sin permiso.
    const flash = sessionStorage.getItem(FLASH_KEY);
    if (flash) {
      sessionStorage.removeItem(FLASH_KEY);
      const alert = document.createElement("div");
      alert.className = "alert alert-warning alert-dismissible fade show m-3";
      alert.setAttribute("role", "alert");
      alert.textContent = flash;
      const close = document.createElement("button");
      close.type = "button";
      close.className = "btn-close";
      close.setAttribute("data-bs-dismiss", "alert");
      close.setAttribute("aria-label", "Cerrar aviso");
      alert.append(close);
      document.querySelector("header")?.after(alert);
    }
  });
})();
