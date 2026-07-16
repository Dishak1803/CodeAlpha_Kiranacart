let currentQty = 1;
let currentProduct = null;

function getProductIdFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get('id');
}

function stockNote(stock) {
  if (stock <= 0) return `<div class="stock-note out">Out of stock</div>`;
  if (stock <= 10) return `<div class="stock-note low">Only ${stock} left — order soon</div>`;
  return `<div class="stock-note in">In stock</div>`;
}

function renderProduct(p) {
  const container = document.getElementById('pd-container');
  container.innerHTML = `
    <div class="pd-wrap">
      <div class="pd-image"><img src="${p.image_url}" alt="${p.name}"></div>
      <div class="pd-info">
        <span class="cat">${p.category || ''}</span>
        <h1>${p.name}</h1>
        <div class="price-tag">${formatPrice(p.price)} <small>/ unit</small></div>
        <p class="desc">${p.description || 'No description available for this product.'}</p>
        ${stockNote(p.stock)}
        <div class="qty-row">
          <div class="qty-stepper">
            <button id="qty-minus" type="button">−</button>
            <span id="qty-val">1</span>
            <button id="qty-plus" type="button">+</button>
          </div>
          <button class="btn btn-primary" id="add-cart-btn" ${p.stock <= 0 ? 'disabled' : ''}>Add to Cart</button>
        </div>
      </div>
    </div>
  `;

  document.getElementById('qty-minus').addEventListener('click', () => {
    if (currentQty > 1) { currentQty--; document.getElementById('qty-val').textContent = currentQty; }
  });
  document.getElementById('qty-plus').addEventListener('click', () => {
    if (currentQty < p.stock) { currentQty++; document.getElementById('qty-val').textContent = currentQty; }
  });
  document.getElementById('add-cart-btn').addEventListener('click', () => addToCart(p.id));
}

async function addToCart(productId) {
  if (!isLoggedIn()) {
    showToast('Please log in to add items to your cart.');
    setTimeout(() => window.location.href = `login.html?redirect=product.html?id=${productId}`, 900);
    return;
  }
  try {
    await apiRequest('/cart', { method: 'POST', auth: true, body: { productId, quantity: currentQty } });
    showToast('Added to cart.');
    renderNav();
  } catch (err) {
    showToast(err.message);
  }
}

async function loadProduct() {
  const id = getProductIdFromUrl();
  const container = document.getElementById('pd-container');
  if (!id) {
    container.innerHTML = `<div class="empty-state"><h3>No product selected</h3><a href="index.html" class="btn btn-outline">Back to store</a></div>`;
    return;
  }
  try {
    currentProduct = await apiRequest(`/products/${id}`);
    renderProduct(currentProduct);
  } catch (err) {
    container.innerHTML = `<div class="empty-state"><h3>Product not found</h3><p>${err.message}</p><a href="index.html" class="btn btn-outline">Back to store</a></div>`;
  }
}

document.addEventListener('DOMContentLoaded', loadProduct);

document.addEventListener('DOMContentLoaded', () => {
  const searchForm = document.getElementById('search-form');
  searchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const term = document.getElementById('search-input').value.trim();
    window.location.href = `index.html?search=${encodeURIComponent(term)}`;
  });
});
