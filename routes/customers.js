const express = require('express');
const db = require('../db');
const { getDiscount } = require('../utils/discount');

const router = express.Router();

const mobilePattern = /^[6-9]\d{9}$/;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Add customer type and discount to a database row
function addType(row) {
  const d = getDiscount(Number(row.bill_count));
  return { ...row, type: d.type, discount_percent: d.percent };
}

// List this shop's customers with their bill count and total spent
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT c.*, COUNT(b.id) AS bill_count, COALESCE(SUM(b.grand_total), 0) AS total_spent
       FROM customers c
       LEFT JOIN bills b ON b.customer_id = c.id
       WHERE c.owner_id = ?
       GROUP BY c.id
       ORDER BY c.name`,
      [req.session.owner.id]
    );
    res.json(rows.map(addType));
  } catch (err) {
    res.status(500).json({ error: 'Could not load customers' });
  }
});

// Find one customer of this shop by mobile number (used on the billing page)
router.get('/lookup/:mobile', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT c.*, COUNT(b.id) AS bill_count, COALESCE(SUM(b.grand_total), 0) AS total_spent
       FROM customers c
       LEFT JOIN bills b ON b.customer_id = c.id
       WHERE c.mobile = ? AND c.owner_id = ?
       GROUP BY c.id`,
      [req.params.mobile, req.session.owner.id]
    );
    if (rows.length === 0) {
      return res.json({ found: false });
    }
    res.json({ found: true, customer: addType(rows[0]) });
  } catch (err) {
    res.status(500).json({ error: 'Could not search customer' });
  }
});

// Add a new customer to this shop
router.post('/', async (req, res) => {
  const name = (req.body.name || '').trim();
  const mobile = (req.body.mobile || '').trim();
  const email = (req.body.email || '').trim().toLowerCase();

  if (name === '') return res.status(400).json({ error: 'Customer name is required' });
  if (!mobilePattern.test(mobile)) return res.status(400).json({ error: 'Enter a valid 10-digit mobile number' });
  if (!emailPattern.test(email)) return res.status(400).json({ error: 'Enter a valid email address' });

  try {
    const [result] = await db.query(
      'INSERT INTO customers (owner_id, name, mobile, email) VALUES (?, ?, ?, ?)',
      [req.session.owner.id, name, mobile, email]
    );
    res.json({ message: 'Customer added', id: result.insertId });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'This mobile number is already registered' });
    }
    console.error('Add customer error:', err.message);
    res.status(500).json({ error: 'Could not add customer' });
  }
});

// Edit name and email (the mobile number cannot change)
router.put('/:id', async (req, res) => {
  const name = (req.body.name || '').trim();
  const email = (req.body.email || '').trim().toLowerCase();

  if (name === '') return res.status(400).json({ error: 'Customer name is required' });
  if (!emailPattern.test(email)) return res.status(400).json({ error: 'Enter a valid email address' });

  try {
    // verified is set before email, so MySQL compares with the OLD email.
    // A changed email must be verified again.
    const [result] = await db.query(
      'UPDATE customers SET name = ?, verified = IF(email = ?, verified, 0), email = ? WHERE id = ? AND owner_id = ?',
      [name, email, email, req.params.id, req.session.owner.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Customer not found' });
    }
    res.json({ message: 'Customer updated' });
  } catch (err) {
    res.status(500).json({ error: 'Could not update customer' });
  }
});

module.exports = router;