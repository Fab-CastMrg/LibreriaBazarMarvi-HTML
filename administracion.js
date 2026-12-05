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
const imageInput = productForm.querySelector("#image");
const imagePreview = productForm.querySelector("#image-preview");
const removeImageButton = productForm.querySelector("#remove-image");
const fields = [...productForm.querySelectorAll("input:not([type=\"file\"])")];
const PLACEHOLDER_IMAGE = "assets/products/placeholder.svg";

// Escapa texto del catálogo antes de insertarlo como HTML.
function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char]);
}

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
  },
];

const initialProductsByCode = new Map(initialProducts.map((product) => [product.code, product]));
let products = loadProducts();
let selectedProduct = null;
let editingIndex = null;
let noticeTimeout;
let selectedImage = null;
let imageRemoved = false;
let imageRequest = 0;

function loadProducts() {
  try {
    const savedProducts = localStorage.getItem(STORAGE_KEY);
    const parsedProducts = savedProducts ? JSON.parse(savedProducts) : initialProducts;
    return parsedProducts.map((product) => {
      const initialProduct = initialProductsByCode.get(product.code);
      return {
        ...product,
        ...(!Object.prototype.hasOwnProperty.call(product, "image") && initialProduct
          ? { image: initialProduct.image }
          : {}),
        stock: Number(product.stock ?? 0),
      };
    });
  } catch (error) {
    console.error("No se pudo leer el catálogo guardado.", error);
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

function updateImagePreview() {
  const image = selectedImage ?? (imageRemoved ? null : selectedProduct?.image);
  imagePreview.src = image ? getProductImage({ image }) : PLACEHOLDER_IMAGE;
  imagePreview.alt = fields.find((field) => field.name === "name").value.trim()
    || "Vista previa de la imagen del producto";
}

function resetImageSelection() {
  imageRequest += 1;
  selectedImage = null;
  imageRemoved = false;
  imageInput.value = "";
  updateImagePreview();
}

function handleImageSelection(event) {
  const file = event.target.files[0];
  if (!file) return;

  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    showNotice("Selecciona un archivo JPG, PNG o WEBP válido.");
    imageInput.value = "";
    return;
  }

  const request = ++imageRequest;
  const objectUrl = URL.createObjectURL(file);
  const image = new Image();
  image.onload = () => {
    URL.revokeObjectURL(objectUrl);
    if (request !== imageRequest) return;

    try {
      const scale = Math.min(1, 300 / image.naturalWidth, 300 / image.naturalHeight);
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      const context = canvas.getContext("2d");
      if (!context) throw new Error("No se pudo crear el contexto del canvas.");
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      selectedImage = canvas.toDataURL("image/jpeg", 0.8);
      imageRemoved = false;
      updateImagePreview();
    } catch (error) {
      console.error("No se pudo procesar la imagen seleccionada.", error);
      showNotice("No se pudo procesar la imagen seleccionada.");
      imageInput.value = "";
    }
  };
  image.onerror = () => {
    URL.revokeObjectURL(objectUrl);
    if (request !== imageRequest) return;
    showNotice("Selecciona un archivo JPG, PNG o WEBP válido.");
    imageInput.value = "";
  };
  image.src = objectUrl;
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
          <img class="product-thumbnail img-fluid img-thumbnail object-fit-cover" src="${getProductImage(product)}" alt="">
          <span>${escapeHTML(product.name)}</span>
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
  imageElement.alt = `Imagen de ${product.name}`;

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
  resetImageSelection();
  fields.forEach((field) => {
    field.disabled = false;
    field.value = selectedProduct[field.name];
  });
  imageInput.disabled = false;
  removeImageButton.disabled = false;
  updateImagePreview();
}

function cancelEdit() {
  resetImageSelection();
  fields.forEach((field) => {
    field.disabled = true;
    field.value = "";
  });

  if (selectedProduct && editingIndex !== null) {
    fields.forEach((field) => {
      field.value = selectedProduct[field.name];
    });
  }
  imageInput.disabled = true;
  removeImageButton.disabled = true;
  updateImagePreview();
}

function startNewProduct() {
  resetImageSelection();
  selectedProduct = null;
  editingIndex = null;
  productInfo.innerHTML = "<p>Completa los campos para registrar un producto nuevo.</p>";
  fields.forEach((field) => {
    field.disabled = false;
    field.value = "";
  });
  imageInput.disabled = false;
  removeImageButton.disabled = false;
  updateImagePreview();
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
  }, 6000); // WCAG 2.2.1: tiempo suficiente para leer el aviso
}

productForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!productForm.checkValidity()) {
    productForm.reportValidity();
    return;
  }

  const productFields = Object.fromEntries(
    fields.map((field) => [
      field.name,
      ["cost", "price"].includes(field.name) ? Number(field.value) : field.value.trim(),
    ]),
  );
  const previousProducts = products;
  const previousSelectedProduct = selectedProduct;
  const previousEditingIndex = editingIndex;
  const updatedProducts = products.slice();
  const imageChanged = selectedImage !== null || imageRemoved;
  let successMessage;

  if (editingIndex === null) {
    const product = { ...productFields, stock: 0 };
    if (selectedImage !== null) product.image = selectedImage;
    else if (imageRemoved) product.image = null;
    updatedProducts.push(product);
    selectedProduct = product;
    editingIndex = updatedProducts.length - 1;
    successMessage = "Producto creado con éxito";
  } else {
    const currentProduct = products[editingIndex];
    const product = { ...currentProduct, ...productFields };
    if (selectedImage !== null) product.image = selectedImage;
    else if (imageRemoved) product.image = null;
    updatedProducts[editingIndex] = product;
    selectedProduct = product;
    successMessage = "Cambios guardados con éxito";
  }

  products = updatedProducts;
  try {
    saveProducts();
  } catch (error) {
    products = previousProducts;
    selectedProduct = previousSelectedProduct;
    editingIndex = previousEditingIndex;
    const quotaExceeded = error.name === "QuotaExceededError";
    if (!quotaExceeded) console.error("No se pudo guardar el catálogo.", error);
    showNotice(quotaExceeded && imageChanged
      ? "No se pudo guardar la imagen: espacio insuficiente. Prueba con una imagen más pequeña."
      : "No se pudieron guardar los cambios.");
    return;
  }

  showNotice(successMessage);
  renderSearchResults(searchInput.value);
  renderProductInfo(selectedProduct);
  cancelEdit();
});

imageInput.addEventListener("change", handleImageSelection);
removeImageButton.addEventListener("click", () => {
  imageRequest += 1;
  selectedImage = null;
  imageRemoved = true;
  imageInput.value = "";
  updateImagePreview();
});
fields.find((field) => field.name === "name").addEventListener("input", updateImagePreview);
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
