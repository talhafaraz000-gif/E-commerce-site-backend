const { Pool } = require("pg");
require("dotenv").config();

const pool = new Pool({
  host: process.env.DB_HOST || "localhost",
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || "product_dashboard",
  user: process.env.DB_USER || "postgres",
  password: process.env.DB_PASSWORD || "talha123.",
});

// Test connection
pool.connect((err, client, release) => {
  if (err) {
    console.error("❌ PostgreSQL connection error:", err.message);
    console.log("💡 Make sure PostgreSQL is running and .env is configured correctly.");
  } else {
    console.log("✅ PostgreSQL connected successfully!");
    release();
  }
});

// Initialize database tables
const initDB = async () => {
  try {
    // Users table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(50) DEFAULT 'user',
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);

    // Products table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS products (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        category VARCHAR(100) NOT NULL,
        description TEXT,
        price DECIMAL(10, 2) NOT NULL,
        stock INTEGER DEFAULT 0,
        image_url VARCHAR(500),
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      )
    `);

    // Insert default admin user (password: 123456)
    const bcrypt = require("bcryptjs");
    const hashed = await bcrypt.hash("123456", 10);
    await pool.query(`
      INSERT INTO users (email, password, role)
      VALUES ('admin@test.com', $1, 'admin')
      ON CONFLICT (email) DO NOTHING
    `, [hashed]);

    // Seed sample products if table is empty
    const { rows } = await pool.query("SELECT COUNT(*) FROM products");
    if (parseInt(rows[0].count) === 0) {
      const sampleProducts = [
        ["Cupboard", "Furniture", "Large wooden 4-door cupboard with mirror", 15000.00, 10, "https://via.placeholder.com/150?text=Cupboard"],
        ["Ceiling Fan", "Appliances", "Energy-saving 56-inch ceiling fan with remote", 4500.00, 25, "https://via.placeholder.com/150?text=Fan"],
        ["Study Table", "Furniture", "Solid wood study table with drawer", 7500.00, 15, "https://via.placeholder.com/150?text=Table"],
        ["Air Conditioner", "Appliances", "1.5 Ton inverter split AC", 75000.00, 8, "https://via.placeholder.com/150?text=AC"],
        ["Sofa Set", "Furniture", "5-seater luxury sofa set with cushions", 45000.00, 5, "https://via.placeholder.com/150?text=Sofa"],
        ["Refrigerator", "Appliances", "14 cubic feet double door refrigerator", 55000.00, 12, "https://via.placeholder.com/150?text=Fridge"],
        ["Bookshelf", "Furniture", "6-tier wooden bookshelf", 8500.00, 20, "https://via.placeholder.com/150?text=Bookshelf"],
        ["Washing Machine", "Appliances", "Fully automatic top-load 7kg washing machine", 38000.00, 7, "https://via.placeholder.com/150?text=Washer"],
      ];

      for (const p of sampleProducts) {
        await pool.query(
          `INSERT INTO products (name, category, description, price, stock, image_url) VALUES ($1,$2,$3,$4,$5,$6)`,
          p
        );
      }
      console.log("✅ Sample products seeded.");
    }

    console.log("✅ Database tables initialized.");
  } catch (err) {
    console.error("❌ DB init error:", err.message);
  }
};

initDB();

module.exports = pool;
