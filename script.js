const form = document.querySelector(".login-form");
const message = document.querySelector(".form-message");

form.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!form.checkValidity()) {
    message.textContent = "Completa tu usuario y contraseña.";
    form.reportValidity();
    return;
  }

  window.location.href = "ventas.html";
});
