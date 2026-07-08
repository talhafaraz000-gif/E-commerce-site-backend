const express = require("express");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const pool = require("../db");
const router = express.Router();

const SECRET_KEY = process.env.SECRET_KEY || "mysecret";

// POST /auth/login — Validate credentials and issue JWT (5m token, inactivity handled on frontend)
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required." });
  }

  try {
    const result = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
    const user = result.rows[0];

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: "Invalid credentials. Please try again." });
    }

    // Long-lived token; inactivity logout is enforced on the frontend
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      SECRET_KEY,
      { expiresIn: "5m" }
    );

    res.json({
      token,
      user: { id: user.id, email: user.email, role: user.role },
      message: "Login successful!",
    });
  } catch (err) {
    console.error("Login error:", err.message);
    res.status(500).json({ message: "Internal server error." });
  }
});

// POST /auth/register — Register new user
router.post("/register", async (req, res) => {
  const { email, password, role } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required." });
  }

  if (password.length < 6) {
    return res.status(400).json({ message: "Password must be at least 6 characters." });
  }

  try {
    const hashed = await bcrypt.hash(password, 10);
    const result = await pool.query(
      "INSERT INTO users (email, password, role) VALUES ($1, $2, $3) RETURNING id, email, role",
      [email, hashed, role || "user"]
    );
    res.status(201).json({ user: result.rows[0], message: "Account created successfully! Please login." });
  } catch (err) {
    if (err.code === "23505") {
      return res.status(409).json({ message: "An account with this email already exists." });
    }
    console.error("Register error:", err.message);
    res.status(500).json({ message: "Internal server error." });
  }
});

module.exports = router;
