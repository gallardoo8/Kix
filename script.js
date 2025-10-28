/* script.js — lógica para la versión sin React */

/* ---------- Mock data (basado en tu TSX) ---------- */
const products = [
  { id: '1', name: 'Jordan 1 Retro Low OG SP Fragment x Travis Scott', price: 3299, image: 'https://via.placeholder.com/640x480?text=Jordan+1+Retro+Low', isNew: true },
  { id: '2', name: 'Jordan 1 Low Travis Scott Canary', price: 3299, image: 'https://via.placeholder.com/640x480?text=Jordan+1+Canary' },
  { id: '3', name: 'On running Cloudnova', price: 2999, image: 'https://via.placeholder.com/640x480?text=On+Cloudnova' }
];

const blogPosts = [
  { id: '1', title: 'Colaboración exclusiva: Bad Bunny x Kix', category: 'Colaboraciones', excerpt: 'El artista puertorriqueño lanza su primera colección...', content: 'Contenido completo del post 1', date:'12 de Octubre, 2025', image:'https://via.placeholder.com/640x360?text=Bad+Bunny' },
  { id: '2', title: 'Street Style 2025: Las siluetas que dominan', category: 'Tendencias', excerpt: 'De las pasarelas a las calles...', content: 'Contenido completo del post 2', date:'10 de Octubre, 2025', image:'https://via.placeholder.com/640x360?text=Street+Style' },
  { id: '3', title: 'Influencer Spotlight: @SneakerheadMX', category: 'Influencers', excerpt: 'Entrevista exclusiva...', content: 'Contenido completo del post 3', date:'8 de Octubre, 2025', image:'https://via.placeholder.com/640x360?text=Influencer' },
  { id: '4', title: 'Drop Alert: Travis Scott x Kix - Edición Limitada', category: 'Lanzamientos', excerpt: 'Se acerca el lanzamiento más esperado...', content: 'Contenido completo del post 4', date:'5 de Octubre, 2025', image:'https://via.placeholder.com/640x360?text=Drop+Alert' }
];

/* ---------- Estado ---------- */
let cart = [];
let user = null;
const FREE_SHIPPING_THRESHOLD = 5000;

/* ---------- Helpers UI ---------- */
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

function notify(msg, timeout = 3000) {
  const container = $('#toasts');
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = msg;
  container.appendChild(t);
  setTimeout(() => { t.style.opacity = '0'; setTimeout(()=>t.remove(), 300); }, timeout);
}

/* ---------- Renderers ---------- */
function renderProducts() {
  const grid = $('#productsGrid');
  grid.innerHTML = '';
  products.forEach(p => {
    const card = document.createElement('article');
    card.className = 'product-card card';
    card.innerHTML = `
      <img src="${p.image}" alt="${p.name}" />
      <div class="product-meta">
        <div class="product-name">${p.name}</div>
        <div class="product-price">$${p.price}</div>
      </div>
      <div class="sizes small">
        <button class="size-btn" data-size="S">S</button>
        <button class="size-btn" data-size="M">M</button>
        <button class="size-btn" data-size="L">L</button>
        <button class="size-btn" data-size="XL">XL</button>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:0.5rem">
        <button class="btn add-cart">Añadir al carrito</button>
        ${p.isNew ? '<span class="muted small">Nuevo</span>' : ''}
      </div>
    `;
    // default selected size
    let selectedSize = '';
    card.querySelectorAll('.size-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        selectedSize = btn.dataset.size;
        card.querySelectorAll('.size-btn').forEach(b=>b.style.outline='none');
        btn.style.outline = '2px solid rgba(0,0,0,0.08)';
      });
    });

    card.querySelector('.add-cart').addEventListener('click', () => {
      if (!selectedSize) {
        notify('Selecciona una talla antes de añadir');
        return;
      }
      addToCart({ ...p }, selectedSize);
    });

    grid.appendChild(card);
  });
}

function renderBlog() {
  const grid = $('#blogGrid');
  grid.innerHTML = '';
  blogPosts.forEach(post => {
    const el = document.createElement('article');
    el.className = 'card';
    el.innerHTML = `
      <img src="${post.image}" alt="${post.title}" />
      <h4>${post.title}</h4>
      <p class="muted small">${post.excerpt}</p>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;">
        <span class="small muted">${post.date}</span>
        <button class="btn read-post">Leer</button>
      </div>
    `;
    el.querySelector('.read-post').addEventListener('click', () => {
      notify(`Abrir post: ${post.title}`);
      // Para simplificar, abrimos el contenido en nueva ventana mínima
      const w = window.open('', '_blank', 'width=650,height=520');
      w.document.write(`<h2>${post.title}</h2><p><em>${post.date} — ${post.category}</em></p><img src="${post.image}" style="max-width:100%"><p>${post.content}</p>`);
    });
    grid.appendChild(el);
  });
}

function updateCartUI() {
  const count = cart.reduce((s,i)=>s+i.quantity,0);
  $('#cartCount').textContent = count;
  $('#cartItemsCount').textContent = count;
  $('#cartItemsContainer').innerHTML = '';
  if (cart.length === 0) {
    $('#cartItemsContainer').innerHTML = `<p class="muted small">Tu carrito está vacío.</p>`;
    $('#cartTotal').textContent = `$0`;
    $('#freeShippingMsg').style.display = 'block';
    return;
  }
  cart.forEach(item => {
    const div = document.createElement('div');
    div.className = 'cart-item';
    div.innerHTML = `
      <img src="${item.image}" alt="${item.name}" />
      <div style="flex:1;">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <div><strong>${item.name}</strong><div class="small muted">Talla: ${item.size}</div></div>
          <div style="text-align:right"><div class="product-price">$${item.price}</div><div class="small muted">x ${item.quantity}</div></div>
        </div>
        <div style="margin-top:8px;display:flex;gap:0.5rem;align-items:center">
          <div class="qty-controls">
            <button class="btn small dec">-</button>
            <div style="padding:0 0.5rem">${item.quantity}</div>
            <button class="btn small inc">+</button>
          </div>
          <button class="btn small remove muted">Eliminar</button>
        </div>
      </div>
    `;
    div.querySelector('.inc').addEventListener('click', () => updateQuantity(item.id, item.size, +1));
    div.querySelector('.dec').addEventListener('click', () => updateQuantity(item.id, item.size, -1));
    div.querySelector('.remove').addEventListener('click', () => removeFromCart(item.id, item.size));
    $('#cartItemsContainer').appendChild(div);
  });

  const total = cart.reduce((s,i)=>s + i.price * i.quantity,0);
  $('#cartTotal').textContent = `$${total}`;
  $('#freeShippingMsg').style.display = total >= FREE_SHIPPING_THRESHOLD ? 'none' : 'block';
}

/* ---------- Cart actions ---------- */
function addToCart(product, size) {
  const existing = cart.find(it => it.id === product.id && it.size === size);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ ...product, quantity: 1, size });
  }
  updateCartUI();
  notify(`Producto agregado al carrito - Talla ${size}`);
}

function updateQuantity(id, size, delta) {
  cart = cart.map(item => item.id === id && item.size === size ? { ...item, quantity: Math.max(0, item.quantity + delta) } : item).filter(i => i.quantity > 0);
  updateCartUI();
}

function removeFromCart(id, size) {
  cart = cart.filter(i => !(i.id === id && i.size === size));
  updateCartUI();
  notify('Producto eliminado del carrito');
}

/* ---------- Modals & Events ---------- */
function openCart() { $('#cartModal').classList.remove('hidden'); }
function closeCart() { $('#cartModal').classList.add('hidden'); }
function openProfile() { $('#profileModal').classList.remove('hidden'); }
function closeProfile() { $('#profileModal').classList.add('hidden'); }

document.addEventListener('click', (e) => {
  if (e.target.matches('#cartBtn') || e.target.closest('#cartBtn')) openCart();
});
$('#closeCart').addEventListener('click', closeCart);
$('#continueShopping').addEventListener('click', closeCart);
$('#checkoutBtn').addEventListener('click', () => {
  if (cart.length === 0) { notify('Tu carrito está vacío'); return; }
  notify('Checkout simulado — Gracias por tu compra');
  cart = [];
  updateCartUI();
  closeCart();
});

/* Profile modal */
$('#profileBtn').addEventListener('click', openProfile);
$('#closeProfile').addEventListener('click', closeProfile);
$('#toRegister').addEventListener('click', () => {
  $('#loginForm').classList.add('hidden');
  $('#registerForm').classList.remove('hidden');
  $('#profileTitle').textContent = 'Registro';
});
$('#toLogin').addEventListener('click', () => {
  $('#loginForm').classList.remove('hidden');
  $('#registerForm').classList.add('hidden');
  $('#profileTitle').textContent = 'Iniciar sesión';
});
$('#loginSubmit').addEventListener('click', () => {
  const name = $('#loginName').value.trim();
  const email = $('#loginEmail').value.trim();
  if (!name || !email) { notify('Completa nombre y email'); return; }
  user = { name, email };
  notify(`¡Bienvenido ${name}!`);
  closeProfile();
});
$('#registerSubmit').addEventListener('click', () => {
  const name = $('#regName').value.trim();
  const email = $('#regEmail').value.trim();
  const pw = $('#regPassword').value;
  if (!name || !email || !pw) { notify('Completa todos los campos'); return; }
  user = { name, email };
  notify('¡Registro exitoso! Bienvenido a Kix');
  closeProfile();
});

/* Scroll nav */
$$('.nav-btn').forEach(b => {
  b.addEventListener('click', () => {
    const target = document.getElementById(b.dataset.scroll);
    if (target) target.scrollIntoView({ behavior: 'smooth' });
  });
});
$$('[data-scroll]').forEach(b => b.addEventListener('click', (ev) => {
  const id = b.dataset.scroll;
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth' });
}));

/* Search */
$('#searchInput').addEventListener('input', (ev) => {
  const q = ev.target.value.toLowerCase();
  const filtered = products.filter(p => p.name.toLowerCase().includes(q));
  // re-render minimal
  const grid = $('#productsGrid');
  grid.innerHTML = '';
  filtered.forEach(p => {
    const card = document.createElement('article');
    card.className = 'product-card card';
    card.innerHTML = `
      <img src="${p.image}" alt="${p.name}" />
      <div class="product-meta">
        <div class="product-name">${p.name}</div>
        <div class="product-price">$${p.price}</div>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:0.5rem">
        <button class="btn add-cart">Añadir al carrito</button>
        ${p.isNew ? '<span class="muted small">Nuevo</span>' : ''}
      </div>
    `;
    card.querySelector('.add-cart').addEventListener('click', () => { notify('Selecciona talla en la vista principal'); });
    grid.appendChild(card);
  });
});

/* Init */
renderProducts();
renderBlog();
updateCartUI();

/* Close modals on Esc */
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeCart();
    closeProfile();
  }
});

/* Click outside modal to close */
$$('.modal').forEach(mod => {
  mod.addEventListener('click', (e) => {
    if (e.target === mod) { mod.classList.add('hidden'); }
  });
});
