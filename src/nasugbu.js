const fs = require("fs");
const path = require("path");

const barangaysPath = path.join(__dirname, "..", "data", "nasugbu-barangays.json");
const barangays = JSON.parse(fs.readFileSync(barangaysPath, "utf-8"));

function isValidNasugbuBarangay(name) {
  return barangays.some(b => b.toLowerCase() === String(name || "").trim().toLowerCase());
}

module.exports = { barangays, isValidNasugbuBarangay };
