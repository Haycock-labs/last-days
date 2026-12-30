// Getting over things: vaulting low walls, climbing fences and cars, and going in and out through windows.
import { W, FH } from './world.js';
const hyp = Math.hypot, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = u => u * u * (3 - 2 * u);
const SILL = .92, name = n => /hedge/.test(n) ? 'hedge' : /wall/.test(n) ? 'wall' : /fence|pale|wire/.test(n) ? 'fence' : 'barrier';
export const Climb = {
  /* what is right in front of somebody, and where they would land on the other side: { h, n, x, y, f, win, car, low, dur } or nothing */
  inFront(p, a = p.face, far = .75) {
    if (!p || p.off || p.wheel || p.seat_ || p.stair || this.lying) return null; const c = Math.cos(a / 57.2958), s = Math.sin(a / 57.2958), D = [[Math.sign(c), 0, Math.abs(c)], [0, Math.sign(s), Math.abs(s)]].sort((a, b) => b[2] - a[2]); for (const [dx, dy, k] of D) if (k > .5) { const q = this.across(p, dx, dy, far); if (q) return q; } return null;
  },
  across(p, dx, dy, far) {
    const S = this.S, w = S.w, N = S.nav, f = p.f, nw = w.nw, i0 = Math.floor(p.x * 2), j0 = Math.floor(p.y * 2), cell = (i, j) => j * nw + i, room = (i, j, f) => w.roomAt[f][(j >> 1) * W + (i >> 1)];
    for (let n = 0, i = i0, j = j0; n < 3; n++, i += dx, j += dy) {
      const a = i + dx, b = j + dy, edge = dx ? (dx > 0 ? a : i) / 2 : (dy > 0 ? b : j) / 2, d = Math.abs(edge - (dx ? p.x : p.y)); if (d > far) return null; if (a < 2 || b < 10 || a >= nw - 2 || b >= w.nh - 10) return null;
      const X = dx ? edge : i >> 1, Y = dx ? j >> 1 : edge, v = Number.isInteger(edge) ? (dx ? w.wallV : w.wallH)[f][Y * (W + 1) + X] : 0, land = (h, o) => { /* the first clear spot past it */ const F = o.drop ? 0 : f; for (let m = 1; m <= 2; m++) { const A = i + dx * m, B = j + dy * m; if (m > 1 && !o.drop && !N.edge(f, i + dx, j + dy, dx, dy)) return null; if (w.block[F][cell(A, B)] || o.drop && room(A, B, 0) >= 0) continue; if (o.win && !o.drop && !o.out && room(A, B, f) < 0) return null; return { ...o, h, dx, dy, ex: dx ? edge : p.x, ey: dx ? p.y : edge, x: dx ? (A + .5) / 2 : p.x, y: dx ? p.y : (B + .5) / 2, f: F }; } return null; };
      if (v === 2) { /* a window */ const k = dx ? 'v' : 'h', o = w.winList.find(o => o.f === f && o.ax === k && o.x === X && o.y === Y); if (!o) return null; const inn = room(i, j, f) >= 0, out = room(a, b, f) < 0; if (o.board) return { no: 'The window is boarded up', win: o, h: SILL }; if (o.big && !o.broken) return null; if (f && !out) return null; const q = land(o.big ? .35 : SILL, { win: o, n: 'window', inn, out, ...(f ? { drop: 1 } : {}) }); return q && { ...q, low: o.big ? 1 : 0, dur: f ? 1.7 : o.big ? .6 : 1.15 }; }
      if (v === 8) { const q = land(SILL + .1, { n: 'window', own: 1 }); return q && { ...q, dur: 1.15 }; }
      if (v === 4 || v === 5 || v === 6) { if (f) return null; const g = w.fenceH?.get((dx ? 'v' : 'h') + X + ',' + Y), h = v === 4 ? g?.[0] ?? 1.6 : v === 5 ? 1.05 : 1.6; if (h > 2.3) return null; const q = land(h, { n: v === 5 ? 'barricade' : v === 6 ? 'fence' : name(g?.[1] || 'fence') }); return q && { ...q, low: h < 1.15 ? 1 : 0, dur: h < 1.15 ? .62 : 1.55 }; }
      if (v && !N.edge(f, i, j, dx, dy)) return null; if (v === 3) return null;
      { /* a sink or a counter under a window: climb across it */ const e = edge + (dx || dy) / 2; if (n < 2 && w.block[f][cell(a, b)] && Number.isInteger(e) && (dx ? w.wallV : w.wallH)[f][dx ? Y * (W + 1) + e : e * (W + 1) + X] === 2 && Math.abs(e - (dx ? p.x : p.y)) <= far + .05) continue; }
      if (w.block[f][cell(a, b)]) return f ? null : this.onTop(p, i, j, dx, dy, edge);
    } return null;
  },
  /* something solid with a top: a car, a bench, a table, a bin */
  onTop(p, i, j, dx, dy, edge) {
    const S = this.S, w = S.w, N = S.nav, nw = w.nw, car = [...S.traffic.own, ...(S.ob.wrecks || [])].find(c => c && !c.gone && !c.path && !(Math.abs(c.s || 0) > .3) && hyp(c.x - (i + dx * 2) / 2, c.y - (j + dy * 2) / 2) < 3.4 && (c.cells ? c.cells.includes((j + dy) * nw + i + dx) : Math.abs(c.x - (i + dx + .5) / 2) < 1 && Math.abs(c.y - (j + dy + .5) / 2) < 2.4)); if (car && ['bus', 'truck', 'van', 'camper', 'ambul'].includes(car.kind)) return null;
    let h = car ? 1.42 : 0; for (let m = 1; m <= 6; m++) { const A = i + dx * m, B = j + dy * m; if (m > 1 && !N.edge(0, A - dx, B - dy, dx, dy)) return null; if (!w.block[0][B * nw + A]) { if (h < .3 || h > (car ? 2 : 1.3)) return null; if ((w.roomAt[0][(B >> 1) * W + (A >> 1)] >= 0) !== (w.roomAt[0][(j >> 1) * W + (i >> 1)] >= 0)) return null; const mid = (m - 1) / 4, n = car ? 'car' : h < .62 ? 'low' : 'top'; return { h, n, car: car ? 1 : 0, dx, dy, ex: dx ? edge + dx * mid : p.x, ey: dx ? p.y : edge + dy * mid, x: dx ? (A + .5) / 2 : p.x, y: dx ? p.y : (B + .5) / 2, f: 0, wide: mid, low: !car && h < 1.05 && m < 4 ? 1 : 0, dur: .6 + mid * .75 + (car ? .3 : 0) }; } if (!car) { const x = (A + .5) / 2, y = (B + .5) / 2, b = w.boxes.filter(b => Math.abs(b[0] - x) < b[2] / 2 + .1 && Math.abs(b[1] - y) < b[3] / 2 + .1); if (!b.length) return null; h = Math.max(h, ...b.map(b => b[4])); } } return null;
  },
  /* the words on the button */
  overText(q) { return q.win ? q.drop ? 'Climb out and drop down' : q.inn && q.out ? 'Climb out of the window' : this.mustSmash(q) ? 'Smash the window and climb in' : 'Climb in through the window' : q.own ? 'Climb through the window' : q.n === 'car' ? 'Climb over the car' : q.n === 'low' || q.n === 'top' ? 'Climb over it' : `${q.low ? 'Vault' : 'Climb'} over the ${q.n}`; },
  mustSmash(q) { const o = q.win; if (!o || q.inn || o.broken || o.big) return false; const h = this.S.w.rooms[o.room]?.home; return !(h !== undefined && h >= 0 && h === this.p.home); },
  scanOver(add) { const p = this.p, q = this.inFront(p); if (!q) return; if (q.no) return void add('over', 'Climb through the window', null, { v: .5, no: q.no }); add('over', this.overText(q), () => this.hop(q), { v: q.win ? 1.7 : q.low || q.n === 'fence' ? 1.1 : .3, ...(this.mustSmash(q) ? { s: 'loud' } : q.drop ? { s: 'it will hurt' } : {}), ...((p.wind ?? 1) < .12 ? { no: 'Too out of breath' } : {}) }); },
  /* the climb button: whatever is in front */
  over() { const p = this.p; if (!p || this.busy || this.leap || p.held > 0 || p.grab > 0 || p.fell > 0) return; const q = this.inFront(p, p.face, .95); if (!q) return this.say('Nothing to climb here'); if (q.no) return this.say(q.no, 'bad'); this.hop(q); },
  /* running into something low, or walking into a broken window, takes you over it without asking */
  autoOver(p, stuck, run, s) { this.push_ = stuck ? (this.push_ || 0) + s : 0; if (this.push_ < .07 || p.aiming || p.sneak || (p.wind ?? 1) < .12) return false; const q = this.inFront(p, this.hd, .45); if (!q || q.no || q.drop) return false; const open = q.win?.broken; if (!open && !(run && q.low && !q.car && !p.f && this.S.w.roomAt[0][Math.floor(p.y) * W + Math.floor(p.x)] < 0)) return false; this.push_ = 0; this.hop(q, run); return true; },
  hop(q, run) {
    const p = this.p, S = this.S, ob = S.ob; if (this.leap || this.busy || p.held > 0 || p.off) return; if ((p.wind ?? 1) < .12) return this.say('Too out of breath', 'bad'); if (this.plan) this.planning(false);
    if (this.mustSmash(q)) { this.breakWin(q.win); const w = this.seen(); if (w) { const r = S.rel(w, p); r.v = clamp(r.v - .3, -1, 1); S.remember(w, `Saw ${p.name} breaking in through a window`, .7, p.id, 'bad'); this.say(`${w.name} saw you break in`, 'bad'); } if (!p.weapon && Math.random() < .5) { p.hp = Math.max(.1, (p.hp ?? 1) - .04); if (!w) this.say('You cut your hand on the glass', 'bad'); } }
    const heavy = this.load() > this.room() * .8 ? 1.3 : 1, fit = p.age > 60 ? 1.3 : 1; p.sneak = 0; p.wind = clamp((p.wind ?? 1) - (q.low ? .035 : q.n === 'fence' ? .10 : .06) * heavy); this.halt(); this.auto = 0; p.path = null;
    this.leap = { q, t: 0, dur: q.dur * heavy * fit * (run ? .85 : 1), x: p.x, y: p.y, f: p.f, a: Math.atan2(q.dy, q.dx) * 57.2958, run }; ob.sound?.(q.n === 'fence' || q.car ? 'thud' : 'take', p, .25, 1); if (ob.started) ob.noise(p, q.low ? 3 : q.car ? 8 : 5); this.list = [];
  },
  breakWin(o) { const ob = this.S.ob; o.broken = 1; o.board = 0; this.S.nav.wb.add(ob.key(o)); ob.glass = 1; const q = ob.side(o, false); (ob.shards ??= []).push([q.x, q.y]); if (ob.shards.length > 60) ob.shards.shift(); ob.sound('glass', { x: o.x, y: o.y, f: o.f }, .8, 2.2); ob.noise(this.p, 14); this.feel('hit'); },
  /* one step of being on the way over */
  leaping(p, s) {
    const L = this.leap, q = L.q; L.t += s; const u = clamp(L.t / L.dur), hi = q.win || q.own, up = q.low ? .22 : .36, dn = q.low ? .78 : q.drop ? .60 : .74; /* reach it, get up, cross, come down */
    const near = q.low ? .12 : .20, bx = q.ex - q.dx * (near + (q.wide || 0)), by = q.ey - q.dy * (near + (q.wide || 0)), lerp = (a, b, k) => a + (b - a) * k; let x, y; if (u < up) { const k = ease(u / up); x = lerp(L.x, bx, k); y = lerp(L.y, by, k); } else { const k = (u - up) / (1 - up); x = lerp(bx, q.x, k); y = lerp(by, q.y, k); } p.x = x; p.y = y;
    const z0 = L.f * FH, z1 = q.f * FH, top = z0 + Math.max(.1, q.h - (q.low ? .30 : hi ? .22 : .28)); p.z = u < up ? lerp(z0, top, ease(clamp((u / up - (q.low ? 0 : .3)) / (q.low ? 1 : .7)))) : u < dn ? top : lerp(top, z1, q.drop ? clamp((u - dn) / (1 - dn)) ** 2 : ease((u - dn) / (1 - dn)));
    if (u > (up + dn) / 2 && p.f !== q.f) p.f = q.f; p.state = 'act'; p.act = { k: 'me', on: 'Climbing' }; p.anim = q.low ? 'vault' : 'climb'; p.fr = Math.round(u * 100) / 100; p.doing = 'Climbing'; p.left = 1e6; p.face = (L.a + 360) % 360; p.lead = 0; if (u >= 1) this.landed(p);
  },
  landed(p) {
    const L = this.leap, q = L.q; this.leap = null; p.x = q.x; p.y = q.y; p.f = q.f; p.z = p.f * FH; p.fr = 0; this.hd = p.face; this.wt = this.t; if (L.run) { this.sp = p.v * 2.4; this.vx = q.dx * this.sp; this.vy = q.dy * this.sp; } else this.halt(); this.idle(); this.S.ob.tally?.(p, 'climbs'); if (q.drop) { p.hp = Math.max(.08, (p.hp ?? 1) - .14); p.wind = clamp((p.wind ?? 1) - .1); this.S.ob.sound('thud', p, .6, 1.4); this.S.ob.noise(p, 9); this.feel('grab'); this.say('A hard landing, but you are out', 'bad'); } this.scan();
  },
  /* grabbed or knocked half way: end up on whichever side is nearer */
  unleap(p) { const L = this.leap; if (!L) return; this.leap = null; const over = L.t / L.dur > .5; p.x = over ? L.q.x : L.x; p.y = over ? L.q.y : L.y; p.f = over ? L.q.f : L.f; p.z = p.f * FH; p.fr = 0; this.halt(); }
};
