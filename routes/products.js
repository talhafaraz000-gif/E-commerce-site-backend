const express = require("express");
const pool = require("../db");
const authenticate = require("../middleware/auth");
const router = express.Router();

// GET /products — Get all products (protected)
router.get("/", authenticate, async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM products ORDER BY created_at DESC");
    res.json({ products: result.rows, total: result.rowCount });
  } catch (err) {
    console.error("Fetch products error:", err.message);
    res.status(500).json({ message: "Failed to fetch products." });
  }
});

// GET /products/:id — Get single product (protected)
router.get("/:id", authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query("SELECT * FROM products WHERE id = $1", [id]);
    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Product not found." });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error("Fetch product error:", err.message);
    res.status(500).json({ message: "Failed to fetch product." });
  }
});

// POST /products — Create product (protected)
router.post("/", authenticate, async (req, res) => {
  const { name, category, description, price, stock, image_url } = req.body;

  if (!name || !category || !price) {
    return res.status(400).json({ message: "Name, category, and price are required." });
  }

  try {
    const result = await pool.query(
      `INSERT INTO products (name, category, description, price, stock, image_url)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [name, category, description || "", price, stock || 0, image_url || ""]
    );
    res.status(201).json({ product: result.rows[0], message: "Product created successfully!" });
  } catch (err) {
    console.error("Create product error:", err.message);
    res.status(500).json({ message: "Failed to create product." });
  }
});

// PUT /products/:id — Update product (protected)
router.put("/:id", authenticate, async (req, res) => {
  const { id } = req.params;
  const { name, category, description, price, stock, image_url } = req.body;

  try {
    const result = await pool.query(
      `UPDATE products
       SET name=$1, category=$2, description=$3, price=$4, stock=$5, image_url=$6, updated_at=NOW()
       WHERE id=$7 RETURNING *`,
      [name, category, description, price, stock, image_url, id]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Product not found." });
    }
    res.json({ product: result.rows[0], message: "Product updated successfully!" });
  } catch (err) {
    console.error("Update product error:", err.message);
    res.status(500).json({ message: "Failed to update product." });
  }
});

// DELETE /products/:id — Delete product (protected)
router.delete("/:id", authenticate, async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query("DELETE FROM products WHERE id = $1 RETURNING *", [id]);
    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Product not found." });
    }
    res.json({ message: "Product deleted successfully!" });
  } catch (err) {
    console.error("Delete product error:", err.message);
    res.status(500).json({ message: "Failed to delete product." });
  }
});

// GET /products/search/:query — Search products (protected)
router.get("/search/:query", authenticate, async (req, res) => {
  const { query } = req.params;
  try {
    const result = await pool.query(
      `SELECT * FROM products
       WHERE name ILIKE $1 OR category ILIKE $1 OR description ILIKE $1
       ORDER BY created_at DESC`,
      [`%${query}%`]
    );
    res.json({ products: result.rows, total: result.rowCount });
  } catch (err) {
    console.error("Search error:", err.message);
    res.status(500).json({ message: "Search failed." });
  }
});

module.exports = router;
