const searchBox = document.getElementById('search');
const fromDate = document.getElementById('fromDate');
const toDate = document.getElementById('toDate');
const tableBox = document.getElementById('tableBox');
const summary = document.getElementById('summary');

let timer = null;

function emailPill(bill) {
  return bill.email_sent
    ? '<span class="pill pill-ok">Emailed</span>'
    : '<span class="pill pill-grey">Not emailed</span>';
}

function showBills(bills) {
  let total = 0;
  bills.forEach(function (b) { total += Number(b.grand_total); });

  summary.textContent = bills.length + ' bills, total ' + formatMoney(total);

  if (bills.length === 0) {
    const filtered = searchBox.value.trim() || fromDate.value || toDate.value;
    tableBox.innerHTML = filtered
      ? '<p class="muted">No bill matches your search.</p>'
      : '<p class="muted">No bills yet. Create your first bill to see it here.</p>' +
        '<a class="btn-link" href="new-bill.html">Create a bill</a>';
    return;
  }

  let rows = '';
  bills.forEach(function (b) {
    rows +=
      '<tr>' +
        '<td><strong>' + escapeHtml(b.bill_no) + '</strong></td>' +
        '<td><div class="who"><span class="avatar">' + escapeHtml(b.customer_name.charAt(0).toUpperCase()) + '</span>' +
          '<div>' + escapeHtml(b.customer_name) + '<div class="muted">' + escapeHtml(b.customer_mobile) + '</div></div></div></td>' +
        '<td>' + formatDate(b.bill_date) + '</td>' +
        '<td class="num">' + formatMoney(b.grand_total) + '</td>' +
        '<td>' + emailPill(b) + '</td>' +
        '<td class="num"><a class="btn-small btn-view" href="invoice.html?id=' + b.id + '">View</a></td>' +
      '</tr>';
  });

  tableBox.innerHTML =
    '<div class="table-wrap"><table>' +
      '<thead><tr><th>Bill</th><th>Customer</th><th>Date</th><th class="num">Total</th>' +
      '<th>Email</th><th class="num">Action</th></tr></thead>' +
      '<tbody>' + rows + '</tbody>' +
    '</table></div>';
}

async function loadBills() {
  const query = new URLSearchParams();
  if (searchBox.value.trim()) query.set('search', searchBox.value.trim());
  if (fromDate.value) query.set('from', fromDate.value);
  if (toDate.value) query.set('to', toDate.value);

  try {
    const response = await fetch('/api/bills?' + query.toString());
    if (response.status === 401) {
      window.location.href = '/login.html';
      return;
    }
    const bills = await response.json();

    if (!response.ok) {
      tableBox.innerHTML = '<p class="error">' + escapeHtml(bills.error) + '</p>';
      return;
    }
    showBills(bills);
  } catch (err) {
    tableBox.innerHTML = '<p class="error">Cannot connect to server</p>';
  }
}

// Wait until the owner stops typing before searching
function searchLater() {
  clearTimeout(timer);
  timer = setTimeout(loadBills, 300);
}

searchBox.addEventListener('input', searchLater);
fromDate.addEventListener('change', loadBills);
toDate.addEventListener('change', loadBills);

document.getElementById('clearBtn').addEventListener('click', function () {
  searchBox.value = '';
  fromDate.value = '';
  toDate.value = '';
  loadBills();
});

async function init() {
  const owner = await renderSidebar();
  if (owner) loadBills();
}
init();