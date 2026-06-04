const PRODUCTS = [
  { id: 'mug',     name: 'Ceramic Mug',       desc: 'Stoneware, warm sand glaze. Holds 12oz.',     price: 18, emoji: '☕', tint: '#f6e6c4' },
  { id: 'tote',    name: 'Canvas Tote',       desc: 'Heavyweight cotton, roomy interior pocket.',  price: 22, emoji: '👜', tint: '#dfe7f5' },
  { id: 'candle',  name: 'Soy Candle',        desc: 'Fig & cedar. 40-hour burn time.',             price: 26, emoji: '🕯️', tint: '#f4dcdc' },
  { id: 'journal', name: 'Linen Journal',     desc: '120 dotted pages. Lay-flat binding.',         price: 16, emoji: '📓', tint: '#e6e8d8' },
  { id: 'plant',   name: 'Mini Planter',      desc: 'Hand-thrown, drainage hole included.',        price: 24, emoji: '🪴', tint: '#dbe9d9' },
  { id: 'soap',    name: 'Olive Oil Soap',    desc: 'Triple-milled with rosemary essential oil.',  price: 12, emoji: '🧼', tint: '#e9e1f0' },
];

const cart = new Map();

const $ = (id) => document.getElementById(id);
const grid = $('productGrid');
const drawer = $('cartDrawer');
const scrim = $('scrim');
const cartItems = $('cartItems');
const cartTotal = $('cartTotal');
const cartCount = $('cartCount');
const toast = $('toast');

function money(n) {
  return '$' + n.toFixed(2);
}

function renderProducts() {
  grid.innerHTML = PRODUCTS.map(p => `
    <article class="product">
      <div class="product-art" style="background:${p.tint}">${p.emoji}</div>
      <div class="product-body">
        <div class="product-name">${p.name}</div>
        <div class="product-desc">${p.desc}</div>
        <div class="product-row">
          <span class="product-price">${money(p.price)}</span>
          <button class="add-btn" data-id="${p.id}">Add to cart</button>
        </div>
      </div>
    </article>
  `).join('');

  grid.querySelectorAll('.add-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      addToCart(btn.dataset.id);
    });
  });
}

function addToCart(id) {
  const product = PRODUCTS.find(p => p.id === id);
  if (!product) return;
  cart.set(id, (cart.get(id) || 0) + 1);
  renderCart();
  showToast(`Added ${product.name}`);
}

function changeQty(id, delta) {
  const next = (cart.get(id) || 0) + delta;
  if (next <= 0) cart.delete(id);
  else cart.set(id, next);
  renderCart();
}

function renderCart() {
  const entries = [...cart.entries()];
  const count = entries.reduce((sum, [, q]) => sum + q, 0);
  const total = entries.reduce((sum, [id, q]) => {
    const p = PRODUCTS.find(x => x.id === id);
    return sum + (p ? p.price * q : 0);
  }, 0);

  cartCount.textContent = count;

  if (entries.length === 0) {
    cartItems.innerHTML = `<div class="cart-empty">Your cart is empty.<br/>Pick something nice ✨</div>`;
  } else {
    cartItems.innerHTML = entries.map(([id, qty]) => {
      const p = PRODUCTS.find(x => x.id === id);
      return `
        <div class="cart-line">
          <div class="cart-thumb" style="background:${p.tint}">${p.emoji}</div>
          <div class="cart-line-info">
            <span class="cart-line-name">${p.name}</span>
            <span class="cart-line-meta">${money(p.price)} each</span>
            <div class="qty">
              <button data-id="${id}" data-delta="-1" aria-label="Decrease">−</button>
              <span>${qty}</span>
              <button data-id="${id}" data-delta="1" aria-label="Increase">+</button>
            </div>
          </div>
          <div class="cart-line-price">${money(p.price * qty)}</div>
        </div>
      `;
    }).join('');

    cartItems.querySelectorAll('.qty button').forEach(btn => {
      btn.addEventListener('click', () => {
        changeQty(btn.dataset.id, parseInt(btn.dataset.delta, 10));
      });
    });
  }

  cartTotal.textContent = money(total);
}

function openCart() {
  drawer.classList.add('open');
  scrim.classList.add('open');
  drawer.setAttribute('aria-hidden', 'false');
}
function closeCart() {
  drawer.classList.remove('open');
  scrim.classList.remove('open');
  drawer.setAttribute('aria-hidden', 'true');
}

let toastTimer;
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 1600);
}

$('cartBtn').addEventListener('click', openCart);
$('closeCart').addEventListener('click', closeCart);
scrim.addEventListener('click', closeCart);
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeCart();
});

$('checkoutBtn').addEventListener('click', () => {
  if (cart.size === 0) {
    showToast('Your cart is empty');
    return;
  }
  showToast('Checkout is coming soon — thanks!');
});

renderProducts();
renderCart();
