// What happens at the places outside town: who is dead inside them, the weapons there, the petrol pumps and the church bell.
import { W } from './world.js'; import { STORE, OUTK, OUT } from './outposts.js'; import { HB, HX, RIVER, ALDER } from './plans.js'; import { populate } from './people.js'; import { temper } from './rules.js';
const R = Math.random, hyp = Math.hypot, BELL = { x: 277.6, y: 99, f: 0 }, PUMPS = [[234.6, 20.5], [239.4, 20.5]];
/* cars left in the car parks: kind, colour, x, y, heading, petrol */
const LEFT = [['hatch', 3, 247, 17.8, 0, .1], ['estate', 4, 275.4, 74, 270, .35], ['saloon', 7, 283.2, 74, 90, .22], ['hatch', 1, 303.6, 74, 270, .5], ['saloon', 2, 219, 76.2, 0, .3], ['hatch', 5, 239, 76.2, 0, .16], ['estate', 0, 304, 15, 0, .28], ['saloon', 6, 306.4, 91.2, 0, .4]];
/* a town saved before these places existed: the player's camp was numbered straight after the town's own buildings, so move it up */
export function widen(d, base, P) {
  const k = OUTK.length, up = v => v >= base ? v + k : v; if (!d || d.far || (d.homes?.length || 0) <= base) return; d.homes.splice(base, 0, ...Array(k).fill(null)); for (const p of P) { p.home = up(p.home); if (p.roll) p.roll.h = up(p.roll.h); if (p.bed !== undefined && p.bed < 0) p.bed = -1; }
  const L = d.ob?.live; if (L) { for (const g of L.groups || []) g.base = up(g.base); const q = {}; for (const i in L.srch || {}) q[up(+i)] = L.srch[i]; L.srch = q; }
}
/* a town saved before Harrowby was built. Its homes go in after the old camps, its cars after the town's own, and everything that pointed past either moves up */
export function raise(d, S) {
  const w = S.w, L = w.homes.filter(h => h?.site), k = L.length + w.places.filter(p => p.side === 2 && !['cafe', 'park', 'home'].includes(p.kind)).length, up = v => v >= HB.base ? v + k : v, P = S.P, ob = d.ob || {}; d.hb = 1; d.homes.splice(HB.base, 0, ...Array(k).fill(null));
  for (const p of P) { p.home = up(p.home); if (p.home0 !== undefined) p.home0 = up(p.home0); if (p.roll) p.roll.h = up(p.roll.h); } const G = ob.live; if (G) { for (const g of G.groups || []) g.base = up(g.base); const q = {}; for (const i in G.srch || {}) q[up(+i)] = G.srch[i]; G.srch = q; }
  const nc = L.filter(h => h.car !== undefined).length, c0 = w.cars.length - nc, ci = i => +i >= c0 ? +i + nc : +i, keys = o => { if (!o || typeof o !== 'object') return; for (const q of Object.keys(o)) { const m = /^k:(\d+)$/.exec(q); if (m && +m[1] >= c0 && typeof o[q] === 'number') { const v = o[q]; delete o[q]; o['k;' + ci(m[1])] = v; } else if (typeof o[q] === 'object') keys(o[q]); } for (const q of Object.keys(o)) if (q.startsWith('k;')) { o['k:' + q.slice(2)] = o[q]; delete o[q]; } };
  for (const q of ob.cars || []) { q.i = ci(q.i); if (q.x > HX && q.y < RIVER[0] - 2 && !(q.y > ALDER && q.y < ALDER + 6)) { q.x = 376 + (q.i % 4) * 5; q.y = 48; } } if (ob.keyed) { const o = {}; for (const i in ob.keyed) o[ci(i)] = ob.keyed[i]; ob.keyed = o; } if (ob.boxes) { const o = {}; for (const b in ob.boxes) { const m = /^k(\d+)$/.exec(b); o[m ? 'k' + ci(m[1]) : b] = ob.boxes[b]; } ob.boxes = o; } keys(ob.boxes); for (const p of P) { keys(p.inv); if (p.hero_) keys(p.hero_); }
  for (const b of [...P, ...(ob.zeds || [])]) if (!b.f && b.x > HX && b.y < RIVER[0] - 2 && !(b.y > ALDER && b.y < ALDER + 6)) { b.y = ALDER + 3; b.spot = null; }
  const n0 = P.length, late = (ob.crisis || 0) >= 2; if (!late) { populate(w, S.r, P, true); const N = []; for (let i = n0; i < P.length; i++) { const p = P[i]; p.needs.tired = .3; const b = w.spots[p.bed] || w.places[w.homes[p.home].place].spots.find(s => s.kind === 'relax'); p.x = b.ax; p.y = b.ay; p.f = b.f; P[i] = S.person(p); N.push(P[i]); } temper(N, S.rv); }
  for (const h of L) { const n = P.filter(p => p.home === h.id).length; d.homes[h.id] = { food: Math.round((late ? 3 + R() * 6 : Math.max(2, n) * (2 + R() * 5)) * S.rv.food), meal: 0, n }; } S.fell_ = late;
}
export const Far = {
  farLoad() {
    const S = this.S, T = S.traffic; for (const z of this.zeds || []) if (z.pass > 100) z.pass = W - 1.5; if (!this.stash) this.stock_(); if (!this.far) { this.far = { cans: 40 };
      for (const [kind, col, x, y, h, fuel] of LEFT) { const c = { kind, col, x, y, h, own: 1, s: 0, path: null, px: x, py: y, side: 1, lost: 1, gone: false, fuel }; T.own.push(c); this.carFill(c, T.own.length - 1); c.hp = .6 + R() * .4; c.glass = 1; this.parkUp(c); }
      const g = S.rv.guns, at = k => S.w.places.findIndex(p => p.kind === k), add = (k, n, kinds, items, o = {}) => this.stash.push({ at: at(k), n, kinds, items, ...o }), guns = (...L) => L.flatMap(k => Array(g).fill(k));
      add('army', 'The armoury at the army camp', ['files'], [...guns('rifle', 'rifle', 'shotgun', 'pistol'), 'baton', 'knife'], { who: 'army', guns: 1 }); add('diy', "The tool aisle at Barlow's DIY", ['stock'], ['hammer', 'hammer', 'axe', 'axe', 'crowbar', 'sledge', 'spade', 'fork']); add('scrap', "The bench at Barker's Scrapyard", ['stock', 'break', 'files'], ['wrench', 'crowbar', 'sledge', 'wrench']); add('services', 'Under the till at Harrowby Services', ['till', 'server', 'stock'], ['bat']); this.stash.push({ at: -1, x: 240, y: 142.6, f: 0, n: 'The crate by the crashed helicopter', items: [...guns('rifle', 'pistol'), 'knife'], guns: 1, army: 1 }); }
    this.fleetLoad(); if (this.far.hb) return; this.far.hb = 1; const g = S.rv.guns, w = S.w, put = (k, n, kinds, items, o = {}) => this.stash.push({ at: w.places.findIndex(p => p.kind === k && p.side === 2), n, kinds, items, ...o }), G = (...L) => L.flatMap(k => Array(g).fill(k));
    put('police', 'The gun safe at Harrowby Police House', ['files'], [...G('pistol', 'shotgun'), 'baton'], { who: 'police', guns: 1 }); put('stores', 'The hardware shelf at Harrowby Market', ['goods'], ['hammer', 'axe', 'crowbar', 'spade'], { wood: 8 }); put('school', 'The PE cupboard at Harrowby School', ['files', 'office', 'reception'], ['bat', 'bat']); put('cafe', 'The kitchen at The Copper Kettle', ['kitchen'], ['cleaver', 'knife']);
    if (S.fell_ && S.rv.herds) { S.fell_ = 0; let n = 0; for (const pl of w.places) { if (pl.side !== 2 || pl.kind === 'park') continue; const sp = pl.spots.filter(s => !s.bad && !s.out && w.roomAt[s.f][Math.floor(s.ay) * W + Math.floor(s.ax)] >= 0 && !s.f); for (let k = R() < .7 ? 1 + Math.floor(R() * 2) : 0; k-- && sp.length;) { const s = sp[Math.floor(R() * sp.length)], z = this.stranger(s.ax, s.ay); z.nest = 1; z.doing = 'Standing in the dark'; z.wait = 5; n++; } } }
  },
  farSave() { return { far: this.far, fleet: this.fleet, keyed: this.keyed }; },
  /* these places were hit too. Nobody was left to say so */
  farHour() {
    const S = this.S, w = S.w; if (!this.far || this.far.fell || this.crisis < 2) return; this.far.fell = 1; if (!S.rv.herds) return; let n = 0;
    for (const o of OUT) { const i = w.places.findIndex(p => p.kind === o.k), pl = w.places[i]; if (S.P.some(q => !q.off && S.nav.place(q.x, q.y) === i || !q.off && w.homes[q.home].place === i)) continue; const m = Math.round(STORE[o.k].dead * (.5 + .5 * Math.min(2, S.rv.herds)) * (.75 + R() * .5)), sp = pl.spots.filter(s => !s.f && !s.bad && !s.out && w.roomAt[0][Math.floor(s.ay) * W + Math.floor(s.ax)] >= 0).sort(() => R() - .5), used = []; for (const s of sp) { if (used.length >= m) break; if (used.some(u => hyp(u.ax - s.ax, u.ay - s.ay) < .8)) continue; used.push(s); const z = this.stranger(s.ax, s.ay); z.nest = 1; z.doing = 'Standing in the dark'; z.wait = 5; if (o.k === 'army') { z.name = 'A soldier'; z.pal = { ...z.pal, top: '#4d5338', jacket: '#414630', bottom: '#454a34', shoes: '#1d1c19' }; z.hp += .5; } n++; } }
    if (n) this.say('Nobody is answering at the cottage hospital, the army camp or the services out on the Harrowby Road', 1);
  },
  toll(p) { this.sound('toll', { ...BELL, y: 101.4 }, 1, 9); this.noise({ ...BELL, y: 101.4, loud: 1 }, 170); if (!(this.far.rung > this.S.min - 90)) { this.far.rung = this.S.min; this.say(`${p.name} rang the bell at St Oswin's. It can be heard in town`, 1, p.id); } }
};
export const FarHero = {
  scanFar(add) {
    const p = this.p, S = this.S, ob = S.ob, F = ob.far; if (p.f || p.x < 212 || !F) return;
    if (hyp(p.x - 281.2, p.y - 99) < 2.2 && S.w.roomAt[0][Math.floor(p.y) * W + Math.floor(p.x)] >= 0) add('bell', 'Ring the church bell', () => this.job('Ringing the bell', 6, 'use', () => ob.toll(p), { noise: 0 }), { v: 1.2, s: 'every one of the dead for half a mile will come' });
    if (PUMPS.some(q => hyp(q[0] - p.x, q[1] - p.y) < 2.1)) {
      const dry = F.cans <= 0, no = dry ? { no: 'The tanks are empty' } : {}, k = ob.power ? 1 : 3, c = S.traffic.own.find(c => !c.gone && !c.path && !c.drv && !c.wreck && (c.lost || c.home !== undefined) && hyp(c.x - p.x, c.y - p.y) < 4.6); if (c) { ob.carFill(c, S.traffic.own.indexOf(c)); if (c.fuel < .97) add('pumpcar', 'Fill the tank', () => this.job(ob.power ? 'Filling the tank' : 'Working the pump by hand', 5 * k, 'use', () => { const n = Math.min(F.cans, Math.ceil((1 - c.fuel) / .3)); F.cans -= n; c.fuel = Math.min(1, c.fuel + n * .3); c.used = 1; this.say(`${Math.round(c.fuel * 100)}% full`, 'good'); }, { noise: 6 * k }), { v: 3.2, s: `${Math.round(c.fuel * 100)}% now${ob.power ? '' : '. No power, so it is slow'}`, ...no }); }
      add('pumpcan', 'Fill a can with petrol', () => this.job('Filling a can', 3 * k, 'use', () => { F.cans--; this.give('', 1, 'fuel'); this.say('One can of petrol in your bag', 'good'); }, { noise: 5 * k }), { v: 1.9, ...(this.space('fuel') < 1 ? { no: 'Your bag is full' } : no) });
    }
  }
};
/* passing cars that pull in for petrol */
export const forecourt = L => [[222, L], [229, 23.6], [232, 22.2], [237, 22.1]], away = (L, end) => [[242, 22.4], [249, L], [end, L]];
