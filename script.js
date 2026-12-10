import { getProducts } from './catalog-store.js';

const bagCount = document.querySelector('.bag-count');
const bagButton = document.querySelector('.bag-button');
const toast = document.querySelector('.toast');
const viewport = document.querySelector('.carousel-viewport');
const track = document.querySelector('.product-grid');
const filters = document.querySelector('#collection-filters');
const previousButton = document.querySelector('.carousel-prev');
const nextButton = document.querySelector('.carousel-next');
const collectionCount = document.querySelector('.collection-count');
let products = [];
let currentFilter = 'all';
let carouselCloneCount = 0;
let scrollTimer;
let toastTimer;
let itemsInBag = 0;
const carouselImageUrls = [];

function releaseCarouselImages() {
  for (const url of carouselImageUrls) URL.revokeObjectURL(url);
  carouselImageUrls.length = 0;
}

function announce(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2400);
}

function activeProducts() {
  return products.filter((product) => product.active !== false);
}

function renderFilters(items) {
  filters.replaceChildren();
  const categories = [...new Set(items.map((product) => product.category).filter(Boolean))];
  const options = [{ name: 'All pieces', value: 'all', count: items.length }, ...categories.map((category) => ({
    name: category,
    value: category,
    count: items.filter((product) => product.category === category).length
  }))];
  if (!options.some((option) => option.value === currentFilter)) currentFilter = 'all';
  for (const option of options) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `filter-chip${option.value === currentFilter ? ' active' : ''}`;
    button.dataset.filter = option.value;
    button.setAttribute('aria-pressed', String(option.value === currentFilter));
    button.append(document.createTextNode(option.name));
    const count = document.createElement('span');
    count.textContent = String(option.count).padStart(2, '0');
    button.append(count);
    button.addEventListener('click', () => {
      currentFilter = option.value;
      renderCollection();
    });
    filters.append(button);
  }
}

function createCard(product, index, clone = false) {
  const card = document.createElement('article');
  card.className = 'product-card';
  card.dataset.category = product.category;
  if (clone) card.inert = true;
  const link = document.createElement('a');
  link.href = '#object';
  link.className = 'product-image';
  link.setAttribute('aria-label', `View ${product.name} in the collection`);
  if (clone) link.tabIndex = -1;
  if (product.image instanceof Blob) {
    const imageUrl = URL.createObjectURL(product.image);
    carouselImageUrls.push(imageUrl);
    link.style.backgroundImage = `url("${imageUrl}")`;
  } else if (product.image) {
    link.style.backgroundImage = `url("${product.image}")`;
  }
  const code = document.createElement('span');
  code.className = 'product-index';
  code.textContent = product.sku || `N—${String(index + 1).padStart(2, '0')}`;
  const quick = document.createElement('span');
  quick.className = 'quick-view';
  quick.textContent = 'View the story ↗';
  link.append(code, quick);
  const info = document.createElement('div');
  info.className = 'product-info';
  const nameBlock = document.createElement('div');
  const name = document.createElement('h3');
  name.textContent = product.name;
  const detail = document.createElement('p');
  detail.textContent = [product.material, product.color].filter(Boolean).join(' · ') || product.category;
  nameBlock.append(name, detail);
  const price = document.createElement('span');
  price.textContent = `$${Number(product.price).toFixed(2).replace(/\.00$/, '')}`;
  info.append(nameBlock, price);
  card.append(link, info);
  return card;
}

function carouselStep() {
  const card = track.querySelector('.product-card');
  if (!card) return 0;
  const styles = getComputedStyle(track);
  return card.getBoundingClientRect().width + (parseFloat(styles.columnGap || styles.gap) || 0);
}

function visibleCardCount() {
  const step = carouselStep();
  return step ? Math.max(1, Math.ceil(viewport.clientWidth / step)) : 1;
}

function settleLoop() {
  const step = carouselStep();
  const items = filteredProducts();
  if (!step || items.length <= 1) return;
  const start = carouselCloneCount * step;
  const afterEnd = (carouselCloneCount + items.length) * step;
  if (viewport.scrollLeft < start - step * 0.45) {
    viewport.scrollTo({ left: afterEnd - step, behavior: 'auto' });
  } else if (viewport.scrollLeft >= afterEnd - step * 0.45) {
    viewport.scrollTo({ left: start, behavior: 'auto' });
  }
}

function filteredProducts() {
  const items = activeProducts();
  return currentFilter === 'all' ? items : items.filter((product) => product.category === currentFilter);
}

function renderCollection() {
  const active = activeProducts();
  const items = filteredProducts();
  renderFilters(active);
  releaseCarouselImages();
  track.replaceChildren();
  if (!items.length) {
    carouselCloneCount = 0;
    const empty = document.createElement('p');
    empty.className = 'carousel-empty';
    empty.textContent = 'No pieces in this category yet. Try another filter.';
    track.append(empty);
    collectionCount.textContent = 'A considered collection.';
    previousButton.disabled = true;
    nextButton.disabled = true;
    return;
  }
  carouselCloneCount = items.length > 1 ? Math.min(items.length, visibleCardCount() + 1) : 0;
  const fragment = document.createDocumentFragment();
  items.slice(items.length - carouselCloneCount).forEach((product, index) => fragment.append(createCard(product, items.length - carouselCloneCount + index, true)));
  items.forEach((product, index) => fragment.append(createCard(product, index)));
  items.slice(0, carouselCloneCount).forEach((product, index) => fragment.append(createCard(product, index, true)));
  track.append(fragment);
  collectionCount.textContent = `${items.length} ${items.length === 1 ? 'piece' : 'pieces'}. No rush.`;
  previousButton.disabled = items.length <= 1;
  nextButton.disabled = items.length <= 1;
  requestAnimationFrame(() => viewport.scrollTo({ left: carouselCloneCount * carouselStep(), behavior: 'auto' }));
  updateFeaturedProduct();
}

function moveCarousel(direction) {
  if (filteredProducts().length <= 1) return;
  viewport.scrollBy({ left: direction * carouselStep(), behavior: 'smooth' });
  clearTimeout(scrollTimer);
  scrollTimer = setTimeout(settleLoop, 550);
}

previousButton.addEventListener('click', () => moveCarousel(-1));
nextButton.addEventListener('click', () => moveCarousel(1));
viewport.addEventListener('scroll', () => {
  clearTimeout(scrollTimer);
  scrollTimer = setTimeout(settleLoop, 170);
}, { passive: true });
window.addEventListener('resize', () => {
  clearTimeout(scrollTimer);
  scrollTimer = setTimeout(renderCollection, 130);
});

function updateFeaturedProduct() {
  const featured = activeProducts().find((product) => product.featured) || activeProducts()[0];
  const addButton = document.querySelector('.add-button');
  if (!featured) {
    document.querySelector('.object-copy h2').textContent = 'A quiet moment.';
    document.querySelector('.object-description').textContent = 'The next piece is taking shape.';
    document.querySelector('.object-price').textContent = '—';
    document.querySelector('.object-purchase > div > span').textContent = '';
    addButton.disabled = true;
    return;
  }
  document.querySelector('.object-copy h2').textContent = featured.name;
  document.querySelector('.object-description').textContent = featured.description || `${featured.name}, made to move with you.`;
  document.querySelector('.object-price').textContent = `$${Number(featured.price).toFixed(2).replace(/\.00$/, '')}`;
  document.querySelector('.object-purchase > div > span').textContent = ` · ${featured.color || 'Color'} / ${featured.sizes || 'Available sizes'}`;
  addButton.disabled = false;
  addButton.dataset.productName = featured.name;
  addButton.dataset.productId = featured.id;
}

document.querySelector('.add-button').addEventListener('click', () => {
  const button = document.querySelector('.add-button');
  if (button.disabled) return;
  itemsInBag += 1;
  bagCount.textContent = itemsInBag;
  bagButton.setAttribute('aria-label', `Shopping bag, ${itemsInBag} ${itemsInBag === 1 ? 'item' : 'items'}`);
  announce(`${button.dataset.productName || 'Piece'} added to your bag.`);
});

const shirt = document.querySelector('.shirt-3d');
const stage = document.querySelector('.viewer-stage');
const toggle = document.querySelector('.view-toggle');
let rotation = -22;
let flipped = false;
let dragging = false;
let startX = 0;
let startRotation = rotation;
let startY = 0;
let tilt = 2;

function updateShirt() {
  shirt.style.transform = `rotateY(${rotation}deg) rotateX(${tilt}deg)`;
  toggle.setAttribute('aria-label', flipped ? 'Show front of garment' : 'Show back of garment');
}

stage.addEventListener('pointerdown', (event) => {
  if (event.target.closest('.view-toggle')) return;
  dragging = true;
  startX = event.clientX;
  startY = event.clientY;
  startRotation = rotation;
  stage.setPointerCapture(event.pointerId);
});
stage.addEventListener('pointermove', (event) => {
  if (!dragging) return;
  rotation = startRotation + (event.clientX - startX) * 0.8;
  tilt = Math.max(-10, Math.min(10, 2 + (event.clientY - startY) * 0.16));
  updateShirt();
});
for (const eventName of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  stage.addEventListener(eventName, () => { dragging = false; });
}
toggle.addEventListener('click', () => {
  flipped = !flipped;
  rotation += 180;
  updateShirt();
});
stage.tabIndex = 0;
stage.setAttribute('role', 'application');
stage.setAttribute('aria-label', 'Interactive 3D tee preview. Use left and right arrow keys to rotate.');
stage.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    rotation += event.key === 'ArrowLeft' ? -15 : 15;
    updateShirt();
  }
});

document.querySelector('.newsletter-form').addEventListener('submit', (event) => {
  event.preventDefault();
  announce('You’re on the list. See you soon.');
  event.currentTarget.reset();
});

try {
  products = await getProducts();
  renderCollection();
} catch (error) {
  track.textContent = error.message || 'The local collection could not be loaded.';
  previousButton.disabled = true;
  nextButton.disabled = true;
}
