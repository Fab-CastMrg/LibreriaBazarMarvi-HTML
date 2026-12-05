/*
 * Sitio público de Librería Bazar Marvi.
 * - Muestra el catálogo compartido (localStorage "marvi-products") en modo solo lectura.
 * - Indica si la tienda está abierta según el horario.
 * - Envía consultas por WhatsApp.
 */

/* EDITAR: datos reales del negocio */
const NEGOCIO = {
  whatsapp: "51999999999", // código de país + número, sin espacios ni "+"
  // 0 = domingo ... 6 = sábado. Horas en formato 24 h.
  horario: {
    0: { abre: 9, cierra: 14 },
    1: { abre: 8, cierra: 20 },
    2: { abre: 8, cierra: 20 },
    3: { abre: 8, cierra: 20 },
    4: { abre: 8, cierra: 20 },
    5: { abre: 8, cierra: 20 },
    6: { abre: 8, cierra: 20 },
  },
};

const STORAGE_KEY = "marvi-products";
const PLACEHOLDER_IMAGE = "assets/products/placeholder.svg";

// Catálogo inicial: el mismo que usan los módulos internos cuando aún no hay datos guardados.
const initialProducts = [
  { name: "Cuaderno Stanford 100h rayado", category: "Cuadernos", brand: "Stanford", code: "775123456789t", image: "assets/products/cuaderno_standfor.jpg", price: 6.5, stock: 45, minStock: 10 },
  { name: "Lápiz de grafito", category: "Escritura", brand: "Faber-Castell", code: "4005401170012", image: "assets/products/lapiz_grafito.jpg", price: 1.5, stock: 80, minStock: 20 },
  { name: "Colores x12", category: "Arte", brand: "Artesco", code: "7751234567805", image: "assets/products/colores.jpg", price: 12, stock: 30, minStock: 5 },
];

const categoryContainer = document.querySelector("#catalog-categories");
const grid = document.querySelector("#catalog-grid");
const emptyMessage = document.querySelector("#catalog-empty");
const countMessage = document.querySelector("#catalog-count");
const searchForm = document.querySelector("#catalog-form");
const searchInput = document.querySelector("#catalog-search");

let products = loadProducts();
let activeCategory = "Todo";

/* ---------- Utilidades ---------- */
function whatsappUrl(text) {
  return `https://wa.me/${NEGOCIO.whatsapp}?text=${encodeURIComponent(text)}`;
}

function normalize(text) {
  return String(text ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");
}

function formatPrice(value) {
  const price = Number(value);
  return Number.isFinite(price) && price > 0 ? `S/ ${price.toFixed(2)}` : "Consultar precio";
}

function getProductImage(product) {
  const imageValue = typeof product.image === "string" ? product.image : "";
  const safeImage = imageValue.trim().replace(/^\.?\//, "");
  const isAssetImage = /^assets\/products\/[A-Za-z0-9._/-]+\.(svg|png|jpg|jpeg|webp)$/i.test(safeImage);
  const isDataImage = /^data:image\/(?:jpeg|png|webp);base64,(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=|[A-Za-z0-9+/]{4})$/.test(imageValue);
  return isAssetImage || isDataImage ? safeImage : PLACEHOLDER_IMAGE;
}

function getAvailability(product) {
  if (product.stock <= 0) return { label: "Agotado", className: "text-bg-secondary" };
  if (product.stock < product.minStock) return { label: "Últimas unidades", className: "text-bg-warning" };
  return { label: "Disponible", className: "text-bg-success" };
}

/* ---------- Datos ---------- */
function loadProducts() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    const list = saved ? JSON.parse(saved) : initialProducts;
    return list.map((product) => ({
      ...product,
      price: Number(product.price ?? 0),
      stock: Number(product.stock ?? 0),
      minStock: Number(product.minStock ?? 5),
    }));
  } catch (error) {
    console.error("No se pudo leer el catálogo guardado.", error);
    return initialProducts;
  }
}

/* ---------- Catálogo ---------- */
function renderCategories() {
  const categories = ["Todo", ...new Set(products.map((product) => product.category).filter(Boolean))];
  if (!categories.includes(activeCategory)) activeCategory = "Todo";

  categoryContainer.replaceChildren(
    ...categories.map((category) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = `nav-link${category === activeCategory ? " active" : ""}`;
      button.textContent = category;
      button.setAttribute("aria-pressed", String(category === activeCategory));
      button.addEventListener("click", () => {
        activeCategory = category;
        renderCategories();
        renderProducts();
      });
      return button;
    }),
  );
}

function createProductCard(product) {
  const availability = getAvailability(product);

  const column = document.createElement("div");
  column.className = "col-12 col-sm-6 col-lg-4 col-xl-3";

  const card = document.createElement("article");
  card.className = "card site-product h-100 border-0 shadow-sm";

  const image = document.createElement("img");
  image.className = "card-img-top site-product__image";
  image.src = getProductImage(product);
  image.alt = image.src.endsWith("placeholder.svg") ? `Sin imagen disponible de ${product.name}` : product.name;
  image.loading = "lazy";

  const body = document.createElement("div");
  body.className = "card-body d-flex flex-column";

  const category = document.createElement("p");
  category.className = "site-product__category mb-1";
  category.textContent = product.category || "General";

  const name = document.createElement("h3");
  name.className = "h6 site-product__name mb-1";
  name.textContent = product.name;

  const brand = document.createElement("p");
  brand.className = "small text-body-secondary mb-3";
  brand.textContent = product.brand ? `Marca: ${product.brand}` : "";

  const footer = document.createElement("div");
  footer.className = "mt-auto d-flex justify-content-between align-items-center gap-2 mb-3";

  const price = document.createElement("span");
  price.className = "site-product__price";
  price.textContent = formatPrice(product.price);

  const badge = document.createElement("span");
  badge.className = `badge ${availability.className}`;
  badge.textContent = availability.label;

  footer.append(price, badge);

  const ask = document.createElement("a");
  ask.className = "btn btn-outline-marvi btn-sm w-100 fw-bold";
  ask.href = whatsappUrl(`Hola, quisiera consultar por: ${product.name}${product.brand ? ` (${product.brand})` : ""}.`);
  ask.target = "_blank";
  ask.rel = "noopener";
  ask.textContent = "Consultar";
  ask.setAttribute("aria-label", `Consultar por ${product.name} en WhatsApp (se abre en una pestaña nueva)`);

  body.append(category, name, brand, footer, ask);
  card.append(image, body);
  column.append(card);
  return column;
}

function renderProducts() {
  const query = normalize(searchInput.value.trim());
  const filtered = products.filter((product) => {
    const inCategory = activeCategory === "Todo" || product.category === activeCategory;
    const matches = !query || normalize(`${product.name} ${product.brand} ${product.category}`).includes(query);
    return inCategory && matches;
  });

  grid.replaceChildren(...filtered.map(createProductCard));
  emptyMessage.hidden = filtered.length > 0;
  countMessage.textContent = `${filtered.length} producto${filtered.length === 1 ? "" : "s"} encontrado${filtered.length === 1 ? "" : "s"}.`;
}

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  renderProducts();
});
searchInput.addEventListener("input", renderProducts);

// Si el personal actualiza el catálogo en otra pestaña, el sitio se actualiza solo.
window.addEventListener("storage", (event) => {
  if (event.key !== STORAGE_KEY) return;
  products = loadProducts();
  renderCategories();
  renderProducts();
});

/* ---------- Horario ---------- */
function renderOpenStatus() {
  const status = document.querySelector("#open-status");
  const now = new Date();
  const today = NEGOCIO.horario[now.getDay()];
  const hour = now.getHours() + now.getMinutes() / 60;
  const isOpen = today && hour >= today.abre && hour < today.cierra;

  status.classList.toggle("is-open", Boolean(isOpen));
  status.classList.toggle("is-closed", !isOpen);
  const text = isOpen
    ? `Abierto ahora · hasta las ${today.cierra}:00`
    : "Cerrado ahora · revisa nuestro horario";
  // Solo se actualiza si cambia, para no repetir el anuncio del lector de pantalla cada minuto.
  if (status.textContent !== text) status.textContent = text;
}

/* ---------- WhatsApp y formulario ---------- */
document.querySelectorAll("[data-whatsapp]").forEach((link) => {
  link.href = whatsappUrl(link.dataset.whatsapp);
});

const contactForm = document.querySelector("#contact-form");
contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  contactForm.classList.add("was-validated");

  // WCAG 3.3.1: identifica los campos con error y lleva el foco al primero.
  const requiredFields = [...contactForm.querySelectorAll("[required]")];
  requiredFields.forEach((field) => {
    field.setAttribute("aria-invalid", String(!field.value.trim()));
  });
  const firstInvalid = requiredFields.find((field) => !field.value.trim());
  if (firstInvalid) {
    firstInvalid.focus();
    return;
  }

  const { name, topic, message } = contactForm.elements;
  const text = `Hola, soy ${name.value.trim()}.\nMotivo: ${topic.value}\n${message.value.trim()}`;
  window.open(whatsappUrl(text), "_blank", "noopener");
  contactForm.reset();
  contactForm.classList.remove("was-validated");
  requiredFields.forEach((field) => field.removeAttribute("aria-invalid"));
});

/* ---------- Navegación ---------- */
// Cierra el menú móvil al elegir una sección.
const navbarCollapse = document.querySelector("#siteNavbar");
navbarCollapse.querySelectorAll("a.nav-link").forEach((link) => {
  link.addEventListener("click", () => {
    if (navbarCollapse.classList.contains("show")) {
      bootstrap.Collapse.getOrCreateInstance(navbarCollapse).hide();
    }
  });
});

document.querySelector("#current-year").textContent = new Date().getFullYear();

renderCategories();
renderProducts();
renderOpenStatus();
setInterval(renderOpenStatus, 60 * 1000);
