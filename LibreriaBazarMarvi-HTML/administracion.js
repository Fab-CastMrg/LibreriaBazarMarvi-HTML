const STORAGE_KEY = "marvi-products";
const searchInput = document.querySelector("#catalog-search");
const searchResults = document.querySelector("#search-results");
const productInfo = document.querySelector("#product-info");
const productForm = document.querySelector("#product-form");
const newProductButton = document.querySelector("#new-product");
const clearSearchButton = document.querySelector("#clear-search");
const cancelButton = document.querySelector("#cancel-edit");
const notice = document.querySelector("#admin-notice");
const noticeText = document.querySelector("#notice-text");
const fields = [...productForm.querySelectorAll("input")];
const PLACEHOLDER_IMAGE = "assets/products/placeholder.svg";

const initialProducts = [
  {
    name: "Cuaderno Stanford 100h rayado",
    category: "Cuadernos",
    brand: "Stanford",
    code: "775123456789t",
    cost: 4.5,
    price: 6.5,
    stock: 45,
  },
  {
    name: "Lápiz de grafito",
    category: "Escritura",
    brand: "Faber-Castell",
    code: "4005401170012",
    cost: 0.8,
    price: 1.5,
    stock: 80,
  },
  {
    name: "Colores x12",
    category: "Arte",
    brand: "Artesco",
    code: "7751234567805",
    cost: 8,
    price: 12,
    stock: 30,
  },
];

let products = loadProducts();
let selectedProduct = null;
let editingIndex = null;
let noticeTimeout;

function loadProducts() {
  try {
    const savedProducts = localStorage.getItem(STORAGE_KEY);
    return savedProducts
      ? JSON.parse(savedProducts).map((product) => ({
          ...product,
          stock: Number(product.stock ?? 0),
        }))
      : initialProducts;
  } catch (error) {
    console.error("No se pudo leer el catálogo guardado.", error);
    return initialProducts;
  }
}

function saveProducts() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
}

function getProductImage(product) {
  const image = typeof product.image === "string" ? product.image.trim() : "";
  const safeImage = image.replace(/^\.?\//, "");
  return /^assets\/products\/[A-Za-z0-9._/-]+\.(svg|png|jpg|jpeg|webp)$/i.test(safeImage)
    ? safeImage
    : PLACEHOLDER_IMAGE;
}

function formatCurrency(value) {
  return `S/. ${Number(value).toFixed(2)}`;
}

function normalizeSearchText(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function renderSearchResults(query = "") {
  const normalizedQuery = normalizeSearchText(query);

  if (!normalizedQuery) {
    searchResults.replaceChildren();
    return;
  }

  const matches = products.filter((product) =>
    [product.name, product.category, product.brand, product.code]
      .map(normalizeSearchText)
      .some((value) => value.includes(normalizedQuery)),
  );

  searchResults.replaceChildren(
    ...matches.map((product) => {
      const button = document.createElement("button");
      button.className = "list-group-item list-group-item-action search-result";
      button.type = "button";
      button.innerHTML = `
        <span class="d-flex align-items-center gap-2">
          <img class="product-thumbnail img-fluid img-thumbnail object-fit-cover" src="${getProductImage(product)}" alt="${product.name}">
          <span>${product.name}</span>
        </span>
      `;
      button.addEventListener("click", () => selectProduct(product));
      return button;
    }),
  );
}

function selectProduct(product) {
  selectedProduct = product;
  editingIndex = products.indexOf(product);
  renderProductInfo(product);
  cancelEdit();
}

function renderProductInfo(product) {
  productInfo.replaceChildren();
  const imageElement = document.createElement("img");
  imageElement.className = "product-thumbnail img-fluid img-thumbnail object-fit-cover mx-auto";
  imageElement.src = getProductImage(product);
  imageElement.alt = product.name;

  const imageColumn = document.createElement("div");
  imageColumn.className = "col-12 text-center";
  imageColumn.append(imageElement);

  const details = document.createElement("dl");
  details.className = "col-12 row g-2 mb-0";
  const detailValues = [
    ["Cod. Barras", product.code],
    ["Nombre Producto", product.name],
    ["Categoría", product.category],
    ["Marca", product.brand],
    ["P. Costo", formatCurrency(product.cost)],
    ["P. Unidad", formatCurrency(product.price)],
  ];

  detailValues.forEach(([label, value]) => {
    const labelElement = document.createElement("dt");
    const valueElement = document.createElement("dd");
    labelElement.className = "col-5 fw-bold";
    valueElement.className = "col-7";
    labelElement.textContent = label;
    valueElement.textContent = value;
    details.append(labelElement, valueElement);
  });

  const row = document.createElement("div");
  row.className = "row g-3";
  row.append(imageColumn, details);
  productInfo.append(row);

  const editButton = document.createElement("button");
  editButton.className = "edit-button btn btn-marvi";
  editButton.type = "button";
  editButton.textContent = "EDITAR";
  editButton.addEventListener("click", enableEditing);
  productInfo.append(editButton);
}

function enableEditing() {
  if (!selectedProduct) return;
  fields.forEach((field) => {
    field.disabled = false;
    field.value = selectedProduct[field.name];
  });
}

function cancelEdit() {
  fields.forEach((field) => {
    field.disabled = true;
    field.value = "";
  });

  if (selectedProduct && editingIndex !== null) {
    fields.forEach((field) => {
      field.value = selectedProduct[field.name];
    });
  }
}

function startNewProduct() {
  selectedProduct = null;
  editingIndex = null;
  productInfo.innerHTML = "<p>Completa los campos para registrar un producto nuevo.</p>";
  fields.forEach((field) => {
    field.disabled = false;
    field.value = "";
  });
  fields[0].focus();
}

function showNotice(message) {
  noticeText.textContent = message;
  notice.hidden = false;
  notice.classList.add("show");
  window.clearTimeout(noticeTimeout);
  noticeTimeout = window.setTimeout(() => {
    notice.classList.remove("show");
    notice.hidden = true;
  }, 2200);
}

productForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!productForm.checkValidity()) {
    productForm.reportValidity();
    return;
  }

  const product = Object.fromEntries(
    fields.map((field) => [
      field.name,
      ["cost", "price"].includes(field.name) ? Number(field.value) : field.value.trim(),
    ]),
  );

  if (editingIndex === null) {
    product.stock = 0;
    products.push(product);
    selectedProduct = product;
    editingIndex = products.length - 1;
    showNotice("Producto creado con éxito");
  } else {
    const currentProduct = products[editingIndex];
    products[editingIndex] = { ...currentProduct, ...product };
    selectedProduct = products[editingIndex];
    showNotice("Cambios guardados con éxito");
  }

  saveProducts();
  renderSearchResults(searchInput.value);
  renderProductInfo(product);
  cancelEdit();
});

cancelButton.addEventListener("click", cancelEdit);
newProductButton.addEventListener("click", startNewProduct);
clearSearchButton.addEventListener("click", () => {
  searchInput.value = "";
  searchInput.focus();
  renderSearchResults();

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
});
searchInput.addEventListener("input", () => renderSearchResults(searchInput.value));

renderSearchResults();
