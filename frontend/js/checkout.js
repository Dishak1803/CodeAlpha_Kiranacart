async function loadCheckout() {
  const container = document.getElementById('checkout-container');

  if (!isLoggedIn()) {
    window.location.href = 'login.html?redirect=checkout.html';
    return;
  }

  try {
    const items = await apiRequest('/cart', { auth: true });
    if (items.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <h3>Your cart is empty</h3>
          <a href="index.html" class="btn btn-primary">Browse Products</a>
        </div>`;
      return;
    }

    const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const deliveryFee = subtotal >= 499 ? 0 : 40;
    const total = subtotal + deliveryFee;
    const user = getUser();

    container.innerHTML = `
      <div class="cart-layout">
        <div>
          <div class="auth-wrap" style="margin:0;">
            <h1 style="font-size:20px;">Shipping details</h1>
            <p class="lead">Where should we deliver this order?</p>
            <div id="checkout-msg" class="form-msg"></div>
            <div class="field">
              <label for="full-name">Full name</label>
              <input id="full-name" value="${user ? user.name : ''}" />
            </div>
            <div class="field">
              <label for="address">Delivery address</label>
              <textarea id="address" rows="3" placeholder="House no., street, area, city, state, PIN"></textarea>
            </div>
            <div class="field">
              <label for="phone">Phone number</label>
              <input id="phone" placeholder="10-digit mobile number" />
            </div>
            <button class="btn btn-primary btn-block" id="place-order-btn">Place Order — ${formatPrice(total)}</button>
          </div>
        </div>
        <div class="summary-box">
          <h3>Order Summary</h3>
          ${items.map(i => `<div class="summary-row"><span>${i.name} × ${i.quantity}</span><span>${formatPrice(i.price * i.quantity)}</span></div>`).join('')}
          <div class="summary-row"><span>Delivery</span><span>${deliveryFee === 0 ? 'Free' : formatPrice(deliveryFee)}</span></div>
          <div class="summary-row total"><span>Total</span><span>${formatPrice(total)}</span></div>
        </div>
      </div>
    `;

    document.getElementById('place-order-btn').addEventListener('click', placeOrder);
  } catch (err) {
    container.innerHTML = `<div class="empty-state"><h3>Couldn't load checkout</h3><p>${err.message}</p></div>`;
  }
}

async function placeOrder() {
  const msgEl = document.getElementById('checkout-msg');
  const name = document.getElementById('full-name').value.trim();
  const address = document.getElementById('address').value.trim();
  const phone = document.getElementById('phone').value.trim();

  if (!name || !address || !phone) {
    msgEl.className = 'form-msg error';
    msgEl.textContent = 'Please fill in your name, address and phone number.';
    return;
  }
  if (!/^\d{10}$/.test(phone)) {
    msgEl.className = 'form-msg error';
    msgEl.textContent = 'Please enter a valid 10-digit phone number.';
    return;
  }

  const shippingAddress = `${name}, ${address} (Phone: ${phone})`;

  try {
    const result = await apiRequest('/orders', { method: 'POST', auth: true, body: { shippingAddress } });
    window.location.href = `orders.html?justPlaced=${result.orderId}`;
  } catch (err) {
    msgEl.className = 'form-msg error';
    msgEl.textContent = err.message;
  }
}

document.addEventListener('DOMContentLoaded', loadCheckout);
