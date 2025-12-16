require("dotenv").config();
const path = require("path");
const express = require("express");
const session = require("express-session");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const SQLiteStore = require("connect-sqlite3")(session);

const authRoutes = require("./src/routes/auth");
const apiRoutes = require("./src/routes/api");
const adminRoutes = require("./src/routes/admin");

const app = express();

app.set("trust proxy", 1);

// Security headers
app.use(helmet({
  contentSecurityPolicy: false, // keep simple for class project; enable later if needed
}));

// Basic rate limit (login/register)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
});

// Body parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Sessions stored in SQLite
app.use(session({
  store: new SQLiteStore({ db: "sessions.db", dir: "./data" }),
  secret: process.env.SESSION_SECRET || "dev_secret_change_me",
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production", // true behind HTTPS
    maxAge: 1000 * 60 * 60 * 8 // 8 hours
  }
}));

// Static frontend
app.use(express.static(path.join(__dirname, "public")));

// Routes
app.use("/api/auth", authLimiter, authRoutes);
app.use("/api", apiRoutes);
app.use("/api/admin", adminRoutes);

// SPA-like fallback for direct page loads
app.get("/dashboard", (req, res) => res.sendFile(path.join(__dirname, "public", "dashboard.html")));
app.get("/transactions", (req, res) => res.sendFile(path.join(__dirname, "public", "transactions.html")));
app.get("/admin", (req, res) => res.sendFile(path.join(__dirname, "public", "admin.html")));
app.get("/login", (req, res) => res.sendFile(path.join(__dirname, "public", "login.html")));
app.get("/register", (req, res) => res.sendFile(path.join(__dirname, "public", "register.html")));
app.get("/about", (req, res) => res.sendFile(path.join(__dirname, "public", "about.html")));
app.get("/contact", (req, res) => res.sendFile(path.join(__dirname, "public", "contact.html")));
app.get("/evacuation", (req, res) => res.sendFile(path.join(__dirname, "public", "evacuation.html")));

app.get("/", (req, res) => res.sendFile(path.join(__dirname, "public", "index.html")));

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Server running on http://localhost:${port}`));
