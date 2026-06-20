// =============================================
//   AMAZON CLONE - SCRIPT.JS
// =============================================

// ---- CAROUSEL ----
let currentSlide = 0;
let autoSlideInterval;

function getSlides() {
  return document.querySelectorAll('.carousel-slide');
}

function showSlide(n) {
  const slides = getSlides();
  if (!slides.length) return;
  currentSlide = (n + slides.length) % slides.length;
  document.getElementById('carouselTrack').style.transform = `translateX(-${currentSlide * 100}%)`;
  updateDots();
}

function nextSlide() { showSlide(currentSlide + 1); resetAutoSlide(); }
function prevSlide() { showSlide(currentSlide - 1); resetAutoSlide(); }

function resetAutoSlide() {
  clearInterval(autoSlideInterval);
  autoSlideInterval = setInterval(() => showSlide(currentSlide + 1), 3000);
}

function buildDots() {
  const dotsEl = document.getElementById('carouselDots');
  if (!dotsEl) return;
  const slides = getSlides();
  dotsEl.innerHTML = '';
  slides.forEach((_, i) => {
    const dot = document.createElement('div');
    dot.className = 'dot' + (i === 0 ? ' active' : '');
    dot.onclick = () => { showSlide(i); resetAutoSlide(); };
    dotsEl.appendChild(dot);
  });
}

function updateDots() {
  document.querySelectorAll('.carousel-dots .dot').forEach((d, i) => {
    d.classList.toggle('active', i === currentSlide);
  });
}

// ---- SIDEBAR ----
function openSidebar() {
  document.getElementById('sidebar').classList.add('open');
  document.getElementById('sidebarOverlay').classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeSidebar() {
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('sidebarOverlay').classList.remove('active');
  document.body.style.overflow = '';
}

// ---- CART ----
function getCart() {
  try {
    return JSON.parse(localStorage.getItem('amazonCart')) || [];
  } catch { return []; }
}

function saveCart(cart) {
  localStorage.setItem('amazonCart', JSON.stringify(cart));
}

function updateCartCount() {
  const cart = getCart();
  const total = cart.reduce((sum, item) => sum + item.qty, 0);
  const el = document.getElementById('cartCount');
  if (el) el.textContent = total;
}

function addToCart(btn, name, price, img)   {
  const cart = getCart();
  const existing = cart.find(i => i.name === name);         
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({
        name,
        price,
        img,
        qty: 1
    });
  }
  saveCart(cart);
  updateCartCount();

  // Visual feedback
  const original = btn.textContent;
  btn.textContent = '✓ Added!';
  btn.classList.add('added');
  btn.disabled = true;
  setTimeout(() => {
    btn.textContent = original;
    btn.classList.remove('added');
    btn.disabled = false;
  }, 1500);
}

// ---- SEARCH / FILTER ----
// Elements to hide when search is active (homepage sections)
const HOMEPAGE_SECTIONS = [
  'heroSection',
  'categorySections',
  'categoryGrid2',
  'smallBizSection',
  'featuredProductsSection'
];

function getHomepageSections() {
  return [
    document.getElementById('heroSection'),
    document.getElementById('categorySections'),
    document.getElementById('categoryGrid2'),
    document.getElementById('smallBizSection'),
    document.getElementById('featuredProductsSection')
  ].filter(Boolean);
}

function showHomepage() {
  getHomepageSections().forEach(el => el.style.display = '');
  const resultsView = document.getElementById('searchResultsView');
  if (resultsView) resultsView.style.display = 'none';
  // Restart carousel
  resetAutoSlide();
}

function showSearchResults(query) {
  // Hide all homepage sections
  getHomepageSections().forEach(el => el.style.display = 'none');
  // Stop carousel auto-slide while searching
  clearInterval(autoSlideInterval);

  // Get or create search results container
  let resultsView = document.getElementById('searchResultsView');
  if (!resultsView) {
    resultsView = document.createElement('div');
    resultsView.id = 'searchResultsView';
    resultsView.className = 'search-results-view';
    // Insert into main content area
    const main = document.querySelector('.main-content');
    if (main) main.prepend(resultsView);
  }
  resultsView.style.display = 'block';

  // Collect all product cards from the DOM and filter
  const allCards = document.querySelectorAll('#productsGrid .product-card');
  const matched = [];

  allCards.forEach(card => {
    const name = (card.getAttribute('data-name') || '').toLowerCase();
    const title = (card.querySelector('.product-title')?.textContent || '').toLowerCase();
    if (name.includes(query) || title.includes(query)) {
      matched.push(card.cloneNode(true));
    }
  });

  if (matched.length === 0) {
    resultsView.innerHTML = `
      <div class="search-results-header">
        <p>Showing results for "<strong>${escapeHTML(query)}</strong>"</p>
      </div>
      <div class="search-not-found">
        <span class="not-found-icon">❌</span>
        <h2>Product Not Found</h2>
        <p>We couldn't find any products matching "<strong>${escapeHTML(query)}</strong>"</p>
        <p>Try checking your spelling or search for something else.</p>
      </div>`;
  } else {
    resultsView.innerHTML = `
      <div class="search-results-header">
        <p>${matched.length} result${matched.length !== 1 ? 's' : ''} for "<strong>${escapeHTML(query)}</strong>"</p>
      </div>
      <div class="products-grid" id="searchGrid"></div>`;
    const grid = document.getElementById('searchGrid');
    matched.forEach(card => grid.appendChild(card));
  }
}

function filterProducts() {
  const query = (document.getElementById('searchInput')?.value || '').trim().toLowerCase();

  if (!query) {
    showHomepage();
    return;
  }

  showSearchResults(query);
}

function escapeHTML(str) {
  return str.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

// ---- SMALL BIZ SCROLL ----
function scrollSmallBiz(dir) {
  const track = document.getElementById('smallBizTrack');
  if (!track) return;
  track.scrollBy({ left: dir * 380, behavior: 'smooth' });
}

// ---- INIT ----
document.addEventListener('DOMContentLoaded', () => {
  buildDots();
  resetAutoSlide();
  updateCartCount();
});
