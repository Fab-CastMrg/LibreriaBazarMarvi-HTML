const searchForm = document.querySelector(".search-form");
const searchInput = document.querySelector("#product-search");
const results = document.querySelector("#results");
const ticketItems = document.querySelector("#ticket-items");
const subtotalElement = document.querySelector("#subtotal");
const taxElement = document.querySelector("#tax");
const totalElement = document.querySelector("#total");
const productDetail = document.querySelector("#product-detail");
const confirmSaleButton = document.querySelector("#confirm-sale");
const saleNotice = document.querySelector("#sale-notice");
const clearSearchButton = document.querySelector("#clear-product-search");
const PLACEHOLDER_IMAGE = "assets/products/placeholder.svg";
const announcer = document.querySelector("#sr-announcer");

// Escapa texto del catálogo antes de insertarlo como HTML.
function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char]);
}

// WCAG 4.1.3: anuncia a lectores de pantalla los cambios del ticket sin mover el foco.
function announce(message) {
  announcer.textContent = "";
  window.setTimeout(() => {
    announcer.textContent = message;
  }, 50);
}

const initialProducts = [
  {
    name: "Cuaderno Stanford 100h rayado",
    category: "Cuadernos",
    brand: "Stanford",
    stock: 45,
    code: "775123456789t",
    image: "assets/products/cuaderno_standfor.jpg",
    price: 6.5,
  },
  {
    name: "Lápiz de grafito",
    category: "Escritura",
    brand: "Faber-Castell",
    stock: 80,
    code: "4005401170012",
    image: "assets/products/lapiz_grafito.jpg",
    price: 1.5,
  },
  {
    name: "Colores x12",
    category: "Arte",
    brand: "Artesco",
    stock: 30,
    code: "7751234567805",
    image: "assets/products/colores.jpg",
    price: 12,
  },
];

const initialProductsByCode = new Map(initialProducts.map((product) => [product.code, product]));
const products = loadProducts();
const cart = [];
let selectedProduct = null;
let noticeTimeout;

function loadProducts() {
  try {
    const savedProducts = localStorage.getItem("marvi-products");

    if (savedProducts) {
      return JSON.parse(savedProducts).map((product) => {
        const initialProduct = initialProductsByCode.get(product.code);
        return {
          ...product,
          ...(!Object.prototype.hasOwnProperty.call(product, "image") && initialProduct
            ? { image: initialProduct.image }
            : {}),
          stock: product.stock ?? 0,
        };
      });
    }
  } catch (error) {
    console.error("No se pudo leer el catálogo guardado.", error);
    return initialProducts;
  }

  return initialProducts;
}

function saveProducts() {
  localStorage.setItem("marvi-products", JSON.stringify(products));
}

function getProductImage(product) {
  const image = typeof product.image === "string" ? product.image.trim() : "";
  const safeImage = image.replace(/^\.?\//, "");
  const isAssetImage = /^assets\/products\/[A-Za-z0-9._/-]+\.(svg|png|jpg|jpeg|webp)$/i.test(safeImage);
  const isDataImage = /^data:image\/(?:jpeg|png|webp);base64,(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=|[A-Za-z0-9+/]{4})$/.test(image);
  return isAssetImage || isDataImage
    ? safeImage
    : PLACEHOLDER_IMAGE;
}

const formatCurrency = (value) => `S/. ${value.toFixed(2)}`;

function normalizeSearchText(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function renderResults(query = "") {
  const normalizedQuery = normalizeSearchText(query);

  if (!normalizedQuery) {
    results.replaceChildren();
    return;
  }

  const matches = products.filter((product) =>
    [product.name, product.category, product.brand, product.code]
      .map(normalizeSearchText)
      .some((value) => value.includes(normalizedQuery)),
  );

  results.replaceChildren(
    ...matches.map((product) => {
      const item = document.createElement("button");
      item.className = "list-group-item list-group-item-action result-item";
      item.type = "button";
      item.innerHTML = `
        <span class="d-flex align-items-center gap-2">
          <img class="product-thumbnail img-fluid img-thumbnail object-fit-cover" src="${getProductImage(product)}" alt="">
          <span>${escapeHTML(product.name)}</span>
        </span>
        <strong>${formatCurrency(product.price)}</strong>
      `;
      item.addEventListener("click", () => selectProduct(product));
      return item;
    }),
  );
}

function selectProduct(product) {
  selectedProduct = product;
  const hasStock = product.stock > 0;
  productDetail.hidden = false;
  productDetail.innerHTML = `
    <div class="card-body">
      <h3 class="product-detail__title h5">${escapeHTML(product.name)}</h3>
      <div class="row g-3 align-items-center">
      <div class="col-auto">
        <img class="product-thumbnail img-fluid img-thumbnail object-fit-cover" src="${getProductImage(product)}" alt="">
      </div>
      <dl class="col product-detail__info">
        <dt>Categoría</dt><dd>${escapeHTML(product.category)}</dd>
        <dt>Marca</dt><dd>${escapeHTML(product.brand)}</dd>
        <dt>Stock</dt><dd class="${hasStock ? "" : "stock-unavailable"}">[ ${product.stock} unid. ]${hasStock ? "" : " (sin stock)"}</dd>
        <dt>Código</dt><dd>${escapeHTML(product.code)}</dd>
        <dt>Precio</dt><dd>${formatCurrency(product.price)}</dd>
      </dl>
      <div class="col-12 col-sm-auto">
      <button class="add-sale btn btn-marvi${hasStock ? "" : " add-sale--disabled"} w-100" type="button" ${hasStock ? "" : "disabled"}>
        ${hasStock ? "AGREGAR A LA VENTA" : "SIN STOCK"}
      </button>
      </div>
      </div>
    </div>
  `;
  productDetail.querySelector(".add-sale").addEventListener("click", () => {
    addProduct(product);
  });
}

function addProduct(product) {
  const existing = cart.find((item) => item.name === product.name);

  if (existing) {
    if (existing.quantity >= product.stock) {
      announce(`No hay más stock de ${product.name}. Máximo ${product.stock} unidades.`);
      return;
    }
    existing.quantity += 1;
  } else {
    if (product.stock <= 0) return;
    cart.push({ ...product, quantity: 1 });
  }

  renderTicket();
  const quantity = cart.find((item) => item.name === product.name).quantity;
  announce(`${product.name} agregado. Cantidad: ${quantity}. Total: ${totalElement.textContent}.`);
}

function renderTicket() {
  ticketItems.replaceChildren(
    ...cart.map((item) => {
      const row = document.createElement("tr");
      row.className = "ticket__item";
      row.innerHTML = `
        <td>
          <span class="d-flex align-items-center gap-2">
          <img class="ticket-product-thumbnail img-fluid img-thumbnail object-fit-cover" src="${getProductImage(item)}" alt="">
          <span>${escapeHTML(item.name)}</span>
          </span>
        </td>
        <td>
        <span class="quantity-control d-flex align-items-center justify-content-center gap-1">
          <button class="btn btn-outline-primary btn-sm rounded-circle" type="button" aria-label="Disminuir cantidad de ${escapeHTML(item.name)}">−</button>
          <strong><span class="visually-hidden">Cantidad: </span>${item.quantity}</strong>
          <button class="btn btn-outline-primary btn-sm rounded-circle" type="button" aria-label="Aumentar cantidad de ${escapeHTML(item.name)}">+</button>
        </span>
        </td>
        <td class="text-end">${formatCurrency(item.price)}</td>
        <td class="text-end">${formatCurrency(item.price * item.quantity)}</td>
      `;
      const buttons = row.querySelectorAll(".quantity-control button");
      buttons[0].addEventListener("click", () => changeQuantity(item, -1));
      buttons[1].addEventListener("click", () => changeQuantity(item, 1));
      return row;
    }),
  );

const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
const subtotal = total / 1.18;
const tax = total - subtotal;
subtotalElement.textContent = formatCurrency(subtotal);
taxElement.textContent = formatCurrency(tax);
totalElement.textContent = formatCurrency(total);
confirmSaleButton.disabled = cart.length === 0;
}

function changeQuantity(item, change) {
  if (change > 0 && item.quantity >= item.stock) {
    announce(`No hay más stock de ${item.name}. Máximo ${item.stock} unidades.`);
    return;
  }
  item.quantity += change;

  if (item.quantity <= 0) {
    cart.splice(cart.indexOf(item), 1);
  }

  renderTicket();
  announce(
    item.quantity > 0
      ? `${item.name}: cantidad ${item.quantity}. Total: ${totalElement.textContent}.`
      : `${item.name} eliminado del ticket. Total: ${totalElement.textContent}.`,
  );
  // Si la fila desapareció, el foco vuelve a un lugar estable (WCAG 2.4.3).
  if (item.quantity <= 0) {
    (ticketItems.querySelector("button") || searchInput).focus();
  }
}

function showSaleNotice() {
  saleNotice.classList.remove("d-none");
  saleNotice.classList.add("show");
  window.clearTimeout(noticeTimeout);
  noticeTimeout = window.setTimeout(() => {
    saleNotice.classList.remove("show");
    saleNotice.classList.add("d-none");
  }, 6000); // WCAG 2.2.1: tiempo suficiente para leer el aviso
}

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  renderResults(searchInput.value.trim());
});

searchInput.addEventListener("input", () => {
  renderResults(searchInput.value.trim());
});

clearSearchButton.addEventListener("click", () => {
  searchInput.value = "";
  searchInput.focus();
  renderResults();
});

confirmSaleButton.addEventListener("click", () => {
  if (cart.length === 0) return;

  const hasInsufficientStock = cart.some((item) => {
    const product = products.find((candidate) => candidate.code === item.code);
    return !product || product.stock < item.quantity;
  });

  if (hasInsufficientStock) {
    cart.splice(0, cart.length);
    renderTicket();
    announce("Venta cancelada: el stock cambió y no alcanza para algunos productos. Vuelva a agregar los productos.");
    return;
  }

  cart.forEach((item) => {
    const product = products.find((candidate) => candidate.code === item.code);
    product.stock -= item.quantity;
  });
  saveProducts();
  showSaleNotice();
  cart.splice(0, cart.length);
  renderResults(searchInput.value.trim());
  if (selectedProduct) selectProduct(selectedProduct);
  renderTicket();
});

renderResults("");
renderTicket();

window.addEventListener("storage", (event) => {
  if (event.key === "marvi-products") {
    window.location.reload();
  }
});

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && cart.length === 0) {
    window.location.reload();
  }
});
