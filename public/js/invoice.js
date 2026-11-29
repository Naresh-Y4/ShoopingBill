const params = new URLSearchParams(window.location.search);
const billId = params.get('id');

const invoiceBox = document.getElementById('invoiceBox');
const message = document.getElementById('message');
const subtitle = document.getElementById('subtitle');
const printBtn = document.getElementById('printBtn');
const emailBtn = document.getElementById('emailBtn');
function fullDate(value) {
  return new Date(value).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function showInvoice(data) {
  const b = data.bill;

  let rows = '';
  data.items.forEach(function (item) {
    rows +=
      '<tr>' +
        '<td>' + escapeHtml(item.name) + '</td>' +
        '<td class="num">' + item.quantity + '</td>' +
        '<td class="num">' + formatMoney(item.price) + '</td>' +
        '<td class="num">' + Number(item.gst_percent) + '%</td>' +
        '<td class="num">' + formatMoney(item.line_total) + '</td>' +
      '</tr>';
  });

  let discountRow = '';
  if (Number(b.discount_amount) > 0) {
    discountRow =
      '<div class="t-row"><span>Discount (' + Number(b.discount_percent) + '%)</span>' +
      '<span>-' + formatMoney(b.discount_amount) + '</span></div>';
  }

  invoiceBox.innerHTML =
    '<div class="invoice-paper">' +
      '<div class="inv-head">' +
        '<div>' +
          '<div class="inv-shop">' + escapeHtml(data.shopName) + '</div>' +
          '<div class="muted">Tax invoice</div>' +
        '</div>' +
        '<div class="inv-meta">' +
          '<div class="inv-no">' + escapeHtml(b.bill_no) + '</div>' +
          '<div class="muted">' + fullDate(b.bill_date) + '</div>' +
        '</div>' +
      '</div>' +

      '<div class="inv-to">' +
        '<div class="muted">Billed to</div>' +
        '<strong>' + escapeHtml(b.customer_name) + '</strong>' +
        '<div>' + escapeHtml(b.customer_mobile) + '</div>' +
        '<div>' + escapeHtml(b.customer_email) + '</div>' +
      '</div>' +

      '<div class="table-wrap"><table class="inv-table">' +
        '<thead><tr><th>Item</th><th class="num">Qty</th><th class="num">Price</th>' +
        '<th class="num">GST</th><th class="num">Amount</th></tr></thead>' +
        '<tbody>' + rows + '</tbody>' +
      '</table></div>' +

      '<div class="inv-totals">' +
        '<div class="t-row"><span>Subtotal</span><span>' + formatMoney(b.subtotal) + '</span></div>' +
        discountRow +
        '<div class="t-row"><span>GST</span><span>' + formatMoney(b.gst_amount) + '</span></div>' +
        '<div class="t-row t-grand"><span>Total</span><span>' + formatMoney(b.grand_total) + '</span></div>' +
      '</div>' +

      '<div class="inv-foot">Thank you for shopping with us.</div>' +
    '</div>';

  subtitle.textContent = 'Bill ' + b.bill_no + ' for ' + b.customer_name;
  document.title = 'Invoice ' + b.bill_no;
  printBtn.disabled = false;
    emailBtn.disabled = false;
}

async function loadInvoice() {
  if (!billId) {
    subtitle.textContent = '';
    message.textContent = 'No bill selected. Open a bill from the Bill history page.';
    return;
  }

  try {
    const response = await fetch('/api/bills/' + encodeURIComponent(billId));
    if (response.status === 401) {
      window.location.href = '/login.html';
      return;
    }
        const data = await response.json();

    if (!response.ok) {
      subtitle.textContent = '';
      message.textContent = data.error;
      return;
    }
    showInvoice(data);
  } catch (err) {
    subtitle.textContent = '';
    message.textContent = 'Cannot connect to server';
  }
}

async function emailAgain() {
  message.textContent = '';
  emailBtn.disabled = true;
  emailBtn.textContent = 'Sending...';

  try {
    const response = await fetch('/api/bills/' + encodeURIComponent(billId) + '/email', { method: 'POST' });
    const data = await response.json();
    message.className = response.ok ? 'notice no-print' : 'error no-print';
    message.textContent = response.ok ? data.message : data.error;
  } catch (err) {
    message.className = 'error no-print';
    message.textContent = 'Cannot connect to server';
  }

  emailBtn.disabled = false;
  emailBtn.textContent = 'Email again';
}

printBtn.addEventListener('click', function () { window.print(); });
emailBtn.addEventListener('click', emailAgain);

async function init() {
  const owner = await renderSidebar();
  if (owner) loadInvoice();
}
init();