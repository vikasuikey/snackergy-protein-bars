const DATABASE_NAME = 'nocturne-catalog';
const DATABASE_VERSION = 2;
const PRODUCT_STORE = 'products';
const SALES_STORE = 'sales';

export const seedProducts = [
  { id: 'drift-jacket', sku: 'NCT-DR-01', name: 'Drift jacket', category: 'Layers', price: 248, description: 'A light outer layer with quiet structure and room to move.', material: 'Recycled nylon', color: 'Ink', sizes: 'XS–XXL', stock: 18, active: true, featured: false, image: 'images/photo-1573879500655-98f2012dd1db.avif' },
  { id: 'form-tee', sku: 'NCT-FM-02', name: 'Form tee', category: 'Essentials', price: 78, description: 'The everyday tee, cut from heavyweight organic cotton with a little more room where it matters.', material: '240 gsm organic cotton', color: 'Chalk', sizes: 'XS–XXL', stock: 42, active: true, featured: true, image: 'images/photo-1614231125961-38323d6c485b.avif' },
  { id: 'elsewhere-knit', sku: 'NCT-EL-03', name: 'Elsewhere knit', category: 'Layers', price: 186, description: 'A softly weighted merino blend for shifting weather.', material: 'Merino blend', color: 'Moss', sizes: 'XS–XL', stock: 12, active: true, featured: false, image: 'images/photo-1696392322523-37379e6808ca.avif' },
  { id: 'still-trouser', sku: 'NCT-ST-04', name: 'Still trouser', category: 'Essentials', price: 198, description: 'A relaxed line in responsible wool, made for long days.', material: 'Responsible wool', color: 'Slate', sizes: 'XS–XXL', stock: 9, active: true, featured: false, image: 'images/photo-1634555525286-66ef6f840fe1.avif' }
];

function openDatabase() {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) return reject(new Error('This browser does not support local catalog storage.'));
    const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(PRODUCT_STORE)) db.createObjectStore(PRODUCT_STORE, { keyPath: 'id' });
      if (!db.objectStoreNames.contains(SALES_STORE)) db.createObjectStore(SALES_STORE, { keyPath: 'id' });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Could not open the local product catalog.'));
  });
}

export async function getProducts() {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(PRODUCT_STORE, 'readwrite');
    const store = transaction.objectStore(PRODUCT_STORE);
    let products = [];
    transaction.oncomplete = () => {
      db.close();
      resolve(products.sort((a, b) => a.name.localeCompare(b.name)));
    };
    transaction.onabort = () => {
      db.close();
      reject(transaction.error || new Error('The product catalog could not be read.'));
    };
    transaction.onerror = () => {};
    const request = store.getAll();
    request.onsuccess = () => {
      products = request.result;
      if (products.length) {
        const legacyImages = {
          'drift-jacket': 'https://images.unsplash.com/photo-1544923246-77307dd654cb?auto=format&fit=crop&w=900&q=85',
          'form-tee': 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=85',
          'elsewhere-knit': 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=900&q=85',
          'still-trouser': 'https://images.unsplash.com/photo-1506629905607-d9c297d9a5ab?auto=format&fit=crop&w=900&q=85'
        };
        products = products.map((product) => {
          const seed = seedProducts.find((item) => item.id === product.id);
          if (!seed || product.image !== legacyImages[product.id]) return product;
          const updated = { ...product, image: seed.image };
          store.put(updated);
          return updated;
        });
        return;
      }
      products = [...seedProducts];
      for (const product of products) store.put(product);
    };
    request.onerror = () => transaction.abort();
  });
}

export async function saveProduct(product) {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(PRODUCT_STORE, 'readwrite');
    transaction.objectStore(PRODUCT_STORE).put(product);
    transaction.oncomplete = () => { db.close(); resolve(); };
    transaction.onabort = () => { db.close(); reject(transaction.error || new Error('The product could not be saved.')); };
    transaction.onerror = () => {};
  });
}

export async function deleteProduct(id) {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(PRODUCT_STORE, 'readwrite');
    transaction.objectStore(PRODUCT_STORE).delete(id);
    transaction.oncomplete = () => { db.close(); resolve(); };
    transaction.onabort = () => { db.close(); reject(transaction.error || new Error('The product could not be deleted.')); };
    transaction.onerror = () => {};
  });
}

export async function getSales() {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(SALES_STORE, 'readonly');
    const request = transaction.objectStore(SALES_STORE).getAll();
    let sales = [];
    request.onsuccess = () => { sales = request.result; };
    request.onerror = () => transaction.abort();
    transaction.oncomplete = () => {
      db.close();
      resolve(sales.sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
    };
    transaction.onabort = () => {
      db.close();
      reject(transaction.error || new Error('Sales history could not be read.'));
    };
    transaction.onerror = () => {};
  });
}

export async function recordSale(draft) {
  if (!['cash', 'card'].includes(draft.tender)) throw new Error('Choose cash or card as the recorded tender.');
  if (!Array.isArray(draft.items) || draft.items.length === 0) throw new Error('Add at least one item before completing the sale.');
  const grouped = new Map();
  for (const item of draft.items) {
    const quantity = Number(item.quantity);
    if (!item.productId || !Number.isSafeInteger(quantity) || quantity < 1) throw new Error('Each sale item needs a valid quantity.');
    grouped.set(item.productId, (grouped.get(item.productId) || 0) + quantity);
  }

  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([PRODUCT_STORE, SALES_STORE], 'readwrite');
    const productStore = transaction.objectStore(PRODUCT_STORE);
    const salesStore = transaction.objectStore(SALES_STORE);
    const products = new Map();
    let unresolved = grouped.size;
    let failure = null;
    let sale = null;
    transaction.oncomplete = () => { db.close(); resolve(sale); };
    transaction.onabort = () => {
      db.close();
      reject(failure || transaction.error || new Error('The sale was not saved. Please try again.'));
    };
    transaction.onerror = () => {};

    for (const [productId, quantity] of grouped) {
      const request = productStore.get(productId);
      request.onsuccess = () => {
        const product = request.result;
        if (!product || product.active === false) {
          failure = new Error('A product is no longer available. Refresh the bill and try again.');
          transaction.abort();
          return;
        }
        const stock = Number(product.stock) || 0;
        if (stock < quantity) {
          failure = new Error(`${product.name} has only ${stock} left. Adjust the quantity and try again.`);
          transaction.abort();
          return;
        }
        if (!Number.isFinite(Number(product.price)) || Number(product.price) < 0) {
          failure = new Error(`${product.name} has an invalid price. Update the product master before billing.`);
          transaction.abort();
          return;
        }
        products.set(productId, product);
        unresolved -= 1;
        if (unresolved !== 0) return;

        const lines = draft.items.map((item) => {
          const current = products.get(item.productId);
          const unitPriceCents = Math.round(Number(current.price) * 100);
          return {
            productId: current.id,
            sku: current.sku,
            name: current.name,
            size: String(item.size || 'One size'),
            unitPriceCents,
            quantity: Number(item.quantity),
            lineTotalCents: unitPriceCents * Number(item.quantity)
          };
        });
        const subtotalCents = lines.reduce((sum, item) => sum + item.lineTotalCents, 0);
        const taxRateBasisPoints = 500;
        const taxCents = Math.round(subtotalCents * taxRateBasisPoints / 10000);
        sale = {
          id: globalThis.crypto?.randomUUID?.() || `sale-${Date.now()}-${Math.random().toString(16).slice(2)}`,
          createdAt: new Date().toISOString(),
          tender: draft.tender,
          taxRateBasisPoints,
          subtotalCents,
          taxCents,
          totalCents: subtotalCents + taxCents,
          items: lines
        };
        for (const [id, product] of products) {
          productStore.put({ ...product, stock: (Number(product.stock) || 0) - grouped.get(id) });
        }
        salesStore.add(sale);
      };
      request.onerror = () => transaction.abort();
    }
  });
}
