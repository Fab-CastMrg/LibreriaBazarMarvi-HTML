// Requiere roles.js (MARVI_USERS, MARVI_ROLES, marviCanAccess, marviHomePage).
const SESSION_KEY = "marvi-session";

const form = document.querySelector(".login-form");
const message = document.querySelector(".form-message");

// WCAG 3.3.1: marca los campos con error para tecnologías de apoyo.
function markInvalid(fields) {
  [form.username, form.password].forEach((field) => {
    field.setAttribute("aria-invalid", String(fields.includes(field)));
  });
}

// Va al módulo solicitado solo si el rol tiene permiso; si no, a su página de inicio.
function getNextPage(role) {
  const next = new URLSearchParams(window.location.search).get("next");
  return marviCanAccess(role, next) ? next : marviHomePage(role);
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!form.checkValidity()) {
    const emptyFields = [form.username, form.password].filter((field) => !field.value.trim());
    markInvalid(emptyFields);
    message.textContent = emptyFields.length === 2
      ? "Error: escribe tu usuario y tu contraseña."
      : `Error: escribe tu ${emptyFields[0] === form.username ? "usuario" : "contraseña"}.`;
    emptyFields[0].focus();
    return;
  }

  const username = form.username.value.trim().toLowerCase();
  const password = form.password.value;
  const account = MARVI_USERS.find((item) => item.user === username && item.password === password);

  if (!account || !MARVI_ROLES[account.role]) {
    markInvalid([form.username, form.password]);
    message.textContent = "Error: usuario o contraseña incorrectos. Revisa los datos e inténtalo de nuevo.";
    form.password.value = "";
    form.password.focus();
    return;
  }

  markInvalid([]);
  sessionStorage.setItem(
    SESSION_KEY,
    JSON.stringify({ user: account.user, name: account.name, role: account.role, loginAt: Date.now() }),
  );
  window.location.href = getNextPage(account.role);
});
