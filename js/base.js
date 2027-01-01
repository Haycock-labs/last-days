// A proper base: storage that works as one, lights for after dark, vegetable beds and rain barrels, doors and beds that are yours alone, a camp that grows as you build, and people who keep it all going.
import { ITEMS, CATS, count, move, weight, isArm } from './items.js'; import { PIECES, PARTS, key, mid } from './build.js'; import { W } from './world.js'; import { RIVER } from './plans.js'; import { inRoad } from './nav.js';
const hyp = Math.hypot, R = Math.random, DAY = 1440, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), n_ = (n, a, b = a + 's') => `${n} ${n === 1 ? a : b}`;
const MATS = new Set(['plank', 'cloth', 'cord', 'stick', 'stone', 'metal', 'fuel', 'pick']);
/* what has to be kept cold, and what each cupboard at home is for. Crates, car boots and anything not listed take whatever you like */
const COLD = new Set(['milk', 'cheese', 'eggs', 'veg', 'left', 'meat', 'apple']), drink = k => ITEMS[k].c === 'water' && !COLD.has(k), dry = k => ITEMS[k].c === 'food' && !COLD.has(k) || k === 'choc', WEAR = new Set(['cloth', 'coat', 'cord', 'sack', 'sack2', 'sack3']), SMALL = new Set(['book', 'torch', 'pick', 'choc', 'pills']), blade = k => k === 'w:knife' || k === 'w:cleaver';
const cold = k => COLD.has(k) || drink(k), pantry = k => dry(k) || drink(k) || blade(k), med = k => ITEMS[k].c === 'meds' || k === 'pills';
const FIT = { fridge: cold, snack: pantry, cook: pantry, kitchen: pantry, sink: k => drink(k) || ['metal', 'cloth', 'torch'].includes(k), dress: k => WEAR.has(k), groom: k => med(k) || k === 'cloth', read: k => SMALL.has(k), study: k => SMALL.has(k), bed: k => SMALL.has(k), garden: k => isArm(k) || k.startsWith('r:') || MATS.has(k) || k === 'torch' };
export const belongs = (b, k) => { const f = b.g ? KEEP[b.g].ok : FIT[b.kind]; return !f || !!f(k); };
/* where something should go instead, for the message */
export const wrongPlace = (b, k) => `That does not go in the ${b.n}. ${isArm(k) || k.startsWith('r:') ? 'Try a weapon rack or a shed' : COLD.has(k) ? 'It needs a fridge' : dry(k) || drink(k) ? 'Try a food store or a kitchen cupboard' : med(k) ? 'Try a medicine cabinet' : MATS.has(k) ? 'Try a materials rack or a shed' : WEAR.has(k) ? 'Try a wardrobe' : 'Try a desk, a bookcase or a crate'}`;
/* everything that stores things. ok: what may go in. Without it, anything */
export const KEEP = {
  crate: { n: 'crate', holds: 60 }, larder: { n: 'food store', holds: 160, ok: k => dry(k) || drink(k) }, cooler: { n: 'fridge', holds: 80, ok: cold },
  matrack: { n: 'materials rack', holds: 260, ok: k => MATS.has(k) }, armrack: { n: 'weapon rack', holds: 80, ok: k => isArm(k) || k.startsWith('r:') },
  medbox: { n: 'medicine cabinet', holds: 40, ok: k => ITEMS[k].c === 'meds' || k === 'pills' || k === 'cloth' } };
/* how the long list is split up */
export const SORTS = [['', 'All', () => 1], ['food', 'Food and drink', k => dry(k) || cold(k)], ['mat', 'Materials', k => MATS.has(k)], ['arm', 'Weapons', KEEP.armrack.ok], ['med', 'Medical', k => ITEMS[k].c === 'meds' || k === 'pills'], ['etc', 'Other', k => !SORTS.slice(1, 5).some(q => q[2](k))]];
/* lights. full: the most minutes of burning it holds. feed: what keeps it going */
export const LAMPS = { torch: { n: 'torch', z: 1.72, full: 4320, add: 1440, feed: [['cloth', 1], ['stick', 2]] }, drum: { n: 'fire drum', z: .98, full: 5760, add: 1440, feed: [['plank', 1], ['stick', 4]], warm: 1 } };
const SPR = { bed: g => 'ybed_' + (g.r || 0), home: g => 'yhome_' + (g.r || 0), tower: () => 'tower_0', bench: g => 'workbench_' + (g.r || 0), crate: () => 'ycrate_0', larder: g => 'shelf_' + (g.r || 0), matrack: () => 'rack_0', armrack: () => 'tools_1', medbox: () => 'cabinet_0', cooler: g => 'fridge_' + (g.r || 0), desk: g => 'desk_' + (g.r || 0), torch: () => 'torch_0', drum: () => 'drum_0', butt: () => 'butts_0', plot: () => 'plot_0' };
export const picOf = g => (SPR[g.k] || SPR.crate)(g);
/* a post for the torch, cut out of a taller one */
export const baseArt = s => { if (!s.pole_0 || s.torch_0) return; const [p, x, y, w, h, ax, ay, b0, b1] = s.pole_0, tall = 132, half = 9; s.torch_0 = [p, x + ax - half, y + ay - tall, half * 2, tall + 5, half, tall, b0, b0 + (b1 - b0) * tall / ay]; };
export const RIPE = 6 * DAY, grown = (q, now) => clamp((now - q.t) / RIPE);
const SOFT = /lawn|rough|meadow|dirt|plough|stubble/;
export const Base = {
  isBox(g) { return !!KEEP[g.k]; },
  /* the same box wherever it is asked for */
  boxFor(g, pl) { return { id: this.crateId(g), kind: 'crate', g: g.k, n: KEEP[g.k].n, x: g.x, y: g.y, f: 0, ...(pl === undefined ? {} : { pl }) }; },
  /* ---- where things may go */
  whyThing(o, p) {
    const w = this.S.w, T = PIECES[o.k], i = Math.floor(o.y) * W + Math.floor(o.x), r = T.r || .45; if (o.x < 3 || o.y < 8 || o.x > W - 4 || o.y > w.nh / 2 - 9) return 'Too close to the edge'; if (inRoad(o.x, o.y)) return 'Not in the road'; if (w.roomAt[0][i] >= 0) return 'Outdoors only'; if (this.theirs(w.placeAt[i], p)) return 'That is somebody else\'s garden'; if (o.y > RIVER[0] - .5 && o.y < RIVER[1] + .5) return 'Not in the river';
    if (o.k === 'butt' && this.slabAt(o)) return 'Out in the open, where the rain falls'; if (T.fire && this.slabAt(o)) return 'Not on a wooden floor'; for (const a of [-r, r]) for (const b of [-r, r]) if (!this.S.nav.free(w.cell(o.x + a * .8, o.y + b * .8, 0))) return 'No room there'; if (this.goods.some(g => hyp(g.x - o.x, g.y - o.y) < r + (PIECES[g.k]?.r || .45) * .9) || this.plots?.some(q => Math.abs(q.x - o.x) < 1.1 + r && Math.abs(q.y - o.y) < .7 + r) || this.fires.some(f => hyp(f.x - o.x, f.y - o.y) < r + .5)) return 'Something is there already'; return null;
  },
  whyPlot(o, p) {
    const w = this.S.w, S = this.S; if (this.plots.filter(q => q.h === p.home).length >= 24) return 'That is as many beds as you can look after'; for (const a of [-.95, 0, .95]) for (const b of [-.6, .6]) { const x = o.x + a, y = o.y + b, i = Math.floor(y) * W + Math.floor(x); if (x < 3 || y < 8 || x > W - 4 || y > w.nh / 2 - 9) return 'Too close to the edge'; if (w.roomAt[0][i] >= 0) return 'Outdoors only'; if (!SOFT.test(w.A.g[w.tile[i]] || '')) return 'Needs grass or soil'; if (!S.nav.free(w.cell(x, y, 0))) return 'No room there'; if (this.theirs(w.placeAt[i], p)) return 'That is somebody else\'s garden'; }
    if (this.slabs.some(s => o.x > s.x - 1 && o.x < s.x + 3 && o.y > s.y - .7 && o.y < s.y + 2.7)) return 'Not on a wooden floor'; return this.plots.some(q => Math.abs(q.x - o.x) < 2.15 && Math.abs(q.y - o.y) < 1.4) || this.goods.some(g => Math.abs(g.x - o.x) < 1.2 && Math.abs(g.y - o.y) < .9) || this.graves.some(q => hyp(q.x - o.x, q.y - o.y) < 1.4) ? 'Something is there already' : null;
  },
  putThing(g, p) {
    if (g.k === 'plot') { this.plots.push({ x: g.x, y: g.y, h: p.home, t: Math.floor(this.S.min) }); this.once('plant', `${p.name} has planted the first vegetables`, p.id); } else this.goods.push({ k: g.k, x: g.x, y: g.y, ...(g.r ? { r: 1 } : {}), ...(LAMPS[g.k] ? { t: LAMPS[g.k].add, on: 1 } : {}), ...(g.k === 'butt' ? { w: 4 } : {}) }); this.redraw = 1; this.yardGrow(); return null;
  },
  /* ---- a camp reaches as far as what you have built, a piece at a time */
  spread(x, y) { const L = [...this.slabs.map(s => [s.x + 1, s.y + 1]), ...this.works.map(o => [mid(o).x, mid(o).y]), ...this.goods.map(g => [g.x, g.y]), ...(this.plots || []).map(q => [q.x, q.y])].map(([a, b]) => Math.max(Math.abs(a - x), Math.abs(b - y))).sort((a, b) => a - b); let r = 9; for (const d of L) { if (d > r + 4) break; r = Math.max(r, d + 2); } return Math.min(24, Math.ceil(r)); },
  yardGrow() {
    const Y = this.yard; if (!Y || this.S.remote) return; const r = this.spread(Y.x, Y.y), was = Y.r || 9; if (r <= was) return; const ids = new Set(this.goods.filter(g => this.isBox(g) && this.inYard(g.x, g.y)).map(g => this.crateId(g))), H = this.S.homes[this.S.w.homes.findIndex(h => h.yard)]; Y.r = r; this.makeYard(Y.x, Y.y, Y.n, 1); this.S.nav.fields.clear();
    /* what was in a box that is now inside the camp joins the camp's stores */
    for (const g of this.goods) if (this.isBox(g) && this.inYard(g.x, g.y)) { const id = this.crateId(g), q = this.boxes[id]; if (!ids.has(id) && q && !q.lock) for (const c of CATS) H[c] = (H[c] || 0) + count(q.i, c); } for (const h of this.S.heroes) if (h.p && this.S.w.homes[h.p.home]?.yard) h.say(`Your camp is bigger now: about ${r * 2} metres across`, 'good');
  },
  /* ---- lights */
  burning(g) { return !!LAMPS[g.k] && !!g.on && g.t > 0 && !this.S.clim.light; },
  lamps() { return (this.goods || []).filter(g => this.burning(g)); },
  feedLamp(g) { const L = LAMPS[g.k]; g.t = Math.min(L.full, (g.t || 0) + L.add); g.on = 1; this.redraw = 1; },
  baseMinute(m) {
    const S = this.S; if (!this.goods) return; const L = this.lamps(); this.lampT_ = (this.lampT_ || 0) + m; if (this.lampT_ >= 20) { for (const g of L) g.t = Math.max(0, g.t - Math.round(this.lampT_)); this.lampT_ = 0; }
    for (const p of S.P) { p.glow = 0; if (L.length && !p.off && !p.f && L.some(g => hyp(g.x - p.x, g.y - p.y) < 6.5)) { p.glow = 1; p.needs.fear = clamp((p.needs.fear || 0) - .0025 * m); p.needs.stress = clamp(p.needs.stress - .0006 * m); } }
    const hr = Math.floor(S.min / 60); if (hr === this.bh_) return; this.bh_ = hr; for (const g of this.goods) if (g.k === 'butt') { g.w = Math.min(60, +((g.w || 0) + (S.rain ? 4 : S.clim.snow > .2 ? .6 : .2)).toFixed(1)); if (this.inYard(g.x, g.y)) { const H = S.homes[S.w.homes.findIndex(h => h.yard)], need = Math.ceil(H.n * 4 - (H.water || 0)); if (need > 0 && g.w >= 1) { const d = Math.min(need, Math.floor(g.w), 6); g.w = +(g.w - d).toFixed(1); H.water = (H.water || 0) + d; } } }
    if (S.rain) for (const q of this.plots || []) if (S.min - (q.w ?? -1e9) > 18 * 60) this.waterPlot(q);
  },
  /* ---- vegetables. Water once a day, or rain, and they are ready in under four days instead of six */
  thirsty(q) { return !q.dead && grown(q, this.S.min) < 1 && this.S.min - (q.w ?? -1e9) > 18 * 60; },
  waterPlot(q) { q.w = Math.floor(this.S.min); q.t -= .65 * DAY; },
  /* ---- a door only you can use */
  mayPass(p, d) { return d.lk === undefined || d.lk === p.id || !!p.pass?.[d.lk] && (this.S.remote || p.pass[d.lk] === this.S.P[d.lk]?.code); },
  /* which side is the room? Anybody left inside can always walk out */
  lockDoor(o, id) {
    const w = this.S.w, h = o.ax === 'h', v = this.at_(o); this.edge_(o, 9); const side = s => this.flood(h ? w.cell(o.x + .3, o.y + s * .25, 0) : w.cell(o.x + s * .25, o.y + .3, 0), 1500).size, a = side(-1), b = side(1); this.edge_(o, v); o.in = a < 1500 && a <= b ? -1 : b < 1500 ? 1 : 0; o.lk = id; o.open = 0; this.S.nav.lk.set('0' + key(o), o); this.remap(); this.detour(o); for (const q of this.S.P) if (q.roll && !q.hero) q.roll = null;
  },
  unlockDoor(o) { delete o.lk; delete o.in; this.S.nav.lk.delete('0' + key(o)); this.remap(); },
  within(p, o) { return o.in && Math.sign(o.ax === 'h' ? p.y - o.y : p.x - o.x) === o.in; },
  /* ---- what your people do about all this when you ask them to */
  baseOptions(p, add, night) {
    const S = this.S, g = this.groupOf(p), r = p.role_; if (!g || !S.P[g.lead]?.hero || p.age < 16 || night || !['grow', 'wood', 'mend'].includes(r) || (p.needs.fear || 0) > .75 || !S.clim.light || S.clim.blizzard || !this.mayGo(p)) return; const h = S.w.homes[p.home], H = S.homes[p.home], [cx, cy] = h.yard ? [this.yard.x, this.yard.y] : h.gate, reach = (h.yard ? this.yard.r || 9 : 14) + 6, free = k => !S.P.some(q => q !== p && !q.off && q.act?.at === k);
    if (r === 'grow') {
      const L = this.plots.filter(q => q.h === p.home), at = (q, k, min, doing, on) => S.go(p, S.pseudo(q.x + (R() - .5), q.y + .95, 270), { k, gx: q.x, gy: q.y, at: 'p' + q.x + ',' + q.y, use: 1, min, doing, on }), ok = q => free('p' + q.x + ',' + q.y); const ripe = L.find(q => !q.dead && grown(q, S.min) >= 1 && ok(q)); if (ripe) add(2, () => at(ripe, 'harvest', 14, 'Going to pick the vegetables', 'Picking vegetables')); const dry = L.filter(q => this.thirsty(q) && ok(q)).sort((a, b) => hyp(a.x - p.x, a.y - p.y) - hyp(b.x - p.x, b.y - p.y))[0]; if (dry) add(1.75, () => at(dry, 'wplot', 8, 'Going to water the vegetables', 'Watering the vegetables'));
      const hands = this.members(g).filter(q => q.role_ === 'grow').length; if (S.clim.t > 4 && S.clim.snow < .05 && L.length < Math.min(24, hands * 4)) add(1.5, () => { const q = this.ground(cx, cy, reach, 1.3); return q ? S.go(p, S.pseudo(q[0] + 1.2, q[1], 180), { k: 'dig', gx: q[0], gy: q[1], use: 1, min: 50, doing: 'Going to dig a vegetable bed', on: 'Digging a vegetable bed' }) : false; });
    }
    if (r === 'wood' && (H.wood || 0) < 80) add(1.7, () => { const t = S.w.trees.filter(t => !t[5] && hyp(t[0] - cx, t[1] - cy) < 60 && free('t' + t[0]) && !(pl => pl >= 0 && pl !== h.place && this.theirs(pl, p))(S.nav.place(t[0], t[1]))).sort((a, b) => hyp(a[0] - p.x, a[1] - p.y) - hyp(b[0] - p.x, b[1] - p.y))[0]; return t ? S.go(p, S.pseudo(t[0] + .8, t[1] + .5, 210), { k: 'chop', tx: t[0], ty: t[1], at: 't' + t[0], use: 1, min: 40, doing: 'Going to cut wood', on: 'Cutting down a tree' }) : false; });
    if (r === 'mend') {
      const near = (x, y) => hyp(x - cx, y - cy) < reach + 8, lamp = this.goods.find(q => LAMPS[q.k] && (q.t || 0) < 600 && near(q.x, q.y) && free('l' + q.x + ',' + q.y)); if (lamp && (H.wood || 0) > 0) add(1.75, () => S.go(p, S.pseudo(lamp.x + .6, lamp.y + .4, 210), { k: 'refuel', at: 'l' + lamp.x + ',' + lamp.y, use: 1, min: 5, doing: 'Going to see to the lights', on: 'Filling the lights' })); const o = this.works.filter(o => o.hp < o.max * .85 && near(o.x, o.y) && free('w' + key(o))).sort((a, b) => a.hp / a.max - b.hp / b.max)[0];
      if (o && (H.wood || 0) > 0) add(1.8, () => { const c = mid(o), s = Math.sign(o.ax === 'h' ? cy - c.y : cx - c.x) || 1; return S.go(p, S.pseudo(c.x + (o.ax === 'h' ? 0 : s * .6), c.y + (o.ax === 'h' ? s * .6 : 0), o.ax === 'h' ? s > 0 ? 270 : 90 : s > 0 ? 180 : 0), { k: 'mendw', at: 'w' + key(o), use: 1, min: 14, doing: `Going to mend the ${PARTS[o.k].n}`, on: `Mending the ${PARTS[o.k].n}` }); });
    }
  },
  baseDone(p, a) {
    const S = this.S, H = S.homes[p.home]; if (a.k === 'wplot') { const q = this.plots.find(q => q.x === a.gx && q.y === a.gy); if (q && this.thirsty(q)) this.waterPlot(q); } else if (a.k === 'chop' && a.tx !== undefined) { const t = S.w.trees.find(t => t[0] === a.tx && t[1] === a.ty && !t[5]); if (!t || hyp(t[0] - p.x, t[1] - p.y) > 4) return; const n = this.fell(t, p); H.wood = (H.wood || 0) + n; S.remember(p, `Cut ${n} planks for the camp`, .35, undefined, 'good'); p.next = [() => { const s = this.spotIn(p, ['relax']) || S.find(p, S.homePlace(p), ['relax', 'meal']); return s ? S.go(p, s, { k: 'unpack', min: 3, doing: 'Carrying timber home', on: 'Stacking the timber' }) : false; }]; }
    else if (a.k === 'refuel') { const g = this.goods.find(q => 'l' + q.x + ',' + q.y === a.at); if (g && H.wood > 0) { H.wood--; this.feedLamp(g); } } else if (a.k === 'mendw') { const o = this.works.find(q => 'w' + key(q) === a.at); if (o && H.wood > 0) { H.wood--; for (const q of this.works) if (q.id === o.id) q.hp = q.max; } }
  }
};
/* ---- in the player's hands */
export const Keeper = {
  /* what is missing to build this, or nothing */
  lacks(k) { const T = PIECES[k]; if (this.wood < T.wood) return `Needs ${T.wood} planks. You have ${this.wood}`; for (const q in T.also || {}) if (this.have(q) < T.also[q]) return `Also needs ${T.also[q]} x ${ITEMS[q].n.toLowerCase()}. You have ${this.have(q)}`; return null; },
  payFor(k) { const T = PIECES[k]; this.wood -= T.wood; for (const q in T.also || {}) this.spend(q, T.also[q]); },
  /* everything you have stored close to a supply desk: the rest of your house or camp, and whatever you have built nearby */
  linked(d) {
    const S = this.S, ob = S.ob, p = this.p, L = [], seen = new Set(), add = q => { if (seen.has(q.id) || this.lockOn(q)) return; seen.add(q.id); const t = q.terms = this.terms(q); if (!t.no && ['mine', 'free'].includes(t.k)) L.push(q); }, hp = S.homePlace(p), h = S.w.homes[p.home], yard = h.yard;
    if (yard ? ob.inYard(d.x, d.y) : S.nav.place(d.x, d.y) === hp || hyp(h.gate[0] - d.x, h.gate[1] - d.y) < 22) for (const q of ob.furniture(hp)) if (q.kind !== 'car') add({ ...q }); for (const g of ob.goods) if (ob.isBox(g) && hyp(g.x - d.x, g.y - d.y) < (yard ? 34 : 22)) add(ob.boxFor(g, yard && ob.inYard(g.x, g.y) ? hp : undefined)); return L;
  },
  deskBy() { const p = this.p; return p.f ? null : (this.S.ob.goods || []).find(g => g.k === 'desk' && hyp(g.x - p.x, g.y - p.y) < 2) || null; },
  /* the desk: take anything out of any of it. Putting away is done by hand, at the right place */
  hub() { const d = this.deskBy(); return d ? { id: 'all', kind: 'hub', n: 'supply desk', of: this.linked(d), f: 0, x: d.x, y: d.y, terms: { k: 'mine' } } : null; },
  peek(b) { const ob = this.S.ob; if (!b.of) return ob.inside(b); const M = {}; for (const q of b.of) for (const [k, n] of ob.inside(q)) M[k] = (M[k] || 0) + n; const O = Object.keys(ITEMS); return Object.entries(M).sort((a, c) => O.indexOf(a[0]) - O.indexOf(c[0])); },
  filled_(b) { const ob = this.S.ob; return b.of ? b.of.reduce((a, q) => a + ob.room_(q), 0) : ob.room_(b); },
  takeHub(b, k, n, quiet) { let got = 0; for (const q of b.of) { const has = this.S.ob.inside(q).find(e => e[0] === k)?.[1] || 0; if (!has) continue; const m = this.take(q, k, Math.min(n - got, has), quiet); got += m; if (!m || got >= n) break; } return got; },
  scanBase(add, near) {
    const p = this.p, S = this.S, ob = S.ob; let q = null, bd = 1.75; for (const o of ob.plots || []) { const d = near(o); if (d < bd) { bd = d; q = o; } }
    if (q) {
      const g = grown(q, S.min), mine = q.h === p.home || !ob.lived(q.h), face = { face: p.look(q) }; if (q.dead) add('plot', 'Dig it over and plant again', () => this.job('Planting vegetables', 6, 'dig', () => { Object.assign(q, { t: Math.floor(S.min), dead: 0, h: p.home }); delete q.dead; delete q.w; this.say('Planted again', 'good'); }, face), { v: 2.3, d: bd, s: 'The frost killed these' });
      else if (g >= 1) add('plot', 'Pick the vegetables', () => this.job('Picking vegetables', 5, 'harvest', () => { if (grown(q, S.min) < 1 || !ob.plots.includes(q)) return; const n = 9 + Math.floor(R() * 7); q.t = Math.floor(S.min); delete q.w; const k = this.give('', n, 'veg'); if (n > k) ob.lay_(p, 'veg', n - k); ob.sound('take', p, .3); this.did('pick'); S.remember(p, 'Brought in a crop', .5, undefined, 'good'); if (!mine) this.steal('vegetables', 'a garden'); this.say(k < n ? `${k} vegetables in your bag, ${n - k} left on the ground` : `${n} vegetables in your bag`, 'good'); }, face), { v: 2.6, d: bd, s: mine ? 'Ready to eat' : 'not yours' });
      else { const left = Math.max(1, Math.ceil((RIPE - (S.min - q.t)) / DAY)), butt = ob.goods.find(o => o.k === 'butt' && (o.w || 0) >= 1 && hyp(o.x - q.x, o.y - q.y) < 15), dry = ob.thirsty(q); add('plot', dry ? 'Water the vegetables' : 'Vegetable bed', () => this.job('Watering the vegetables', 3, 'wplot', () => { if (!ob.thirsty(q)) return; const w = ob.goods.includes(butt) && butt.w >= 1; if (w) butt.w = +(butt.w - 1).toFixed(1); else if (this.p.bag.water > 0) this.p.bag.water--; else return; ob.waterPlot(q); ob.gain(p, 'craft', 1); this.did('water'); this.say('Watered. They grow faster when you do this every day', 'good'); }, face), { v: dry ? 2 : .25, d: bd, s: `${Math.round(g * 100)}% grown. About ${n_(left, 'day')} to go${dry ? '' : ', and watered today'}`, ...(!dry ? { no: 'Watered already today' } : butt || p.bag.water > 0 ? {} : { no: 'You need water. Build rain barrels close by, or bring a bottle' }) }); }
      if (mine && near(q) < 1.3) add('plotx', 'Dig up the vegetable bed', () => this.job('Digging it up', 3, 'dig', () => { ob.plots = ob.plots.filter(o => o !== q); this.took('wood', this.give('wood', 1)); }, face), { v: .12, d: bd });
    }
    for (const g of ob.goods) {
      const d = near(g), L = LAMPS[g.k], id = g.x + ',' + g.y; if (L && d < 1.5) { const f = L.feed.find(([k, n]) => this.have(k) >= n), full = (g.t || 0) > L.full - 300; add('feed' + id, `Top up the ${L.n}`, () => this.job('Seeing to the light', 1.6, 'refuel', () => { const f = L.feed.find(([k, n]) => this.have(k) >= n); if (!f) return; this.spend(...f); ob.feedLamp(g); this.say(`Enough for about ${n_(Math.max(1, Math.round(g.t / 600)), 'night')}`, 'good'); }), { v: (g.t || 0) < 300 ? 2.2 : .7, d, s: (g.t || 0) > 0 ? `enough for about ${n_(Math.max(1, Math.round(g.t / 600)), 'night')}` : 'burnt out', ...(full ? { no: 'It will not hold any more' } : f ? {} : { no: `Needs ${L.feed.map(([k, n]) => `${n} ${ITEMS[k].n.toLowerCase()}`).join(' or ')}` }) }); if (g.t > 0) add('lamp' + id, g.on ? `Put the ${L.n} out` : `Light the ${L.n}`, () => { g.on = g.on ? 0 : 1; ob.redraw = 1; this.say(g.on ? 'It will burn whenever it is dark' : 'Out'); }, { v: g.on ? .3 : 1.8, d, s: g.on ? 'burns whenever it is dark' : undefined }); }
      if (g.k === 'desk' && d < 2) add('desk', 'Open the supply desk', () => { if (!S.remote && S.w.homes[p.home].yard) ob.restock(S.homePlace(p)); this.open_({ id: 'all' }); this.did('desk'); }, { v: 2.15, d, s: 'take things out of any of your storage' });
      if (g.k === 'butt' && d < 2) { const n = Math.min(Math.floor(g.w || 0), this.fits('water'), 12); add('butt' + id, 'Fill bottles from the rain barrels', () => this.job('Filling bottles', 2.5, 'drink', () => { const n = this.give('water', Math.min(Math.floor(g.w || 0), 12)); g.w = +(g.w - n).toFixed(1); this.took('water', n); }), { v: 1.8, d, s: `${n_(Math.floor(g.w || 0), 'bottle')} of 60`, ...(n < 1 ? { no: g.w >= 1 ? 'Your bag is full' : 'Empty. Rain fills them' } : {}) }); }
      if (g.k === 'bed' && d < 1.5 && (g.own === undefined || g.own === p.id)) add('ownbed', g.own === p.id ? 'Let anybody use this bed' : 'Keep this bed for yourself', () => { if (g.own === p.id) delete g.own; else { g.own = p.id; for (const q of S.P) if (q !== p && q.roll && hyp(q.roll.x - g.x, q.roll.y - g.y) < .8) { q.roll = null; if (q.act?.k === 'sleep' && hyp(q.x - g.x, q.y - g.y) < 1.2) ob.interrupt(q); } } this.say(g.own === p.id ? 'Yours. Nobody else will sleep in it' : 'Anybody can sleep here now', 'good'); }, { v: .4, d });
    }
    { let o = null, bd = 1.15; for (const q of ob.works) if (PARTS[q.k].door) { const d = near(mid(q)); if (d < bd) { bd = d; o = q; } } if (o) { const id = 'd:' + key(o), n = PARTS[o.k].n; if (o.lk === undefined) add('dlock', `Lock the ${n} with your code`, () => { if (!p.code) return this.padui?.({ id, n, set: 1 }); this.shutDoor(id); }, { v: .8, d: bd, s: 'then only you can open it' }); else if (ob.mayPass(p, o)) add('dlock', `Take the lock off the ${n}`, () => { ob.unlockDoor(o); ob.sound('unlock', p, .5); this.say(`The ${n} is not locked any more`); }, { v: .5, d: bd, s: o.lk === p.id ? 'only your code opens it' : 'you know the code' }); else add('dpad', `Enter the code for the ${n}`, () => this.padui?.({ id, n }), { v: 2.4, d: bd, s: 'Locked' }); } }
  },
  doorOf_(id) { const k = id.slice(2), o = this.S.ob.works.find(q => key(q) === k); return o && PARTS[o.k].door && hyp(mid(o).x - this.p.x, mid(o).y - this.p.y) < 2.5 ? o : null; },
  shutDoor(id) { const o = this.doorOf_(id), ob = this.S.ob; if (!o || o.lk !== undefined || !this.p.code) return; ob.lockDoor(o, this.p.id); this.did('lock'); ob.sound('unlock', this.p, .5); this.say(`Locked. Only your code opens the ${PARTS[o.k].n}${o.in ? '. Anybody still inside can walk out' : ''}`, 'good'); },
  tryDoor(id, c) { const o = this.doorOf_(id), S = this.S, p = this.p; if (!o || o.lk === undefined) return; if ((o.wait || 0) > S.min) return this.say('Too many wrong codes. Try again later', 'bad'); if (S.P[o.lk]?.code === c) { o.bad_ = 0; (p.pass ??= {})[o.lk] = c; S.ob.sound('unlock', p, .5); return this.say('It opens for you now', 'good'); } o.bad_ = (o.bad_ || 0) + 1; if (o.bad_ > 2) { o.bad_ = 0; o.wait = S.min + 60; } S.ob.sound('tick', p, .5); this.say('Wrong code', 'bad'); },
  setJob(id, k) { const q = this.S.P[id], ob = this.S.ob; if (!q || q.grp !== this.p.grp || ob.groupOf(this.p)?.lead !== this.p.id) return; ob.tell_(q, k); this.did('job'); }
};
