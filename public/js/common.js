// ---------- Icons (simple line drawings) ----------
const iconPaths = {
  dashboard: '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
  bill: '<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1z"/><path d="M8 8h8M8 12h8M8 16h5"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  box: '<path d="M21 8l-9-5-9 5v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
  history: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  chart: '<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5M21 12H9"/>'
};

function icon(name) {
  return '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
         'stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
         iconPaths[name] + '</svg>';
}

// Fills every <span data-icon="chart"></span> on the page
function fillIcons() {
  document.querySelectorAll('[data-icon]').forEach(function (el) {
    el.innerHTML = icon(el.dataset.icon);
  });
}

// ---------- Helpers ----------
function formatMoney(amount) {
  return '₹' + Number(amount).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function formatDate(value) {
  return new Date(value).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

// ---------- Login and sidebar ----------
const pages = [
  { file: 'dashboard.html', label: 'Dashboard', icon: 'dashboard' },
  { file: 'new-bill.html', label: 'New bill', icon: 'bill' },
  { file: 'customers.html', label: 'Customers', icon: 'users' },
  { file: 'products.html', label: 'Products', icon: 'box' },
  { file: 'bill-history.html', label: 'Bill history', icon: 'history' },
  { file: 'reports.html', label: 'Reports', icon: 'chart' }
];

async function loadOwner() {
  const response = await fetch('/api/me');
  if (!response.ok) {
    window.location.href = '/login.html';
    return null;
  }
  return await response.json();
}

async function logout() {
  await fetch('/api/logout', { method: 'POST' });
  window.location.href = '/login.html';
}

async function renderSidebar() {
  const owner = await loadOwner();
  if (!owner) return null;

  const current = window.location.pathname.split('/').pop();

  let links = '';
  pages.forEach(function (p) {
    const active = p.file === current ? 'active' : '';
    links += '<a href="' + p.file + '" class="' + active + '">' + icon(p.icon) + p.label + '</a>';
  });

  document.getElementById('sidebar').innerHTML =
    '<div class="brand">' +
      '<div class="brand-logo">' + escapeHtml(owner.shop_name.charAt(0)) + '</div>' +
      '<div><div class="brand-name">' + escapeHtml(owner.shop_name) + '</div>' +
      '<div class="brand-sub">Billing</div></div>' +
    '</div>' +
    '<nav class="nav">' + links + '</nav>' +
    '<button class="logout" onclick="logout()">' + icon('logout') + 'Log out</button>';

  return owner;
}