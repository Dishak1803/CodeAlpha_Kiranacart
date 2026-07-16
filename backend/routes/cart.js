const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const verifyToken = require('../middleware/auth');

router.use(verifyToken);

// GET cart items for logged-in user (joined with product info)
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT c.id AS cart_item_id, c.quantity, p.id AS product_id, p.name, p.price, p.image_url, p.stock
       FROM cart_items c
       JOIN products p ON c.product_id = p.id
       WHERE c.user_id = ?`,
      [req.userId]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not fetch cart.' });
  }
});

// POST add item to cart (or increment quantity if already present)
router.post('/', async (req, res) => {
  try {
    const { productId, quantity } = req.body;
    const qty = quantity && quantity > 0 ? quantity : 1;

    if (!productId) {
      return res.status(400).json({ message: 'productId is required.' });
    }

    const [product] = await pool.query('SELECT * FROM products WHERE id = ?', [productId]);
    if (product.length === 0) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    await pool.query(
      `INSERT INTO cart_items (user_id, product_id, quantity)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE quantity = quantity + ?`,
      [req.userId, productId, qty, qty]
    );

    res.status(201).json({ message: 'Added to cart.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not add to cart.' });
  }
});

// PUT update quantity of a cart item
router.put('/:cartItemId', async (req, res) => {
  try {
    const { quantity } = req.body;
    if (!quantity || quantity < 1) {
      return res.status(400).json({ message: 'Quantity must be at least 1.' });
    }

    const [result] = await pool.query(
      'UPDATE cart_items SET quantity = ? WHERE id = ? AND user_id = ?',
      [quantity, req.params.cartItemId, req.userId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Cart item not found.' });
    }
    res.json({ message: 'Cart updated.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not update cart item.' });
  }
});

// DELETE remove item from cart
router.delete('/:cartItemId', async (req, res) => {
  try {
    const [result] = await pool.query(
      'DELETE FROM cart_items WHERE id = ? AND user_id = ?',
      [req.params.cartItemId, req.userId]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Cart item not found.' });
    }
    res.json({ message: 'Item removed from cart.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not remove cart item.' });
  }
});

module.exports = router;
