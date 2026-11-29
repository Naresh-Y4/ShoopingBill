const express = require('express');
const db = require('../db');
const { getDiscount } = require('../utils/discount');
const { calculateBill } = require('../utils/billCalc');
const { maskEmail } = require('../utils/otpHelper');
const { sendInvoiceEmail } = require('../mailer');

const router = express.Router();

// Stops the save and sends a message to the page
function fail(status, message) {
  return { status: status, message: message };
}

// Create a bill
router.post('/', async (req, res) => {
  const customerId = Number(req.body.customerId);
  const cart = req.body.items;

  if (!Array.isArray(cart) || cart.length === 0) {
    return res.status(400).json({ error: 'Add at least one product' });
  }

  // The customer must have passed the OTP check in this session
  if (req.session.verifiedCustomerId !== customerId) {
    return res.status(403).json({ error: 'Verify the customer with OTP first' });
  }

  // Merge repeated products and check the numbers
  const wanted = {};
  for (const line of cart) {
    const productId = Number(line.productId);
    const quantity = Number(line.quantity);
    if (!Number.isInteger(productId) || !Number.isInteger(quantity) || quantity < 1 || quantity > 1000) {
      return res.status(400).json({ error: 'Invalid product or quantity' });
    }
    wanted[productId] = (wanted[productId] || 0) + quantity;
  }
  const ids = Object.keys(wanted).map(Number);

  const conn = await db.getConnection();
  let saved = null;

  try {
    await conn.beginTransaction();

    const [customers] = await conn.query('SELECT * FROM customers WHERE id = ?', [customerId]);
    if (customers.length === 0) throw fail(404, 'Customer not found');
    const customer = customers[0];

    // Discount from the number of earlier bills
    const [[count]] = await conn.query('SELECT COUNT(*) AS total FROM bills WHERE customer_id = ?', [customerId]);
    const discount = getDiscount(Number(count.total));

    // Lock the products so two bills cannot sell the same stock
    const [products] = await conn.query('SELECT * FROM products WHERE id IN (?) FOR UPDATE', [ids]);

    const items = [];
    for (const id of ids) {
      const p = products.find(function (row) { return row.id === id; });
      if (!p) throw fail(404, 'A product in the bill no longer exists');

      const quantity = wanted[id];
      if (p.stock < quantity) {
        throw fail(400, 'Only ' + p.stock + ' of ' + p.name + ' in stock');
      }

      const price = Number(p.price);
      items.push({
        product_id: p.id,
        name: p.name,
        quantity: quantity,
        price: price,
        gst_percent: Number(p.gst_percent),
        line_total: Math.round(price * quantity * 100) / 100
      });
    }

    const totals = calculateBill(items, discount.percent);

    // Save the bill with a temporary number, then set the real number
    const tempNo = 'T' + Date.now() + Math.floor(Math.random() * 1000);
    const [bill] = await conn.query(
      `INSERT INTO bills (bill_no, customer_id, owner_id, subtotal, discount_percent, discount_amount, gst_amount, grand_total)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [tempNo, customerId, req.session.owner.id, totals.subtotal, discount.percent,
       totals.discountAmount, totals.gstAmount, totals.grandTotal]
    );
    const billId = bill.insertId;
    const billNo = 'B' + (1000 + billId);
    await conn.query('UPDATE bills SET bill_no = ? WHERE id = ?', [billNo, billId]);

    // Save each item and reduce the stock
    for (const item of items) {
      await conn.query(
        'INSERT INTO bill_items (bill_id, product_id, quantity, price, line_total) VALUES (?, ?, ?, ?, ?)',
        [billId, item.product_id, item.quantity, item.price, item.line_total]
      );
      await conn.query('UPDATE products SET stock = stock - ? WHERE id = ?', [item.quantity, item.product_id]);
    }

    await conn.commit();
    saved = { billId, billNo, customer, items, totals, discount };
  } catch (err) {
    await conn.rollback();
    conn.release();
    if (err.status) {
      return res.status(err.status).json({ error: err.message });
    }
    console.error('Bill error:', err.message);
    return res.status(500).json({ error: 'Could not save the bill' });
  }

  conn.release();

  // The OTP check is used up, so the next bill needs a new one
  delete req.session.verifiedCustomerId;

  // Email the invoice (the bill is already saved, so an email problem does not undo it)
  let emailSent = false;
  let emailMessage;

  if (process.env.OTP_DEMO === 'true') {
    emailMessage = 'Demo mode: invoice email skipped';
  } else {
    try {
      await sendInvoiceEmail(saved.customer.email, {
        shopName: req.session.owner.shop_name,
        billNo: saved.billNo,
        date: new Date().toLocaleString('en-IN'),
        customerName: saved.customer.name,
        items: saved.items,
        subtotal: saved.totals.subtotal,
        discountPercent: saved.discount.percent,
        discountAmount: saved.totals.discountAmount,
        gstAmount: saved.totals.gstAmount,
        grandTotal: saved.totals.grandTotal
      });
      await db.query('UPDATE bills SET email_sent = 1 WHERE id = ?', [saved.billId]);
      emailSent = true;
      emailMessage = 'Invoice emailed to ' + maskEmail(saved.customer.email);
    } catch (err) {
      console.error('Invoice email error:', err.message);
      emailMessage = 'Bill saved, but the email could not be sent';
    }
  }

  res.json({
    billId: saved.billId,
    billNo: saved.billNo,
    grandTotal: saved.totals.grandTotal,
    emailSent: emailSent,
    emailMessage: emailMessage
  });
});

module.exports = router;