const express = require("express");
const db = require("../db");
const { requireAdmin } = require("../auth");

const router = express.Router();

router.get("/summary", requireAdmin, (req, res) => {
  const users = db.prepare("SELECT COUNT(*) as c FROM users").get().c;
  const tx = db.prepare("SELECT COUNT(*) as c FROM transactions").get().c;
  const pending = db.prepare("SELECT COUNT(*) as c FROM transactions WHERE status='pending'").get().c;
  res.json({ users, tx, pending });
});

router.get("/users", requireAdmin, (req, res) => {
  const rows = db.prepare("SELECT id, full_name, email, role, created_at FROM users ORDER BY id DESC").all();
  res.json({ items: rows });
});

router.get("/transactions", requireAdmin, (req, res) => {
  const rows = db.prepare(`
    SELECT t.id, t.tx_type, t.requested_date, t.barangay, t.details, t.status, t.created_at,
           u.full_name as user_name, u.email as user_email
    FROM transactions t
    JOIN users u ON u.id = t.user_id
    ORDER BY t.id DESC
    LIMIT 200
  `).all();

  res.json({ items: rows.map(r => ({ ...r, details: safeJson(r.details) })) });
});

router.post("/transactions/:id/status", requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const { status } = req.body;
  const allowed = ["pending", "approved", "declined", "completed", "cancelled"];
  if (!allowed.includes(status)) return res.status(400).json({ error: "Invalid status" });

  const tx = db.prepare("SELECT id FROM transactions WHERE id = ?").get(id);
  if (!tx) return res.status(404).json({ error: "Not found" });

  db.prepare("UPDATE transactions SET status=? WHERE id=?").run(status, id);
  res.json({ ok: true });
});

// Announcements CRUD
router.get("/announcements", requireAdmin, (req, res) => {
  const rows = db.prepare("SELECT id, title, body, type, created_at FROM announcements ORDER BY id DESC LIMIT 100").all();
  res.json({ items: rows });
});

router.post("/announcements", requireAdmin, (req, res) => {
  const { title, body, type } = req.body;
  if (!title || !body) return res.status(400).json({ error: "Missing title/body" });
  const t = type || "advisory";
  db.prepare("INSERT INTO announcements (title, body, type) VALUES (?,?,?)").run(title, body, t);
  res.json({ ok: true });
});

router.delete("/announcements/:id", requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  db.prepare("DELETE FROM announcements WHERE id=?").run(id);
  res.json({ ok: true });
});

function safeJson(s) {
  try { return JSON.parse(s); } catch { return {}; }
}

module.exports = router;
