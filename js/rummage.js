// Your bag and everything you can open: searching furniture, taking things out, putting things in, and what each thing does when you use it.
import { ARMS, arm } from './arms.js'; import { kind } from './vehicles.js'; import { ITEMS, CATS, WHAT, weight, isArm, move, pack } from './items.js';
const hyp = Math.hypot, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), cap = s => s[0].toUpperCase() + s.slice(1), HOLDS = 60, low = s => s[0].toLowerCase() + s.slice(1);
const many = (k, n) => n > 1 ? `${ITEMS[k].n} x${n}` : ITEMS[k].n;
export const Rummage = {
  room() { return 20 + (this.p.sack ? 12 : 0); },
  load() { const v = pack(this.p) && this.p.inv; let n = 0; for (const k in v) n += weight(k) * v[k]; return Math.round(n * 10) / 10; },
  space(k) { return isArm(k) ? 3 + (this.p.weapon?.k ? 0 : 1) - (this.p.spare?.length || 0) : Math.floor((this.room() - this.load() + 1e-6) / weight(k)); },
  fits(c) { return Math.max(0, this.space(WHAT[c])); },
  give(c, n, k = WHAT[c]) { n = Math.max(0, Math.min(Math.floor(n), this.space(k))); if (n) move(this.p.inv, k, n); return n; },
  /* whose is it, and what would it take? */
  terms(b) {
    const p = this.p, S = this.S, ob = S.ob, c = ob.crisis; if (b.car !== undefined) { const q = S.traffic.own[b.car]; if (q?.lock && q.home !== p.home && !this.hasKey(b.car)) return { k: 'steal', no: 'Locked' }; } if (['body', 'floor', 'crate'].includes(b.kind) || b.pl === undefined || b.pl < 0) return { k: 'free' }; const P = S.w.places[b.pl], hi = S.w.homes.findIndex(h => h.place === b.pl); if (hi === p.home) return { k: 'mine' }; const live = hi >= 0 && S.P.some(q => q !== p && q.home === hi && !q.off?.dead && !q.off?.left), job = p.job?.w === P.kind;
    if (b.kind === 'car') return { k: live || c < 2 ? 'steal' : 'free' }; if (live) return { k: job ? 'free' : 'steal' }; if (P.kind === 'home' || P.kind === 'farm') return { k: c >= 2 ? 'free' : 'steal' };
    if (P.kind === 'stores') { if (c < 3 && S.open('stores', P.id)) return { k: 'buy' }; return c >= 2 ? { k: 'loot' } : { k: 'shut', no: 'Closed. Opens at about 7' }; } if (job || c >= 3 || c >= 2 && !S.P.some(q => q.job?.w === P.kind && !q.off && S.at(q) === b.pl)) return { k: 'free' }; return { k: 'steal' };
  },
  price(k) { return isArm(k) ? 5 : ITEMS[k].c === 'meds' || ['torch', 'coat', 'sack'].includes(k) ? 2 : 1; },
  /* things you can open from here */
  boxes() { const p = this.p, S = this.S, L = S.ob.around(p); for (const b of L) b.terms = this.terms(b); return L; },
  scanBoxes(add, D, blade) {
    const p = this.p, ob = this.S.ob, seen = new Set(); let n = 0; for (const b of this.boxes()) { if (seen.has(b.n) || n > 3) continue; seen.add(b.n); n++; const q = ob.boxes[b.id], was = q?.o, body = b.kind === 'body', c = ob.crisis, T = b.terms; if (body && c < 1) continue; const L = was || body || b.kind === 'floor' ? ob.inside(b) : null, items = L?.reduce((a, e) => a + (e[0].startsWith('r:') ? 1 : e[1]), 0);
      add('box' + b.id, b.kind === 'floor' ? 'Look through the things on the floor' : T.k === 'buy' ? `Shop from the ${low(b.n).replace(/^shop /, '')}` : `${was ? 'Open' : 'Search'} the ${b.n}`, () => this.look(b), { v: (body ? 1.7 : b.kind === 'floor' ? 2 : was ? (items ? 1.5 : .4) : T.k === 'mine' ? 2.1 : T.k === 'steal' ? 1.1 : 2.9) , d: b.d, s: was ? items ? `${items} thing${items > 1 ? 's' : ''} inside` : 'empty' : T.k === 'steal' ? 'not yours' : T.k === 'buy' ? `${this.budget()} left to spend today` : undefined, ...(T.no ? { no: T.no } : {}) }); }
  },
  holds(b) { const c = b.car !== undefined && this.S.traffic.own[b.car]; return c ? kind(c).boot : HOLDS; },
  look(b) {
    const S = this.S, ob = S.ob, q = ob.boxOf(b), go = () => { if (b.pl >= 0) ob.restock(b.pl); q.o = 1; if (b.kind === 'body') { const B = ob.bodies.find(o => o.key === b.id); if (B) S.remember(this.p, `Went through ${B.name}'s pockets`, .3, B.who); } this.open_(b); }; if (q.o || b.terms?.k === 'mine' && b.kind !== 'garden') return go();
    this.job(b.kind === 'body' ? 'Going through their pockets' : `Searching the ${b.n}`, b.terms?.k === 'buy' ? 1 : { car: 2.6, garden: 2.6, stock: 3, files: 3, treat: 2.6 }[b.kind] || 1.9, 'scavenge', go, { face: hyp(b.x - this.p.x, b.y - this.p.y) > .25 ? this.p.look(b) : undefined });
  },
  open_(b) { this.box = b ? b.id : null; this.S.ob.sound('take', this.p, .2); this.window?.(); },
  /* the box being looked in now, or the next thing within reach */
  current() { const L = this.boxes().filter(b => b.kind !== 'body' || this.S.ob.crisis >= 1); return { L, b: L.find(b => b.id === this.box) || null }; },
  charge(b, k, n) { // may this be taken? Returns how many, or a reason
    const T = b.terms || this.terms(b), P = b.pl >= 0 ? this.S.w.places[b.pl] : null, c = this.S.ob.crisis; if (T.no) return T.no; if (P?.kind === 'police' && isArm(k) && this.p.job?.w !== 'police' && c < 3) return 'The armoury is locked'; if (P?.kind === 'pub' && isArm(k) && ARMS[k.slice(2)].gun && this.p.job?.w !== 'pub' && c < 2) return 'The landlord is keeping an eye on that'; if (T.k === 'buy') { const m = Math.floor(this.budget() / this.price(k)); return m < 1 ? `Costs ${this.price(k)}. You have ${this.budget()} left to spend today` : Math.min(n, m); } return n;
  },
  take(b, k, n = 1, quiet) {
    const p = this.p, S = this.S, ob = S.ob, T = b.terms || this.terms(b), P = b.pl >= 0 ? S.w.places[b.pl] : null, m = this.charge(b, k, n); if (typeof m === 'string') { if (!quiet) this.say(m, 'bad'); return 0; } n = Math.min(m, this.space(k)); if (n < 1) { if (!quiet) this.say(isArm(k) ? 'Your hands and bag are full. Put a weapon away first' : 'No room in your bag', 'bad'); return 0; }
    const r = ob.out(b, k, isArm(k) ? 1 : n); if (!r.n) return 0; if (isArm(k)) { const a = k.slice(2), g = ARMS[a].gun, am = g ? r.t ? r.t.ammo ?? (ob.crisis >= 3 ? Math.max(3, Math.round(ARMS[a].mag * (.45 + Math.random() * .5))) : ARMS[a].mag) : 0 : undefined; this.got(a, am); if (g && r.t && T.k !== 'steal') ob.say(`${p.name} took ${ARMS[a].n} from ${r.t.n.replace(/^(An?|The) /, q => q.toLowerCase())}`, 0, p.id); } else move(p.inv, k, r.n); this.feed(); ob.sound('take', p, .3);
    if (T.k === 'buy') p.cash_ -= this.price(k) * r.n; if (T.k === 'loot') ob.once('loot', `${p.name} broke into ${P.name} for food. The looting has started`, p.id); if (T.k === 'steal' && this.theft !== b.id) { this.theft = b.id; this.steal(ITEMS[k].c === 'food' ? 'food' : isArm(k) ? ARMS[k.slice(2)].n : low(ITEMS[k].n), P?.kind === 'home' && b.kind === 'car' ? `a car at ${P.name}` : P?.name || 'somebody'); } if (b.kind === 'floor') ob.sweepFloor(); return r.n;
  },
  takeAll(b) { let n = 0; for (const [k, m] of this.S.ob.inside(b)) for (let i = 0; i < (isArm(k) ? m : 1); i++) n += this.take(b, k, m, 1); this.say(n ? `Took ${n} thing${n > 1 ? 's' : ''}` : b.terms?.no || (this.S.ob.inside(b).length ? this.why_(b) : 'Nothing in there'), n ? 'good' : ''); return n; },
  why_(b) { const [k] = this.S.ob.inside(b)[0], m = this.charge(b, k, 1); return typeof m === 'string' ? m : 'No room in your bag'; },
  put(b, k, n = 1) {
    const p = this.p, ob = this.S.ob; if (b && b.kind === 'body') b = null; if (isArm(k)) { const a = k.slice(2), held = p.weapon?.k === a; if (!held && !p.spare.includes(a)) return 0; const am = ARMS[a].gun ? held ? p.weapon.ammo : p.ammo_?.[a] ?? 0 : 0; if (!b && !p.f) { this.dropArm(held ? -1 : p.spare.indexOf(a)); return 1; } if (held) { p.weapon = null; if (p.spare.length) { const [x, ...r] = p.spare; this.wield(x, r); } } else p.spare.splice(p.spare.indexOf(a), 1); if (p.ammo_) delete p.ammo_[a]; const to = b ? (k, n) => ob.in_(b, k, n) : (k, n) => ob.lay_(p, k, n); to(k, 1); if (am > 0) to('r:' + a, am); return 1; }
    n = Math.min(n, p.inv[k] || 0); if (n < 1) return 0; if (b) { const room = Math.floor((this.holds(b) - ob.room_(b)) / weight(k)); if (room < 1) { this.say(`The ${b.n} is full`, 'bad'); return 0; } n = Math.min(n, room); } if (k === 'plank' && !b && !p.f) ob.spill(p.x + Math.cos(p.face / 57.3) * .7, p.y + Math.sin(p.face / 57.3) * .7, n); else if (b) ob.in_(b, k, n); else ob.lay_(p, k, n); move(p.inv, k, -n); if (k === 'torch' && !p.inv.torch) p.lit = 0; ob.sound('take', p, .25); return n;
  },
  putAll(b) { const p = this.p; let n = 0; for (const [k, m] of Object.entries(p.inv)) if (ITEMS[k].c) n += this.put(b, k, m); this.say(n ? `Put away ${n} thing${n > 1 ? 's' : ''}` : 'Nothing to put away', n ? 'good' : ''); },
  /* loose rounds go into the gun they fit */
  feed() { const p = this.p; for (const g of ['pistol', 'shotgun', 'rifle']) { const n = p.inv['r:' + g]; if (!n) continue; if (p.weapon?.k === g) p.weapon.ammo += n; else if (p.spare?.includes(g)) (p.ammo_ ??= {})[g] = (p.ammo_[g] ?? 0) + n; else continue; delete p.inv['r:' + g]; if (p.weapon?.k === g) (p.ammo_ ??= {})[g] = p.weapon.ammo; } },
  /* what is in the bag, for the window */
  carried() { const O = Object.keys(ITEMS); return Object.entries(this.p.inv).filter(e => e[1] > 0).sort((a, b) => O.indexOf(a[0]) - O.indexOf(b[0])); },
  about(k) {
    const I = ITEMS[k], q = v => v >= .5 ? 'filling' : v >= .35 ? 'a decent meal' : 'a snack'; if (I.arm) { const w = ARMS[I.arm]; return w.gun ? 'Loud' : w.d > .5 ? 'Heavy. Slow and hard' : w.d > .36 ? 'A solid blow' : 'Quick, but light'; } if (I.d) return I.d; if (I.c === 'food') return cap(q(I.h)) + (I.t ? ', and a little to drink' : ''); if (I.c === 'water') return I.s ? 'Takes the edge off' : I.h ? 'Drink, and some food in it' : 'Something to drink'; if (I.c === 'meds') return k === 'kit' ? 'Closes a bad wound' : 'Closes a small wound'; return 'For boarding up and building';
  },
  verb(k) { const I = ITEMS[k], p = this.p; if (k === 'torch') return p.lit ? 'Switch off' : 'Switch on'; if (k === 'sack' && p.sack || k === 'coat' && (p.coat ?? .5) >= 1) return ''; return I.use || { food: 'Eat', water: 'Drink', meds: 'Use' }[I.c] || ''; },
  /* the best thing in the bag for the job: eat what goes off first, dress a small cut with a bandage */
  best(c) { const p = this.p, L = Object.keys(ITEMS).filter(k => ITEMS[k].c === c && p.inv[k] > 0); if (c === 'meds') return (p.hp ?? 1) < .7 || !p.inv.band ? L.at(-1) : 'band'; return L[0]; },
  use(k) {
    const p = this.p, N = p.needs; if (p.held > 0 || p.off || this.lying) return; if (CATS.includes(k)) { const c = k; k = this.best(c); if (!k) return this.say(`No ${{ food: 'food', water: 'water', meds: 'medicine', wood: 'planks' }[c]} in your bag`); } const I = ITEMS[k], S = this.S, eat = () => { if (!(p.inv[k] > 0)) return false; move(p.inv, k, -1); return true; }; if (!(p.inv[k] > 0)) return;
    if (I.c === 'wood') { this.put(null, k, p.inv[k]); return this.say('Planks put down'); } if (I.c === 'food') { if (N.hunger < .12) return this.say('Not hungry'); return this.job('Eating', 2.4, 'snack', () => { if (!eat()) return; N.hunger = clamp(N.hunger - I.h); N.thirst = clamp(N.thirst - (I.t || .02)); }); } if (I.c === 'water') { if (N.thirst < .12 && !I.s) return this.say('Not thirsty'); return this.job('Drinking', 1.4, 'drink', () => { if (!eat()) return; N.thirst = clamp(N.thirst - I.t); if (I.h) N.hunger = clamp(N.hunger - I.h); if (I.s) { N.stress = clamp(N.stress - I.s); N.fear = clamp((N.fear || 0) - I.s); } }); }
    if (I.c === 'meds') { if ((p.hp ?? 1) > .97 && !p.hurt) return this.say('Not hurt'); return this.job('Dressing the wound', 3.5, 'treat', () => { if (!eat()) return; p.hp = Math.min(1, (p.hp ?? 1) + I.heal + (p.past === 'nurse' ? .18 : 0) + .025 * S.ob.lv(p, 'aid')); p.tended = S.min; if (p.hurt) { p.hurt.sev -= k === 'kit' ? .55 : .35; if (p.hurt.sev <= 0) p.hurt = null; } this.say(p.inf ? 'Bandaged. It will not stop the infection' : 'Bandaged', p.inf ? 'bad' : 'good'); }); }
    if (k === 'pills') return this.job('Taking painkillers', 1.4, 'drink', () => { if (!eat()) return; N.stress = clamp(N.stress - .3); N.fear = clamp((N.fear || 0) - .25); p.hp = Math.min(1, (p.hp ?? 1) + .06); this.say('That takes the edge off', 'good'); }); if (k === 'choc') return this.job('Eating', 1.6, 'snack', () => { if (!eat()) return; N.hunger = clamp(N.hunger - .12); N.stress = clamp(N.stress - .12); });
    if (k === 'book') { if (S.ob.zeds.some(z => z.f === p.f && hyp(z.x - p.x, z.y - p.y) < 12)) return this.say('Not now', 'bad'); N.stress = clamp(N.stress - .22); N.bored = clamp(N.bored - .5); N.fear = clamp((N.fear || 0) - .15); this.wait(30); p.doing = 'Reading'; return; }
    if (k === 'torch') { p.lit = p.lit ? 0 : 1; return this.say(p.lit ? 'Torch on. The dead can see it too' : 'Torch off'); } if (k === 'coat') { if ((p.coat ?? .5) >= 1) return this.say('Your coat is as warm as any'); eat(); p.coat = 1; return this.say('Warm', 'good'); } if (k === 'sack') { if (p.sack) return; eat(); p.sack = 1; return this.say('Room for 12 more things', 'good'); }
  }
};
