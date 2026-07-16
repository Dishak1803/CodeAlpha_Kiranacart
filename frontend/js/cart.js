async function loadCart() {
  const container = document.getElementById('cart-container');

  if (!isLoggedIn()) {
    container.innerHTML = `
      <div class="empty-state">
        <h3>Log in to view your cart</h3>
        <p>Your cart is saved to your account.</p>
        <a href="login.html" class="btn btn-primary">Log In</a>
      </div>`;
    return;
  }

  try {
    const items = await apiRequest('/cart', { auth: true });

    if (items.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <h3>Your cart is empty</h3>
          <p>Add a few essentials to get started.</p>
          <a href="index.html" class="btn btn-primary">Browse Products</a>
        </div>`;
      return;
    }

    const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const deliveryFee = subtotal >= 499 ? 0 : 40;
    const total = subtotal + deliveryFee;

    container.innerHTML = `
      <div class="cart-layout">
        <div id="items-col">
          ${items.map(i => cartItemHtml(i)).join('')}
        </div>
        <div class="summary-box">
          <h3>Order Summary</h3>
          <div class="summary-row"><span>Subtotal</span><span>${formatPrice(subtotal)}</span></div>
          <div class="summary-row"><span>Delivery</span><span>${deliveryFee === 0 ? 'Free' : formatPrice(deliveryFee)}</span></div>
          <div class="summary-row total"><span>Total</span><span>${formatPrice(total)}</span></div>
          <a href="checkout.html" class="btn btn-primary btn-block" style="margin-top:16px; display:block;">Proceed to Checkout</a>
        </div>
      </div>
    `;

    items.forEach(i => attachItemHandlers(i));
  } catch (err) {
    container.innerHTML = `<div class="empty-state"><h3>Couldn't load your cart</h3><p>${err.message}</p></div>`;
  }
}

function cartItemHtml(i) {
  return `
    <div class="cart-item" id="item-${i.cart_item_id}">
      <img src="${i.image_url}" alt="${i.name}">
      <div>
        <div class="name">${i.name}</div>
        <div class="unit-price">${formatPrice(i.price)} each</div>
        <div class="qty-stepper" style="margin-top:8px;">
          <button type="button" class="cart-minus" data-id="${i.cart_item_id}">−</button>
          <span>${i.quantity}</span>
          <button type="button" class="cart-plus" data-id="${i.cart_item_id}">+</button>
        </div>
        <button class="remove-link" data-id="${i.cart_item_id}">Remove</button>
      </div>
      <div class="price-tag">${formatPrice(i.price * i.quantity)}</div>
    </div>
  `;
}

function attachItemHandlers(item) {
  const plus = document.querySelector(`.cart-plus[data-id="${item.cart_item_id}"]`);
  const minus = document.querySelector(`.cart-minus[data-id="${item.cart_item_id}"]`);
  const remove = document.querySelector(`.remove-link[data-id="${item.cart_item_id}"]`);

  plus.addEventListener('click', () => updateQty(item.cart_item_id, item.quantity + 1));
  minus.addEventListener('click', () => {
    if (item.quantity > 1) updateQty(item.cart_item_id, item.quantity - 1);
    else removeItem(item.cart_item_id);
  });
  remove.addEventListener('click', () => removeItem(item.cart_item_id));
}

async function updateQty(cartItemId, quantity) {
  try {
    await apiRequest(`/cart/${cartItemId}`, { method: 'PUT', auth: true, body: { quantity } });
    loadCart();
    renderNav();
  } catch (err) {
    showToast(err.message);
  }
}

async function removeItem(cartItemId) {
  try {
    await apiRequest(`/cart/${cartItemId}`, { method: 'DELETE', auth: true });
    showToast('Item removed.');
    loadCart();
    renderNav();
  } catch (err) {
    showToast(err.message);
  }
}

document.addEventListener('DOMContentLoaded', loadCart);
