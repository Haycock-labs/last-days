// Sharing a car: one drives, the others sit in it.
import { kind } from './vehicles.js';
const hyp = Math.hypot;
/* sharing a car */
export const Ride = {
  scanCo(add) { const S = this.S; for (const h of S.heroes) { const q = h.p; if (h === this || !q || q.off || q.f !== this.p.f) continue; if (q.wheel && Math.abs(q.wheel.s) < 1 && hyp(q.wheel.x - this.p.x, q.wheel.y - this.p.y) < 1.4 + kind(q.wheel).L) add('seat' + q.id, `Get in with ${q.first}`, () => { this.cancel(); this.p.seat_ = h; this.p.ride = 1; this.p.sneak = 0; S.ob.sound('take', this.p, .5); }, { v: 5 }); } },
  /* handing things to another player */
  scanMates(add) {
    const p = this.p; for (const h of this.S.heroes) { const q = h.p; if (h === this || !q || q.off || q.f !== p.f || q.wheel || hyp(q.x - p.x, q.y - p.y) > 1.9) continue; const pass = (c, w) => { const k = this.best(c); if (!k || !(p.inv[k] > 0)) return; if (h.space(k) < 1) return this.say(`${q.first} has no room`, 'bad'); p.inv[k]--; if (!p.inv[k]) delete p.inv[k]; h.give('', 1, k); this.S.ob.sound('take', p, .3); this.say(`You gave ${q.first} ${w}`, 'good'); h.say(`${p.first} gave you ${w}`, 'good'); };
      if (p.bag.food > 0) add('gfood' + q.id, `Give ${q.first} some food`, () => pass('food', 'some food'), { v: 1.2 }); if (p.bag.water > 0) add('gwater' + q.id, `Give ${q.first} a drink`, () => pass('water', 'a drink'), { v: 1.1 }); if ((q.hp ?? 1) < .92 && p.bag.meds > 0) add('gheal' + q.id, `Patch ${q.first} up`, () => this.job(`Patching ${q.first} up`, 3.5, 'treat', () => { if (hyp(q.x - p.x, q.y - p.y) > 2.4 || !(p.bag.meds > 0)) return; p.bag.meds--; q.hp = Math.min(1, (q.hp ?? 1) + .4); this.say(`${q.first} looks better`, 'good'); h.say(`${p.first} patched you up`, 'good'); }, { face: p.look(q) }), { v: 4.6 }); }
  },
  /* true while sitting in somebody else's car */
  riding(p) { const h = p.seat_; if (!h) return false; const c = h.p?.wheel; if (!c) { this.alight(); return false; } p.x = c.x; p.y = c.y; p.f = 0; p.z = 0; p.anim = 'sit'; p.state = 'act'; p.act = { k: 'me', on: 'In the car' }; p.doing = `In the car with ${h.p.first}`; this.list = [{ id: 'out', t: 'Get out', f: () => this.alight(), ...(Math.abs(c.s) > 3 ? { no: 'Wait until it slows down' } : {}) }]; this.pick = 0; return true; },
  alight() { const p = this.p, h = p.seat_, c = h?.car_ || h?.p?.wheel; p.seat_ = null; p.ride = 0; if (c) { const o = this.S.ob.kerb(c, 2); Object.assign(p, { x: o.x, y: o.y, f: 0, z: 0 }); } this.idle(); }
};
