const express = require('express');
const db = require('../db');

const router = express.Router();

// Check the product details sent from the page
function checkProduct(body) {
  const name = (body.name || '').trim();
  const price = Number(body.price);
  const gst = Number(body.gst_percent);
  const stock = Number(body.stock);
  const minStock = Number(body.min_stock);

  if (name === '') return { error: 'Product name is required' };
  if (!(price > 0)) return { error: 'Price must be more than 0' };
  if (!(gst >= 0 && gst <= 28)) return { error: 'GST must be between 0 and 28' };
  if (!Number.isInteger(stock) || stock < 0) return { error: 'Stock must be a whole number, 0 or more' };
  if (!Number.isInteger(minStock) || minStock < 0) return { error: 'Minimum stock must be a whole number, 0 or more' };

  return { name, price, gst, stock, minStock };
}

// List this shop's products
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM products WHERE owner_id = ? ORDER BY name',
      [req.session.owner.id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Could not load products' });
  }
});

// Add a product to this shop
router.post('/', async (req, res) => {
  const p = checkProduct(req.body);
  if (p.error) return res.status(400).json({ error: p.error });

  try {
    await db.query(
      'INSERT INTO products (owner_id, name, price, gst_percent, stock, min_stock) VALUES (?, ?, ?, ?, ?, ?)',
      [req.session.owner.id, p.name, p.price, p.gst, p.stock, p.minStock]
    );
    res.json({ message: 'Product added' });
  } catch (err) {
    console.error('Add product error:', err.message);
    res.status(500).json({ error: 'Could not add product' });
  }
});

// Edit a product (only if it belongs to this shop)
router.put('/:id', async (req, res) => {
  const p = checkProduct(req.body);
  if (p.error) return res.status(400).json({ error: p.error });

  try {
    const [result] = await db.query(
      'UPDATE products SET name = ?, price = ?, gst_percent = ?, stock = ?, min_stock = ? WHERE id = ? AND owner_id = ?',
      [p.name, p.price, p.gst, p.stock, p.minStock, req.params.id, req.session.owner.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json({ message: 'Product updated' });
  } catch (err) {
    res.status(500).json({ error: 'Could not update product' });
  }
});

// Delete a product (only if it belongs to this shop)
router.delete('/:id', async (req, res) => {
  try {
    const [result] = await db.query(
      'DELETE FROM products WHERE id = ? AND owner_id = ?',
      [req.params.id, req.session.owner.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json({ message: 'Product deleted' });
  } catch (err) {
    if (err.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(409).json({
        error: 'This product is in old bills, so it cannot be deleted. Set its stock to 0 instead.'
      });
    }
    res.status(500).json({ error: 'Could not delete product' });
  }
});

module.exports = router;