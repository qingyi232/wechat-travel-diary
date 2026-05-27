const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const dir = path.join(__dirname, 'images');
if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

const S = 81;
const CX = 40, CY = 40;
const SW = 3.5;

function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
function smoothstep(lo, hi, v) { const t = clamp((v - lo) / (hi - lo), 0, 1); return t * t * (3 - 2 * t); }
function sdfCircle(x, y, cx, cy, r) { return Math.sqrt((x - cx) ** 2 + (y - cy) ** 2) - r; }
function sdfBox(x, y, bx, by, bw, bh) {
  const dx = Math.max(bx - x, x - (bx + bw));
  const dy = Math.max(by - y, y - (by + bh));
  return Math.max(dx, dy);
}
function sdfSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy), 0, 1);
  const qx = ax + t * dx, qy = ay + t * dy;
  return Math.sqrt((px - qx) ** 2 + (py - qy) ** 2);
}
function sdfTriangle(px, py, x1, y1, x2, y2, x3, y3) {
  const d1 = sdfSegment(px, py, x1, y1, x2, y2);
  const d2 = sdfSegment(px, py, x2, y2, x3, y3);
  const d3 = sdfSegment(px, py, x3, y3, x1, y1);
  const sign = ((x2 - x1) * (py - y1) - (y2 - y1) * (px - x1) >= 0 &&
                (x3 - x2) * (py - y2) - (y3 - y2) * (px - x2) >= 0 &&
                (x1 - x3) * (py - y3) - (y1 - y3) * (px - x3) >= 0) ? -1 : 1;
  return sign * Math.min(d1, d2, d3);
}

function sdfHome(x, y) {
  const roof = sdfTriangle(x, y, CX, 10, 14, 40, 66, 40);
  const body = sdfBox(x, y, 20, 38, 40, 30);
  const door = sdfBox(x, y, 33, 48, 14, 20);
  const filled = Math.min(roof, body);
  const hollow = Math.max(filled, -door);
  return Math.abs(hollow) - SW;
}

function sdfTrip(x, y) {
  const pin = sdfCircle(x, y, CX, 30, 18);
  const dot = sdfCircle(x, y, CX, 30, 6);
  const pinStroke = Math.abs(pin) - SW;
  const tri = sdfTriangle(x, y, CX, 58, CX - 12, 38, CX + 12, 38);
  const triStroke = Math.abs(tri) - SW;
  const combined = Math.min(pinStroke, triStroke);
  const dotStroke = Math.abs(dot) - SW;
  return Math.min(combined, dotStroke);
}

function sdfProfile(x, y) {
  const head = sdfCircle(x, y, CX, 24, 12);
  const bodyOuter = sdfCircle(x, y, CX, 72, 24);
  const bodyClip = sdfBox(x, y, 0, 48, S, 24);
  const body = Math.max(bodyOuter, bodyClip);
  const headStroke = Math.abs(head) - SW;
  const bodyStroke = Math.abs(body) - SW;
  return Math.min(headStroke, bodyStroke);
}

function renderIcon(sdfFn, r, g, b) {
  const raw = [];
  for (let y = 0; y < S; y++) {
    raw.push(0);
    for (let x = 0; x < S; x++) {
      const d = sdfFn(x, y);
      const alpha = 1 - smoothstep(-1, 1, d);
      raw.push(r, g, b, Math.round(alpha * 255));
    }
  }
  return Buffer.from(raw);
}

function crc32(buf) {
  let c = 0xFFFFFFFF;
  const table = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let v = n;
    for (let k = 0; k < 8; k++) v = v & 1 ? 0xEDB88320 ^ (v >>> 1) : v >>> 1;
    table[n] = v;
  }
  for (let i = 0; i < buf.length; i++) c = table[(c ^ buf[i]) & 0xFF] ^ (c >>> 8);
  return (c ^ 0xFFFFFFFF) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const typeB = Buffer.from(type);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(Buffer.concat([typeB, data])));
  return Buffer.concat([len, typeB, data, crc]);
}

function toPNG(rawBuf) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(S, 0); ihdr.writeUInt32BE(S, 4);
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  const compressed = zlib.deflateSync(rawBuf);
  return Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', compressed), chunk('IEND', Buffer.alloc(0))]);
}

const icons = [
  { name: 'tab-home.png',           sdf: sdfHome,    color: [138, 154, 140] },
  { name: 'tab-home-active.png',    sdf: sdfHome,    color: [58, 125, 106] },
  { name: 'tab-trip.png',           sdf: sdfTrip,    color: [138, 154, 140] },
  { name: 'tab-trip-active.png',    sdf: sdfTrip,    color: [58, 125, 106] },
  { name: 'tab-profile.png',        sdf: sdfProfile, color: [138, 154, 140] },
  { name: 'tab-profile-active.png', sdf: sdfProfile, color: [58, 125, 106] },
];

icons.forEach(({ name, sdf, color }) => {
  const raw = renderIcon(sdf, ...color);
  const png = toPNG(raw);
  fs.writeFileSync(path.join(dir, name), png);
  console.log('Generated:', name, `(${png.length} bytes)`);
});

console.log('TabBar icons generated!');
