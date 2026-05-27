const express = require('express');
const db = require('../database');
const router = express.Router();

function calcDistance(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

router.get('/', (req, res) => {
  const { latitude, longitude, type, limit = 20 } = req.query;

  let recs = [];
  if (type) {
    recs = db.prepare('SELECT * FROM recommendations WHERE type = ?').all(type);
  } else {
    recs = db.prepare('SELECT * FROM recommendations').all();
  }

  if (latitude && longitude) {
    const lat = parseFloat(latitude);
    const lng = parseFloat(longitude);
    recs = recs.map(r => ({
      ...r,
      distance: calcDistance(lat, lng, r.latitude, r.longitude)
    }));
    recs.sort((a, b) => a.distance - b.distance);
  }

  recs = recs.slice(0, Number(limit));

  res.json({ code: 200, data: recs });
});

router.get('/spots', (req, res) => {
  const { latitude, longitude, limit = 10 } = req.query;
  let recs = db.prepare("SELECT * FROM recommendations WHERE type = 'spot'").all();

  if (latitude && longitude) {
    const lat = parseFloat(latitude);
    const lng = parseFloat(longitude);
    recs = recs.map(r => ({
      ...r,
      distance: calcDistance(lat, lng, r.latitude, r.longitude)
    }));
    recs.sort((a, b) => a.distance - b.distance);
  }

  res.json({ code: 200, data: recs.slice(0, Number(limit)) });
});

router.get('/food', (req, res) => {
  const { latitude, longitude, limit = 10 } = req.query;
  let recs = db.prepare("SELECT * FROM recommendations WHERE type = 'food'").all();

  if (latitude && longitude) {
    const lat = parseFloat(latitude);
    const lng = parseFloat(longitude);
    recs = recs.map(r => ({
      ...r,
      distance: calcDistance(lat, lng, r.latitude, r.longitude)
    }));
    recs.sort((a, b) => a.distance - b.distance);
  }

  res.json({ code: 200, data: recs.slice(0, Number(limit)) });
});

module.exports = router;
