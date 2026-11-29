const express = require('express');
const db = require('../db');

const router = express.Router();

// Numbers and lists for the dashboard
router.get('/dashboard', async (req, res) => {
  try {
    const ownerId = req.session.owner.id;

    const [[today]] = await db.query(
      `SELECT COALESCE(SUM(grand_total), 0) AS sales, COUNT(*) AS bills
       FROM bills
       WHERE owner_id = ? AND DATE(bill_date) = CURDATE()`,
      [ownerId]
    );

    const [[customers]] = await db.query('SELECT COUNT(*) AS total FROM customers');

    const [[lowCount]] = await db.query(
      'SELECT COUNT(*) AS total FROM products WHERE stock <= min_stock'
    );

    const [weekRows] = await db.query(
      `SELECT DATE_FORMAT(bill_date, '%Y-%m-%d') AS day, SUM(grand_total) AS total
       FROM bills
       WHERE owner_id = ? AND DATE(bill_date) >= CURDATE() - INTERVAL 6 DAY
       GROUP BY DATE_FORMAT(bill_date, '%Y-%m-%d')`,
      [ownerId]
    );

    const [recentBills] = await db.query(
      `SELECT b.bill_no, b.grand_total, b.bill_date, c.name AS customer_name
       FROM bills b
       JOIN customers c ON c.id = b.customer_id
       WHERE b.owner_id = ?
       ORDER BY b.bill_date DESC
       LIMIT 5`,
      [ownerId]
    );

    const [lowItems] = await db.query(
      `SELECT name, stock, min_stock
       FROM products
       WHERE stock <= min_stock
       ORDER BY stock ASC
       LIMIT 5`
    );

    res.json({
      salesToday: today.sales,
      billsToday: today.bills,
      customers: customers.total,
      lowStock: lowCount.total,
      weekRows: weekRows,
      recentBills: recentBills,
      lowItems: lowItems
    });
  } catch (err) {
    res.status(500).json({ error: 'Could not load dashboard' });
  }
});

// Sales report for a date range
router.get('/summary', async (req, res) => {
  const from = req.query.from || '';
  const to = req.query.to || '';
  const datePattern = /^\d{4}-\d{2}-\d{2}$/;

  if (!datePattern.test(from) || !datePattern.test(to)) {
    return res.status(400).json({ error: 'Choose a valid From and To date' });
  }
  if (from > to) {
    return res.status(400).json({ error: 'From date must be before To date' });
  }

  try {
    const range = [req.session.owner.id, from, to];

    const [[totals]] = await db.query(
      `SELECT COUNT(*) AS bills,
              COALESCE(SUM(grand_total), 0) AS sales,
              COALESCE(SUM(gst_amount), 0) AS gst,
              COALESCE(SUM(discount_amount), 0) AS discount
       FROM bills
       WHERE owner_id = ? AND DATE(bill_date) BETWEEN ? AND ?`,
      range
    );

    const [byDay] = await db.query(
      `SELECT DATE_FORMAT(bill_date, '%Y-%m-%d') AS day, SUM(grand_total) AS total
       FROM bills
       WHERE owner_id = ? AND DATE(bill_date) BETWEEN ? AND ?
       GROUP BY DATE_FORMAT(bill_date, '%Y-%m-%d')
       ORDER BY day`,
      range
    );

    const [topProducts] = await db.query(
      `SELECT p.name, SUM(bi.quantity) AS qty, SUM(bi.line_total) AS amount
       FROM bill_items bi
       JOIN bills b ON b.id = bi.bill_id
       JOIN products p ON p.id = bi.product_id
       WHERE b.owner_id = ? AND DATE(b.bill_date) BETWEEN ? AND ?
       GROUP BY p.id, p.name
       ORDER BY qty DESC
       LIMIT 5`,
      range
    );

    const [topCustomers] = await db.query(
      `SELECT c.name, c.mobile, COUNT(b.id) AS bills, SUM(b.grand_total) AS spent
       FROM bills b
       JOIN customers c ON c.id = b.customer_id
       WHERE b.owner_id = ? AND DATE(b.bill_date) BETWEEN ? AND ?
       GROUP BY c.id, c.name, c.mobile
       ORDER BY spent DESC
       LIMIT 5`,
      range
    );

    res.json({ totals: totals, byDay: byDay, topProducts: topProducts, topCustomers: topCustomers });
  } catch (err) {
    res.status(500).json({ error: 'Could not load the report' });
  }
});

module.exports = router;