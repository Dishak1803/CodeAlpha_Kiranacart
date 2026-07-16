async function loadOrders() {
  const container = document.getElementById('orders-container');

  if (!isLoggedIn()) {
    window.location.href = 'login.html?redirect=orders.html';
    return;
  }

  const params = new URLSearchParams(window.location.search);
  const justPlaced = params.get('justPlaced');

  try {
    const orders = await apiRequest('/orders', { auth: true });

    if (orders.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <h3>No orders yet</h3>
          <p>Once you place an order, it'll show up here.</p>
          <a href="index.html" class="btn btn-primary">Browse Products</a>
        </div>`;
      return;
    }

    container.innerHTML = (justPlaced ? `<div class="form-msg success">Order #${justPlaced} placed successfully!</div>` : '')
      + orders.map(orderCard).join('');
  } catch (err) {
    container.innerHTML = `<div class="empty-state"><h3>Couldn't load orders</h3><p>${err.message}</p></div>`;
  }
}

function orderCard(order) {
  const date = new Date(order.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  return `
    <div class="order-card">
      <div class="order-head">
        <div>
          <div class="oid">Order #${order.id}</div>
          <div style="font-size:12.5px; color:var(--ink-soft);">Placed on ${date}</div>
        </div>
        <span class="status-pill">${order.status}</span>
      </div>
      ${order.items.map(i => `
        <div class="order-line">
          <span>${i.name} × ${i.quantity}</span>
          <span>${formatPrice(i.price_at_purchase * i.quantity)}</span>
        </div>`).join('')}
      <div class="summary-row total" style="margin-top:10px;"><span>Total</span><span>${formatPrice(order.total_amount)}</span></div>
    </div>
  `;
}

document.addEventListener('DOMContentLoaded', loadOrders);
