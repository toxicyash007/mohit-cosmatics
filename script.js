function formatCurrency(value) {
  return "Rs. " + value.toFixed(0);
}

function productCard(product) {
  const badges = [];
  if (product.bestSeller) badges.push('<span class="badge badge-blue">Best Seller</span>');
  if (product.newArrival) badges.push('<span class="badge badge-pink">New Arrival</span>');

  return `
    <article class="product-card">
      <div class="product-media ${product.theme}">
        <div class="product-shape"></div>
      </div>
      <div class="product-info">
        <div class="product-badges">${badges.join("")}</div>
        <p class="product-category">${product.categoryLabel}</p>
        <h3>${product.name}</h3>
        <p class="product-copy">${product.description}</p>
        <div class="product-meta-row">
          <span>${product.shades} Shades</span>
          <strong>${formatCurrency(product.price)}</strong>
        </div>
        <a class="button button-primary product-button" href="product.html?id=${product.id}">View Details</a>
      </div>
    </article>
  `;
}

function filteredProducts(options = {}) {
  const query = (options.query || "").toLowerCase();
  return window.PRODUCTS.filter((product) => {
    const categoryMatch = !options.category || options.category === "all" || product.category === options.category;
    const searchMatch = !query || `${product.name} ${product.categoryLabel} ${product.description}`.toLowerCase().includes(query);
    const minMatch = options.minPrice == null || product.price >= options.minPrice;
    const maxMatch = options.maxPrice == null || product.price <= options.maxPrice;
    const tagMatch = !options.tag || (options.tag === "bestseller" ? product.bestSeller : product.newArrival);
    return categoryMatch && searchMatch && minMatch && maxMatch && tagMatch;
  });
}

function renderGrid(grid, products) {
  grid.innerHTML = products.map(productCard).join("");
}

function renderHomeGrids() {
  document.querySelectorAll("[data-product-grid]").forEach((grid) => {
    const tag = grid.dataset.tag || "";
    const limit = Number(grid.dataset.limit || 0);
    const items = filteredProducts({ tag }).slice(0, limit || undefined);
    renderGrid(grid, items);
  });
}

function renderListingPage() {
  const grid = document.querySelector("[data-listing-grid]");
  if (!grid) return;

  const search = document.querySelector("#search");
  const category = document.querySelector("#category");
  const price = document.querySelector("#price");
  const sort = document.querySelector("#sort");
  const count = document.querySelector("[data-results-count]");
  const params = new URLSearchParams(window.location.search);

  if (params.get("category")) category.value = params.get("category");
  let activeTag = params.get("tag") || "";
  document.querySelectorAll("[data-tag-filter]").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.tagFilter === activeTag);
  });

  function update() {
    let minPrice = null;
    let maxPrice = null;
    if (price.value === "0-300") {
      minPrice = 0;
      maxPrice = 300;
    } else if (price.value === "301-500") {
      minPrice = 301;
      maxPrice = 500;
    } else if (price.value === "501-1000") {
      minPrice = 501;
      maxPrice = 1000;
    }

    let items = filteredProducts({
      query: search.value,
      category: category.value,
      minPrice,
      maxPrice,
      tag: activeTag
    });

    if (sort.value === "price-low") items.sort((a, b) => a.price - b.price);
    if (sort.value === "price-high") items.sort((a, b) => b.price - a.price);
    if (sort.value === "new") items.sort((a, b) => Number(b.newArrival) - Number(a.newArrival));

    count.textContent = String(items.length);
    renderGrid(grid, items);
  }

  [search, category, price, sort].forEach((element) => element.addEventListener("input", update));
  [category, price, sort].forEach((element) => element.addEventListener("change", update));

  document.querySelectorAll("[data-tag-filter]").forEach((button) => {
    button.addEventListener("click", () => {
      const nextTag = button.dataset.tagFilter || "";
      activeTag = activeTag === nextTag ? "" : nextTag;
      document.querySelectorAll("[data-tag-filter]").forEach((item) => {
        item.classList.toggle("is-active", item.dataset.tagFilter === activeTag);
      });
      update();
    });
  });

  update();
}

function renderCategoryPage() {
  const title = document.querySelector("[data-category-title]");
  const copy = document.querySelector("[data-category-copy]");
  const grid = document.querySelector("[data-category-grid]");
  if (!grid) return;

  const params = new URLSearchParams(window.location.search);
  const category = params.get("category") || "face";
  const match = window.CATEGORIES.find((item) => item.slug === category) || window.CATEGORIES[0];
  title.textContent = match.name + " Collection";
  copy.textContent = match.description;
  renderGrid(grid, filteredProducts({ category: match.slug }));
}

function renderProductPage() {
  const shell = document.querySelector("[data-product-shell]");
  if (!shell) return;

  const params = new URLSearchParams(window.location.search);
  const id = Number(params.get("id"));
  const product = window.PRODUCTS.find((item) => item.id === id) || window.PRODUCTS[0];

  shell.innerHTML = `
    <div class="product-detail-media ${product.theme}">
      <div class="product-shape"></div>
    </div>
    <div class="product-detail-copy">
      <p class="eyebrow">${product.categoryLabel}</p>
      <h1>${product.name}</h1>
      <p class="lead">${product.description}</p>
      <div class="detail-badges">
        ${product.bestSeller ? '<span class="badge badge-blue">Best Seller</span>' : ""}
        ${product.newArrival ? '<span class="badge badge-pink">New Arrival</span>' : ""}
      </div>
      <div class="detail-points">
        <div><span>Price</span><strong>${formatCurrency(product.price)}</strong></div>
        <div><span>Shades</span><strong>${product.shades}</strong></div>
        <div><span>Finish</span><strong>${product.finish}</strong></div>
      </div>
      <p class="detail-description">${product.longDescription}</p>
      <div class="hero-actions">
        <a class="button button-primary" href="products.html">Back to Products</a>
        <a class="button button-secondary" href="contact.html">Enquire Now</a>
      </div>
    </div>
  `;
}

document.addEventListener("DOMContentLoaded", () => {
  renderHomeGrids();
  renderListingPage();
  renderCategoryPage();
  renderProductPage();
});
