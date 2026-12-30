// Things you make for yourself, and using what is in a car boot or crate close by without carrying it first.
import { ITEMS, move, weight } from './items.js'; import { kind } from './vehicles.js';
const hyp = Math.hypot, REACH = 15, n_ = (n, w) => `${n} ${n === 1 ? w : w + 's'}`;
/* backpacks, smallest first: how much more you can carry with each */
export const PACKS = [null, { k: 'sack', more: 15 }, { k: 'sack2', more: 30 }, { k: 'sack3', more: 50 }], packOf = k => PACKS.findIndex(q => q?.k === k);
/* what goes into each thing. from: the smaller backpack it is made out of */
export const RECIPES = [
  { k: 'sack', need: { cloth: 4, cord: 1 }, t: 7 }, { k: 'sack2', from: 1, need: { cloth: 6, cord: 2 }, t: 10 }, { k: 'sack3', from: 2, need: { cloth: 6, cord: 3, plank: 2 }, t: 13 },
  { k: 'cloth', n: 2, need: { coat: 1 }, t: 3, t_: 'Cut up a warm coat', doing: 'Cutting up a coat' }, { k: 'band', need: { cloth: 2 }, t: 3 }];
const van = c => ['van', 'pickup', 'truck', 'camper', 'ambul', 'bus', 'tractor'].includes(c.kind) ? kind(c).n : 'car';
export const Gear = {
  /* boots and crates near enough to work out of: your own, or ones you can open */
  stores() {
    const p = this.p, S = this.S, ob = S.ob, L = []; if (!p) return L; S.traffic.own.forEach((c, i) => { if (!c || c.gone || c.path || c.wreck || c.drv && c.drv !== p || !(Math.abs(c.x - p.x) < REACH) || !(hyp(c.x - p.x, c.y - p.y) < REACH) || !(c.home === p.home && c.home !== undefined || c.lost && (!c.lock || this.hasKey(i)))) return; const s = c.home !== undefined && S.w.homes[c.home].carSpot, b = { id: s ? 'q' + s.i : 'k' + i, kind: 'car', n: van(c), car: i }; if (!this.lockOn(b)) L.push(b); });
    for (const g of ob.goods || []) if (g.k === 'crate' && hyp(g.x - p.x, g.y - p.y) < REACH && (!ob.inYard(g.x, g.y) || ob.boxes[ob.crateId(g)]?.lock)) { const b = { id: ob.crateId(g), kind: 'crate', n: 'crate' }; if (!this.lockOn(b)) L.push(b); } return L;
  },
  nearby(k) { let n = 0; for (const b of this.stores()) n += this.S.ob.boxes[b.id]?.i[k] || 0; return n; },
  have(k) { return (this.p.inv?.[k] || 0) + this.nearby(k); },
  /* out of your bag first, then out of whatever is close by */
  spend(k, n) { const p = this.p, a = Math.min(n, p.inv[k] || 0); if (a) { move(p.inv, k, -a); n -= a; } if (n > 0) for (const b of this.stores()) { const i = this.S.ob.boxes[b.id]?.i, d = Math.min(n, i?.[k] || 0); if (d) { move(i, k, -d); n -= d; } if (n < 1) break; } return n < 1; },
  woodText() { const n = this.p.bag.wood, L = this.stores().filter(b => this.S.ob.boxes[b.id]?.i.plank > 0), m = this.nearby('plank'); return m ? `${n_(n, 'plank')} in your bag, ${m} ${L.length > 1 ? 'close by' : `in the ${L[0].n}`}` : `${n_(n, 'plank')} in your bag`; },
  /* a heap of planks goes straight into the boot */
  loadUp(q) { const b = this.stores().find(b => b.kind === 'car' && this.bootRoom(b) > 0); if (!b) return; const ob = this.S.ob, n = Math.min(q.wood, this.bootRoom(b)); move(ob.boxOf(b).i, 'plank', n); ob.boxOf(b).o = 1; q.wood -= n; if (q.wood < 1) ob.piles = ob.piles.filter(r => r !== q); ob.redraw = 1; ob.sound('take', this.p, .4); this.say(`${n_(n, 'plank')} in the ${b.n}. ${Math.round(ob.room_(b))} of ${this.holds(b)} full`, 'good'); },
  bootRoom(b) { return Math.floor((this.holds(b) - this.S.ob.room_(b)) / weight('plank')); },
  /* ---- making things */
  recipes() { const p = this.p; return RECIPES.map(q => { const base = q.from ? PACKS[q.from].k : null, L = Object.entries(q.need).map(([k, n]) => ({ k, n, has: this.have(k) })); if (base) L.unshift({ k: base, n: 1, has: (p.sack === q.from ? 1 : 0) + this.have(base) }); const lv = packOf(q.k); return { ...q, L, ok: L.every(o => o.has >= o.n), worn: lv > 0 && (p.sack || 0) === lv, d: lv > 0 ? `Room for ${PACKS[lv].more} more` : ITEMS[q.k].d || this.about(q.k) }; }); },
  make(k) {
    const r = this.recipes().find(q => q.k === k), p = this.p; if (!r || this.busy || p.wheel || p.held > 0) return; if (!r.ok) { const m = r.L.find(o => o.has < o.n); return this.say(`Needs ${m.n} x ${ITEMS[m.k].n.toLowerCase()}. You have ${m.has}`, 'bad'); }
    this.job(r.doing || `Making a ${ITEMS[k].n.toLowerCase()}`, r.t, 'scavenge', () => {
      const q = this.recipes().find(o => o.k === k), lv = packOf(k); if (!q.ok) return this.say('Something you needed has gone', 'bad'); const worn = q.from && p.sack === q.from; for (const o of q.L) if (!(worn && o.k === PACKS[q.from].k)) this.spend(o.k, o.n);
      if (lv > 0 && (p.sack || 0) < lv) { const old = p.sack; p.sack = lv; if (old && !worn) move(p.inv, PACKS[old].k, 1); this.S.ob.tally?.(p, 'made'); this.S.remember(p, `Made a ${ITEMS[k].n.toLowerCase()}`, .5); this.say(`It is on your back. You can carry ${this.room()} now`, 'good'); } else { move(p.inv, k, q.n || 1); this.say(`${ITEMS[k].n}${q.n > 1 ? ` x${q.n}` : ''} in your bag`, 'good'); } this.S.ob.sound('take', p, .3); this.feel('tap');
    });
  }
};
