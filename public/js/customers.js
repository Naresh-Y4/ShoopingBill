let customers = [];
let editingId = null;
let otpMobile = '';

const tableBox = document.getElementById('tableBox');
const searchBox = document.getElementById('search');
const countText = document.getElementById('count');
const toast = document.getElementById('toast');

const customerModal = document.getElementById('customerModal');
const customerTitle = document.getElementById('customerTitle');
const customerError = document.getElementById('customerError');
const cName = document.getElementById('cName');
const cMobile = document.getElementById('cMobile');
const cEmail = document.getElementById('cEmail');

const otpModal = document.getElementById('otpModal');
const otpInfo = document.getElementById('otpInfo');
const otpError = document.getElementById('otpError');
const otpInput = document.getElementById('otpInput');

function showToast(text, isError) {
  toast.textContent = text;
  toast.className = 'toast show' + (isError ? ' toast-error' : '');
  setTimeout(function () { toast.className = 'toast'; }, 3000);
}

async function loadCustomers() {
  try {
    const response = await fetch('/api/customers');
    if (response.status === 401) {
      window.location.href = '/login.html';
      return;
    }
    customers = await response.json();
    showCustomers();
  } catch (err) {
    tableBox.innerHTML = '<p class="error">Cannot connect to server</p>';
  }
}

function typePill(c) {
  if (c.type === 'Loyal') return '<span class="pill pill-violet">Loyal ' + c.discount_percent + '%</span>';
  if (c.type === 'Regular') return '<span class="pill pill-gold">Regular ' + c.discount_percent + '%</span>';
  return '<span class="pill pill-grey">New</span>';
}

function statusPill(c) {
  return c.verified
    ? '<span class="pill pill-ok">Verified</span>'
    : '<span class="pill pill-grey">Not verified</span>';
}

function showCustomers() {
  const text = searchBox.value.trim().toLowerCase();
  const list = customers.filter(function (c) {
    return c.name.toLowerCase().includes(text) || c.mobile.includes(text);
  });

  countText.textContent = list.length + ' of ' + customers.length + ' customers';

  if (customers.length === 0) {
    tableBox.innerHTML = '<p class="muted">No customers yet. Click "Add customer" to create the first one.</p>';
    return;
  }
  if (list.length === 0) {
    tableBox.innerHTML = '<p class="muted">No customer matches your search.</p>';
    return;
  }

  let rows = '';
  list.forEach(function (c) {
    const verifyButton = c.verified
      ? ''
      : '<button class="btn-small" onclick="openVerify(' + c.id + ')">Verify</button> ';

    rows +=
      '<tr>' +
        '<td><div class="who"><span class="avatar">' + escapeHtml(c.name.charAt(0).toUpperCase()) + '</span>' +
          '<div>' + escapeHtml(c.name) + '<div class="muted">' + escapeHtml(c.mobile) + '</div></div></div></td>' +
        '<td>' + escapeHtml(c.email) + '</td>' +
        '<td class="num">' + c.bill_count + '</td>' +
        '<td class="num">' + formatMoney(c.total_spent) + '</td>' +
        '<td>' + typePill(c) + '</td>' +
        '<td>' + statusPill(c) + '</td>' +
        '<td class="num">' + verifyButton +
          '<button class="btn-small" onclick="openEdit(' + c.id + ')">Edit</button></td>' +
      '</tr>';
  });

  tableBox.innerHTML =
    '<div class="table-wrap"><table>' +
      '<thead><tr><th>Customer</th><th>Email</th><th class="num">Bills</th><th class="num">Spent</th>' +
      '<th>Type</th><th>Status</th><th class="num">Actions</th></tr></thead>' +
      '<tbody>' + rows + '</tbody>' +
    '</table></div>';
}

// ---------- Add and edit ----------
function openAdd() {
  editingId = null;
  customerTitle.textContent = 'Add customer';
  cName.value = '';
  cMobile.value = '';
  cMobile.disabled = false;
  cEmail.value = '';
  customerError.textContent = '';
  customerModal.classList.remove('hidden');
  cName.focus();
}

function openEdit(id) {
  const c = customers.find(function (item) { return item.id === id; });
  if (!c) return;

  editingId = id;
  customerTitle.textContent = 'Edit customer';
  cName.value = c.name;
  cMobile.value = c.mobile;
  cMobile.disabled = true;
  cEmail.value = c.email;
  customerError.textContent = '';
  customerModal.classList.remove('hidden');
  cName.focus();
}

function closeCustomer() {
  customerModal.classList.add('hidden');
}

async function saveCustomer() {
  customerError.textContent = '';

  const body = { name: cName.value, mobile: cMobile.value, email: cEmail.value };
  const url = editingId ? '/api/customers/' + editingId : '/api/customers';
  const method = editingId ? 'PUT' : 'POST';

  try {
    const response = await fetch(url, {
      method: method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const data = await response.json();

    if (!response.ok) {
      customerError.textContent = data.error;
      return;
    }

    closeCustomer();
    showToast(data.message, false);
    loadCustomers();
  } catch (err) {
    customerError.textContent = 'Cannot connect to server';
  }
}

// ---------- OTP verification ----------
async function sendOtp() {
  otpError.textContent = '';
  otpInfo.textContent = 'Sending OTP...';

  try {
    const response = await fetch('/api/otp/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mobile: otpMobile })
    });
    const data = await response.json();

    if (!response.ok) {
      otpInfo.textContent = '';
      otpError.textContent = data.error;
      return;
    }

    otpInfo.textContent = data.message + (data.demoOtp ? ' (demo OTP: ' + data.demoOtp + ')' : '');
  } catch (err) {
    otpInfo.textContent = '';
    otpError.textContent = 'Cannot connect to server';
  }
}

function openVerify(id) {
  const c = customers.find(function (item) { return item.id === id; });
  if (!c) return;

  otpMobile = c.mobile;
  otpInput.value = '';
  otpModal.classList.remove('hidden');
  otpInput.focus();
  sendOtp();
}

function closeOtp() {
  otpModal.classList.add('hidden');
}

async function verifyOtp() {
  otpError.textContent = '';

  try {
    const response = await fetch('/api/otp/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mobile: otpMobile, otp: otpInput.value })
    });
    const data = await response.json();

    if (!response.ok) {
      otpError.textContent = data.error;
      return;
    }

    closeOtp();
    showToast(data.message, false);
    loadCustomers();
  } catch (err) {
    otpError.textContent = 'Cannot connect to server';
  }
}

// ---------- Buttons ----------
document.getElementById('addBtn').addEventListener('click', openAdd);
document.getElementById('customerCancel').addEventListener('click', closeCustomer);
document.getElementById('customerSave').addEventListener('click', saveCustomer);
document.getElementById('otpResend').addEventListener('click', sendOtp);
document.getElementById('otpCancel').addEventListener('click', closeOtp);
document.getElementById('otpVerify').addEventListener('click', verifyOtp);
searchBox.addEventListener('input', showCustomers);

otpInput.addEventListener('keypress', function (e) {
  if (e.key === 'Enter') verifyOtp();
});

document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape') {
    closeCustomer();
    closeOtp();
  }
});

async function init() {
  const owner = await renderSidebar();
  if (owner) loadCustomers();
}
init();