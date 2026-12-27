// Stream mode: chat votes on what happens next. A vote only sets something off; what people and the dead do about it is up to them.
import { PRESETS } from './rules.js';
const R = Math.random, hyp = Math.hypot, pickR = L => L[Math.floor(R() * L.length)], shuffle = L => { for (let i = L.length; i-- > 1;) { const j = Math.floor(R() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };
const up = (S, a = 18) => S.P.filter(p => !p.off && p.age >= a), about = S => { const L = up(S), p = L.length ? pickR(L) : null, g = p ? (p.f || S.w.roomAt[0][Math.floor(p.y) * S.w.nw / 2 + Math.floor(p.x)] >= 0 ? S.w.homes[p.home].gate : [p.x, p.y]) : [60, 60]; return [g[0] + (R() - .5) * 14, g[1] + (R() - .5) * 14]; };
const act = (S, k, x, y) => S.ob.act(k, x, y), drop = k => S => { for (let i = 0; i < 8; i++) { const [x, y] = about(S); if (act(S, k, x, y).ok) { const d = S.ob.drops.at(-1); return { at: [d.x, d.y], secs: 17 }; } } return null; };
/* k: help, harm or odd. ok: whether it makes sense right now. run: does it, and says where to look */
export const EVENTS = [
  { id: 'start', n: 'Let it begin', s: 'The first person gets bitten', k: 'harm', first: 1, ok: S => !S.ob.started, run: S => { S.ob.on = true; S.ob.at = S.min; if (!S.ob.started) S.ob.begin(); const p = S.P.find(p => p.inf && !p.off); return p ? { b: p, secs: 24 } : {}; } },
  { id: 'herd', n: 'Send a herd', s: 'They come down the road together', k: 'harm', ok: S => S.ob.started && S.ob.zeds.length < 34, run: S => { const n = S.ob.zeds.length; S.ob.arrive(8 + Math.floor(R() * 7), 1); const z = S.ob.zeds[n]; return { at: [z.x + (z.pass > 100 ? 7 : -7), z.y], secs: 14 }; } },
  { id: 'few', n: 'Three more dead', s: 'Wandering in from outside', k: 'harm', ok: S => S.ob.started && S.ob.zeds.length < 45, run: S => { const n = S.ob.zeds.length; S.ob.arrive(3); return { b: S.ob.zeds[n], secs: 12 }; } },
  { id: 'alarm', n: 'Set off a car alarm', s: 'It draws the dead', k: 'harm', ok: S => S.ob.started && S.ob.zeds.length > 0 && !S.ob.alarm, run: S => { const L = shuffle(S.traffic.own.filter(c => !c.gone && !c.path && !c.wreck && !c.drv && c.x)), Z = S.ob.zeds.filter(z => !z.f), near = L.find(c => Z.some(z => hyp(z.x - c.x, z.y - c.y) < 60)) || L[0]; return near && act(S, 'alarm', near.x, near.y).ok ? { at: [near.x, near.y], secs: 14 } : null; } },
  { id: 'power', n: 'Cut the power', s: 'Every light goes out', k: 'harm', ok: S => S.ob.power && S.ob.crisis >= 1, run: S => { S.ob.power = false; S.ob.powerAt = null; S.ob.once('power', 'The power has gone off') || S.ob.say('The power has gone off', 1); return { wide: 1, secs: 9 }; } },
  { id: 'bell', n: 'Ring the school bell', s: 'Every dead thing in town hears it', k: 'harm', ok: S => S.ob.started && S.ob.zeds.length > 4, run: S => { act(S, 'bell'); return { at: [112, 72], secs: 13 }; } },
  { id: 'food', n: 'Drop food', s: 'About 40 meals, by parachute', k: 'help', ok: S => (S.ob.drops || []).filter(d => d.air > 0).length < 2, run: drop('food') },
  { id: 'meds', n: 'Drop medicine', s: 'Six medical packs', k: 'help', ok: S => S.ob.crisis >= 1 && (S.ob.drops || []).filter(d => d.air > 0).length < 2, run: drop('meds') },
  { id: 'arms', n: 'Drop weapons', s: 'For whoever gets there first', k: 'help', ok: S => S.ob.crisis >= 1 && (S.ob.drops || []).filter(d => d.air > 0).length < 2, run: drop('arms') },
  { id: 'more', n: 'Send survivors', s: 'New people walk in', k: 'help', ok: S => S.ob.crisis >= 3 && S.clim.light, run: S => { S.ob.outside ??= { Thornley: 20, Kirkfield: 18 }; const M = S.ob.newParty(pickR(['Thornley', 'Kirkfield']), pickR(['family', 'friends', 'pair'])); return M?.length ? { b: S.ob.front(M) || M[0], secs: 14 } : null; } },
  { id: 'radio', n: 'Send a radio message', s: 'Tells people to gather in one place', k: 'help', ok: S => S.ob.crisis >= 2, run: S => { const L = S.w.homes.map((h, i) => i).filter(i => S.w.homes[i].camp && !S.w.homes[i].yard && S.w.homes[i].gate[0] < 130 || S.w.homes[i].camp && S.w.homes[i].gate[0] > 400), i = pickR(L), g = S.w.homes[i].gate; S.ob.rally(i); return { at: g, secs: 12 }; } },
  { id: 'flare', n: 'Fire a flare', s: 'Everyone sees it. So do the dead', k: 'odd', ok: S => S.ob.crisis >= 2, run: S => { for (let i = 0; i < 6; i++) { const [x, y] = about(S); if (act(S, 'flare', x, y).ok) { const f = S.ob.flares.at(-1); return { at: [f.x, f.y], secs: 14 }; } } return null; } },
  { id: 'fog', n: 'Bring in fog', s: 'Nobody can see far', k: 'odd', ok: (S, o) => S.clim.kind !== 'fog' && !o.sky, run: (S, o) => { o.weather('fog'); return { wide: 1, secs: 9 }; } },
  { id: 'rain', n: 'Bring in heavy rain', s: 'Harder to see, and colder', k: 'odd', ok: (S, o) => S.clim.kind !== 'rain' && !o.sky, run: (S, o) => { o.weather('rain'); return { wide: 1, secs: 9 }; } },
  { id: 'rest', n: 'Leave them alone', s: 'Nothing happens', k: 'odd', ok: S => S.ob.started, run: () => ({}) }
];
/* people chat might want to watch: whoever has the most going on, and never a child */
export function faces(S) { const v = p => (p.foe ? 5 : 0) + (p.inf ? 6 : 0) + (S.ob.groupOf(p)?.lead === p.id ? 4 : 0) + Math.min(5, p.kills || 0) + (p.kids.some(c => S.P[c] && !S.P[c].off) ? 1.5 : 0) + (p.needs.grief || 0) * 3 + R() * 4; return up(S).filter(p => p.act?.k !== 'toilet' && p.act?.k !== 'sleep').sort((a, b) => v(b) - v(a)).slice(0, 3).map(p => ({ id: 'p' + p.id, n: p.name, s: `${p.age}. ${p.inf && !p.inf.hide ? 'Bitten' : S.ob.groupOf(p)?.lead === p.id ? `Leads ${S.ob.groupOf(p).n}` : p.kills ? `Has put down ${p.kills}` : p.doing}`, run: () => p.off ? {} : { b: p, secs: 40, stay: 1 } })); }
export const worlds = () => [['Normal', 'A fair fight'], ['Nightmare', 'Runners. Few towns last a week'], ['Slow burn', 'A week before it starts'], ['Dog eat dog', 'Selfish people, little food'], ['Hard winter', 'Snow from day one']].sort(() => R() - .5).slice(0, 3).map(([n, s]) => ({ id: n, n, s, world: { ...PRESETS.find(p => p[0] === n)[2] } }));
/* what somebody meant: a number first, or the choice's own name. Anything else is just chat */
export function meant(text, opts) { const t = String(text || '').normalize('NFKC').toLowerCase().trim().slice(0, 120), m = /^[!#(]?\s*(?:vote|option)?\s*([1-9])(?![0-9])/.exec(t); if (m) return +m[1] <= opts.length ? +m[1] - 1 : -1; const w = t.replace(/[^a-z ]/g, '').trim(); return w.length > 2 ? opts.findIndex(o => { const n = o.n.toLowerCase(); return n === w || o.id === w || o.id[0] === 'p' && +o.id.slice(1) >= 0 && n.split(' ')[0] === w; }) : -1; }
export class Show {
  constructor(o) { Object.assign(this, { on: false, phase: 'off', t: 0, opts: [], votes: new Map(), ask: '', won: -1, n: 0, last: [], every: 60, len: 35 }, o); } // o: sim(), look(what), weather(k), world(rules), over(), sky
  start(every) { Object.assign(this, { on: true, every, phase: 'wait', t: 9, n: 0, last: [], won: -1, ended: 0 }); this.votes.clear(); }
  stop() { this.on = false; this.phase = 'off'; this.votes.clear(); }
  /* three choices that make sense now, with something kind and something cruel among them when there is */
  choices() {
    const S = this.sim(), L = EVENTS.filter(e => { try { return e.ok(S, this); } catch { return false; } }), old = this.last, fresh = L.filter(e => !old.includes(e.id)), from = k => shuffle((fresh.length > 4 ? fresh : L).filter(e => e.k === k)), out = []; const first = L.find(e => e.first); if (first) out.push(first); for (const k of shuffle(['harm', 'help', 'odd'])) { const e = from(k).find(e => !out.includes(e)); if (e && out.length < 3 && !(first && k === 'harm')) out.push(e); } for (const e of shuffle(L.slice())) if (out.length < 3 && !out.includes(e)) out.push(e); return shuffle(out);
  }
  open(kind) {
    const S = this.sim(); this.n++; if (kind === 'world') { this.opts = worlds(); this.ask = 'What kind of town next?'; } else { const F = kind === 'who' || !kind && this.n % 3 === 0 ? faces(S) : []; if (F.length === 3) { this.opts = F; this.ask = 'Who should we follow?'; } else { this.opts = this.choices(); this.ask = 'What happens next?'; } } this.kind = kind; this.votes.clear(); this.won = -1; this.phase = 'vote'; this.t = this.len; if (this.opts.length < 2) { this.phase = 'wait'; this.t = 20; }
  }
  /* one vote each; voting again moves it */
  vote(who, text) { if (this.phase !== 'vote') return -1; const i = typeof text === 'number' ? text : meant(text, this.opts); if (i < 0 || i >= this.opts.length) return -1; if (this.votes.size > 2e5 && !this.votes.has(who)) return -1; this.votes.set(who, i); return i; }
  tally() { const c = this.opts.map(() => 0); for (const i of this.votes.values()) c[i]++; return c; }
  close() {
    const c = this.tally(), top = Math.max(0, ...c); this.phase = 'said'; this.t = 7; this.count = c; if (!top) { this.won = -1; if (this.kind === 'world') this.won = 0; } else this.won = pickR(c.map((v, i) => v === top ? i : -1).filter(i => i >= 0)); this.tie = top > 0 && c.filter(v => v === top).length > 1; const o = this.opts[this.won]; if (!o) return;
    this.last = [...this.last.slice(-3), o.id]; if (o.world) { this.next = o.world; return; } let r = null; try { r = o.run(this.sim(), this); } catch (e) { console.error(e); } if (!r) { this.failed = 1; return; } this.failed = 0; if (r.b || r.at || r.wide) this.look(r);
  }
  finished() { const S = this.sim(), n = S.ob.count(); return S.ob.started && (!n.alive || !S.P.some(p => !p.off && p.age > 15)); }
  update(dt) {
    if (!this.on) return; this.t -= dt; if (this.phase !== 'end' && this.phase !== 'vote' && this.kind !== 'world' && this.finished()) { this.phase = 'end'; this.t = 14; this.over?.(); return; } if (this.t > 0) return;
    if (this.phase === 'wait') this.open(); else if (this.phase === 'vote') this.close(); else if (this.phase === 'said') { this.phase = 'wait'; this.t = Math.max(5, this.every - this.len - 7); if (this.next) { const w = this.next; this.next = null; this.kind = null; this.t = 14; this.world(w); } } else if (this.phase === 'end') this.open('world');
  }
}
/* ---- the line to the helper that reads the live chat. It only ever sends who (as a code) and what they typed */
export const PORT = 8317;
export class Chat {
  constructor(o) { Object.assign(this, { on: false, state: 'off', note: '', seen: 0 }, o); } // o: say(who, text), changed()
  open() { if (this.on) return; this.on = true; this.dial(); }
  dial() {
    if (!this.on) return; const home = location.port === String(PORT) && /^(127\.0\.0\.1|localhost)$/.test(location.hostname); let w; try { w = this.w = new WebSocket(`ws://${home ? location.host : '127.0.0.1:' + PORT}/chat`); } catch (e) { return this.set('none', ''); }
    if (this.state === 'off') this.set('none', ''); w.onmessage = e => { if (typeof e.data !== 'string' || e.data.length > 2000) return; let m; try { m = JSON.parse(e.data); } catch { return; } if (m?.t === 'state') { this.fake = m.p === 1; this.set(['live', 'waiting', 'trouble'].includes(m.s) ? m.s : 'waiting', String(m.m || '').slice(0, 160)); } else if (m?.t === 'chat' && typeof m.u === 'string' && typeof m.m === 'string') { this.seen++; this.say(m.u.slice(0, 40), m.m); } }; w.onclose = () => { if (this.w !== w) return; this.w = null; if (!this.on) return; this.set('none', ''); this.again = setTimeout(() => this.dial(), 4000); }; w.onerror = () => { };
  }
  set(s, note) { if (s === this.state && note === this.note) return; this.state = s; this.note = note; this.changed?.(); }
  close() { this.on = false; clearTimeout(this.again); const w = this.w; this.w = null; try { w?.close(); } catch { } this.set('off', ''); }
}
