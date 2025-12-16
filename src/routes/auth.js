const express = require("express");
const bcrypt = require("bcryptjs");
const db = require("../db");

const router = express.Router();

router.post("/register", (req, res) => {
  const { full_name, email, password, barangay } = req.body;

  if (!full_name || !email || !password) {
    return res.status(400).json({ error: "Missing fields" });
  }
  if (String(password).length < 8) {
    return res.status(400).json({ error: "Password must be at least 8 characters" });
  }

  const exists = db.prepare("SELECT id FROM users WHERE email = ?").get(email.toLowerCase());
  if (exists) return res.status(409).json({ error: "Email already registered" });

  const hash = bcrypt.hashSync(password, 10);
  const info = db.prepare("INSERT INTO users (full_name, email, password_hash, role) VALUES (?,?,?, 'user')")
    .run(full_name.trim(), email.toLowerCase().trim(), hash);

  req.session.user = { id: info.lastInsertRowid, full_name, email: email.toLowerCase(), role: "user" };
  res.json({ ok: true });
});

router.post("/login", (req, res) => {
  const { email, password } = req.body;
  const user = db.prepare("SELECT id, full_name, email, password_hash, role FROM users WHERE email = ?")
    .get(String(email || "").toLowerCase().trim());

  if (!user) return res.status(401).json({ error: "Invalid email or password" });

  const ok = bcrypt.compareSync(password, user.password_hash);
  if (!ok) return res.status(401).json({ error: "Invalid email or password" });

  req.session.user = { id: user.id, full_name: user.full_name, email: user.email, role: user.role };
  res.json({ ok: true, role: user.role });
});

router.post("/logout", (req, res) => {
  req.session.destroy(() => res.json({ ok: true }));
});

router.get("/me", (req, res) => {
  res.json({ user: req.session.user || null });
});

module.exports = router;
