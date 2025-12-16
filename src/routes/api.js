const express = require("express");
const fetch = require("node-fetch");
const db = require("../db");
const { requireAuth } = require("../auth");
const { barangays, isValidNasugbuBarangay } = require("../nasugbu");

const router = express.Router();

router.get("/barangays", (req, res) => res.json({ barangays }));

router.get("/announcements", (req, res) => {
  const rows = db.prepare("SELECT id, title, body, type, created_at FROM announcements ORDER BY id DESC LIMIT 20").all();


router.get("/evacuation-sites", (req, res) => {
  const fs = require("fs");
  const path = require("path");
  const p = path.join(__dirname, "..", "..", "data", "evacuation-sites.json");
  const sites = JSON.parse(fs.readFileSync(p, "utf-8"));
  res.json({ items: sites });
});

  res.json({ items: rows });
});

// Weather locked to Nasugbu coordinates only
router.get("/weather", async (req, res) => {
  const key = process.env.OPENWEATHER_API_KEY;
  const lat = process.env.NASUGBU_LAT || "14.0723";
  const lon = process.env.NASUGBU_LON || "120.6325";
  if (!key) return res.status(500).json({ error: "Missing OPENWEATHER_API_KEY in server .env" });

  const url = `https://api.openweathermap.org/data/2.5/weather?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}&units=metric&appid=${encodeURIComponent(key)}`;
  const r = await fetch(url);
  if (!r.ok) return res.status(502).json({ error: "Weather API error" });
  const data = await r.json();

  // Only return what the frontend needs
  res.json({
    location: "Nasugbu, Batangas",
    temp_c: data.main?.temp,
    feels_like_c: data.main?.feels_like,
    humidity: data.main?.humidity,
    wind_mps: data.wind?.speed,
    condition: data.weather?.[0]?.main,
    description: data.weather?.[0]?.description,
    icon: data.weather?.[0]?.icon,
    updated_at: new Date().toISOString()
  });
});

// News locked to Nasugbu queries
router.get("/news", async (req, res) => {
  const key = process.env.NEWSAPI_KEY;
  if (!key) return res.status(500).json({ error: "Missing NEWSAPI_KEY in server .env" });

  // Query includes Nasugbu + Batangas; you can adjust keywords
  const q = "Nasugbu OR Batangas";
  const url = `https://newsapi.org/v2/everything?q=${encodeURIComponent(q)}&language=en&sortBy=publishedAt&pageSize=8&apiKey=${encodeURIComponent(key)}`;

  const r = await fetch(url);
  if (!r.ok) return res.status(502).json({ error: "News API error" });
  const data = await r.json();

  const items = (data.articles || []).map(a => ({
    title: a.title,
    source: a.source?.name,
    publishedAt: a.publishedAt,
    url: a.url,
    description: a.description
  }));

  res.json({ items });
});

// --- Transactions (requires login) ---
router.get("/transactions", requireAuth, (req, res) => {
  const user = req.session.user;
  const rows = db.prepare(`
    SELECT id, tx_type, requested_date, barangay, details, status, created_at
    FROM transactions
    WHERE user_id = ?
    ORDER BY id DESC
  `).all(user.id);

  res.json({ items: rows.map(r => ({ ...r, details: safeJson(r.details) })) });
});

router.post("/transactions", requireAuth, (req, res) => {
  const user = req.session.user;
  const { tx_type, requested_date, barangay, details } = req.body;

  if (!tx_type || !requested_date || !barangay || !details) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  if (!["ambulance", "training", "personnel"].includes(tx_type)) {
    return res.status(400).json({ error: "Invalid transaction type" });
  }

  if (!isValidNasugbuBarangay(barangay)) {
    return res.status(400).json({ error: "Barangay must be in Nasugbu, Batangas" });
  }

  const detailsStr = JSON.stringify(details);

  const info = db.prepare(`
    INSERT INTO transactions (user_id, tx_type, requested_date, barangay, details)
    VALUES (?,?,?,?,?)
  `).run(user.id, tx_type, requested_date, barangay, detailsStr);

  res.json({ ok: true, id: info.lastInsertRowid });
});

router.post("/transactions/:id/cancel", requireAuth, (req, res) => {
  const user = req.session.user;
  const id = Number(req.params.id);
  const tx = db.prepare("SELECT id, status FROM transactions WHERE id = ? AND user_id = ?").get(id, user.id);
  if (!tx) return res.status(404).json({ error: "Not found" });

  if (["completed", "declined"].includes(tx.status)) {
    return res.status(400).json({ error: "Cannot cancel at this stage" });
  }

  db.prepare("UPDATE transactions SET status='cancelled' WHERE id=? AND user_id=?").run(id, user.id);
  res.json({ ok: true });
});

function safeJson(s) {
  try { return JSON.parse(s); } catch { return {}; }
}

module.exports = router;
