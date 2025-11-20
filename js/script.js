// script.js - lightweight frontend interactions (cart simulation, search, newsletter)

// Simple in-memory cart (exposed globally)
const Cart = {
  items: [],
  add(product, qty = 1){
    const found = this.items.find(i => i.id === product.id);
    if(found){
      found.qty += qty;
    } else {
      this.items.push({...product, qty: qty});
    }
    this.save();
    renderCartState();
  },
  remove(id){
    this.items = this.items.filter(i => i.id !== id);
    this.save();
    renderCartState();
  },
  updateQty(id, qty){
    const it = this.items.find(i => i.id === id);
    if(!it) return;
    it.qty = qty < 1 ? 1 : qty;
    this.save();
    renderCartState();
  },
  subtotal(){
    return this.items.reduce((s, i) => s + (i.price * i.qty), 0);
  },
  save(){
    try{ localStorage.setItem('demo_cart', JSON.stringify(this.items)); }catch(e){}
  },
  load(){
    try{ this.items = JSON.parse(localStorage.getItem('demo_cart')) || []; }catch(e){ this.items = [] }
  },
  clear(){
    this.items = [];
    this.save();
    renderCartState();
  }
};

// Sample product data factory
function sampleProductData(id){
  const samples = {
    1:{id:1,name:'Minimal Ceramic Mug',price:24.00,image:'https://images.unsplash.com/photo-1504754524776-8f4f37790ca0?auto=format&fit=crop&w=800&q=80'},
    2:{id:2,name:'Wool Throw Blanket',price:89.00,image:'assets/wool.jpg'},
    3:{id:3,name:'Leather Key Organizer',price:34.00,image:'https://images.unsplash.com/photo-1519744792095-2f2205e87b6f?auto=format&fit=crop&w=800&q=80'},
    4:{id:4,name:'Brushed Steel Bottle',price:42.00,image:'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=800&q=80'},
    5:{id:5,name:'Small Planter',price:29.00,image:'https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&w=800&q=80'},
    6:{id:6,name:'Cotton Tote',price:18.00,image:'https://images.unsplash.com/photo-1540574163026-643ea20ade25?auto=format&fit=crop&w=800&q=80'}
  };
  return samples[id] || {id:Date.now(),name:'Sample Item',price:19.99,image:'https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&w=800&q=80'};
}

function addToCart(product, qty = 1){
  Cart.add(product, qty);
  const offcanvasEl = document.getElementById('cartOffcanvas');
  if(offcanvasEl){
    const bs = bootstrap.Offcanvas.getOrCreateInstance(offcanvasEl);
    bs.show();
  }
}

function renderCartState(){
  const count = Cart.items.reduce((s, i) => s + i.qty, 0);
  const cartCountEl = document.getElementById('cartCount');
  if(cartCountEl) cartCountEl.textContent = count;

  const preview = document.getElementById('cartPreviewItems');
  if(preview){
    preview.innerHTML = '';
    if(Cart.items.length === 0){
      preview.innerHTML = '<div class="text-muted small">Your cart is empty.</div>';
    }
    Cart.items.forEach(it => {
      const li = document.createElement('div');
      li.className = 'list-group-item d-flex align-items-center gap-3';
      li.innerHTML = `
        <img src="${it.image}" alt="${it.name}" class="cart-item-image">
        <div class="flex-grow-1">
          <div class="fw-bold small mb-1">${it.name}</div>
          <div class="small text-muted">$${it.price.toFixed(2)} &times; ${it.qty}</div>
        </div>
        <div class="text-end">
          <div class="fw-bold">$${(it.price * it.qty).toFixed(2)}</div>
          <button class="btn btn-sm btn-link text-danger" onclick="Cart.remove(${it.id})">Remove</button>
        </div>
      `;
      preview.appendChild(li);
    });
  }

  const subtotalEl = document.getElementById('cartOffcanvasSubtotal');
  if(subtotalEl) subtotalEl.textContent = `$${Cart.subtotal().toFixed(2)}`;
}

// Render products on the shop page (basic client-side rendering)
function renderShopProducts(){
  const grid = document.getElementById('productGrid');
  if(!grid) return;
  grid.innerHTML = '';
  // create a sample set of products
  const products = [1,2,3,4,5,6,1,2];
  products.forEach((pid) => {
    const p = sampleProductData(pid);
    const col = document.createElement('div');
    col.className = 'col-sm-6 col-md-4 col-lg-3';
    col.innerHTML = `
      <div class="card product-card h-100 shadow-sm">
        <div class="position-relative overflow-hidden">
          <img src="${p.image}" class="card-img-top product-img" alt="${p.name}">
          <span class="badge bg-success position-absolute m-2">New</span>
        </div>
        <div class="card-body d-flex flex-column">
          <h5 class="card-title">${p.name}</h5>
          <p class="text-muted small mb-2">Handpicked selection</p>
          <div class="mt-auto d-flex align-items-center justify-content-between">
            <div>
              <div class="text-primary fw-bold">$${p.price.toFixed(2)}</div>
            </div>
            <button class="btn btn-sm btn-outline-primary" onclick='addToCart(${JSON.stringify(p)})'>Add</button>
          </div>
        </div>
      </div>
    `;
    grid.appendChild(col);
  });
}

// Basic filter handlers (UI-only)
function applyFilters(){
  // This demo applies no real filters; would read inputs and re-render.
  renderShopProducts();
}
function resetFilters(){
  document.getElementById('priceMin')?.removeAttribute('value');
  document.getElementById('priceMax')?.removeAttribute('value');
  renderShopProducts();
}
function applyTagFilter(tag){
  alert('Tag filter: ' + tag + ' (demo)');
}
function applySort(){
  renderShopProducts();
}

// Cart page rendering
function renderCartPage(){
  const container = document.getElementById('cartTableContainer');
  if(!container) return;
  container.innerHTML = '';
  if(Cart.items.length === 0){
    container.innerHTML = '<div class="text-center p-4 text-muted">Your cart is empty. <a href="shop.html">Continue shopping</a></div>';
  } else {
    const table = document.createElement('div');
    table.innerHTML = `
      <div class="list-group list-group-flush">
      </div>
    `;
    const list = table.querySelector('.list-group');
    Cart.items.forEach(it => {
      const row = document.createElement('div');
      row.className = 'list-group-item d-flex gap-3 align-items-center';
      row.innerHTML = `
        <img src="${it.image}" alt="${it.name}" width="84" class="img-thumbnail">
        <div class="flex-grow-1">
          <div class="d-flex justify-content-between align-items-start">
            <div>
              <div class="fw-bold">${it.name}</div>
              <div class="small text-muted">Variant: Default</div>
            </div>
            <div class="text-end">
              <div class="fw-bold">$${it.price.toFixed(2)}</div>
              <button class="btn btn-sm btn-link text-danger" onclick="Cart.remove(${it.id})">Remove</button>
            </div>
          </div>
          <div class="mt-2 d-flex align-items-center gap-2">
            <div class="input-group input-group-sm" style="width:120px;">
              <button class="btn btn-outline-secondary" type="button" onclick="updateCartQty(${it.id}, -1)">-</button>
              <input type="number" class="form-control text-center" value="${it.qty}" min="1" id="qty-${it.id}" onchange="onQtyChange(${it.id})">
              <button class="btn btn-outline-secondary" type="button" onclick="updateCartQty(${it.id}, 1)">+</button>
            </div>
            <div class="ms-auto small text-muted">Subtotal: $${(it.price * it.qty).toFixed(2)}</div>
          </div>
        </div>
      `;
      list.appendChild(row);
    });
    container.appendChild(table);
  }
  updateCartSummaryOnPage();
}

function updateCartQty(id, delta){
  const it = Cart.items.find(i => i.id === id);
  if(!it) return;
  const newQty = Math.max(1, it.qty + delta);
  Cart.updateQty(id, newQty);
  // update input value if present
  const inp = document.getElementById('qty-' + id);
  if(inp) inp.value = newQty;
  renderCartPage();
}

function onQtyChange(id){
  const inp = document.getElementById('qty-' + id);
  if(!inp) return;
  const val = parseInt(inp.value) || 1;
  Cart.updateQty(id, val);
  renderCartPage();
}

function updateCartSummaryOnPage(){
  const shipping = Cart.items.length ? 6.99 : 0.00;
  const subtotalEl = document.getElementById('cartPageSubtotal');
  const shippingEl = document.getElementById('cartPageShipping');
  const totalEl = document.getElementById('cartPageTotal');
  if(subtotalEl) subtotalEl.textContent = `$${Cart.subtotal().toFixed(2)}`;
  if(shippingEl) shippingEl.textContent = `$${shipping.toFixed(2)}`;
  if(totalEl) totalEl.textContent = `$${(Cart.subtotal() + shipping).toFixed(2)}`;
}

// Checkout page order summary
function renderCheckoutSummary(){
  const container = document.getElementById('checkoutOrderItems');
  if(container) {
    container.innerHTML = '';
    if(Cart.items.length === 0){
      container.innerHTML = '<div class="small text-muted">No items in cart.</div>';
    } else {
      Cart.items.forEach(it => {
        const div = document.createElement('div');
        div.className = 'd-flex justify-content-between mb-2';
        div.innerHTML = `<div>${it.name} <small class="text-muted">× ${it.qty}</small></div><div>$${(it.price*it.qty).toFixed(2)}</div>`;
        container.appendChild(div);
      });
    }
  }
  // reflect totals
  const shipping = Cart.items.length ? 6.99 : 0.00;
  const subtotalEl = document.getElementById('checkoutSubtotal');
  const shippingEl = document.getElementById('checkoutShipping');
  const totalEl = document.getElementById('checkoutTotal');
  if(subtotalEl) subtotalEl.textContent = `$${Cart.subtotal().toFixed(2)}`;
  if(shippingEl) shippingEl.textContent = `$${shipping.toFixed(2)}`;
  if(totalEl) totalEl.textContent = `$${(Cart.subtotal()+shipping).toFixed(2)}`;
}

function handleCheckout(ev){
  ev.preventDefault();
  // Basic validation demo (form is required via HTML). Simulate success.
  const email = document.getElementById('checkoutEmail')?.value || '';
  if(!email){ alert('Please enter an email address.'); return; }
  // Simulate processing
  setTimeout(()=>{
    const total = (Cart.subtotal() + (Cart.items.length ? 6.99 : 0)).toFixed(2);
    alert('Thank you! Your order has been placed. Total: $' + total + ' (demo).');
    Cart.clear();
    // redirect to home or show confirmation
    window.location.href = 'index.html';
  }, 600);
}

function clearCart(){
  if(confirm('Clear all items from cart?')){ Cart.clear(); renderCartPage(); }
}

// search and newsletter helpers
function performSearch(){
  const q = document.getElementById('siteSearch')?.value.trim();
  if(!q){ alert('Please enter a search term.'); return; }
  window.location.href = `shop.html?search=${encodeURIComponent(q)}`;
}
function subscribeNewsletter(ev){ ev.preventDefault(); alert('Thanks! You are subscribed (demo only).'); }

// initialize
(function(){
  Cart.load();
  renderCartState();
  // if on cart page, render page-specific view
  document.addEventListener('DOMContentLoaded', ()=>{
    if(document.getElementById('cartTableContainer')) renderCartPage();
    if(document.getElementById('checkoutOrderItems')) renderCheckoutSummary();
    // Global image fallback: if a remote image fails to load, use a local placeholder
    document.querySelectorAll('img').forEach(img => {
      img.addEventListener('error', function onImgError(){
        if(this.dataset.fallbackApplied) return;
        this.dataset.fallbackApplied = '1';
        const alt = (this.alt || '').toLowerCase();
        // product/gallery images -> generic product placeholder
        if(this.classList.contains('product-img') || this.classList.contains('cart-item-image') || this.classList.contains('img-thumbnail')){
          this.src = 'assets/placeholder-product.svg';
          return;
        }
        // collection images -> try map by alt text
        if(alt.includes('collection') || alt.includes('home') || alt.includes('everyday') || alt.includes('gifts')){
          if(alt.includes('home')) this.src = 'assets/home.jpg';
          else if(alt.includes('everyday') || alt.includes('carry')) this.src = 'assets/every.jpg';
          else this.src = 'assets/every.jpg';
          return;
        }
        // testimonials / avatars -> avatar placeholders
        if(alt.includes('customer') || this.width <= 64){
          this.src = 'assets/avatar-1.svg';
          return;
        }
        // fallback to hero placeholder
        this.src = 'assets/hero-placeholder.svg';
      });
    });
  });
})();
