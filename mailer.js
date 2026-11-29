require('dotenv').config();
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

function esc(text) {
  return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function money(n) {
  return '₹' + Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

// Verification code
async function sendOtpEmail(to, otp, shopName) {
  await transporter.sendMail({
    from: '"' + shopName + '" <' + process.env.EMAIL_USER + '>',
    to: to,
    subject: 'Your verification code: ' + otp,
    text: 'Your verification code is ' + otp + '. It is valid for 5 minutes. Do not share it with anyone.',
    html:
      '<div style="font-family:Arial,sans-serif;max-width:420px;margin:auto;padding:24px;border:1px solid #e4e7f5;border-radius:14px">' +
        '<h2 style="margin:0 0 6px;color:#2a41d6">' + esc(shopName) + '</h2>' +
        '<p style="color:#656a8a;margin:0 0 18px">Your verification code</p>' +
        '<div style="font-size:34px;font-weight:700;letter-spacing:8px;color:#1d2140">' + otp + '</div>' +
        '<p style="color:#656a8a;margin-top:18px">Valid for 5 minutes. Do not share it with anyone.</p>' +
      '</div>'
  });
}

// Digital invoice
async function sendInvoiceEmail(to, bill) {
  let rows = '';
  bill.items.forEach(function (i) {
    rows +=
      '<tr>' +
        '<td style="padding:8px 0;border-bottom:1px solid #e4e7f5">' + esc(i.name) + '</td>' +
        '<td style="padding:8px 0;border-bottom:1px solid #e4e7f5;text-align:center">' + i.quantity + '</td>' +
        '<td style="padding:8px 0;border-bottom:1px solid #e4e7f5;text-align:right">' + money(i.price) + '</td>' +
        '<td style="padding:8px 0;border-bottom:1px solid #e4e7f5;text-align:right">' + money(i.line_total) + '</td>' +
      '</tr>';
  });

  const discountRow = bill.discountAmount > 0
    ? '<tr><td colspan="3" style="padding:4px 0;text-align:right">Discount (' + bill.discountPercent + '%)</td>' +
      '<td style="padding:4px 0;text-align:right">-' + money(bill.discountAmount) + '</td></tr>'
    : '';

  await transporter.sendMail({
    from: '"' + bill.shopName + '" <' + process.env.EMAIL_USER + '>',
    to: to,
    subject: 'Your bill ' + bill.billNo + ' from ' + bill.shopName,
    text: 'Thank you for shopping at ' + bill.shopName + '. Bill ' + bill.billNo + ', total ' + money(bill.grandTotal) + '.',
    html:
      '<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;padding:24px;border:1px solid #e4e7f5;border-radius:14px;color:#1d2140">' +
        '<h2 style="margin:0;color:#2a41d6">' + esc(bill.shopName) + '</h2>' +
        '<p style="color:#656a8a;margin:4px 0 18px">Bill ' + esc(bill.billNo) + ' | ' + esc(bill.date) + '</p>' +
        '<p style="margin:0 0 14px">Hello ' + esc(bill.customerName) + ', thank you for shopping with us.</p>' +
        '<table style="width:100%;border-collapse:collapse;font-size:14px">' +
          '<tr style="color:#656a8a;text-align:left"><th style="padding-bottom:6px">Item</th><th style="text-align:center">Qty</th><th style="text-align:right">Price</th><th style="text-align:right">Amount</th></tr>' +
          rows +
          '<tr><td colspan="3" style="padding:10px 0 4px;text-align:right">Subtotal</td><td style="padding:10px 0 4px;text-align:right">' + money(bill.subtotal) + '</td></tr>' +
          discountRow +
          '<tr><td colspan="3" style="padding:4px 0;text-align:right">GST</td><td style="padding:4px 0;text-align:right">' + money(bill.gstAmount) + '</td></tr>' +
          '<tr><td colspan="3" style="padding:10px 0;text-align:right;font-weight:700;font-size:16px">Total</td><td style="padding:10px 0;text-align:right;font-weight:700;font-size:16px">' + money(bill.grandTotal) + '</td></tr>' +
        '</table>' +
      '</div>'
  });
}

module.exports = { sendOtpEmail, sendInvoiceEmail };