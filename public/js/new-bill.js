let products = [];
let cart = [];
let customer = null;
let stage = 'none';        // none, new, found, otp, verified, done
let discountPercent = 0;
let otpMessage = '';

const mobileInput = document.getElementById('mobile');
const customerBox = document.getElementById('customerBox');
const customerError = document.getElementById('customerError');
const productGrid = document.getElementById('productGrid');
const productSearch = document.getElementById('productSearch');
const cartBox = document.getElementById('cartBox');
const totalsBox = document.getElementById('totals');
const generateBtn = document.getElementById('generateBtn');
const billHint = document.getElementById('billHint');
const billError = document.getElementById('billError');
const toast = document.getElementById('toast');

function showToast(text) {
  toast.textContent = text;
  toast.className = 'toast show toast-error';
  setTimeout(function () { toast.className = 'toast'; }, 2500);
}

function maskEmail(email) {
  const parts = email.split('@');
  return parts[0].slice(0, 2) + '****@' + parts[1];
}

function round2(n) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

// Same formula the server uses: discount first, then GST on the discounted price
function calculate() {
  let subtotal = 0;
  let gst = 0;
  const factor = 1 - discountPercent / 100;

  cart.forEach(function (item) {
    const line = item.price * item.qty;
    subtotal += line;
    gst += line * factor * item.gst / 100;
  });

  const discountAmount = round2(subtotal * discountPercent / 100);
  subtotal = round2(subtotal);
  gst = round2(gst);
  return {
    subtotal: subtotal,
    discountAmount: discountAmount,
    gst: gst,
    grand: round2(subtotal - discountAmount + gst)
  };
}

// ---------- Customer ----------
function resetCustomer() {
  customer = null;
  stage = 'none';
  discountPercent = 0;
  otpMessage = '';
  customerError.textContent = '';
}

function customerCard() {
  const c = customer;
  let pill = '<span class="pill pill-grey">New customer</span>';
  if (c.type === 'Loyal') pill = '<span class="pill pill-violet">Loyal ' + c.discount_percent + '%</span>';
  if (c.type === 'Regular') pill = '<span class="pill pill-gold">Regular ' + c.discount_percent + '%</span>';

  return '<div class="cust-card">' +
    '<span class="avatar">' + escapeHtml(c.name.charAt(0).toUpperCase()) + '</span>' +
    '<div class="cust-info"><strong>' + escapeHtml(c.name) + '</strong>' +
      '<div class="muted">' + escapeHtml(c.mobile) + '</div>' +
      '<div class="muted">' + escapeHtml(maskEmail(c.email)) + '</div></div>' +
    pill + '</div>';
}

function renderCustomer() {
  if (stage === 'none') {
    customerBox.innerHTML = '';
    return;
  }

  // Customer not found: add them on this page
  if (stage === 'new') {
    customerBox.innerHTML =
      '<p class="muted note">No customer found with ' + escapeHtml(mobileInput.value.trim()) +
      '. Add this customer to continue.</p>' +
      '<label for="newName">Customer name</label>' +
      '<input type="text" id="newName" placeholder="Ravi Kumar">' +
      '<label for="newEmail">Email (OTP and bill are sent here)</label>' +
      '<input type="email" id="newEmail" placeholder="ravi@gmail.com">' +
      '<button class="full" onclick="addNewCustomer()">Add customer and send OTP</button>';
    document.getElementById('newName').focus();
    return;
  }

  let html = customerCard();

  if (stage === 'found') {
    html += '<button class="full" onclick="sendOtp()">Send OTP to customer email</button>';
  }

  if (stage === 'otp') {
    html +=
      '<p class="muted note">' + escapeHtml(otpMessage) + '</p>' +
      '<label for="otpCode">Enter the 6-digit OTP</label>' +
      '<input type="text" id="otpCode" class="otp-input" maxlength="6" inputmode="numeric" placeholder="------">' +
      '<div class="modal-actions">' +
        '<button class="btn-ghost" onclick="sendOtp()">Resend OTP</button>' +
        '<button onclick="verifyOtp()">Verify</button>' +
      '</div>';
  }

  if (stage === 'verified') {
    html += '<div class="verified-note">Customer verified. Discount for this bill: ' + discountPercent + '%</div>';
  }

  customerBox.innerHTML = html;

  const otpBox = document.getElementById('otpCode');
  if (otpBox) {
    otpBox.focus();
    otpBox.addEventListener('keypress', function (e) {
      if (e.key === 'Enter') verifyOtp();
    });
  }
}

async function findCustomer() {
  const mobile = mobileInput.value.trim();
  resetCustomer();

  if (!/^[6-9]\d{9}$/.test(mobile)) {
    customerError.textContent = 'Enter a valid 10-digit mobile number';
    renderCustomer();
    renderBill();
    return;
  }

  try {
    const response = await fetch('/api/customers/lookup/' + mobile);
    if (response.status === 401) { window.location.href = '/login.html'; return; }
    const data = await response.json();

    if (!response.ok) {
      customerError.textContent = data.error;
      return;
    }

    if (data.found) {
      customer = data.customer;
      discountPercent = customer.discount_percent;
      stage = 'found';
    } else {
      stage = 'new';
    }
    renderCustomer();
    renderBill();
  } catch (err) {
    customerError.textContent = 'Cannot connect to server';
  }
}

// Save the new customer, then send the OTP straight away
async function addNewCustomer() {
  customerError.textContent = '';
  const name = document.getElementById('newName').value.trim();
  const email = document.getElementById('newEmail').value.trim().toLowerCase();
  const mobile = mobileInput.value.trim();

  try {
    const response = await fetch('/api/customers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: name, mobile: mobile, email: email })
    });
    const data = await response.json();

    if (!response.ok) {
      customerError.textContent = data.error;
      return;
    }

    customer = { id: data.id, name: name, mobile: mobile, email: email, type: 'New', discount_percent: 0 };
    discountPercent = 0;
    stage = 'found';
    renderBill();
    sendOtp();
  } catch (err) {
    customerError.textContent = 'Cannot connect to server';
  }
}

async function sendOtp() {
  customerError.textContent = '';
  otpMessage = 'Sending OTP...';
  stage = 'otp';
  renderCustomer();

  try {
    const response = await fetch('/api/otp/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mobile: customer.mobile })
    });
    const data = await response.json();

    if (!response.ok) {
      otpMessage = '';
      customerError.textContent = data.error;
    } else {
      otpMessage = data.message + (data.demoOtp ? ' (demo OTP: ' + data.demoOtp + ')' : '');
    }
    renderCustomer();
  } catch (err) {
    customerError.textContent = 'Cannot connect to server';
  }
}

async function verifyOtp() {
  customerError.textContent = '';
  const otp = document.getElementById('otpCode').value.trim();

  try {
    const response = await fetch('/api/otp/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mobile: customer.mobile, otp: otp })
    });
    const data = await response.json();

    if (!response.ok) {
      customerError.textContent = data.error;
      return;
    }

    stage = 'verified';
    renderCustomer();
    renderBill();
  } catch (err) {
    customerError.textContent = 'Cannot connect to server';
  }
}

// ---------- Products ----------
async function loadProducts() {
  try {
    const response = await fetch('/api/products');
    if (response.status === 401) { window.location.href = '/login.html'; return; }
    products = await response.json();
    renderProducts();
  } catch (err) {
    productGrid.innerHTML = '<p class="error">Cannot connect to server</p>';
  }
}

function renderProducts() {
  const text = productSearch.value.trim().toLowerCase();
  const list = products.filter(function (p) {
    return p.name.toLowerCase().includes(text);
  });

  if (products.length === 0) {
    productGrid.innerHTML = '<p class="muted">No products yet. Add some on the Products page.</p>';
    return;
  }
  if (list.length === 0) {
    productGrid.innerHTML = '<p class="muted">No product matches your search.</p>';
    return;
  }

  let html = '';
  list.forEach(function (p) {
    const out = p.stock <= 0;
    const stockText = out ? 'Out of stock' : p.stock + ' in stock';
    html +=
      '<button class="product-card" ' + (out ? 'disabled' : '') + ' onclick="addToCart(' + p.id + ')">' +
        '<span class="pc-name">' + escapeHtml(p.name) + '</span>' +
        '<span class="pc-price">' + formatMoney(p.price) + '</span>' +
        '<span class="pc-meta">GST ' + Number(p.gst_percent) + '% | ' + stockText + '</span>' +
      '</button>';
  });
  productGrid.innerHTML = html;
}

// ---------- Cart ----------
function addToCart(id) {
  const p = products.find(function (item) { return item.id === id; });
  if (!p) return;

  const line = cart.find(function (item) { return item.id === id; });

  if (line) {
    if (line.qty >= p.stock) {
      showToast('Only ' + p.stock + ' of ' + p.name + ' in stock');
      return;
    }
    line.qty += 1;
  } else {
    cart.push({ id: p.id, name: p.name, price: Number(p.price), gst: Number(p.gst_percent), stock: p.stock, qty: 1 });
  }
  renderBill();
}

function changeQty(id, change) {
  const line = cart.find(function (item) { return item.id === id; });
  if (!line) return;

  const next = line.qty + change;
  if (next < 1) { removeItem(id); return; }
  if (next > line.stock) { showToast('Only ' + line.stock + ' of ' + line.name + ' in stock'); return; }

  line.qty = next;
  renderBill();
}

function setQty(id, value) {
  const line = cart.find(function (item) { return item.id === id; });
  if (!line) return;

  let qty = parseInt(value, 10);
  if (isNaN(qty) || qty < 1) qty = 1;
  if (qty > line.stock) {
    qty = line.stock;
    showToast('Only ' + line.stock + ' of ' + line.name + ' in stock');
  }
  line.qty = qty;
  renderBill();
}

function removeItem(id) {
  cart = cart.filter(function (item) { return item.id !== id; });
  renderBill();
}

function renderBill() {
  billError.textContent = '';

  if (cart.length === 0) {
    cartBox.innerHTML = '<p class="muted">No items yet. Click a product to add it.</p>';
  } else {
    let rows = '';
    cart.forEach(function (item) {
      rows +=
        '<tr>' +
          '<td>' + escapeHtml(item.name) + '<div class="muted">' + formatMoney(item.price) + '</div></td>' +
          '<td><div class="qty-box">' +
            '<button class="qty-btn" onclick="changeQty(' + item.id + ', -1)">-</button>' +
            '<input type="number" min="1" value="' + item.qty + '" onchange="setQty(' + item.id + ', this.value)">' +
            '<button class="qty-btn" onclick="changeQty(' + item.id + ', 1)">+</button>' +
          '</div></td>' +
          '<td class="num">' + formatMoney(item.price * item.qty) + '</td>' +
          '<td class="num"><button class="btn-small btn-del" onclick="removeItem(' + item.id + ')">&times;</button></td>' +
        '</tr>';
    });
    cartBox.innerHTML = '<div class="table-wrap"><table><tbody>' + rows + '</tbody></table></div>';
  }

  const t = calculate();
  totalsBox.innerHTML =
    '<div class="t-row"><span>Subtotal</span><span>' + formatMoney(t.subtotal) + '</span></div>' +
    '<div class="t-row"><span>Discount (' + discountPercent + '%)</span><span>-' + formatMoney(t.discountAmount) + '</span></div>' +
    '<div class="t-row"><span>GST</span><span>' + formatMoney(t.gst) + '</span></div>' +
    '<div class="t-row t-grand"><span>Total</span><span>' + formatMoney(t.grand) + '</span></div>';

  const ready = stage === 'verified' && cart.length > 0;
  generateBtn.disabled = !ready;

  if (stage !== 'verified') billHint.textContent = 'Verify the customer with OTP to enable billing.';
  else if (cart.length === 0) billHint.textContent = 'Add at least one product.';
  else billHint.textContent = '';
}

// ---------- Save the bill ----------
async function generateBill() {
  billError.textContent = '';
  generateBtn.disabled = true;

  try {
    const response = await fetch('/api/bills', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customerId: customer.id,
        items: cart.map(function (item) { return { productId: item.id, quantity: item.qty }; })
      })
    });
    const data = await response.json();

    if (!response.ok) {
      billError.textContent = data.error;
      generateBtn.disabled = false;
      return;
    }

    stage = 'done';
    document.getElementById('doneNo').textContent = 'Bill ' + data.billNo;
    document.getElementById('doneTotal').textContent = formatMoney(data.grandTotal);
    document.getElementById('doneEmail').textContent = data.emailMessage;
    document.getElementById('doneView').href = 'invoice.html?id=' + data.billId;
    document.getElementById('doneModal').classList.remove('hidden');
  } catch (err) {
    billError.textContent = 'Cannot connect to server';
    generateBtn.disabled = false;
  }
}

function startNewBill() {
  document.getElementById('doneModal').classList.add('hidden');
  cart = [];
  mobileInput.value = '';
  resetCustomer();
  renderCustomer();
  renderBill();
  loadProducts();     // stock has changed
  mobileInput.focus();
}

// ---------- Buttons ----------
document.getElementById('findBtn').addEventListener('click', findCustomer);
generateBtn.addEventListener('click', generateBill);
document.getElementById('newBillBtn').addEventListener('click', startNewBill);
productSearch.addEventListener('input', renderProducts);

mobileInput.addEventListener('keypress', function (e) {
  if (e.key === 'Enter') findCustomer();
});

// Changing the number starts again
mobileInput.addEventListener('input', function () {
  if (stage !== 'none') {
    resetCustomer();
    renderCustomer();
    renderBill();
  }
});

async function init() {
  const owner = await renderSidebar();
  if (owner) {
    renderBill();
    loadProducts();
  }
}
init();