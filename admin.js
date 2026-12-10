import { deleteProduct, getProducts, saveProduct } from './catalog-store.js';

const form = document.querySelector('#product-form');
const list = document.querySelector('.admin-product-list');
const total = document.querySelector('.product-total');
const formTitle = document.querySelector('#form-title');
const submitButton = document.querySelector('.save-product');
const errorMessage = document.querySelector('.form-error');
const fileInput = document.querySelector('#image-file');
const preview = document.querySelector('.image-preview');
const cancelEdit = document.querySelector('.cancel-edit');
const toast = document.querySelector('.toast');
let products = [];
let existingImage = null;
let selectedImage = null;
let previewUrl = null;
let rowImageUrls = [];
let toastTimer;

function announce(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2400);
}

function imageSource(image) {
  return image instanceof Blob ? URL.createObjectURL(image) : image || '';
}

function renderProducts() {
  for (const url of rowImageUrls) URL.revokeObjectURL(url);
  rowImageUrls = [];
  list.replaceChildren();
  total.textContent = `${products.length} ${products.length === 1 ? 'piece' : 'pieces'}`;
  if (!products.length) {
    const empty = document.createElement('p');
    empty.className = 'admin-empty';
    empty.textContent = 'No products yet. Add the first piece with the form.';
    list.append(empty);
    return;
  }
  for (const product of products) {
    const row = document.createElement('article');
    row.className = 'admin-product';
    const image = document.createElement('img');
    image.alt = '';
    image.src = imageSource(product.image);
    if (product.image instanceof Blob) rowImageUrls.push(image.src);
    const details = document.createElement('div');
    const sku = document.createElement('p');
    sku.className = 'sku';
    sku.textContent = product.sku;
    const name = document.createElement('h3');
    name.textContent = product.name;
    const meta = document.createElement('p');
    meta.textContent = `${product.category} · $${Number(product.price).toFixed(2)} · ${product.stock} in stock`;
    const status = document.createElement('span');
    status.className = `product-status${product.active ? '' : ' unavailable'}`;
    status.textContent = product.active ? (product.featured ? 'Featured in 3D story' : 'Available') : 'Not available';
    details.append(sku, name, meta, status);
    const actions = document.createElement('div');
    actions.className = 'row-actions';
    const edit = document.createElement('button');
    edit.type = 'button';
    edit.textContent = 'Edit';
    edit.addEventListener('click', () => beginEdit(product));
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.textContent = 'Delete';
    remove.addEventListener('click', () => removeProduct(product));
    actions.append(edit, remove);
    row.append(image, details, actions);
    list.append(row);
  }
}

function setPreview(image) {
  if (previewUrl) URL.revokeObjectURL(previewUrl);
  previewUrl = null;
  if (!image) {
    preview.hidden = true;
    preview.removeAttribute('src');
    return;
  }
  previewUrl = imageSource(image);
  preview.src = previewUrl;
  preview.hidden = false;
}

function resetForm() {
  form.reset();
  form.elements.id.value = '';
  form.elements.stock.value = '0';
  form.elements.active.checked = true;
  selectedImage = null;
  existingImage = null;
  fileInput.value = '';
  setPreview(null);
  errorMessage.hidden = true;
  cancelEdit.hidden = true;
  formTitle.textContent = 'Add a piece';
  submitButton.innerHTML = 'Save product <span>＋</span>';
}

function beginEdit(product) {
  form.elements.id.value = product.id;
  form.elements.name.value = product.name;
  form.elements.sku.value = product.sku;
  form.elements.category.value = product.category;
  form.elements.price.value = product.price;
  form.elements.stock.value = product.stock ?? 0;
  form.elements.material.value = product.material || '';
  form.elements.color.value = product.color || '';
  form.elements.sizes.value = product.sizes || '';
  form.elements.description.value = product.description || '';
  form.elements.active.checked = Boolean(product.active);
  form.elements.featured.checked = Boolean(product.featured);
  existingImage = product.image;
  selectedImage = null;
  fileInput.value = '';
  setPreview(existingImage);
  formTitle.textContent = 'Edit a piece';
  submitButton.innerHTML = 'Save changes <span>↗</span>';
  cancelEdit.hidden = false;
  errorMessage.hidden = true;
  form.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function readImage(file) {
  if (!file) return Promise.resolve(null);
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowedTypes.includes(file.type)) return Promise.reject(new Error('Choose a PNG, JPG, or WebP image.'));
  if (file.size > 8 * 1024 * 1024) return Promise.reject(new Error('Choose an image smaller than 8 MB.'));
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      const maxSide = 1400;
      const scale = Math.min(1, maxSide / Math.max(image.naturalWidth, image.naturalHeight));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(objectUrl);
      canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('The image could not be processed.')), 'image/webp', 0.84);
    };
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('The selected file is not a readable image.'));
    };
    image.src = objectUrl;
  });
}

async function removeProduct(product) {
  if (!window.confirm(`Delete “${product.name}” from the product master?`)) return;
  try {
    await deleteProduct(product.id);
    products = await getProducts();
    renderProducts();
    if (form.elements.id.value === product.id) resetForm();
    announce(`${product.name} deleted.`);
  } catch (error) {
    announce(error.message || 'The product could not be deleted.');
  }
}

fileInput.addEventListener('change', async () => {
  const file = fileInput.files?.[0];
  if (!file) return;
  try {
    selectedImage = await readImage(file);
    setPreview(selectedImage);
    errorMessage.hidden = true;
  } catch (error) {
    selectedImage = null;
    fileInput.value = '';
    errorMessage.textContent = error.message;
    errorMessage.hidden = false;
  }
});

cancelEdit.addEventListener('click', resetForm);
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  errorMessage.hidden = true;
  const data = new FormData(form);
  const id = String(data.get('id') || crypto.randomUUID());
  const sku = String(data.get('sku') || '').trim();
  const duplicate = products.some((product) => product.sku.toLowerCase() === sku.toLowerCase() && product.id !== id);
  if (duplicate) {
    errorMessage.textContent = 'That SKU is already in the product master.';
    errorMessage.hidden = false;
    form.elements.sku.focus();
    return;
  }
  if (!selectedImage && !existingImage && !fileInput.files?.length) {
    errorMessage.textContent = 'Choose an image for this product.';
    errorMessage.hidden = false;
    fileInput.focus();
    return;
  }
  try {
    const image = selectedImage || existingImage || await readImage(fileInput.files?.[0]);
    const featured = form.elements.featured.checked;
    const product = {
      id,
      sku,
      name: String(data.get('name') || '').trim(),
      category: String(data.get('category') || '').trim(),
      price: Number(data.get('price')),
      stock: Math.max(0, Number(data.get('stock') || 0)),
      material: String(data.get('material') || '').trim(),
      color: String(data.get('color') || '').trim(),
      sizes: String(data.get('sizes') || '').trim(),
      description: String(data.get('description') || '').trim(),
      active: form.elements.active.checked,
      featured,
      image
    };
    if (featured) {
      products = products.map((item) => ({ ...item, featured: false }));
      for (const item of products) await saveProduct(item);
    }
    await saveProduct(product);
    products = await getProducts();
    renderProducts();
    resetForm();
    announce('Product saved to this browser.');
  } catch (error) {
    errorMessage.textContent = error.message || 'The product could not be saved. Check browser storage and try again.';
    errorMessage.hidden = false;
  }
});

try {
  products = await getProducts();
  renderProducts();
} catch (error) {
  list.textContent = error.message || 'The local product catalog could not be opened.';
}
