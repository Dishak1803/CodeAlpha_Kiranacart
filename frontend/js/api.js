// Change this if your backend runs on a different port
const API_BASE = 'http://localhost:5000/api';

function getToken() {
  return localStorage.getItem('kc_token');
}

function getUser() {
  const u = localStorage.getItem('kc_user');
  return u ? JSON.parse(u) : null;
}

function setSession(token, user) {
  localStorage.setItem('kc_token', token);
  localStorage.setItem('kc_user', JSON.stringify(user));
}

function clearSession() {
  localStorage.removeItem('kc_token');
  localStorage.removeItem('kc_user');
}

function isLoggedIn() {
  return !!getToken();
}

async function apiRequest(path, { method = 'GET', body = null, auth = false } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (auth) {
    const token = getToken();
    if (!token) {
      window.location.href = 'login.html';
      throw new Error('Not authenticated');
    }
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : null
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.message || 'Something went wrong.');
  }
  return data;
}

function showToast(message) {
  let toast = document.querySelector('.toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2200);
}

function formatPrice(n) {
  return `₹${Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

// Renders the header nav (login/logout state + cart count) on every page
async function renderNav() {
  const actionsEl = document.getElementById('nav-actions');
  if (!actionsEl) return;

  const user = getUser();
  let cartCount = 0;

  if (isLoggedIn()) {
    try {
      const items = await apiRequest('/cart', { auth: true });
      cartCount = items.reduce((sum, i) => sum + i.quantity, 0);
    } catch (e) { /* ignore if token expired */ }
  }

  actionsEl.innerHTML = `
    ${user ? `<span class="linklike">Hi, ${user.name.split(' ')[0]}</span>` : ''}
    ${isLoggedIn() ? `<a href="orders.html" class="linklike">My Orders</a>` : ''}
    ${isLoggedIn()
      ? `<button class="linklike" id="logout-btn">Log out</button>`
      : `<a href="login.html" class="linklike">Log in</a>`}
    <a href="cart.html" class="cart-link">Cart${cartCount > 0 ? `<span class="cart-count">${cartCount}</span>` : ''}</a>
  `;

  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      clearSession();
      showToast('Logged out.');
      setTimeout(() => window.location.href = 'index.html', 600);
    });
  }
}

document.addEventListener('DOMContentLoaded', renderNav);
