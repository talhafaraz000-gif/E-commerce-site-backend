const jwt = require("jsonwebtoken");
const SECRET_KEY = process.env.SECRET_KEY || "mysecret";

function authenticate(req, res, next) {
  const authHeader = req.headers["authorization"];

  // Check if token exists
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "No token provided. Access denied." });
  }

  const token = authHeader.split(" ")[1]; // Extract token after "Bearer "

  try {
    // Verify token
    const decoded = jwt.verify(token, SECRET_KEY);

    req.user = decoded;
    next();
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      return res.status(403).json({ message: "Token expired. Please login again." });
    }
    return res.status(403).json({ message: "Invalid token. Access denied." });
  }
}

module.exports = authenticate;
