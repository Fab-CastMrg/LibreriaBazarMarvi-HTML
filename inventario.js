const STORAGE_KEY = "marvi-products";
const searchInput = document.querySelector("#stock-search");
const suggestions = document.querySelector("#stock-suggestions");
const stockList = document.querySelector("#stock-list");
const clearSearchButton = document.querySelector("#clear-stock-search");
const form = document.querySelector("#inventory-form");
const currentStockInput = document.querySelector("#current-stock");
const thresholdInput = document.querySelector("#alert-threshold");
const settingProduct = document.querySelector("#setting-product");
const settingCode = document.querySelector("#setting-code");
const updateNotice = document.querySelector("#update-notice");
const stockAlert = document.querySelector("#stock-alert");
const alertMessage = document.querySelector("#alert-message");
const acceptAlert = document.querySelector("#accept-alert");
const PLACEHOLDER_IMAGE = "assets/products/placeholder.svg";
const warningImage = "assets/status/warning.svg";
const dangerImage = "assets/status/danger.svg";
const initialProducts = [
  {
    name: "Cuaderno Stanford 100h rayado",
    category: "Cuadernos",
    brand: "Stanford",
    code: "775123456789t",
    image: "assets/products/cuaderno_standfor.jpg",
    cost: 4.5,
    price: 6.5,
    stock: 45,
    minStock: 10,
  },
  {
    name: "Lápiz de grafito",
    category: "Escritura",
    brand: "Faber-Castell",
    code: "4005401170012",
    image: "assets/products/lapiz_grafito.jpg",
    cost: 0.8,
    price: 1.5,
    stock: 80,
    minStock: 20,
  },
  {
    name: "Colores x12",
    category: "Arte",
    brand: "Artesco",
    code: "7751234567805",
    image: "assets/products/colores.jpg",
    cost: 8,
    price: 12,
    stock: 30,
    minStock: 5,
  },
];
const initialProductsByCode = new Map(initialProducts.map((product) => [product.code, product]));

const products = loadProducts();
let selectedProduct = null;
let noticeTimeout;

function loadProducts() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    const parsed = saved ? JSON.parse(saved) : initialProducts;
    return parsed.map((product) => {
      const initialProduct = initialProductsByCode.get(product.code);
      return {
        ...product,
        ...(!Object.prototype.hasOwnProperty.call(product, "image") && initialProduct
          ? { image: initialProduct.image }
          : {}),
        stock: Number.isFinite(Number(product.stock)) ? Number(product.stock) : 0,
        minStock: Number.isFinite(Number(product.minStock)) ? Number(product.minStock) : 5,
      };
    });
  } catch (error) {
    console.error("No se pudo leer el inventario guardado.", error);
    return initialProducts;
  }
}

function saveProducts() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
}

function getProductImage(product) {
  const imageValue = typeof product.image === "string" ? product.image : "";
  const image = imageValue.trim();
  const safeImage = image.replace(/^\.?\//, "");
  const isAssetImage = /^assets\/products\/[A-Za-z0-9._/-]+\.(svg|png|jpg|jpeg|webp)$/i.test(safeImage);
  const isDataImage = /^data:image\/(?:jpeg|png|webp);base64,(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=|[A-Za-z0-9+/]{4})$/.test(imageValue);
  return isAssetImage || isDataImage
    ? safeImage
    : PLACEHOLDER_IMAGE;
}

function normalizeSearchText(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function statusFor(product) {
  if (product.stock === 0) return { label: "Sin stock", className: "status-danger", image: dangerImage };
  if (product.stock < product.minStock) return { label: "Stock bajo", className: "status-warning", image: warningImage };
  return { label: "OK", className: "", image: "" };
}

function renderList(query = "") {
  const normalized = normalizeSearchText(query);
  const matches = products.filter((product) =>
    [product.name, product.code]
      .map(normalizeSearchText)
      .some((value) => value.includes(normalized)),
  );
  stockList.replaceChildren(...matches.map((product) => {
    const row = document.createElement("tr");
    const status = statusFor(product);
    row.className = `${status.className} ${selectedProduct === product ? "selected" : ""}`;
    row.innerHTML = `
      <td><img class="table-product-thumbnail img-fluid img-thumbnail object-fit-cover" src="${getProductImage(product)}" alt="${product.name}"></td>
      <th scope="row">${product.name}</th>
      <td>${product.stock} unid.</td>
      <td>${product.minStock} unid.</td>
      <td><span class="stock-status"><span class="badge ${status.className === "status-danger" ? "text-bg-danger" : status.className === "status-warning" ? "text-bg-warning" : "text-bg-success"}">${status.image ? `<img src="${status.image}" alt=""> ` : ""}${status.label}</span></span></td>
    `;
    row.addEventListener("click", () => selectProduct(product));
    return row;
  }));
}

function renderSuggestions(query = "") {
  const normalized = normalizeSearchText(query);

  if (!normalized) {
    suggestions.replaceChildren();
    return;
  }

  const matches = products.filter((product) =>
    [product.name, product.code]
      .map(normalizeSearchText)
      .some((value) => value.includes(normalized)),
  );
  suggestions.replaceChildren(...matches.map((product) => {
    const button = document.createElement("button");
    button.className = "list-group-item list-group-item-action stock-suggestion";
    button.type = "button";
    button.textContent = product.name;
    button.addEventListener("click", () => selectProduct(product));
    return button;
  }));
}

function selectProduct(product) {
  selectedProduct = product;
  settingProduct.textContent = product.name;
  settingCode.textContent = product.code;
  currentStockInput.value = product.stock;
  thresholdInput.value = product.minStock;
  currentStockInput.disabled = false;
  thresholdInput.disabled = false;
  document.querySelectorAll(".editable-setting").forEach((field) => field.classList.add("is-editable"));
  renderList(searchInput.value);
}

function showStockAlert(product) {
  alertMessage.textContent = `${product.name} tiene ${product.stock} unidades disponibles.`;
  bootstrap.Modal.getOrCreateInstance(stockAlert).show();
}

function showUpdateNotice() {
  updateNotice.hidden = false;
  updateNotice.classList.add("show");
  window.clearTimeout(noticeTimeout);
  noticeTimeout = window.setTimeout(() => {
    updateNotice.classList.remove("show");
    updateNotice.hidden = true;
  }, 2200);
}

searchInput.addEventListener("input", () => {
  renderList(searchInput.value);
  renderSuggestions(searchInput.value);
});

clearSearchButton.addEventListener("click", () => {
  searchInput.value = "";
  searchInput.focus();
  renderList();
  renderSuggestions();
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!selectedProduct || !form.checkValidity()) {
    form.reportValidity();
    return;
  }
  selectedProduct.stock = Number(currentStockInput.value);
  selectedProduct.minStock = Number(thresholdInput.value);
  saveProducts();
  renderList(searchInput.value);
  renderSuggestions(searchInput.value);
  showUpdateNotice();
});

acceptAlert.addEventListener("click", () => {
  bootstrap.Modal.getOrCreateInstance(stockAlert).hide();
});

renderList();
renderSuggestions();

const criticalProduct = products.find((product) => product.stock <= 5);
if (criticalProduct) {
  showStockAlert(criticalProduct);
}

window.addEventListener("storage", (event) => {
  if (event.key === STORAGE_KEY) {
    window.location.reload();
  }
});

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") {
    window.location.reload();
  }
});
