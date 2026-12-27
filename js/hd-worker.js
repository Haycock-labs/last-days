// Squeezes the double-size scenery into the packed form graphics cards read directly (BC3, a quarter of the memory), away from the
// main thread so the game keeps running. Colour and outline arrive as two files because a browser spoils colour under see-through pixels.
/* one 4 by 4 block: two colours and two outline values, and which mix each pixel is nearest to */
export function pack(px, w, h) {
  const bw = w >> 2, bh = h >> 2, out = new Uint8Array(bw * bh * 16), o16 = new Uint16Array(out.buffer), o32 = new Uint32Array(out.buffer);
  for (let by = 0, q = 0; by < bh; by++) for (let bx = 0; bx < bw; bx++, q += 16) {
    let r0 = 255, g0 = 255, b0 = 255, a0 = 255, r1 = 0, g1 = 0, b1 = 0, a1 = 0; const base = (by * 4 * w + bx * 4) * 4;
    for (let y = 0; y < 4; y++) for (let i = base + y * w * 4, e = i + 16; i < e; i += 4) { const r = px[i], g = px[i + 1], b = px[i + 2], a = px[i + 3]; if (a < a0) a0 = a; if (a > a1) a1 = a; if (r < r0) r0 = r; if (r > r1) r1 = r; if (g < g0) g0 = g; if (g > g1) g1 = g; if (b < b0) b0 = b; if (b > b1) b1 = b; }
    if (a1 === 0) continue; // nothing here: all zero already means clear
    /* which way red and blue lean against green, so the line between the two colours runs along the block's real spread */
    let cr = 0, cb = 0; const mr = (r0 + r1) >> 1, mg = (g0 + g1) >> 1, mb = (b0 + b1) >> 1; for (let y = 0; y < 4; y++) for (let i = base + y * w * 4, e = i + 16; i < e; i += 4) { const g = px[i + 1] - mg; cr += (px[i] - mr) * g; cb += (px[i + 2] - mb) * g; }
    const ir = (r1 - r0) >> 4, ig = (g1 - g0) >> 4, ib = (b1 - b0) >> 4; r0 += ir; r1 -= ir; g0 += ig; g1 -= ig; b0 += ib; b1 -= ib; if (cr < 0) { const t = r0; r0 = r1; r1 = t; } if (cb < 0) { const t = b0; b0 = b1; b1 = t; }
    let hi = ((r1 * 31 + 127) / 255 | 0) << 11 | ((g1 * 63 + 127) / 255 | 0) << 5 | (b1 * 31 + 127) / 255 | 0, lo = ((r0 * 31 + 127) / 255 | 0) << 11 | ((g0 * 63 + 127) / 255 | 0) << 5 | (b0 * 31 + 127) / 255 | 0, flip = 0; if (hi < lo) { const t = hi; hi = lo; lo = t; flip = 1; }
    const dr = r1 - r0, dg = g1 - g0, db = b1 - b0, dd = dr * dr + dg * dg + db * db; let bits = 0;
    if (hi !== lo && dd) { const k = 3 / dd; for (let y = 0, s = 0; y < 4; y++) for (let i = base + y * w * 4, e = i + 16; i < e; i += 4, s += 2) { let t = ((px[i] - r0) * dr + (px[i + 1] - g0) * dg + (px[i + 2] - b0) * db) * k + .5 | 0; if (t < 0) t = 0; else if (t > 3) t = 3; if (flip) t = 3 - t; bits |= (t === 3 ? 0 : t === 0 ? 1 : t === 2 ? 2 : 3) << s; } }
    o16[q / 2 + 4] = hi; o16[q / 2 + 5] = lo; o32[q / 4 + 3] = bits >>> 0;
    out[q] = a1; out[q + 1] = a0; if (a1 > a0) { const k = 7 / (a1 - a0); let w0 = 0, w1 = 0, n = 0; for (let y = 0; y < 4; y++) for (let i = base + y * w * 4, e = i + 16; i < e; i += 4, n++) { const t = (px[i + 3] - a0) * k + .5 | 0, c = t === 7 ? 0 : t === 0 ? 1 : 8 - t; if (n < 8) w0 |= c << n * 3; else w1 |= c << (n - 8) * 3; } out[q + 2] = w0; out[q + 3] = w0 >> 8; out[q + 4] = w0 >> 16; out[q + 5] = w1; out[q + 6] = w1 >> 8; out[q + 7] = w1 >> 16; }
  } return out;
}
export function half(a, w, h) { const W = w >> 1, H = h >> 1, o = new Uint8ClampedArray(W * H * 4); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * 2 * w + x * 2) * 4, j = i + w * 4, k = (y * W + x) * 4; for (let c = 0; c < 4; c++) o[k + c] = (a[i + c] + a[i + 4 + c] + a[j + c] + a[j + 4 + c] + 2) >> 2; } return o; }
if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) self.onmessage = async ({ data: { base, n } }) => {
  try {
    const get = async u => { const r = await fetch(base + u); if (!r.ok) throw new Error(u); return createImageBitmap(await r.blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); };
    for (let z = 0; z < n; z++) {
      const C = await get(`hd${z}.webp`), M = await get(`hd${z}a.webp`), w = C.width, h = C.height, S = 128, cv = new OffscreenCanvas(w, S), g = cv.getContext('2d', { willReadFrequently: true }), k = new OffscreenCanvas(w, S), f = k.getContext('2d', { willReadFrequently: true });
      for (let y = 0; y < h; y += S) { const H = Math.min(S, h - y); g.drawImage(C, 0, -y); f.drawImage(M, 0, -y); let a = g.getImageData(0, 0, w, H).data; const m = f.getImageData(0, 0, w, H).data; for (let i = 3; i < a.length; i += 4) a[i] = m[i - 3]; let W = w, q = H, Y = y; for (let l = 0; l < 4; l++) { const d = pack(a, W, q); self.postMessage({ z, l, y: Y, w: W, h: q, d }, [d.buffer]); if (l < 3) { a = half(a, W, q); W >>= 1; q >>= 1; Y >>= 1; } } }
      C.close(); M.close();
    }
    self.postMessage({ done: 1 });
  } catch (e) { self.postMessage({ fail: String(e?.message || e) }); }
};
