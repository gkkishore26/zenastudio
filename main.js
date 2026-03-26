/* ══════════════════════════════════════════════════════
   ZENA STUDIO — main.js
   Firebase SDK is loaded via ES Module in index.html.
   All app logic lives here and is imported as a module.
══════════════════════════════════════════════════════ */

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import {
  getFirestore, collection, doc,
  getDocs, getDoc, setDoc, deleteDoc,
  onSnapshot, writeBatch, query, orderBy
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

/* ══════════════════════════════════════════════════════
   🔥 FIREBASE CONFIG — REPLACE WITH YOUR OWN VALUES
   Steps:
   1. Go to https://console.firebase.google.com
   2. Create a project → Add Web App
   3. Copy your config values below
   4. Enable Firestore Database (test mode)
══════════════════════════════════════════════════════ */
const firebaseConfig = {
  apiKey:            "AIzaSyCaEz5d-gv0SQDCGunUaDskhBxE9seeuNI",
  authDomain:        "zenastudio-store.firebaseapp.com",
  projectId:         "zenastudio-store",
  storageBucket:     "zenastudio-store.firebasestorage.app",
  messagingSenderId: "755294839728",
  appId:             "1:755294839728:web:dd17619ee144f7cad86c75",
  measurementId:     "G-DS6SNR55LD"
};

const app = initializeApp(firebaseConfig);
const db  = getFirestore(app);

/* ══════════════════════════════════════════════════════
   CONFIG
══════════════════════════════════════════════════════ */
const WA_NUMBER   = '917339275192';
const OWNER_USER  = 'zenastudio';
const OWNER_PASS  = 'zena2026';

const DEFAULT_PRODUCTS = [
  {id:1,name:"Love Pearl Necklace",category:"Necklace",price:"₹450",badge:"Bestseller",stock:"in",
   imgs:["https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600&h=500&fit=crop"],
   desc:"Zena's most-loved piece — a delicate pearl necklace on a fine anti-tarnish gold chain. Stays bright with everyday wear and comes in a beautiful gift box."},
  {id:2,name:"ZENA Heart Charm Necklace",category:"Necklace",price:"₹380",badge:"Popular",stock:"in",
   imgs:["https://images.unsplash.com/photo-1573408301185-9519f94815b0?w=600&h=500&fit=crop"],
   desc:"A signature heart charm on a fine anti-tarnish gold chain. A timeless and personal piece — perfect to gift someone you love."},
  {id:3,name:"Multi-Strand Layered Necklace",category:"Necklace",price:"₹520",badge:"",stock:"limited",
   imgs:["https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=600&h=500&fit=crop"],
   desc:"Three layered gold chains at different lengths with tiny charm pendants. Wear as a full set or layer individually."},
  {id:4,name:"Black Stone Charm Necklace",category:"Necklace",price:"₹420",badge:"New",stock:"in",
   imgs:["https://images.unsplash.com/photo-1588444650733-d0f83b4bc238?w=600&h=500&fit=crop"],
   desc:"A bold multi-charm necklace featuring a dark stone accent on an anti-tarnish gold chain. Edgy, feminine, and effortlessly stylish."},
  {id:5,name:"Dainty Star Charm Bracelet",category:"Bracelet",price:"₹280",badge:"",stock:"in",
   imgs:["https://images.unsplash.com/photo-1611085583191-a3b181a88401?w=600&h=500&fit=crop"],
   desc:"Tiny gold star charms on a fine anti-tarnish chain bracelet. Lightweight, delicate, and perfect for stacking."},
  {id:6,name:"Floral Long Drop Earrings",category:"Earrings",price:"₹290",badge:"New",stock:"limited",
   imgs:["https://images.unsplash.com/photo-1535632066297-3b89c8e7aabb?w=600&h=500&fit=crop"],
   desc:"Long dangling earrings with multiple colourful flower charms on anti-tarnish gold hooks."},
  {id:7,name:"Pearl Drop Earrings",category:"Earrings",price:"₹240",badge:"",stock:"in",
   imgs:["https://images.unsplash.com/photo-1630019852942-f89202989a59?w=600&h=500&fit=crop"],
   desc:"Classic pearl drops on anti-tarnish gold hooks. Elegant and timeless — pairs beautifully with the Love Pearl Necklace."},
  {id:8,name:"Jewellery Gift Box Set",category:"Gift Set",price:"₹750",badge:"Gift",stock:"in",
   imgs:["https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&h=500&fit=crop"],
   desc:"A curated gift set with a necklace, bracelet, and earrings in Zena's signature gift box. Perfect for any special occasion ♡"},
  {id:9,name:"Flower Charm Necklace Set",category:"Necklace",price:"₹460",badge:"Popular",stock:"out",
   imgs:["https://images.unsplash.com/photo-1506630448388-4e683c67ddb0?w=600&h=500&fit=crop"],
   desc:"A vibrant floral charm necklace set with colourful pressed flower details on anti-tarnish chains."}
];

const DEFAULT_CATS = ['Necklace','Bracelet','Earrings','Gift Set','Ring'];

/* ══════════════════════════════════════════════════════
   STATE
══════════════════════════════════════════════════════ */
let products     = [];
let categories   = [...DEFAULT_CATS];
let nextId       = 1;
let activeFilter = 'All';
let _appReady    = false;

/* ══════════════════════════════════════════════════════
   FIREBASE — LOADING SCREEN
══════════════════════════════════════════════════════ */
function showLoadingScreen(visible) {
  let el = document.getElementById('fb-loading');
  if (!el) {
    el = document.createElement('div');
    el.id = 'fb-loading';
    el.style.cssText = `position:fixed;inset:0;background:var(--bg);z-index:9999;
      display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;
      font-family:'Cormorant Garamond',serif`;
    el.innerHTML = `
      <div style="font-size:28px;color:var(--gold);letter-spacing:4px">ZENA✦STUDIO</div>
      <div style="font-size:12px;color:var(--soft);letter-spacing:2px;text-transform:uppercase">Loading collection...</div>
      <div style="width:40px;height:2px;background:var(--gold);animation:loadBar 1.2s ease-in-out infinite alternate"
           id="fb-bar"></div>
      <style>@keyframes loadBar{from{width:20px;opacity:.4}to{width:80px;opacity:1}}</style>`;
    document.body.appendChild(el);
  }
  el.style.display = visible ? 'flex' : 'none';
}

/* ══════════════════════════════════════════════════════
   FIREBASE — PERSISTENCE
══════════════════════════════════════════════════════ */
async function seedIfEmpty() {
  const snap = await getDocs(collection(db, 'products'));
  if (snap.empty) {
    const batch = writeBatch(db);
    DEFAULT_PRODUCTS.forEach(p => {
      batch.set(doc(db, 'products', String(p.id)), p);
    });
    await setDoc(doc(db, 'config', 'categories'), { list: DEFAULT_CATS });
    await batch.commit();
  }
}

async function persistProduct(p) {
  await setDoc(doc(db, 'products', String(p.id)), p);
}
async function deleteProductDB(id) {
  await deleteDoc(doc(db, 'products', String(id)));
}
async function persistCategories() {
  await setDoc(doc(db, 'config', 'categories'), { list: categories });
}

function startRealtimeSync() {
  onSnapshot(collection(db, 'products'), snap => {
    products = snap.docs.map(d => d.data());
    products.sort((a,b) => a.id - b.id);
    nextId = products.length ? Math.max(...products.map(p=>p.id)) + 1 : 1;
    if (_appReady) {
      renderFilterBar();
      renderProducts();
      renderCatGrid();
      if (document.getElementById('admin-panel').classList.contains('open')) {
        refreshAdminTable();
        refreshStats();
      }
    }
  });

  onSnapshot(doc(db, 'config', 'categories'), snap => {
    if (snap.exists()) {
      categories = snap.data().list || [...DEFAULT_CATS];
    }
  });
}

/* Boot sequence */
showLoadingScreen(true);
seedIfEmpty().then(() => {
  startRealtimeSync();
  setTimeout(() => {
    showLoadingScreen(false);
    _appReady = true;
    setWALinks();
    renderFilterBar();
    renderProducts();
    renderCatGrid();
  }, 1200);
}).catch(err => {
  console.error('Firebase error:', err);
  showLoadingScreen(false);
  _appReady = true;
  products = DEFAULT_PRODUCTS.map(p=>({...p}));
  setWALinks();
  renderFilterBar();
  renderProducts();
  renderCatGrid();
});

/* ══════════════════════════════════════════════════════
   UTILITIES
══════════════════════════════════════════════════════ */
function getImgs(p) {
  if (Array.isArray(p.imgs) && p.imgs.length) return p.imgs;
  if (p.img) return [p.img];
  return ['https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&h=350&fit=crop'];
}

const WA_SVG = `<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>`;

function escHtml(s) {
  return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function stockBadgeHTML(stock) {
  if (stock==='in')      return '<span class="stock-badge stock-in">● In Stock</span>';
  if (stock==='limited') return '<span class="stock-badge stock-limited">◐ Limited Stock</span>';
  return '<span class="stock-badge stock-out">○ Out of Stock</span>';
}

function stockLabel(stock) {
  return stock==='in' ? 'In Stock' : stock==='limited' ? 'Limited Stock' : 'Out of Stock';
}

function showToast(msg) {
  const t = document.getElementById('toast');
  t.innerHTML = msg;
  t.classList.add('show');
  clearTimeout(t._timer);
  t._timer = setTimeout(()=>t.classList.remove('show'), 2800);
}

/* ══════════════════════════════════════════════════════
   WHATSAPP
══════════════════════════════════════════════════════ */
function waLink(msg) {
  return 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(msg);
}
function openWA(msg) {
  const a = document.createElement('a');
  a.href = waLink(msg);
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}
const WA_GENERAL_MSG = "Hi Zena Studio! I would like to see your jewellery collection.";

function setWALinks() {
  [['nav-wa-btn',WA_GENERAL_MSG],['hero-wa-btn',WA_GENERAL_MSG],['cta-wa-btn',WA_GENERAL_MSG],
   ['footer-wa-link',WA_GENERAL_MSG],['footer-order-link',WA_GENERAL_MSG]].forEach(([id,msg])=>{
    const el = document.getElementById(id);
    if (el) { el.href = waLink(msg); }
  });
}

function buildOrderMsg(p, qty) {
  const imgs = getImgs(p);
  const imgLine = imgs[0] && imgs[0].startsWith('http') ? 'Product Image: ' + imgs[0] + '\n\n' : '';
  return 'Hey ZenaStudio! I would like to order from your store.\n\n'
    + 'Product: ' + p.name + '\n'
    + 'Category: ' + p.category + '\n'
    + 'Price: ' + p.price + '\n'
    + 'Quantity: ' + qty + '\n\n'
    + imgLine
    + 'Kindly confirm availability and share payment details. Thank you!';
}

/* ══════════════════════════════════════════════════════
   RENDER — PRODUCTS
══════════════════════════════════════════════════════ */
function getFilteredProducts() {
  if (activeFilter==='All') return products;
  return products.filter(p=>p.category===activeFilter);
}

function renderFilterBar() {
  const bar = document.getElementById('filter-bar');
  const cats = ['All', ...new Set(products.map(p=>p.category))];
  bar.innerHTML = cats.map(c =>
    `<button class="filter-btn${activeFilter===c?' active':''}" data-cat="${escHtml(c)}">${escHtml(c)}</button>`
  ).join('');
  bar.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', ()=>setFilter(btn.dataset.cat));
  });
}

function setFilter(cat) {
  activeFilter = cat;
  renderFilterBar();
  renderProducts();
}

function renderProducts() {
  const grid = document.getElementById('product-grid');
  const filtered = getFilteredProducts();
  if (!filtered.length) {
    grid.innerHTML = '<p style="text-align:center;color:var(--soft);grid-column:1/-1;padding:60px 0">No products in this category yet.</p>';
    return;
  }
  grid.innerHTML = filtered.map((p,i) => {
    const imgs = getImgs(p);
    const primaryImg = imgs[0];
    return `
    <div class="product-card" data-id="${p.id}" style="animation-delay:${i*0.06}s" role="button" tabindex="0" aria-label="View ${escHtml(p.name)}">
      <div class="product-img">
        <img src="${escHtml(primaryImg)}" alt="${escHtml(p.name)}" loading="lazy"
             onerror="this.src='https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&h=350&fit=crop'">
        ${stockBadgeHTML(p.stock)}
        ${p.badge ? `<div class="product-badge ${p.badge==='New'?'badge-new':p.badge==='Gift'?'badge-gift':p.badge==='Popular'?'badge-popular':''}">${escHtml(p.badge)}</div>` : ''}
        <button class="wishlist-btn" id="wish-${p.id}" data-id="${p.id}" aria-label="Add to wishlist">&#9825;</button>
        <button class="share-btn" data-id="${p.id}" aria-label="Share product" title="Share">•••</button>
        <div class="share-dropdown" id="share-dd-${p.id}">
          <div class="share-dropdown-item" data-share="wa" data-id="${p.id}">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="#25D366"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
            Share on WhatsApp
          </div>
          <div class="share-dropdown-item" data-share="copy" data-id="${p.id}">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg>
            Copy Product Link
          </div>
          <div class="share-dropdown-item" data-share="native" data-id="${p.id}">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12v8a2 2 0 002 2h12a2 2 0 002-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/></svg>
            Share...
          </div>
        </div>
      </div>
      <div class="product-info">
        <div class="product-name">${escHtml(p.name)}</div>
        <div class="product-type">${escHtml(p.category)}</div>
        ${Array.isArray(p.colours) && p.colours.length ? `<div class="product-colours">${p.colours.map(c=>`<span class="product-colour-dot" style="background:${escHtml(c.hex)}" title="${escHtml(c.name)}"></span>`).join('')}</div>` : ''}
        <div class="product-footer">
          <div class="product-price">${escHtml(p.price)}</div>
          ${p.stock !== 'out'
            ? `<button class="order-btn" data-order="${p.id}" aria-label="Order ${escHtml(p.name)} on WhatsApp">${WA_SVG}Order</button>`
            : `<span class="soldout-tag">Out of Stock</span>`}
        </div>
      </div>
    </div>`;
  }).join('');

  grid.querySelectorAll('.product-card').forEach(card => {
    const id = parseInt(card.dataset.id);
    card.addEventListener('click', (e) => {
      if (e.target.closest('.wishlist-btn,.share-btn,.share-dropdown,.order-btn')) return;
      openProductModal(id);
    });
    card.addEventListener('keydown', e => {
      if (e.key==='Enter' || e.key===' ') { e.preventDefault(); openProductModal(id); }
    });
  });
  grid.querySelectorAll('.wishlist-btn').forEach(btn => {
    btn.addEventListener('click', e => { e.stopPropagation(); toggleWish(parseInt(btn.dataset.id)); });
  });
  grid.querySelectorAll('.order-btn').forEach(btn => {
    btn.addEventListener('click', e => { e.stopPropagation(); quickOrder(parseInt(btn.dataset.order)); });
  });
  grid.querySelectorAll('.share-btn').forEach(btn => {
    btn.addEventListener('click', e => { e.stopPropagation(); toggleShareDD(parseInt(btn.dataset.id)); });
  });
  grid.querySelectorAll('.share-dropdown-item').forEach(item => {
    item.addEventListener('click', e => {
      e.stopPropagation();
      const id = parseInt(item.dataset.id);
      const action = item.dataset.share;
      closeAllShareDDs();
      handleShare(id, action);
    });
  });
}

/* ── Category display grid ── */
const CAT_IMAGES = {
  'Necklace':'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&h=300&fit=crop',
  'Bracelet':'https://images.unsplash.com/photo-1611085583191-a3b181a88401?w=400&h=300&fit=crop',
  'Earrings':'https://images.unsplash.com/photo-1535632066297-3b89c8e7aabb?w=400&h=300&fit=crop',
  'Gift Set':'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=400&h=300&fit=crop',
  'Ring':'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400&h=300&fit=crop',
};

function renderCatGrid() {
  const el = document.getElementById('cat-grid-display');
  const unique = [...new Set(products.map(p=>p.category))];
  if (!unique.length) { el.innerHTML='<p style="color:var(--soft);text-align:center;padding:32px 0">No categories yet.</p>'; return; }
  el.innerHTML = unique.map(c => {
    const count = products.filter(p=>p.category===c).length;
    const img = CAT_IMAGES[c] || 'https://images.unsplash.com/photo-1573408301185-9519f94815b0?w=400&h=300&fit=crop';
    return `<div class="cat-card" data-cat="${escHtml(c)}" role="button" tabindex="0" aria-label="Browse ${escHtml(c)}">
      <img src="${img}" alt="${escHtml(c)}" loading="lazy">
      <div class="cat-label"><h3>${escHtml(c)}</h3><span>${count} piece${count!==1?'s':''}</span></div>
    </div>`;
  }).join('');
  el.querySelectorAll('.cat-card').forEach(card => {
    const handler = () => {
      setFilter(card.dataset.cat);
      document.getElementById('products').scrollIntoView({behavior:'smooth'});
    };
    card.addEventListener('click', handler);
    card.addEventListener('keydown', e => { if (e.key==='Enter'||e.key===' ') { e.preventDefault(); handler(); }});
  });
}

/* ══════════════════════════════════════════════════════
   WISHLIST
══════════════════════════════════════════════════════ */
function toggleWish(id) {
  const btn = document.getElementById('wish-' + id);
  if (!btn) return;
  btn.classList.toggle('wishlisted');
  btn.innerHTML = btn.classList.contains('wishlisted') ? '&#9829;' : '&#9825;';
}

/* ══════════════════════════════════════════════════════
   QUICK ORDER
══════════════════════════════════════════════════════ */
function quickOrder(id) {
  const p = products.find(x=>x.id===id);
  if (!p) return;
  openWA(buildOrderMsg(p, 1));
  showToast('✦ Opening WhatsApp...');
}

/* ══════════════════════════════════════════════════════
   SHARE 3-DOT
══════════════════════════════════════════════════════ */
function toggleShareDD(id) {
  const dd = document.getElementById('share-dd-' + id);
  if (!dd) return;
  const wasOpen = dd.classList.contains('open');
  closeAllShareDDs();
  if (!wasOpen) dd.classList.add('open');
}
function closeAllShareDDs() {
  document.querySelectorAll('.share-dropdown.open').forEach(d=>d.classList.remove('open'));
}
function handleShare(id, action) {
  const p = products.find(x=>x.id===id);
  if (!p) return;
  const shareText = `✦ Check out "${p.name}" from Zena Studio — ${p.price}\n${p.desc}`;
  if (action==='wa') {
    openWA(shareText);
  } else if (action==='copy') {
    const text = `${p.name} — ${p.price}\n${p.desc}\nAvailable at Zena Studio (WhatsApp: https://wa.me/${WA_NUMBER})`;
    navigator.clipboard.writeText(text).then(()=>showToast('✦ Product details copied!')).catch(()=>showToast('Could not copy.'));
  } else if (action==='native') {
    const imgs = getImgs(p);
    if (navigator.share) {
      navigator.share({ title: p.name, text: shareText, url: imgs[0] || window.location.href })
        .catch(()=>{});
    } else {
      navigator.clipboard.writeText(shareText).then(()=>showToast('✦ Copied to clipboard!')).catch(()=>{});
    }
  }
}
document.addEventListener('click', () => closeAllShareDDs());

/* ══════════════════════════════════════════════════════
   QUANTITY MODAL CONTROLS
══════════════════════════════════════════════════════ */
function changeQty(delta) {
  const input = document.getElementById('modal-qty');
  let v = parseInt(input.value) || 1;
  v = Math.max(1, Math.min(20, v + delta));
  input.value = v;
}
document.getElementById('qty-minus').addEventListener('click', () => changeQty(-1));
document.getElementById('qty-plus').addEventListener('click',  () => changeQty(1));

/* ══════════════════════════════════════════════════════
   PRODUCT MODAL
══════════════════════════════════════════════════════ */
function openProductModal(id) {
  const p = products.find(x=>x.id===id);
  if (!p) return;
  const imgs = getImgs(p);
  const mainImg = document.getElementById('modal-img');
  mainImg.src = imgs[0];
  mainImg.onerror = function(){ this.src='https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&h=350&fit=crop'; };
  document.getElementById('modal-img-name').textContent = p.name;
  document.getElementById('modal-name').textContent = p.name;
  document.getElementById('modal-type').textContent = p.category;
  document.getElementById('modal-desc').textContent = p.desc;
  document.getElementById('modal-price').textContent = p.price;
  document.getElementById('modal-stock-row').innerHTML = stockBadgeHTML(p.stock);

  // Colours
  const coloursRow  = document.getElementById('modal-colours-row');
  const coloursList = document.getElementById('modal-colours-list');
  if (Array.isArray(p.colours) && p.colours.length) {
    coloursList.innerHTML = p.colours.map(c =>
      `<span class="product-colour-dot" style="background:${escHtml(c.hex)};width:16px;height:16px;margin-right:4px" title="${escHtml(c.name)}"></span><span style="font-size:12px;color:var(--soft);margin-right:10px">${escHtml(c.name)}</span>`
    ).join('');
    coloursRow.style.display = 'flex';
    coloursRow.style.alignItems = 'center';
  } else {
    coloursRow.style.display = 'none';
  }
  document.getElementById('modal-qty').value = 1;

  const thumbsEl = document.getElementById('modal-thumbs');
  if (imgs.length > 1) {
    thumbsEl.innerHTML = imgs.map((src, i) =>
      `<img class="modal-thumb${i===0?' active':''}" src="${escHtml(src)}" alt="Photo ${i+1}"
            data-src="${escHtml(src)}" loading="lazy"
            onerror="this.style.display='none'">`
    ).join('');
    thumbsEl.querySelectorAll('.modal-thumb').forEach(th => {
      th.addEventListener('click', () => {
        mainImg.src = th.dataset.src;
        thumbsEl.querySelectorAll('.modal-thumb').forEach(t=>t.classList.remove('active'));
        th.classList.add('active');
      });
    });
    thumbsEl.style.display = 'flex';
  } else {
    thumbsEl.innerHTML = '';
    thumbsEl.style.display = 'none';
  }

  const waBtn   = document.getElementById('modal-wa-btn');
  const waLabel = document.getElementById('modal-wa-label');
  const qtyRow  = document.getElementById('modal-qty-row');
  waBtn.onclick = null;
  if (p.stock !== 'out') {
    qtyRow.style.display = 'flex';
    waBtn.onclick = () => {
      const qty = parseInt(document.getElementById('modal-qty').value) || 1;
      openWA(buildOrderMsg(p, qty));
      document.getElementById('prod-overlay').classList.remove('open');
      showToast('✦ Opening WhatsApp...');
    };
    waBtn.style.opacity = '1';
    waBtn.style.cursor = 'pointer';
    waLabel.textContent = 'Order Now on WhatsApp';
  } else {
    qtyRow.style.display = 'none';
    waBtn.style.opacity = '.35';
    waBtn.style.cursor = 'not-allowed';
    waLabel.textContent = 'Currently Out of Stock';
  }
  document.getElementById('prod-overlay').classList.add('open');
}

document.getElementById('modal-close-btn').addEventListener('click', () =>
  document.getElementById('prod-overlay').classList.remove('open'));
document.getElementById('prod-overlay').addEventListener('click', e => {
  if (e.target === document.getElementById('prod-overlay'))
    document.getElementById('prod-overlay').classList.remove('open');
});

/* ══════════════════════════════════════════════════════
   ADMIN — LOGIN
══════════════════════════════════════════════════════ */
function openAdminLogin() {
  document.getElementById('admin-user').value = '';
  document.getElementById('admin-pass').value = '';
  document.getElementById('admin-err').style.display = 'none';
  document.getElementById('admin-overlay').classList.add('open');
  setTimeout(()=>document.getElementById('admin-user').focus(), 120);
}
function doLogin() {
  const u = document.getElementById('admin-user').value.trim();
  const p = document.getElementById('admin-pass').value;
  if (u===OWNER_USER && p===OWNER_PASS) {
    document.getElementById('admin-overlay').classList.remove('open');
    openAdminPanel();
  } else {
    document.getElementById('admin-err').style.display = 'block';
    document.getElementById('admin-pass').value = '';
    document.getElementById('admin-pass').focus();
  }
}
document.getElementById('owner-access-btn').addEventListener('click', openAdminLogin);
document.getElementById('admin-login-btn').addEventListener('click', doLogin);
document.getElementById('admin-pass').addEventListener('keydown', e => { if(e.key==='Enter') doLogin(); });
document.getElementById('admin-login-close').addEventListener('click', () =>
  document.getElementById('admin-overlay').classList.remove('open'));
document.getElementById('admin-overlay').addEventListener('click', e => {
  if (e.target===document.getElementById('admin-overlay'))
    document.getElementById('admin-overlay').classList.remove('open');
});

/* ══════════════════════════════════════════════════════
   ADMIN — PANEL
══════════════════════════════════════════════════════ */
function openAdminPanel() {
  document.getElementById('admin-panel').classList.add('open');
  refreshAdminTable();
  refreshStats();
  renderCatAdmin();
}
function logoutAdmin() {
  document.getElementById('admin-panel').classList.remove('open');
  showToast('Logged out of dashboard.');
}
function refreshStats() {
  document.getElementById('stat-total').textContent   = products.length;
  document.getElementById('stat-avail').textContent   = products.filter(p=>p.stock==='in').length;
  document.getElementById('stat-limited').textContent = products.filter(p=>p.stock==='limited').length;
  document.getElementById('stat-sold').textContent    = products.filter(p=>p.stock==='out').length;
}
function refreshAdminTable() {
  const fallback = 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=100&h=100&fit=crop';
  document.getElementById('admin-tbody').innerHTML = products.map(p => {
    const img = getImgs(p)[0];
    return `
    <tr>
      <td><img src="${escHtml(img)}" alt="${escHtml(p.name)}" onerror="this.src='${fallback}'"></td>
      <td><span class="tbl-pname">${escHtml(p.name)}</span><span class="tbl-pbadge">${p.badge||'—'}</span></td>
      <td style="color:var(--soft);font-size:13px">${escHtml(p.category)}</td>
      <td class="tbl-price">${escHtml(p.price)}</td>
      <td><span class="tbl-status ${p.stock==='in'?'status-in':p.stock==='limited'?'status-limited':'status-out'}">${stockLabel(p.stock)}</span></td>
      <td>
        <button class="tbl-edit" data-edit="${p.id}">Edit</button>
        <button class="tbl-del"  data-del="${p.id}">Delete</button>
      </td>
    </tr>`;
  }).join('');
  document.querySelectorAll('.tbl-edit').forEach(btn => btn.addEventListener('click', () => openProductForm(parseInt(btn.dataset.edit))));
  document.querySelectorAll('.tbl-del').forEach(btn  => btn.addEventListener('click', () => confirmDelete(parseInt(btn.dataset.del))));
}

document.getElementById('btn-logout').addEventListener('click', logoutAdmin);
document.getElementById('btn-add-new-product').addEventListener('click',  ()=>openProductForm(null));
document.getElementById('btn-add-new-product-2').addEventListener('click', ()=>openProductForm(null));

/* ══════════════════════════════════════════════════════
   CONFIRM DELETE
══════════════════════════════════════════════════════ */
let pendingDeleteId = null;
function confirmDelete(id) {
  const p = products.find(x=>x.id===id);
  if (!p) return;
  pendingDeleteId = id;
  document.getElementById('confirm-title').textContent = 'Delete Product?';
  document.getElementById('confirm-msg').textContent   = `"${p.name}" will be permanently removed.`;
  document.getElementById('confirm-overlay').classList.add('open');
}
function closeConfirm() {
  document.getElementById('confirm-overlay').classList.remove('open');
  pendingDeleteId = null;
}
document.getElementById('confirm-no-btn').addEventListener('click', closeConfirm);
document.getElementById('confirm-yes-btn').addEventListener('click', async () => {
  if (pendingDeleteId===null) return;
  const btn = document.getElementById('confirm-yes-btn');
  btn.disabled = true;
  btn.textContent = 'Deleting...';
  try {
    await deleteProductDB(pendingDeleteId);
    showToast('✦ Product deleted. All users see the change.');
  } catch(err) {
    showToast('❌ Delete failed. Check Firebase config.');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Delete';
  }
  closeConfirm();
});

/* ══════════════════════════════════════════════════════
   CATEGORY MANAGEMENT
══════════════════════════════════════════════════════ */
function renderCatAdmin() {
  const list   = document.getElementById('cat-list-admin');
  const catSel = document.getElementById('f-cat');
  list.innerHTML = categories.map((c,i) => {
    const isDefault = DEFAULT_CATS.includes(c);
    return `<div class="cat-pill${isDefault?' default':''}">
      ${escHtml(c)}
      ${!isDefault ? `<button class="cat-pill-del" data-cidx="${i}" title="Remove category" aria-label="Remove ${escHtml(c)}">×</button>` : ''}
    </div>`;
  }).join('');
  list.querySelectorAll('.cat-pill-del').forEach(btn => {
    btn.addEventListener('click', () => deleteCategory(parseInt(btn.dataset.cidx)));
  });
  if (catSel) {
    const curVal = catSel.value;
    catSel.innerHTML = categories.map(c=>
      `<option value="${escHtml(c)}"${c===curVal?' selected':''}>${escHtml(c)}</option>`
    ).join('');
  }
}
async function addCategory() {
  const inp = document.getElementById('new-cat-input');
  const val = inp.value.trim();
  if (!val) { showToast('Enter a category name.'); return; }
  if (categories.map(c=>c.toLowerCase()).includes(val.toLowerCase())) { showToast('Category already exists.'); return; }
  categories.push(val);
  inp.value = '';
  try {
    await persistCategories();
    renderCatAdmin();
    renderCatGrid();
    showToast(`✦ Category "${val}" added!`);
  } catch(err) {
    showToast('❌ Could not save category. Check Firebase.');
  }
}
async function deleteCategory(idx) {
  const cat = categories[idx];
  if (DEFAULT_CATS.includes(cat)) { showToast("Can't remove default categories."); return; }
  if (products.some(p=>p.category===cat)) { showToast(`"${cat}" is used by products. Reassign them first.`); return; }
  categories.splice(idx,1);
  try {
    await persistCategories();
    renderCatAdmin();
    renderCatGrid();
    showToast(`Category "${cat}" removed.`);
  } catch(err) {
    showToast('❌ Could not remove category. Check Firebase.');
  }
}
document.getElementById('btn-add-cat').addEventListener('click', addCategory);
document.getElementById('new-cat-input').addEventListener('keydown', e => { if(e.key==='Enter') addCategory(); });

/* ══════════════════════════════════════════════════════
   IMAGE UPLOAD — MULTI PHOTO
══════════════════════════════════════════════════════ */
let imgMode        = 'upload';
let uploadedImgs   = [];
let primaryImgIdx  = 0;

function switchImgTab(mode) {
  imgMode = mode;
  document.getElementById('tab-upload').className = 'img-tab' + (mode==='upload'?' active':'');
  document.getElementById('tab-url').className    = 'img-tab' + (mode==='url'?' active':'');
  document.getElementById('img-upload-panel').style.display = mode==='upload' ? 'block' : 'none';
  document.getElementById('img-url-panel').style.display    = mode==='url'    ? 'block' : 'none';
}
document.getElementById('tab-upload').addEventListener('click', ()=>switchImgTab('upload'));
document.getElementById('tab-url').addEventListener('click',    ()=>switchImgTab('url'));

function renderMultiPreview() {
  const strip = document.getElementById('multi-preview-strip');
  if (!uploadedImgs.length) { strip.innerHTML=''; return; }
  strip.innerHTML = uploadedImgs.map((img,i) => `
    <div class="multi-preview-item${i===primaryImgIdx?' primary':''}">
      <img src="${img.dataUrl}" alt="${escHtml(img.name||'Photo')}">
      ${i===primaryImgIdx ? '<div class="primary-badge">Primary</div>' : ''}
      <button class="remove-img" data-idx="${i}" title="Remove" aria-label="Remove photo">×</button>
      ${i!==primaryImgIdx ? `<button class="set-primary-btn" data-idx="${i}">Set primary</button>` : ''}
    </div>
  `).join('');
  strip.querySelectorAll('.remove-img').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const idx = parseInt(btn.dataset.idx);
      uploadedImgs.splice(idx,1);
      if (primaryImgIdx >= uploadedImgs.length) primaryImgIdx = Math.max(0, uploadedImgs.length-1);
      renderMultiPreview();
    });
  });
  strip.querySelectorAll('.set-primary-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      primaryImgIdx = parseInt(btn.dataset.idx);
      renderMultiPreview();
    });
  });
}

document.getElementById('f-img-file').addEventListener('change', function() {
  const files = Array.from(this.files);
  let loaded = 0;
  files.forEach(file => {
    if (!file.type.startsWith('image/')) { showToast(`"${file.name}" is not an image.`); return; }
    if (file.size > 5*1024*1024) { showToast(`"${file.name}" exceeds 5MB limit.`); return; }
    const reader = new FileReader();
    reader.onload = e => {
      uploadedImgs.push({ dataUrl: e.target.result, name: file.name });
      loaded++;
      if (loaded === files.length) renderMultiPreview();
    };
    reader.readAsDataURL(file);
  });
  this.value = '';
});

document.getElementById('f-img-url').addEventListener('input', function() {
  const val = this.value.trim();
  const preview = document.getElementById('url-preview-img');
  const wrap    = document.getElementById('url-preview-wrap');
  if (val) {
    preview.src = val;
    preview.onerror = ()=>{ wrap.style.display='none'; };
    preview.onload  = ()=>{ wrap.style.display='block'; };
  } else {
    wrap.style.display = 'none';
  }
});

function getImgsForSave() {
  if (imgMode==='url') {
    const url = document.getElementById('f-img-url').value.trim();
    return url ? [url] : [];
  }
  return uploadedImgs.map(img => img.dataUrl);
}
function getPrimaryImgForSave() {
  if (imgMode==='url') return document.getElementById('f-img-url').value.trim();
  if (!uploadedImgs.length) return '';
  return uploadedImgs[primaryImgIdx]?.dataUrl || uploadedImgs[0]?.dataUrl || '';
}

const dropArea = document.getElementById('upload-drop-area');
dropArea.addEventListener('dragover', e => { e.preventDefault(); dropArea.classList.add('drag-over'); });
dropArea.addEventListener('dragleave', ()=>dropArea.classList.remove('drag-over'));
dropArea.addEventListener('drop', e => {
  e.preventDefault();
  dropArea.classList.remove('drag-over');
  const files = Array.from(e.dataTransfer.files).filter(f=>f.type.startsWith('image/'));
  if (!files.length) return;
  files.forEach(file => {
    if (file.size > 5*1024*1024) { showToast(`"${file.name}" exceeds 5MB.`); return; }
    const reader = new FileReader();
    reader.onload = ev => { uploadedImgs.push({ dataUrl: ev.target.result, name: file.name }); renderMultiPreview(); };
    reader.readAsDataURL(file);
  });
});

/* ══════════════════════════════════════════════════════
   PRODUCT FORM — OPEN / SAVE
══════════════════════════════════════════════════════ */
function updateStockRadioStyles() {
  const val = document.querySelector('input[name="f-stock"]:checked')?.value || 'in';
  document.getElementById('slbl-in').className      = 'stock-radio-label' + (val==='in'?' sel-in':'');
  document.getElementById('slbl-limited').className = 'stock-radio-label' + (val==='limited'?' sel-limited':'');
  document.getElementById('slbl-out').className     = 'stock-radio-label' + (val==='out'?' sel-out':'');
}
document.querySelectorAll('input[name="f-stock"]').forEach(r=>r.addEventListener('change', updateStockRadioStyles));

function resetForm() {
  switchImgTab('upload');
  uploadedImgs   = [];
  primaryImgIdx  = 0;
  document.getElementById('f-img-file').value = '';
  document.getElementById('f-img-url').value  = '';
  document.getElementById('url-preview-wrap').style.display = 'none';
  document.getElementById('multi-preview-strip').innerHTML  = '';
}

function openProductForm(id) {
  renderCatAdmin();
  resetForm();
  selectedColours = [];

  if (id === null) {
    document.getElementById('form-title').textContent = '✦ Add New Product';
    document.getElementById('f-id').value    = '';
    document.getElementById('f-name').value  = '';
    document.getElementById('f-price-num').value = '';
    document.getElementById('f-desc').value  = '';
    document.getElementById('f-cat').value   = categories[0] || 'Necklace';
    document.getElementById('f-badge').value = '';
    const radioIn = document.querySelector('input[name="f-stock"][value="in"]');
    if (radioIn) radioIn.checked = true;
  } else {
    const p = products.find(x=>x.id===id);
    if (!p) return;
    document.getElementById('form-title').textContent = '✦ Edit Product';
    document.getElementById('f-id').value    = p.id;
    document.getElementById('f-name').value  = p.name;
    const priceNum = String(p.price).replace(/[^\d.]/g,'');
    document.getElementById('f-price-num').value = priceNum;
    document.getElementById('f-desc').value  = p.desc;
    document.getElementById('f-cat').value   = p.category;
    document.getElementById('f-badge').value = p.badge || '';
    const imgs = getImgs(p);
    switchImgTab('url');
    document.getElementById('f-img-url').value = imgs[0] || '';
    if (imgs[0]) {
      const preview = document.getElementById('url-preview-img');
      preview.src = imgs[0];
      document.getElementById('url-preview-wrap').style.display = 'block';
    }
    const stockVal = p.stock || 'in';
    const r = document.querySelector(`input[name="f-stock"][value="${stockVal}"]`);
    if (r) r.checked = true;
    if (Array.isArray(p.colours)) selectedColours = p.colours.map(c => ({...c}));
  }
  renderColourTags();
  updateStockRadioStyles();
  document.getElementById('form-overlay').classList.add('open');
  setTimeout(()=>document.getElementById('f-name').focus(), 80);
}

async function saveProduct() {
  const name  = document.getElementById('f-name').value.trim();
  const cat   = document.getElementById('f-cat').value;
  const priceNum = document.getElementById('f-price-num').value.trim();
  const badge = document.getElementById('f-badge').value;
  const desc  = document.getElementById('f-desc').value.trim();
  const stock = document.querySelector('input[name="f-stock"]:checked')?.value || 'in';
  const eid   = document.getElementById('f-id').value;

  if (!name)     { showToast('⚠️ Product name is required.'); document.getElementById('f-name').focus(); return; }
  if (!priceNum) { showToast('⚠️ Price is required.'); document.getElementById('f-price-num').focus(); return; }
  if (!desc)     { showToast('⚠️ Description is required.'); document.getElementById('f-desc').focus(); return; }

  const imgs = getImgsForSave();
  if (!imgs.length) { showToast('⚠️ Please add at least one product photo.'); return; }

  const price = '₹' + priceNum;
  const colours = selectedColours.length ? [...selectedColours] : [];
  const saveBtn = document.getElementById('form-save-btn');
  saveBtn.disabled = true;
  saveBtn.textContent = 'Saving...';

  try {
    let savedProduct;
    if (eid) {
      const existing = products.find(p=>p.id===parseInt(eid));
      savedProduct = { ...existing, name, category:cat, price, badge, imgs, desc, stock, colours };
      await persistProduct(savedProduct);
      showToast('✦ Product updated! Visible to all users now.');
    } else {
      savedProduct = { id: nextId++, name, category:cat, price, badge, imgs, desc, stock, colours };
      await persistProduct(savedProduct);
      showToast('✦ Product added! Visible to all users now.');
    }
    document.getElementById('form-overlay').classList.remove('open');
  } catch(err) {
    console.error('Save error:', err);
    showToast('❌ Save failed. Check your Firebase config.');
  } finally {
    saveBtn.disabled = false;
    saveBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg> Save Product';
  }
}

document.getElementById('form-save-btn').addEventListener('click', saveProduct);
document.getElementById('form-cancel-btn').addEventListener('click', () =>
  document.getElementById('form-overlay').classList.remove('open'));
document.getElementById('form-overlay').addEventListener('click', e => {
  if (e.target===document.getElementById('form-overlay'))
    document.getElementById('form-overlay').classList.remove('open');
});

/* ══════════════════════════════════════════════════════
   COLOUR PICKER — PRODUCT FORM
══════════════════════════════════════════════════════ */
const COLOUR_MAP = {
  'Gold':     '#D4AF37',
  'Rose Gold':'#B76E79',
  'Silver':   '#C0C0C0',
  'Black':    '#222222',
  'White':    '#F5F5F5',
  'Pearl':    '#EDE8D5',
  'Blue':     '#4A7FC1',
  'Green':    '#4CAF50',
  'Red':      '#C0392B',
  'Purple':   '#8E44AD',
};

let selectedColours = []; // [{name, hex}]

function renderColourTags() {
  const wrap = document.getElementById('colour-tags');
  if (!wrap) return;
  wrap.innerHTML = selectedColours.map((c, i) => `
    <div class="colour-tag">
      <span class="colour-tag-dot" style="background:${escHtml(c.hex)}"></span>
      <span>${escHtml(c.name)}</span>
      <button type="button" class="colour-tag-x" data-cidx="${i}" aria-label="Remove ${escHtml(c.name)}">×</button>
    </div>`).join('');
  wrap.querySelectorAll('.colour-tag-x').forEach(btn => {
    btn.addEventListener('click', () => {
      selectedColours.splice(parseInt(btn.dataset.cidx), 1);
      renderColourTags();
    });
  });
}

function addColour(name, hex) {
  const nm = name.trim();
  if (!nm) { showToast('Enter a colour name.'); return; }
  if (selectedColours.find(c => c.name.toLowerCase() === nm.toLowerCase())) {
    showToast('Colour already added.'); return;
  }
  selectedColours.push({ name: nm, hex });
  renderColourTags();
}

// Preset swatch clicks
document.querySelectorAll('.colour-swatch').forEach(btn => {
  btn.addEventListener('click', () => {
    const name = btn.dataset.colour;
    const hex  = COLOUR_MAP[name] || btn.style.background || '#D4AF37';
    addColour(name, hex);
  });
});

// Custom colour add
document.getElementById('btn-add-custom-colour').addEventListener('click', () => {
  const hex  = document.getElementById('f-colour-custom').value;
  const name = document.getElementById('f-colour-custom-name').value.trim();
  addColour(name, hex);
  document.getElementById('f-colour-custom-name').value = '';
});
document.getElementById('f-colour-custom-name').addEventListener('keydown', e => {
  if (e.key === 'Enter') document.getElementById('btn-add-custom-colour').click();
});

/* ══════════════════════════════════════════════════════
   HERO IMAGES — OWNER DASHBOARD
══════════════════════════════════════════════════════ */
const DEFAULT_HERO_IMGS = [
  'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=500&h=620&fit=crop',
  'https://images.unsplash.com/photo-1573408301185-9519f94815b0?w=500&h=300&fit=crop',
  'https://images.unsplash.com/photo-1611085583191-a3b181a88401?w=500&h=300&fit=crop',
];

let heroImgs = [...DEFAULT_HERO_IMGS];

async function loadHeroImgs() {
  try {
    const snap = await getDoc(doc(db, 'settings', 'heroImages'));
    if (snap.exists()) {
      const data = snap.data();
      if (Array.isArray(data.imgs) && data.imgs.length === 3) {
        heroImgs = data.imgs;
      }
    }
  } catch(e) { /* Firebase not configured yet — use defaults */ }
  applyHeroImgs();
}

function applyHeroImgs() {
  for (let i = 0; i < 3; i++) {
    const mainEl = document.getElementById(`main-hero-img-${i}`);
    if (mainEl) mainEl.src = heroImgs[i];
    const slotEl = document.getElementById(`hero-slot-img-${i}`);
    if (slotEl) slotEl.src = heroImgs[i];
  }
}

async function saveHeroSlot(slot) {
  const fileInput = document.getElementById(`hero-slot-file-${slot}`);
  const urlInput  = document.getElementById(`hero-slot-url-${slot}`);
  const btn       = document.querySelector(`.btn-save-hero-slot[data-slot="${slot}"]`);
  const file = fileInput.files[0];
  const url  = urlInput.value.trim();
  if (!file && !url) { showToast('⚠️ Upload a photo or paste a URL.'); return; }

  btn.disabled = true; btn.textContent = 'Saving...';

  try {
    let imgSrc = url;
    if (file) {
      // Convert to base64 data URL (no external storage needed)
      imgSrc = await new Promise((res, rej) => {
        const r = new FileReader();
        r.onload = () => res(r.result);
        r.onerror = () => rej(new Error('Read failed'));
        r.readAsDataURL(file);
      });
    }
    heroImgs[slot] = imgSrc;
    // Persist to Firebase
    await setDoc(doc(db, 'settings', 'heroImages'), { imgs: heroImgs });
    applyHeroImgs();
    fileInput.value = '';
    urlInput.value  = '';
    showToast(`✦ Hero image ${slot + 1} updated! Visible on homepage now.`);
  } catch(err) {
    console.error('Hero save error:', err);
    showToast('❌ Save failed. Check Firebase config.');
  } finally {
    btn.disabled = false; btn.textContent = 'Save';
  }
}

document.querySelectorAll('.btn-save-hero-slot').forEach(btn => {
  btn.addEventListener('click', () => saveHeroSlot(parseInt(btn.dataset.slot)));
});

// Preview file before saving
for (let i = 0; i < 3; i++) {
  const fi = document.getElementById(`hero-slot-file-${i}`);
  if (fi) {
    fi.addEventListener('change', function() {
      const file = this.files[0];
      if (!file) return;
      const r = new FileReader();
      r.onload = e => {
        const img = document.getElementById(`hero-slot-img-${i}`);
        if (img) img.src = e.target.result;
      };
      r.readAsDataURL(file);
    });
  }
  const ui = document.getElementById(`hero-slot-url-${i}`);
  if (ui) {
    ui.addEventListener('input', function() {
      if (this.value.trim()) {
        const img = document.getElementById(`hero-slot-img-${i}`);
        if (img) img.src = this.value.trim();
      }
    });
  }
}

// Load hero images on startup
loadHeroImgs();

/* ══════════════════════════════════════════════════════
   3D JEWELLERY BACKGROUND ANIMATION
══════════════════════════════════════════════════════ */
(function initBg(){
  const canvas = document.getElementById('bg-canvas');
  const ctx    = canvas.getContext('2d');
  let W, H, particles = [];

  function resize(){
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  class Particle {
    constructor(){ this.reset(true); }
    reset(init){
      this.x        = Math.random() * W;
      this.y        = init ? Math.random() * H : H + 40;
      this.size     = Math.random() * 14 + 5;
      this.speed    = Math.random() * .4 + .15;
      this.opacity  = Math.random() * .35 + .07;
      this.angle    = Math.random() * Math.PI * 2;
      this.rotSpeed = (Math.random() - .5) * .018;
      this.type     = Math.floor(Math.random() * 4);
      this.drift    = (Math.random() - .5) * .5;
      this.gold     = Math.random() > .5;
    }
    update(){
      this.y     -= this.speed;
      this.x     += this.drift;
      this.angle += this.rotSpeed;
      if (this.y < -50) this.reset(false);
    }
    draw(){
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.angle);
      ctx.globalAlpha = this.opacity;
      const color = this.gold ? 'rgba(201,169,110,1)' : 'rgba(232,213,176,1)';
      ctx.strokeStyle = color;
      ctx.fillStyle   = color;
      ctx.lineWidth   = 1.2;
      const s = this.size;
      switch(this.type){
        case 0:
          ctx.beginPath(); ctx.arc(0,0,s,0,Math.PI*2); ctx.stroke();
          ctx.beginPath(); ctx.arc(0,0,s*.6,0,Math.PI*2); ctx.stroke();
          break;
        case 1:
          ctx.beginPath();
          ctx.moveTo(0,-s); ctx.lineTo(s*.6,0); ctx.lineTo(0,s*.75); ctx.lineTo(-s*.6,0);
          ctx.closePath(); ctx.stroke();
          break;
        case 2:
          ctx.beginPath();
          for(let i=0;i<5;i++){
            const a  = i*Math.PI*2/5 - Math.PI/2;
            const ia = a + Math.PI/5;
            i===0 ? ctx.moveTo(Math.cos(a)*s, Math.sin(a)*s) : ctx.lineTo(Math.cos(a)*s, Math.sin(a)*s);
            ctx.lineTo(Math.cos(ia)*s*.42, Math.sin(ia)*s*.42);
          }
          ctx.closePath(); ctx.stroke();
          break;
        case 3:
          ctx.beginPath(); ctx.arc(0,0,s*.28,0,Math.PI*2); ctx.fill();
          ctx.beginPath();
          ctx.moveTo(-s*.7,0); ctx.lineTo(s*.7,0);
          ctx.moveTo(0,-s*.7); ctx.lineTo(0,s*.7);
          ctx.moveTo(-s*.5,-s*.5); ctx.lineTo(s*.5,s*.5);
          ctx.moveTo(s*.5,-s*.5); ctx.lineTo(-s*.5,s*.5);
          ctx.stroke();
          break;
      }
      ctx.restore();
    }
  }

  for(let i=0;i<55;i++) particles.push(new Particle());
  function loop(){
    ctx.clearRect(0,0,W,H);
    particles.forEach(p=>{ p.update(); p.draw(); });
    requestAnimationFrame(loop);
  }
  loop();
})();

/* ══════════════════════════════════════════════════════
   BOOT
══════════════════════════════════════════════════════ */
setWALinks();
document.getElementById('hero-explore-btn').addEventListener('click', () =>
  document.getElementById('products').scrollIntoView({behavior:'smooth'}));
