// Run with: npm run seed
const pool = require('./config/db');

const products = [
  ['Basmati Rice 5kg', 'Premium long-grain basmati rice, aged for aroma.', 549, 'Grocery', 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=500', 50],
  ['Toor Dal 1kg', 'Unpolished toor dal, rich in protein.', 145, 'Grocery', 'https://images.unsplash.com/photo-1611575619006-be04dd53c1bd?w=500', 80],
  ['Cold-Pressed Groundnut Oil 1L', 'Traditional wood-pressed groundnut oil.', 289, 'Grocery', 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=500', 40],
  ['Assam Tea 500g', 'Strong, malty CTC tea leaves.', 199, 'Beverages', 'https://images.unsplash.com/photo-1597318181409-cf64d0b5d8ee?w=500', 60],
  ['Filter Coffee Powder 200g', 'South Indian style coffee-chicory blend.', 175, 'Beverages', 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?w=500', 45],
  ['Turmeric Powder 200g', 'Sun-dried and stone-ground turmeric.', 65, 'Spices', 'https://images.unsplash.com/photo-1615485500704-8e990f9900f7?w=500', 100],
  ['Garam Masala 100g', 'Hand-blended aromatic spice mix.', 95, 'Spices', 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=500', 70],
  ['Whole Wheat Atta 5kg', 'Stone-ground whole wheat flour.', 279, 'Grocery', 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=500', 55],
  ['Masala Chai Biscuits 300g', 'Crunchy tea-time biscuits.', 60, 'Snacks', 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=500', 90],
  ['Bamboo Steel Tiffin Box', 'Eco-friendly 3-tier stainless steel tiffin.', 449, 'Household', 'https://images.unsplash.com/photo-1584473457406-6240486418e9?w=500', 30],
  ['Handwoven Cotton Dish Cloth Set', 'Set of 4, highly absorbent.', 129, 'Household', 'https://images.unsplash.com/photo-1610557892470-55d587252ac0?w=500', 65],
  ['Terracotta Water Bottle 1L', 'Naturally cools water, eco-friendly.', 399, 'Household', 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=500', 25]
];

async function seed() {
  try {
    await pool.query('DELETE FROM products');
    for (const p of products) {
      await pool.query(
        'INSERT INTO products (name, description, price, category, image_url, stock) VALUES (?, ?, ?, ?, ?, ?)',
        p
      );
    }
    console.log(`Seeded ${products.length} products successfully.`);
    process.exit(0);
  } catch (err) {
    console.error('Seeding failed:', err);
    process.exit(1);
  }
}

seed();
