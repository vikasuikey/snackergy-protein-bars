import { getProducts, getSales, recordSale } from './catalog-store.js';

const dialog = document.querySelector('#pos-dialog');
const productsElement = dialog.querySelector('.pos-products');
const cartElement = dialog.querySelector('.pos-cart-items');
const historyElement = dialog.querySelector('.pos-history-list');
const searchInput = dialog.querySelector('.pos-search');
const completeButton = dialog.querySelector('.pos-complete');
const errorElement = dialog.querySelector('.pos-error');
const tabs = [...dialog.querySelectorAll('.pos-tab')];
const saleView = dialog.querySelector('#pos-sale');
const historyView = dialog.querySelector('#pos-history');
const receiptView = dialog.querySelector('#pos-receipt');
let products = [];
let cart = [];
let lastSale = null;

const money = (cents) => `$${(cents / 100).toFixed(2)}`;
const safeText = (value) => String(value ?? '');

function sizesFor(product) {
  const raw = String(product.sizes || '').trim();
  if (!raw || /one size/i.test(raw)) return ['One size'];
  const values = raw.split(/[,/|]/).map((value) => value.trim()).filter(Boolean);
  if (values.length > 1) return values;
  const match = raw.match(/^(XS|S|M|L|XL|XXL)\s*[–—-]\s*(XS|S|M|L|XL|XXL)$/i);
  if (match) {
    const order = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
    return order.slice(order.indexOf(match[1].toUpperCase()), order.indexOf(match[2].toUpperCase()) + 1);
  }
  return [raw];
}

function setError(message = '') {
  errorElement.textContent = message;
  errorElement.hidden = !message;
}

function activeProducts() {
  return products.filter((product) => product.active !== false);
}

function renderProducts() {
  productsElement.replaceChildren();
  const query = searchInput.value.trim().toLocaleLowerCase();
  const matching = activeProducts().filter((product) => [product.name, product.sku, product.category, product.color].some((value) => String(value || '').toLocaleLowerCase().includes(query)));
  if (!matching.length) {
    const empty = document.createElement('p');
    empty.className = 'pos-history-empty';
    empty.textContent = query ? 'No pieces match that search.' : 'No active products are available. Add pieces in the product studio.';
    productsElement.append(empty);
    return;
  }
  for (const product of matching) {
    const card = document.createElement('article');
    card.className = 'pos-product';
    const image = document.createElement('div');
    image.className = 'pos-product-image';
    image.setAttribute('aria-hidden', 'true');
    if (product.image instanceof Blob) image.style.backgroundImage = `url("${URL.createObjectURL(product.image)}")`;
    else if (product.image) image.style.backgroundImage = `url("${product.image}")`;
    const info = document.createElement('div');
    info.className = 'pos-product-info';
    const sku = document.createElement('p');
    sku.className = 'sku';
    sku.textContent = product.sku || 'NO SKU';
    const name = document.createElement('h4');
    name.textContent = product.name;
    const meta = document.createElement('p');
    meta.className = 'pos-product-meta';
    meta.textContent = `${product.color || product.category || 'Piece'} · ${money(Math.round(Number(product.price) * 100))} · ${Number(product.stock) || 0} in stock`;
    info.append(sku, name, meta);
    const stock = Number(product.stock) || 0;
    if (stock > 0) {
      const controls = document.createElement('div');
      controls.className = 'pos-product-controls';
      const size = document.createElement('select');
      size.className = 'pos-product-size';
      size.setAttribute('aria-label', `Size for ${product.name}`);
      for (const option of sizesFor(product)) {
        const optionElement = document.createElement('option');
        optionElement.value = option;
        optionElement.textContent = option;
        size.append(optionElement);
      }
      const add = document.createElement('button');
      add.type = 'button';
      add.className = 'pos-product-add';
      add.dataset.addProduct = product.id;
      add.dataset.sizeSelect = '';
      add.textContent = 'Add to sale';
      controls.append(size, add);
      info.append(controls);
    } else {
      const sold = document.createElement('span');
      sold.className = 'pos-sold-out';
      sold.textContent = 'SOLD OUT';
      info.append(sold);
    }
    card.append(image, info);
    productsElement.append(card);
  }
}

function totals() {
  const subtotal = cart.reduce((sum, line) => sum + Math.round(Number(line.product.price) * 100) * line.quantity, 0);
  const tax = Math.round(subtotal * 500 / 10000);
  return { subtotal, tax, total: subtotal + tax };
}

function renderCart() {
  cartElement.replaceChildren();
  const count = cart.reduce((sum, line) => sum + line.quantity, 0);
  dialog.querySelector('.pos-item-count').textContent = `${count} ${count === 1 ? 'item' : 'items'}`;
  if (!cart.length) {
    const empty = document.createElement('p');
    empty.className = 'pos-cart-empty';
    empty.append('Your sale is empty.', document.createElement('br'), 'Choose a piece to begin.');
    cartElement.append(empty);
  } else {
    for (const line of cart) {
      const row = document.createElement('div');
      row.className = 'pos-cart-line';
      const info = document.createElement('div');
      const name = document.createElement('p');
      name.className = 'pos-line-name';
      name.textContent = line.product.name;
      const meta = document.createElement('p');
      meta.className = 'pos-line-meta';
      meta.textContent = `${line.product.sku || ''} · ${line.size}`;
      info.append(name, meta);
      const price = document.createElement('span');
      price.className = 'pos-line-price';
      price.textContent = money(Math.round(Number(line.product.price) * 100) * line.quantity);
      const controls = document.createElement('div');
      controls.className = 'pos-line-controls';
      const minus = document.createElement('button');
      minus.type = 'button';
      minus.dataset.cartAction = 'minus';
      minus.dataset.lineKey = line.key;
      minus.setAttribute('aria-label', `Remove one ${line.product.name}`);
      minus.textContent = '−';
      const quantity = document.createElement('span');
      quantity.textContent = String(line.quantity);
      const plus = document.createElement('button');
      plus.type = 'button';
      plus.dataset.cartAction = 'plus';
      plus.dataset.lineKey = line.key;
      plus.setAttribute('aria-label', `Add one ${line.product.name}`);
      plus.textContent = '+';
      plus.disabled = line.quantity >= (Number(line.product.stock) || 0);
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'pos-remove';
      remove.dataset.cartAction = 'remove';
      remove.dataset.lineKey = line.key;
      remove.textContent = 'Remove';
      controls.append(minus, quantity, plus, remove);
      row.append(info, price, controls);
      cartElement.append(row);
    }
  }
  const { subtotal, tax, total } = totals();
  dialog.querySelector('.pos-subtotal').textContent = money(subtotal);
  dialog.querySelector('.pos-tax').textContent = money(tax);
  dialog.querySelector('.pos-total').textContent = money(total);
  completeButton.disabled = !cart.length;
}

function addToCart(productId, size) {
  const product = products.find((item) => item.id === productId && item.active !== false);
  if (!product) return;
  const key = `${productId}::${size}`;
  const line = cart.find((item) => item.key === key);
  if (line && line.quantity >= (Number(product.stock) || 0)) return;
  if (line) line.quantity += 1;
  else cart.push({ key, product, size, quantity: 1 });
  setError();
  renderCart();
}

function selectView(view) {
  saleView.hidden = view !== 'sale';
  historyView.hidden = view !== 'history';
  receiptView.hidden = view !== 'receipt';
  tabs.forEach((tab) => {
    const selected = tab.id === (view === 'history' ? 'pos-history-tab' : 'pos-sale-tab');
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
  });
  if (view === 'history') loadHistory();
}

function formatDate(iso) {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? 'Unknown date' : new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(date);
}

function renderHistory(sales) {
  historyElement.replaceChildren();
  if (!sales.length) {
    const empty = document.createElement('p');
    empty.className = 'pos-history-empty';
    empty.textContent = 'No sales recorded in this browser yet.';
    historyElement.append(empty);
    return;
  }
  for (const sale of sales) {
    const row = document.createElement('article');
    row.className = 'pos-history-row';
    const date = document.createElement('span');
    date.textContent = formatDate(sale.createdAt);
    const summary = document.createElement('span');
    const quantity = (sale.items || []).reduce((sum, item) => sum + Number(item.quantity || 0), 0);
    summary.textContent = `${quantity} ${quantity === 1 ? 'item' : 'items'} · ${sale.tender === 'cash' ? 'Cash' : 'Card'}`;
    const total = document.createElement('strong');
    total.textContent = money(sale.totalCents || 0);
    const identifier = document.createElement('span');
    identifier.textContent = `Sale ${String(sale.id).slice(-8)}`;
    const view = document.createElement('button');
    view.type = 'button';
    view.textContent = 'View receipt';
    view.addEventListener('click', () => showReceipt(sale));
    row.append(date, summary, identifier, total, view);
    historyElement.append(row);
  }
}

async function loadHistory() {
  historyElement.textContent = 'Loading sales…';
  try {
    renderHistory(await getSales());
  } catch (error) {
    historyElement.textContent = error.message || 'Sales history could not be loaded.';
  }
}

function showReceipt(sale) {
  lastSale = sale;
  const paper = dialog.querySelector('.receipt-paper');
  paper.replaceChildren();
  const header = document.createElement('header');
  header.className = 'receipt-head';
  const wordmark = document.createElement('span');
  wordmark.className = 'wordmark';
  wordmark.textContent = 'N·OCTURNE';
  const location = document.createElement('p');
  location.textContent = 'LOCAL STORE RECORD';
  const title = document.createElement('h3');
  title.className = 'receipt-title';
  title.textContent = 'Sale receipt';
  const meta = document.createElement('p');
  meta.className = 'receipt-meta';
  meta.textContent = `${formatDate(sale.createdAt)} · ${sale.tender === 'cash' ? 'Cash received' : 'Card received'} · ${safeText(sale.id)}`;
  header.append(wordmark, location, title, meta);
  const table = document.createElement('table');
  table.className = 'receipt-lines';
  const head = document.createElement('thead');
  head.innerHTML = '<tr><th>Piece</th><th>Qty</th><th>Amount</th></tr>';
  const body = document.createElement('tbody');
  for (const item of sale.items || []) {
    const row = document.createElement('tr');
    const name = document.createElement('td');
    name.textContent = `${safeText(item.name)} · ${safeText(item.size)}`;
    const quantity = document.createElement('td');
    quantity.textContent = String(item.quantity);
    const amount = document.createElement('td');
    amount.textContent = money(item.lineTotalCents || 0);
    row.append(name, quantity, amount);
    body.append(row);
  }
  table.append(head, body);
  const totalsBlock = document.createElement('div');
  totalsBlock.className = 'receipt-totals';
  totalsBlock.innerHTML = `<div class="pos-total-row"><span>Subtotal</span><strong>${money(sale.subtotalCents || 0)}</strong></div><div class="pos-total-row"><span>Sales tax (${Number(sale.taxRateBasisPoints || 500) / 100}%)</span><strong>${money(sale.taxCents || 0)}</strong></div><div class="pos-total-row final"><span>Total</span><strong>${money(sale.totalCents || 0)}</strong></div>`;
  const disclaimer = document.createElement('p');
  disclaimer.className = 'receipt-disclaimer';
  disclaimer.textContent = 'Recorded locally in this browser. This receipt does not confirm or process a payment.';
  paper.append(header, table, totalsBlock, disclaimer);
  selectView('receipt');
}

async function refreshProducts() {
  products = await getProducts();
  renderProducts();
}

document.querySelector('#open-pos').addEventListener('click', async () => {
  if (!dialog.open) dialog.showModal();
  selectView('sale');
  setError();
  try {
    await refreshProducts();
  } catch (error) {
    productsElement.textContent = error.message || 'The local catalog could not be loaded.';
  }
});

dialog.querySelector('.pos-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
searchInput.addEventListener('input', renderProducts);
productsElement.addEventListener('click', (event) => {
  const button = event.target.closest('[data-add-product]');
  if (!button) return;
  const select = button.parentElement.querySelector('select');
  addToCart(button.dataset.addProduct, select.value);
});
cartElement.addEventListener('click', (event) => {
  const button = event.target.closest('[data-cart-action]');
  if (!button) return;
  const line = cart.find((item) => item.key === button.dataset.lineKey);
  if (!line) return;
  if (button.dataset.cartAction === 'remove') cart = cart.filter((item) => item !== line);
  if (button.dataset.cartAction === 'minus') {
    line.quantity -= 1;
    if (line.quantity <= 0) cart = cart.filter((item) => item !== line);
  }
  if (button.dataset.cartAction === 'plus' && line.quantity < (Number(line.product.stock) || 0)) line.quantity += 1;
  renderCart();
});
tabs.forEach((tab) => tab.addEventListener('click', () => selectView(tab.id === 'pos-history-tab' ? 'history' : 'sale')));
dialog.querySelector('.receipt-back').addEventListener('click', () => selectView('sale'));
dialog.querySelector('.receipt-print').addEventListener('click', () => window.print());

completeButton.addEventListener('click', async () => {
  if (!cart.length || completeButton.disabled) return;
  completeButton.disabled = true;
  completeButton.querySelector('span').textContent = 'Saving sale…';
  setError();
  try {
    const tender = dialog.querySelector('input[name="pos-tender"]:checked').value;
    const sale = await recordSale({ tender, items: cart.map((line) => ({ productId: line.product.id, size: line.size, quantity: line.quantity })) });
    cart = [];
    renderCart();
    await refreshProducts();
    showReceipt(sale);
  } catch (error) {
    setError(error.message || 'The sale could not be saved. Please try again.');
    try { await refreshProducts(); } catch {}
  } finally {
    completeButton.querySelector('span').textContent = 'Record sale';
    completeButton.disabled = !cart.length;
  }
});

renderCart();
