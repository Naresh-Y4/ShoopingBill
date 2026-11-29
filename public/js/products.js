let products = [];
let editingId = null;

const tableBox = document.getElementById('tableBox');
const searchBox = document.getElementById('search');
const countText = document.getElementById('count');
const toast = document.getElementById('toast');

const modal = document.getElementById('modal');
const modalTitle = document.getElementById('modalTitle');
const formError = document.getElementById('formError');

const pName = document.getElementById('pName');
const pPrice = document.getElementById('pPrice');
const pGst = document.getElementById('pGst');
const pStock = document.getElementById('pStock');
const pMin = document.getElementById('pMin');

// Small message at the bottom of the page
function showToast(text, isError) {
  toast.textContent = text;
  toast.className = 'toast show' + (isError ? ' toast-error' : '');
  setTimeout(function () { toast.className = 'toast'; }, 3000);
}

// Fetch the list from the server
async function loadProducts() {
  try {
    const response = await fetch('/api/products');
    if (response.status === 401) {
      window.location.href = '/login.html';
      return;
    }
    products = await response.json();
    showProducts();
  } catch (err) {
    tableBox.innerHTML = '<p class="error">Cannot connect to server</p>';
  }
}

// Draw the table (only products that match the search)
function showProducts() {
  const text = searchBox.value.trim().toLowerCase();
  const list = products.filter(function (p) {
    return p.name.toLowerCase().includes(text);
  });

  countText.textContent = list.length + ' of ' + products.length + ' products';

  if (products.length === 0) {
    tableBox.innerHTML = '<p class="muted">No products yet. Click "Add product" to create your first one.</p>';
    return;
  }

  if (list.length === 0) {
    tableBox.innerHTML = '<p class="muted">No product matches your search.</p>';
    return;
  }

  let rows = '';
  list.forEach(function (p) {
    const low = p.stock <= p.min_stock;
    const stockLabel = low
      ? '<span class="pill pill-red">Low: ' + p.stock + '</span>'
      : '<span class="pill pill-ok">' + p.stock + '</span>';

    rows +=
      '<tr>' +
        '<td>' + escapeHtml(p.name) + '</td>' +
        '<td class="num">' + formatMoney(p.price) + '</td>' +
        '<td class="num">' + Number(p.gst_percent) + '%</td>' +
        '<td class="num">' + stockLabel + '</td>' +
        '<td class="num">' +
          '<button class="btn-small" onclick="openEdit(' + p.id + ')">Edit</button> ' +
          '<button class="btn-small btn-del" onclick="removeProduct(' + p.id + ')">Delete</button>' +
        '</td>' +
      '</tr>';
  });

  tableBox.innerHTML =
    '<div class="table-wrap"><table>' +
      '<thead><tr><th>Product</th><th class="num">Price</th><th class="num">GST</th>' +
      '<th class="num">Stock</th><th class="num">Actions</th></tr></thead>' +
      '<tbody>' + rows + '</tbody>' +
    '</table></div>';
}

// Open the form to add a new product
function openAdd() {
  editingId = null;
  modalTitle.textContent = 'Add product';
  pName.value = '';
  pPrice.value = '';
  pGst.value = '18';
  pStock.value = '';
  pMin.value = '5';
  formError.textContent = '';
  modal.classList.remove('hidden');
  pName.focus();
}

// Open the form filled with an existing product
function openEdit(id) {
  const p = products.find(function (item) { return item.id === id; });
  if (!p) return;

  editingId = id;
  modalTitle.textContent = 'Edit product';
  pName.value = p.name;
  pPrice.value = p.price;
  pGst.value = String(Number(p.gst_percent));
  pStock.value = p.stock;
  pMin.value = p.min_stock;
  formError.textContent = '';
  modal.classList.remove('hidden');
  pName.focus();
}

function closeForm() {
  modal.classList.add('hidden');
}

// Save: add if new, update if editing
async function saveProduct() {
  formError.textContent = '';

  const body = {
    name: pName.value,
    price: pPrice.value,
    gst_percent: pGst.value,
    stock: pStock.value,
    min_stock: pMin.value
  };

  const url = editingId ? '/api/products/' + editingId : '/api/products';
  const method = editingId ? 'PUT' : 'POST';

  try {
    const response = await fetch(url, {
      method: method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const data = await response.json();

    if (!response.ok) {
      formError.textContent = data.error;
      return;
    }

    closeForm();
    showToast(data.message, false);
    loadProducts();
  } catch (err) {
    formError.textContent = 'Cannot connect to server';
  }
}

// Delete after the owner confirms
async function removeProduct(id) {
  const p = products.find(function (item) { return item.id === id; });
  if (!p) return;

  if (!confirm('Delete "' + p.name + '"?')) return;

  try {
    const response = await fetch('/api/products/' + id, { method: 'DELETE' });
    const data = await response.json();

    if (!response.ok) {
      showToast(data.error, true);
      return;
    }

    showToast(data.message, false);
    loadProducts();
  } catch (err) {
    showToast('Cannot connect to server', true);
  }
}

// Buttons and search
document.getElementById('addBtn').addEventListener('click', openAdd);
document.getElementById('cancelBtn').addEventListener('click', closeForm);
document.getElementById('saveBtn').addEventListener('click', saveProduct);
searchBox.addEventListener('input', showProducts);

modal.addEventListener('click', function (e) {
  if (e.target === modal) closeForm();
});

document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape') closeForm();
});

// Start
async function init() {
  const owner = await renderSidebar();
  if (owner) loadProducts();
}
init();