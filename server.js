/* ════════════════════════════════════════
   server.js
   Backend Express — EcoCommute
   Endpoints:
     GET    /api/trips       → semua histori
     POST   /api/trips       → simpan perjalanan baru
     DELETE /api/trips/:id   → hapus perjalanan
   ════════════════════════════════════════ */

const express = require('express');
const fs      = require('fs');
const path    = require('path');
const cors    = require('cors');

const app    = express();
const PORT   = 3000;
const DB     = path.join(__dirname, 'db.json');

/* ── Middleware ── */
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));   // serve semua file frontend

/* ══════════════════════════════════════
   HELPER — baca & tulis db.json
══════════════════════════════════════ */
function readDB() {
  if (!fs.existsSync(DB)) fs.writeFileSync(DB, JSON.stringify({ trips: [] }));
  return JSON.parse(fs.readFileSync(DB, 'utf-8'));
}

function writeDB(data) {
  fs.writeFileSync(DB, JSON.stringify(data, null, 2));
}

/* ══════════════════════════════════════
   GET /api/trips
   Kembalikan semua histori, terbaru dulu
══════════════════════════════════════ */
app.get('/api/trips', (req, res) => {
  const db = readDB();
  const sorted = [...db.trips].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json(sorted);
});

/* ══════════════════════════════════════
   POST /api/trips
   Body: { origin, destination, vehicle, distKm, gramPerTrip }
══════════════════════════════════════ */
app.post('/api/trips', (req, res) => {
  const { origin, destination, vehicle, distKm, gramPerTrip } = req.body;

  if (!origin || !destination || !vehicle || distKm == null || gramPerTrip == null) {
    return res.status(400).json({ error: 'Data perjalanan tidak lengkap.' });
  }

  const db  = readDB();
  const trip = {
    id         : Date.now().toString(),
    origin,
    destination,
    vehicle,
    distKm     : parseFloat(distKm.toFixed(2)),
    gramPerTrip: Math.round(gramPerTrip),
    createdAt  : new Date().toISOString(),
  };

  db.trips.push(trip);
  writeDB(db);

  res.status(201).json(trip);
});

/* ══════════════════════════════════════
   DELETE /api/trips/:id
   Hapus satu perjalanan berdasarkan id
══════════════════════════════════════ */
app.delete('/api/trips/:id', (req, res) => {
  const db  = readDB();
  const idx = db.trips.findIndex(t => t.id === req.params.id);

  if (idx === -1) return res.status(404).json({ error: 'Perjalanan tidak ditemukan.' });

  db.trips.splice(idx, 1);
  writeDB(db);

  res.json({ message: 'Perjalanan dihapus.' });
});

/* ── Start server ── */
app.listen(PORT, () => {
  console.log(`✅ EcoCommute server berjalan di http://localhost:${PORT}`);
  console.log(`   Buka: http://localhost:${PORT}/calculate.html`);
});