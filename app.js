/* app.js
   Plaza Virtual: tiendas, modal productos, carrito deslizante, persistencia en localStorage
*/

const SHOPS = [
  {
    id: 'farmacia',
    name: 'Farmacia Vida',
    category: 'Salud',
    emoji: '💊',
    desc: 'Medicamentos, vacunas y servicios básicos.',
    products: [
      { id: 'f1', name: 'Paracetamol 500mg (20 caps)', price: 120.00, img: '', sku: 'F-001' },
      { id: 'f2', name: 'Termómetro digital', price: 450.00, img: '', sku: 'F-002' },
      { id: 'f3', name: 'Multivitamínico adulto', price: 300.00, img: '', sku: 'F-003' }
    ]
  },
  {
    id: 'cantina',
    name: 'Cantina Lúmina',
    category: 'Comida',
    emoji: '🥪',
    desc: 'Lanches, almuerzos y productos frescos.',
    products: [
      { id: 'c1', name: 'Emparedado mixto', price: 180.00, img: '', sku: 'C-001' },
      { id: 'c2', name: 'Ensalada fresca', price: 220.00, img: '', sku: 'C-002' },
      { id: 'c3', name: 'Combo café + pastel', price: 150.00, img: '', sku: 'C-003' }
    ]
  },
  {
    id: 'super',
    name: 'Supermercado Prisma',
    category: 'Supermercado',
    emoji: '🛒',
    desc: 'Abarrotes, frutas y productos del hogar.',
    products: [
      { id: 's1', name: 'Arroz 5kg', price: 420.00, img: '', sku: 'S-001' },
      { id: 's2', name: 'Aceite 1L', price: 250.00, img: '', sku: 'S-002' },
      { id: 's3', name: 'Leche UHT 1L', price: 110.00, img: '', sku: 'S-003' }
    ]
  },
  {
    id: 'cafe',
    name: 'Café Aurora',
    category: 'Café',
    emoji: '☕',
    desc: 'Café artesanal y workspace.',
    products: [
      { id: 'co1', name: 'Café americano', price: 90.00, img: '', sku: 'CO-001' },
      { id: 'co2', name: 'Croissant', price: 80.00, img: '', sku: 'CO-002' },
      { id: 'co3', name: 'Smoothie frutas', price: 140.00, img: '', sku: 'CO-003' }
    ]
  },
  {
    id: 'ropa',
    name: 'Moda Lumbre',
    category: 'Ropa',
    emoji: '👕',
    desc: 'Moda casual y asesoría.',
    products: [
      { id: 'r1', name: 'Camiseta básica', price: 350.00, img: '', sku: 'R-001' },
      { id: 'r2', name: 'Pantalón urbano', price: 900.00, img: '', sku: 'R-002' }
    ]
  },
  {
    id: 'electronicos',
    name: 'Gadgets Nodo',
    category: 'Electrónica',
    emoji: '🔌',
    desc: 'Accesorios y gadgets.',
    products: [
      { id: 'e1', name: 'Cable USB-C 1m', price: 220.00, img: '', sku: 'E-001' },
      { id: 'e2', name: 'Powerbank 10k mAh', price: 850.00, img: '', sku: 'E-002' }
    ]
  }
];

// Estado y elementos
const state = {
  viewGrid: true,
  selectedShop: null,
  cart: JSON.parse(localStorage.getItem('plaza_cart_v1') || '[]')
};

const shopsGrid = document.getElementById('shopsGrid');
const categoryFilter = document.getElementById('categoryFilter');
const searchInput = document.getElementById('searchInput');
const toggleView = document.getElementById('toggleView');

const shopModal = document.getElementById('shopModal');
const modalShopName = document.getElementById('modalShopName');
const modalShopCategory = document.getElementById('modalShopCategory');
const shopDesc = document.getElementById('shopDesc');
const productsList = document.getElementById('productsList');
const closeModal = document.getElementById('closeModal');
const productSearch = document.getElementById('productSearch');
const sortSelect = document.getElementById('sortSelect');

const cartSidebar = document.getElementById('cartSidebar');
const openCartBtn = document.getElementById('openCartBtn');
const cartFloatBtn = document.getElementById('cartFloatBtn');
const closeCartBtn = document.getElementById('closeCartBtn');
const cartItemsDiv = document.getElementById('cartItems');
const cartTotal = document.getElementById('cartTotal');
const cartCount = document.getElementById('cartCount');
const clearCartBtn = document.getElementById('clearCartBtn');
const checkoutBtn = document.getElementById('checkoutBtn');
const btnSave = document.getElementById('btnSave');

// Inicialización
function init(){
  populateCategoryFilter();
  renderShops();
  attachEvents();
  renderCartUI();
}

function populateCategoryFilter(){
  const cats = ['Todas', ...Array.from(new Set(SHOPS.map(s => s.category)))];
  cats.forEach(c => {
    const opt = document.createElement('option');
    opt.value = c; opt.textContent = c;
    categoryFilter.appendChild(opt);
  });
}

function renderShops(){
  const q = searchInput.value.trim().toLowerCase();
  const cat = categoryFilter.value || 'Todas';
  shopsGrid.innerHTML = '';
  const filtered = SHOPS.filter(s => {
    const inCat = cat === 'Todas' || s.category === cat;
    const inQuery = (s.name + ' ' + s.desc + ' ' + s.category).toLowerCase().includes(q);
    return inCat && inQuery;
  });

  if(filtered.length === 0){
    shopsGrid.innerHTML = `<div class="shop-card" style="grid-column:1/-1;text-align:center;color:var(--muted)">No se encontraron tiendas.</div>`;
    return;
  }

  filtered.forEach(shop => {
    const div = document.createElement('article');
    div.className = 'shop-card';
    div.tabIndex = 0;
    div.innerHTML = `
      <div class="shop-top">
        <div class="shop-thumb">${shop.emoji}</div>
        <div class="shop-meta">
          <h3>${shop.name}</h3>
          <p class="muted">${shop.category}</p>
          <p class="muted" style="font-size:13px;margin-top:6px">${shop.desc}</p>
        </div>
      </div>
    `;
    div.addEventListener('click', () => openShopModal(shop));
    div.addEventListener('keydown', e => { if(e.key === 'Enter') openShopModal(shop); });
    shopsGrid.appendChild(div);
  });
}

/* Modal tienda */
function openShopModal(shop){
  state.selectedShop = shop;
  modalShopName.textContent = shop.name;
  modalShopCategory.textContent = shop.category;
  shopDesc.textContent = shop.desc;
  productSearch.value = '';
  sortSelect.value = 'default';
  renderProducts(shop.products);
  shopModal.classList.remove('hidden');
  shopModal.setAttribute('aria-hidden','false');
  document.body.style.overflow = 'hidden';
}
function closeShopModal(){
  state.selectedShop = null;
  shopModal.classList.add('hidden');
  shopModal.setAttribute('aria-hidden','true');
  document.body.style.overflow = '';
}

/* Productos */
function renderProducts(products){
  productsList.innerHTML = '';
  const q = productSearch.value.trim().toLowerCase();
  if(!products) return;
  let arr = products.slice();

  const sortVal = sortSelect.value;
  if(sortVal === 'price-asc') arr.sort((a,b) => a.price - b.price);
  if(sortVal === 'price-desc') arr.sort((a,b) => b.price - a.price);

  const shown = arr.filter(p => (p.name + ' ' + (p.sku||'')).toLowerCase().includes(q));
  if(shown.length === 0){
    productsList.innerHTML = '<div class="muted">No hay productos que coincidan.</div>';
    return;
  }

  shown.forEach(p => {
    const el = document.createElement('div');
    el.className = 'product';
    el.innerHTML = `
      <div class="p-top">
        <div class="p-thumb">🛍️</div>
        <div>
          <div class="p-title">${p.name}</div>
          <div class="muted" style="font-size:12px">RD$ ${p.price.toFixed(2)}</div>
        </div>
      </div>
      <div style="display:flex;gap:8px;align-items:center;margin-top:6px">
        <button class="btn-add" data-id="${p.id}">Agregar</button>
        <div class="muted" style="font-size:12px;margin-left:auto">SKU: ${p.sku}</div>
      </div>
    `;
    const btn = el.querySelector('.btn-add');
    btn.addEventListener('click', () => addToCart(p, state.selectedShop));
    productsList.appendChild(el);
  });
}

/* Carrito: add/remove/update/persist */
function addToCart(product, shop){
  // producto único por id; si ya existe aumentar qty
  const existing = state.cart.find(it => it.productId === product.id);
  if(existing){
    existing.qty += 1;
  } else {
    state.cart.push({
      shopId: shop.id,
      shopName: shop.name,
      productId: product.id,
      name: product.name,
      price: product.price,
      qty: 1,
      sku: product.sku || ''
    });
  }
  persistCart();
  renderCartUI();
  flashToast(`${product.name} agregado`);
}

function persistCart(){
  localStorage.setItem('plaza_cart_v1', JSON.stringify(state.cart));
}

function renderCartUI(){
  // contador
  const count = state.cart.reduce((s,i)=>s+i.qty,0);
  cartCount.textContent = count;

  // lista en el sidebar
  cartItemsDiv.innerHTML = '';
  if(state.cart.length === 0){
    cartItemsDiv.innerHTML = `<div class="muted" style="padding:12px">Carrito vacío.</div>`;
    cartTotal.textContent = `RD$ 0.00`;
    return;
  }

  state.cart.forEach(item => {
    const row = document.createElement('div');
    row.className = 'cart-item';
    row.innerHTML = `
      <div class="cart-item-thumb">🛍️</div>
      <div class="item-info">
        <div class="item-name">${item.name}</div>
        <div class="item-price">RD$ ${(item.price * item.qty).toFixed(2)}</div>
        <div class="muted" style="font-size:12px">${item.shopName} • ${item.sku}</div>
      </div>
      <div>
        <div class="quantity-control">
          <button class="qty-btn" data-id="${item.productId}" data-action="dec">-</button>
          <div class="qty-display">${item.qty}</div>
          <button class="qty-btn" data-id="${item.productId}" data-action="inc">+</button>
        </div>
        <div style="margin-top:6px;text-align:right">
          <button class="btn-ghost small-remove" data-id="${item.productId}">Eliminar</button>
        </div>
      </div>
    `;
    cartItemsDiv.appendChild(row);
  });

  // attach controls
  cartItemsDiv.querySelectorAll('.qty-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = e.target.dataset.id;
      const action = e.target.dataset.action;
      changeQty(id, action === 'inc' ? 1 : -1);
    });
  });
  cartItemsDiv.querySelectorAll('.small-remove').forEach(b => {
    b.addEventListener('click', (e) => {
      const id = e.target.dataset.id;
      state.cart = state.cart.filter(x => x.productId !== id);
      persistCart();
      renderCartUI();
    });
  });

  const total = state.cart.reduce((s,i) => s + i.price * i.qty, 0);
  cartTotal.textContent = `RD$ ${total.toFixed(2)}`;
}

/* Cambiar cantidad */
function changeQty(productId, delta){
  const it = state.cart.find(x => x.productId === productId);
  if(!it) return;
  it.qty += delta;
  if(it.qty <= 0){
    state.cart = state.cart.filter(x => x.productId !== productId);
  }
  persistCart();
  renderCartUI();
}

/* Abrir / cerrar carrito */
function openCart(){
  cartSidebar.classList.add('open');
  cartSidebar.setAttribute('aria-hidden','false');
  document.body.style.overflow = 'hidden';
}
function closeCart(){
  cartSidebar.classList.remove('open');
  cartSidebar.setAttribute('aria-hidden','true');
  document.body.style.overflow = '';
}

/* Clear / Checkout */
function clearCart(){
  if(!confirm('¿Vaciar carrito?')) return;
  state.cart = [];
  persistCart();
  renderCartUI();
}
function goToCheckout(){
  // guardamos snapshot para checkout
  localStorage.setItem('plaza_checkout_snapshot', JSON.stringify({
    cart: state.cart,
    total: state.cart.reduce((s,i)=>s+i.price*i.qty,0),
    savedAt: new Date().toISOString()
  }));
  // navegación
  window.location.href = 'checkout.html';
}

/* Toast pequeño */
function flashToast(msg=''){
  const t = document.createElement('div');
  t.textContent = msg;
  t.style.position='fixed'; t.style.right='20px'; t.style.bottom='20px';
  t.style.background='rgba(20,20,30,0.9)'; t.style.color='white'; t.style.padding='10px 14px';
  t.style.borderRadius='10px'; t.style.zIndex=9999; t.style.opacity=0; t.style.transition='all .25s';
  document.body.appendChild(t);
  requestAnimationFrame(()=>{ t.style.opacity=1; t.style.transform='translateY(-6px)' });
  setTimeout(()=>{ t.style.opacity=0; t.style.transform='translateY(6px)'; setTimeout(()=>t.remove(),300) },1400);
}

/* Eventos */
function attachEvents(){
  searchInput.addEventListener('input', renderShops);
  categoryFilter.addEventListener('change', renderShops);

  toggleView.addEventListener('click', ()=>{
    state.viewGrid = !state.viewGrid;
    toggleView.textContent = `Vista: ${state.viewGrid ? 'Tarjetas' : 'Lista'}`;
    renderShops();
  });

  closeModal.addEventListener('click', closeShopModal);
  shopModal.addEventListener('click', (e) => { if(e.target === shopModal) closeShopModal(); });
  productSearch.addEventListener('input', ()=> renderProducts(state.selectedShop && state.selectedShop.products));
  sortSelect.addEventListener('change', ()=> renderProducts(state.selectedShop && state.selectedShop.products));

  openCartBtn.addEventListener('click', openCart);
  cartFloatBtn.addEventListener('click', openCart);
  closeCartBtn.addEventListener('click', closeCart);
  clearCartBtn.addEventListener('click', clearCart);
  checkoutBtn.addEventListener('click', goToCheckout);

  btnSave.addEventListener('click', ()=> {
    const snapshot = { savedAt: new Date().toISOString(), shops: SHOPS.map(s=>s.id) };
    localStorage.setItem('plaza_snapshot', JSON.stringify(snapshot));
    flashToast('Plaza guardada localmente (demo)');
  });

  // Keyboard: Esc to close modal or cart
  document.addEventListener('keydown', (e) => {
    if(e.key === 'Escape'){
      if(!shopModal.classList.contains('hidden')) closeShopModal();
      if(cartSidebar.classList.contains('open')) closeCart();
    }
  });
}

/* Init */
init();
