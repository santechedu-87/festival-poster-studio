import fs from "node:fs";
import zlib from "node:zlib";

const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  crcTable[n] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const typeBuf = Buffer.from(type, "ascii");
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

function clamp(v) {
  return Math.max(0, Math.min(255, Math.round(v)));
}

function mix(a, b, t) {
  return a + (b - a) * t;
}

function createIconPng(size) {
  const raw = Buffer.alloc(size * (1 + size * 4));
  const aa = 1.5 / size;

  for (let y = 0; y < size; y++) {
    const rowStart = y * (1 + size * 4);
    raw[rowStart] = 0;
    const v = y / (size - 1);
    const dy = v - 0.5;

    for (let x = 0; x < size; x++) {
      const u = x / (size - 1);
      const dx = u - 0.5;
      const dist = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      const diag = (u + v) * 0.5;

      // Navy-to-indigo background with warm amber corner glow
      let r = mix(15, 49, diag);
      let g = mix(23, 46, diag);
      let b = mix(42, 129, diag);

      const cornerGlow = Math.max(0, 1 - Math.hypot(u - 0.85, v - 0.85) * 1.6);
      r = mix(r, 245, cornerGlow * 0.45);
      g = mix(g, 158, cornerGlow * 0.45);
      b = mix(b, 11, cornerGlow * 0.45);

      // Soft central halo
      const halo = Math.max(0, 1 - dist / 0.42);
      r = mix(r, 251, halo * halo * 0.25);
      g = mix(g, 191, halo * halo * 0.25);
      b = mix(b, 36, halo * halo * 0.25);

      // Outer gold ring
      const ringDist = Math.abs(dist - 0.39);
      if (ringDist < 0.018 + aa) {
        const t = Math.max(0, Math.min(1, (0.018 + aa - ringDist) / aa));
        r = mix(r, 251, t * 0.92);
        g = mix(g, 191, t * 0.92);
        b = mix(b, 36, t * 0.92);
      }

      // 8-point golden starburst emblem
      const starR = 0.095 + 0.24 * Math.pow(Math.abs(Math.cos(4 * ang)), 2.4);
      if (dist < starR + aa) {
        const t = Math.max(0, Math.min(1, (starR + aa - dist) / aa));
        const core = Math.max(0, 1 - dist / 0.14);
        const sr = mix(245, 255, core);
        const sg = mix(178, 252, core);
        const sb = mix(24, 235, core);
        r = mix(r, sr, t);
        g = mix(g, sg, t);
        b = mix(b, sb, t);
      }

      const idx = rowStart + 1 + x * 4;
      raw[idx] = clamp(r);
      raw[idx + 1] = clamp(g);
      raw[idx + 2] = clamp(b);
      raw[idx + 3] = 255;
    }
  }

  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    signature,
    makeChunk("IHDR", ihdr),
    makeChunk("IDAT", idat),
    makeChunk("IEND", Buffer.alloc(0))
  ]);
}

fs.mkdirSync("public", { recursive: true });
fs.writeFileSync("public/icon-192.png", createIconPng(192));
fs.writeFileSync("public/icon-512.png", createIconPng(512));
console.log("Generated public/icon-192.png and public/icon-512.png");
