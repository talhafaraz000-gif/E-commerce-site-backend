require("dotenv").config();
const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/auth");
const productRoutes = require("./routes/products");

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({ origin: "http://localhost:3000", credentials: true }));
app.use(express.json());

// Routes
app.use("/auth", authRoutes);
app.use("/products", productRoutes);

// Health check
app.get("/", (req, res) => {
  res.json({
    status: "OK",
    message: "Product Dashboard API running",
    version: "1.0.0",
    endpoints: {
      auth: ["POST /auth/login", "POST /auth/register"],
      products: [
        "GET /products",
        "GET /products/:id",
        "POST /products",
        "PUT /products/:id",
        "DELETE /products/:id",
        "GET /products/search/:query",
      ],
    },
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: "Route not found." });
});

app.listen(PORT, () => {
  console.log(`\n🚀 Server running on http://localhost:${PORT}`);
  console.log(`📦 Product Dashboard API - NUML BSCS Lab Exam Spring 2026\n`);
});
