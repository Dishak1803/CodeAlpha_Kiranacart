const CATEGORIES = ['All', 'Grocery', 'Beverages', 'Spices', 'Snacks', 'Household'];
let activeCategory = 'All';

function renderChips() {
  const chipRow = document.getElementById('chip-row');
  if (!chipRow) return;
  chipRow.innerHTML = CATEGORIES.map(cat =>
    `<button class="chip ${cat === activeCategory ? 'active' : ''}" data-cat="${cat}">${cat}</button>`
  ).join('');

  chipRow.querySelectorAll('.chip').forEach(chip => {
    chip.addEventListener('click', () => {
      activeCategory = chip.dataset.cat;
      renderChips();
      loadProducts();
    });
  });
}

function productCard(p) {
  return `
    <a class="card" href="product.html?id=${p.id}">
      <img class="thumb" src="${p.image_url}" alt="${p.name}" loading="lazy">
      <div class="body">
        <span class="cat">${p.category || ''}</span>
        <div class="name">${p.name}</div>
        <div class="price-tag">${formatPrice(p.price)} <small>/ unit</small></div>
      </div>
    </a>
  `;
}

async function loadProducts(searchTerm = '') {
  const grid = document.getElementById('product-grid');
  const title = document.getElementById('grid-title');
  grid.innerHTML = '<p>Loading products…</p>';

  try {
    let path = '/products?';
    if (activeCategory !== 'All') path += `category=${encodeURIComponent(activeCategory)}&`;
    if (searchTerm) path += `search=${encodeURIComponent(searchTerm)}`;

    const products = await apiRequest(path);
    title.textContent = searchTerm ? `Results for "${searchTerm}"` : (activeCategory === 'All' ? 'All Products' : activeCategory);

    if (products.length === 0) {
      grid.innerHTML = `<div class="empty-state"><h3>No products found</h3><p>Try a different search or category.</p></div>`;
      return;
    }
    grid.innerHTML = products.map(productCard).join('');
  } catch (err) {
    grid.innerHTML = `<div class="empty-state"><h3>Couldn't load products</h3><p>${err.message}. Is the backend server running?</p></div>`;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  renderChips();

  const urlSearch = new URLSearchParams(window.location.search).get('search') || '';
  if (urlSearch) document.getElementById('search-input').value = urlSearch;
  loadProducts(urlSearch);

  const searchForm = document.getElementById('search-form');
  searchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const term = document.getElementById('search-input').value.trim();
    activeCategory = 'All';
    renderChips();
    loadProducts(term);
  });
});
