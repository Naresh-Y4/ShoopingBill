const fromDate = document.getElementById('fromDate');
const toDate = document.getElementById('toDate');
const message = document.getElementById('message');
const periodText = document.getElementById('periodText');
const chartBox = document.getElementById('chartBox');
const productBox = document.getElementById('productBox');
const customerBox = document.getElementById('customerBox');

// 2026-11-29 style text for a date
function dateKey(d) {
  return d.getFullYear() + '-' +
    String(d.getMonth() + 1).padStart(2, '0') + '-' +
    String(d.getDate()).padStart(2, '0');
}

// Quick buttons
function setLastDays(days) {
  const end = new Date();
  const start = new Date();
  start.setDate(end.getDate() - (days - 1));
  fromDate.value = dateKey(start);
  toDate.value = dateKey(end);
  loadReport();
}

function setThisMonth() {
  const end = new Date();
  const start = new Date(end.getFullYear(), end.getMonth(), 1);
  fromDate.value = dateKey(start);
  toDate.value = dateKey(end);
  loadReport();
}

// One entry for every day in the range, with 0 for days without sales
function buildDays(from, to, rows) {
  const totals = {};
  rows.forEach(function (r) { totals[r.day] = Number(r.total); });

  const list = [];
  const d = new Date(from + 'T00:00:00');
  const end = new Date(to + 'T00:00:00');
  while (d <= end) {
    const key = dateKey(d);
    list.push({ key: key, date: new Date(d), total: totals[key] || 0 });
    d.setDate(d.getDate() + 1);
  }
  return list;
}

function drawChart(allDays) {
  const days = allDays.length > 31 ? allDays.slice(-31) : allDays;
  const width = 700;
  const height = 260;
  const top = 30;
  const bottom = 38;
  const slot = width / days.length;
  const barWidth = Math.min(46, slot * 0.7);
  const maxTotal = Math.max(...days.map(function (d) { return d.total; }), 1);
  const chartHeight = height - top - bottom;
  const todayKey = dateKey(new Date());

  let bars = '';
  let weekTotal = 0;

  days.forEach(function (day, i) {
    weekTotal += day.total;
    const barHeight = (day.total / maxTotal) * chartHeight;
    const x = i * slot + (slot - barWidth) / 2;
    const y = height - bottom - barHeight;
    const cls = day.key === todayKey ? 'bar today' : 'bar';

    bars += '<rect class="' + cls + '" x="' + x + '" y="' + y + '" width="' + barWidth +
            '" height="' + barHeight + '" rx="5"/>';

    if (day.total > 0 && days.length <= 10) {
      bars += '<text class="bar-value" x="' + (x + barWidth / 2) + '" y="' + (y - 8) + '">₹' +
              Math.round(day.total) + '</text>';
    }

    const label = days.length <= 7
      ? day.date.toLocaleDateString('en-IN', { weekday: 'short' })
      : String(day.date.getDate());

    bars += '<text class="bar-label" x="' + (x + barWidth / 2) + '" y="' + (height - 12) + '">' + label + '</text>';
  });

  let note = '';
  if (weekTotal === 0) note = '<p class="muted">No sales in this period.</p>';
  else if (allDays.length > 31) note = '<p class="muted">Showing the last 31 days of the selected period.</p>';

  chartBox.innerHTML =
    '<svg class="chart" viewBox="0 0 ' + width + ' ' + height + '">' +
      '<line class="base-line" x1="0" y1="' + (height - bottom) + '" x2="' + width + '" y2="' + (height - bottom) + '"/>' +
      bars +
    '</svg>' + note;
}

function showTotals(t) {
  document.getElementById('statSales').textContent = formatMoney(t.sales);
  document.getElementById('statBills').textContent = t.bills;
  document.getElementById('statGst').textContent = formatMoney(t.gst);
  document.getElementById('statDiscount').textContent = formatMoney(t.discount);
}

function showTopProducts(list) {
  if (list.length === 0) {
    productBox.innerHTML = '<p class="muted">No products sold in this period.</p>';
    return;
  }

  let rows = '';
  list.forEach(function (p) {
    rows +=
      '<tr>' +
        '<td>' + escapeHtml(p.name) + '</td>' +
        '<td class="num">' + p.qty + '</td>' +
        '<td class="num">' + formatMoney(p.amount) + '</td>' +
      '</tr>';
  });

  productBox.innerHTML =
    '<table><thead><tr><th>Product</th><th class="num">Sold</th><th class="num">Amount</th></tr></thead>' +
    '<tbody>' + rows + '</tbody></table>';
}

function showTopCustomers(list) {
  if (list.length === 0) {
    customerBox.innerHTML = '<p class="muted">No customers in this period.</p>';
    return;
  }

  let rows = '';
  list.forEach(function (c) {
    rows +=
      '<tr>' +
        '<td><div class="who"><span class="avatar">' + escapeHtml(c.name.charAt(0).toUpperCase()) + '</span>' +
          '<div>' + escapeHtml(c.name) + '<div class="muted">' + escapeHtml(c.mobile) + '</div></div></div></td>' +
        '<td class="num">' + c.bills + '</td>' +
        '<td class="num">' + formatMoney(c.spent) + '</td>' +
      '</tr>';
  });

  customerBox.innerHTML =
    '<table><thead><tr><th>Customer</th><th class="num">Bills</th><th class="num">Spent</th></tr></thead>' +
    '<tbody>' + rows + '</tbody></table>';
}

async function loadReport() {
  message.textContent = '';

  if (!fromDate.value || !toDate.value) {
    message.textContent = 'Choose both dates';
    return;
  }
  if (fromDate.value > toDate.value) {
    message.textContent = 'The From date must be before the To date';
    return;
  }

  const query = new URLSearchParams({ from: fromDate.value, to: toDate.value });

  try {
    const response = await fetch('/api/reports/summary?' + query.toString());
    if (response.status === 401) {
      window.location.href = '/login.html';
      return;
    }
    const data = await response.json();

    if (!response.ok) {
      message.textContent = data.error;
      return;
    }

    periodText.textContent = 'Showing ' + fromDate.value + ' to ' + toDate.value;
    showTotals(data.totals);
    drawChart(buildDays(fromDate.value, toDate.value, data.byDay));
    showTopProducts(data.topProducts);
    showTopCustomers(data.topCustomers);
  } catch (err) {
    message.textContent = 'Cannot connect to server';
  }
}

fromDate.addEventListener('change', loadReport);
toDate.addEventListener('change', loadReport);
document.getElementById('last7').addEventListener('click', function () { setLastDays(7); });
document.getElementById('last30').addEventListener('click', function () { setLastDays(30); });
document.getElementById('thisMonth').addEventListener('click', setThisMonth);

async function init() {
  fillIcons();
  const owner = await renderSidebar();
  if (owner) setLastDays(7);
}
init();