// Show money as ₹1,234.50
function formatMoney(amount) {
  return '₹' + Number(amount).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

// Show date as 28 Nov, 10:30 am
function formatDate(value) {
  return new Date(value).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit'
  });
}

// Stops text from being treated as HTML
function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

// Fill the four summary cards
function showStats(data) {
  document.getElementById('statSales').textContent = formatMoney(data.salesToday);
  document.getElementById('statBills').textContent = data.billsToday;
  document.getElementById('statCustomers').textContent = data.customers;
  document.getElementById('statLow').textContent = data.lowStock;
}

// Show the latest bills, or a message if there are none
function showRecentBills(bills) {
  const box = document.getElementById('recentBills');

  if (bills.length === 0) {
    box.innerHTML =
      '<p class="muted">No bills yet. Create your first bill to see it here.</p>' +
      '<a class="btn-link" href="new-bill.html">Create a bill</a>';
    return;
  }

  let rows = '';
  bills.forEach(function (bill) {
    rows +=
      '<tr>' +
        '<td>' + escapeHtml(bill.bill_no) + '</td>' +
        '<td>' + escapeHtml(bill.customer_name) + '</td>' +
        '<td>' + formatDate(bill.bill_date) + '</td>' +
        '<td class="num">' + formatMoney(bill.grand_total) + '</td>' +
      '</tr>';
  });

  box.innerHTML =
    '<table>' +
      '<thead><tr><th>Bill</th><th>Customer</th><th>Date</th><th class="num">Total</th></tr></thead>' +
      '<tbody>' + rows + '</tbody>' +
    '</table>';
}

// Show products that are running low
function showLowStock(items) {
  const box = document.getElementById('lowStock');

  if (items.length === 0) {
    box.innerHTML = '<p class="muted">All products have enough stock.</p>';
    return;
  }

  let rows = '';
  items.forEach(function (item) {
    rows +=
      '<tr>' +
        '<td>' + escapeHtml(item.name) + '</td>' +
        '<td class="num low">' + item.stock + '</td>' +
        '<td class="num">' + item.min_stock + '</td>' +
      '</tr>';
  });

  box.innerHTML =
    '<table>' +
      '<thead><tr><th>Product</th><th class="num">In stock</th><th class="num">Minimum</th></tr></thead>' +
      '<tbody>' + rows + '</tbody>' +
    '</table>' +
    '<a class="btn-link" href="products.html">Update stock</a>';
}

// Ask the server for the dashboard data
async function loadDashboard() {
  const message = document.getElementById('message');

  try {
    const response = await fetch('/api/reports/dashboard');

    if (response.status === 401) {
      window.location.href = '/login.html';
      return;
    }

    const data = await response.json();

    if (!response.ok) {
      message.textContent = data.error;
      return;
    }

    showStats(data);
    showRecentBills(data.recentBills);
    showLowStock(data.lowItems);
  } catch (err) {
    message.textContent = 'Cannot connect to server';
  }
}

// Start: build the sidebar, then load the numbers
async function init() {
  const owner = await renderSidebar();
  if (owner) {
    loadDashboard();
  }
}

init();