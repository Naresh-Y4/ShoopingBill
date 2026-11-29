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
      recentBills: recentBills,
      lowItems: lowItems
    });
  } catch (err) {
    res.status(500).json({ error: 'Could not load dashboard' });
  }
});

module.exports = router;