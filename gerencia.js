const STORAGE_KEY = "marvi-products";
const categoryButtons = document.querySelector("#category-buttons");
const productsTable = document.querySelector("#management-products");
const previousCategories = document.querySelector("#previous-categories");
const nextCategories = document.querySelector("#next-categories");
const PLACEHOLDER_IMAGE = "assets/products/placeholder.svg";

// Escapa texto del catálogo antes de insertarlo como HTML.
function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char]);
}

const initialProducts = [
  { name: "Cuaderno Stanford 100h rayado", category: "Cuadernos", brand: "Stanford", code: "775123456789t", image: "assets/products/cuaderno_standfor.jpg", stock: 45, minStock: 10 },
  { name: "Lápiz de grafito", category: "Escritura", brand: "Faber-Castell", code: "4005401170012", image: "assets/products/lapiz_grafito.jpg", stock: 80, minStock: 20 },
  { name: "Colores x12", category: "Arte", brand: "Artesco", code: "7751234567805", image: "assets/products/colores.jpg", stock: 30, minStock: 5 },
];

const initialProductsByCode = new Map(initialProducts.map((product) => [product.code, product]));
let products = loadProducts();
let activeCategory = "Todo";
let categoryPage = 0;

function loadProducts() {
  try {
    const savedProducts = localStorage.getItem(STORAGE_KEY);
    return (savedProducts ? JSON.parse(savedProducts) : initialProducts).map((product) => {
      const initialProduct = initialProductsByCode.get(product.code);
      return {
        ...product,
        ...(!Object.prototype.hasOwnProperty.call(product, "image") && initialProduct
          ? { image: initialProduct.image }
          : {}),
        stock: Number(product.stock ?? 0),
        minStock: Number(product.minStock ?? 5),
      };
    });
  } catch (error) {
    console.error("No se pudo leer el catálogo guardado.", error);
    return initialProducts;
  }
}

function getCategories() {
  return ["Todo", ...new Set(products.map((product) => product.category).filter(Boolean))];
}

function getStatus(product) {
  if (product.stock === 0) return { label: "AGOTADO", className: "status-empty" };
  if (product.stock < product.minStock) return { label: "RIESGO", className: "status-risk" };
  return { label: "OK", className: "status-ok" };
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

function renderCategories() {
  const categories = getCategories();
  const visibleCategories = categories.slice(categoryPage * 5, categoryPage * 5 + 5);
  categoryButtons.replaceChildren(
    ...visibleCategories.map((category) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = `nav-link category-button${activeCategory === category ? " active" : ""}`;
      button.textContent = category;
      // WCAG 4.1.2: botones de filtro con estado presionado (no pestañas sin panel).
      button.setAttribute("aria-pressed", String(activeCategory === category));
      button.addEventListener("click", () => {
        activeCategory = category;
        renderCategories();
        renderProducts();
      });
      return button;
    }),
  );
  previousCategories.disabled = categoryPage === 0;
  nextCategories.disabled = (categoryPage + 1) * 5 >= categories.length;
}

function renderProducts() {
  const visibleProducts = activeCategory === "Todo"
    ? products
    : products.filter((product) => product.category === activeCategory);

  productsTable.replaceChildren(
    ...visibleProducts.map((product) => {
      const status = getStatus(product);
      const row = document.createElement("tr");
      row.innerHTML = `
        <td><img class="table-product-thumbnail img-fluid img-thumbnail object-fit-cover" src="${getProductImage(product)}" alt=""></td>
        <td><span class="badge status ${status.className}">${status.label}</span></td>
        <th scope="row">${escapeHTML(product.name)}</th>
        <td>${escapeHTML(product.category || "-")}</td>
        <td>${product.stock} unid.</td>
        <td>${product.minStock} unid.</td>
        <td>${escapeHTML(product.supplier || product.brand || "-")}</td>
      `;
      return row;
    }),
  );
}

previousCategories.addEventListener("click", () => {
  if (categoryPage > 0) {
    categoryPage -= 1;
    renderCategories();
  }
});

nextCategories.addEventListener("click", () => {
  if (!nextCategories.disabled) {
    categoryPage += 1;
    renderCategories();
  }
});

window.addEventListener("storage", (event) => {
  if (event.key === STORAGE_KEY) window.location.reload();
});

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") window.location.reload();
});

renderCategories();
renderProducts();
