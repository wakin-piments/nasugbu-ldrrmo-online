const path = require("path");
const fs = require("fs");
require("dotenv").config();

const DB_PATH = process.env.DB_PATH || "./data/app.db";
const dbDir = path.dirname(DB_PATH);
if (!fs.existsSync(dbDir)) fs.mkdirSync(dbDir, { recursive: true });

const Database = require("better-sqlite3");
const db = new Database(DB_PATH);

db.pragma("journal_mode = WAL");

db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'user', -- 'user' or 'admin'
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS sessions (
  sid TEXT PRIMARY KEY,
  sess TEXT NOT NULL,
  expire INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS announcements (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'advisory', -- advisory | news | training
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS transactions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  tx_type TEXT NOT NULL, -- ambulance | training | personnel
  requested_date TEXT NOT NULL, -- ISO string
  barangay TEXT NOT NULL,
  details TEXT NOT NULL, -- JSON string
  status TEXT NOT NULL DEFAULT 'pending', -- pending | approved | declined | completed | cancelled
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id)
);
`);

const bcrypt = require("bcryptjs");

// create default admin if not exists
const adminEmail = "admin@nasugbu.local";
const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(adminEmail);
if (!existing) {
  const hash = bcrypt.hashSync("Admin123!", 10);
  db.prepare("INSERT INTO users (full_name, email, password_hash, role) VALUES (?,?,?, 'admin')")
    .run("Default Admin", adminEmail, hash);
  console.log("Created default admin: admin@nasugbu.local / Admin123!");
}

console.log("DB initialized at:", DB_PATH);
db.close();
