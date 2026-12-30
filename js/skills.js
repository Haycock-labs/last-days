// What somebody you play gets better at, and what they are trying to do. Skills only grow by doing the thing, and every level changes a
// number the game already uses. Aims are measured from the real state of the town; nothing is handed out for reaching one.
import { siteOf } from './plans.js';
const hyp = Math.hypot, DAY = 1440;
/* d(level): what it does at that level */
export const SKILLS = {
  fight: { n: 'Fighting', d: l => `Blows land more often (+${Math.round(l * 2.2)}%)`, how: 'Hit the dead' },
  shoot: { n: 'Shooting', d: l => `Shots stray ${Math.round(l * 4.5)}% less`, how: 'Hit what you shoot at' },
  build: { n: 'Building', d: l => `${Math.round(l * 8)}% quicker, and saves 1 plank in ${Math.round(20 / l)}`, how: 'Build, board up, chop trees' },
  craft: { n: 'Crafting', d: l => `Makes things ${Math.round(l * 6)}% quicker, and something is left over ${Math.round(l * 5)}% of the time`, how: 'Make things' },
  lock: { n: 'Lock picking', d: l => `Locks forgive you ${Math.round(l * 6)}% more`, how: 'Open locked cars' },
  aid: { n: 'First aid', d: l => `Dressings heal ${Math.round(l * 2.5)}% more health, ${Math.round(l * 10)}% quicker`, how: 'Dress wounds' },
  drive: { n: 'Driving', d: l => `Tyres hold ${Math.round(l * 2)}% better, knocks do ${Math.round(l * 5)}% less damage`, how: 'Drive' },
  sneak: { n: 'Keeping low', d: l => `The dead notice you from ${Math.round(l * 5)}% less far when you keep low`, how: 'Get past the dead without being seen' },
  fit: { n: 'Fitness', d: l => `${Math.round(l * 5)}% more stamina`, how: 'Run' }
};
export const need = l => 2 * l * (l + 1), TOP = 10;
export const levelOf = x => { let l = 0; while (l < TOP && x >= need(l + 1)) l++; return l; };
const START = { joiner: { build: 3, craft: 2 }, mechanic: { craft: 2, lock: 3, drive: 2 }, nurse: { aid: 4 }, police: { shoot: 3, fight: 2, drive: 1 } }, GIFTS = { sharp: { shoot: 1 }, handy: { build: 1, craft: 1, lock: 1 } };
/* what somebody can do before you ever play them, from their work and what they have been through */
export function begin(p) {
  if (p.sk) return; const t = (p.job?.t || '').toLowerCase(), w = p.job?.w, k = p.past || (/joiner|builder|carpent/.test(t) ? 'joiner' : /mechanic/.test(t) ? 'mechanic' : /nurse|doctor|gp|paramedic/.test(t) ? 'nurse' : w === 'police' ? 'police' : ''), s = p.sk = {}; for (const id in SKILLS) { let l = START[k]?.[id] || 0; for (const g of p.gifts || []) l += GIFTS[g]?.[id] || 0; s[id] = l ? need(l) : 0; } s.fight = Math.max(s.fight, Math.min(60, (p.kills || 0) * 3)); p.tal ??= {};
}
const n_ = (n, s) => `${n} ${s}${n === 1 ? '' : 's'}`, KIN = ['Partner', 'Son', 'Daughter', 'Mother', 'Father', 'Brother', 'Sister', 'Grandchild', 'Gran', 'Grandad'];
const kin = (S, p) => Object.entries(p.rel).filter(([, r]) => KIN.includes(r.tag)).map(([i]) => S.P[i]).filter(Boolean), gone = q => q.off?.dead || q.off?.left;
/* can: may it be chosen now? at: how far along, out of what. lost: it can no longer happen */
export const AIMS = {
  days: { n: 'Last thirty days', d: 'Stay alive for a month', at: (S, p) => [(S.min - (p.since_ ?? S.min)) / DAY, 30, 'day'] },
  shelter: { n: 'Live in a shelter you built', d: 'Foundations, walls all round, a door and a ceiling, then a home sign', at: (S, p) => { const o = S.ob, L = o.slabs.filter(s => S.w.homes[p.home].yard && o.yard && hyp(s.x + 1 - o.yard.x, s.y + 1 - o.yard.y) < 14), best = Math.max(0, ...L.map(s => { const r = o.roomOf(s); return (r.shut ? 1 : 0) + (r.roofed ? 1 : 0); })), d = L.some(s => o.works.some(w => w.k === 'ldoor' && Math.abs(w.x - s.x - 1) < 2 && Math.abs(w.y - s.y - 1) < 2)); return [Math.min(o.slabs.length, 1) + best + (d ? 1 : 0) + (S.w.homes[p.home].yard ? 1 : 0), 5, '']; } },
  larder: { n: 'Fill the larder', d: 'Twenty meals for everybody who lives with you', at: (S, p) => { const H = S.homes[p.home]; return [H.food, Math.max(1, H.n) * 20, 'meal']; } },
  family: { n: 'Get your family under one roof', d: 'Everybody related to you who is still in town, living with you', can: (S, p) => kin(S, p).some(q => !gone(q) && q.home !== p.home), lost: (S, p) => !kin(S, p).some(q => !gone(q)), at: (S, p) => { const L = kin(S, p).filter(q => !gone(q)); return [L.filter(q => q.home === p.home).length, L.length, '']; } },
  lead: { n: 'Lead eight people', d: 'Ask people to join you, and keep them alive', at: (S, p) => { const g = S.ob.groupOf(p); return [g?.lead === p.id ? S.ob.members(g).length : 0, 8, '']; } },
  clear: { n: 'Clear the streets round home', d: 'None of the dead within 45 metres of home for a whole day', can: S => S.ob.crisis >= 2, at: (S, p, a) => { const g = S.w.homes[p.home].gate; if (S.ob.crisis < 2 || S.ob.zeds.some(z => hyp(z.x - g[0], z.y - g[1]) < 45)) a.t = S.min; else a.t ??= S.min; return [(S.min - a.t) / 60, 24, 'hour']; } },
  arm: { n: 'Arm everybody', d: 'A weapon for every adult who lives with you, at least four of you', at: (S, p) => { const L = S.P.filter(q => q.home === p.home && q.age > 15 && !gone(q)); return [L.filter(q => q.weapon && (q.weapon.gun || q.weapon.d >= .33)).length, Math.max(4, L.length), '']; } },
  road: { n: 'See Harrowby and come home', d: 'There and back alive', at: (S, p, a) => { const far = siteOf(p.x, p.y) === 2, own = S.w.homes[p.home].site === 2; if (!p.off && far !== own) a.v = 1; return [(a.v ? 1 : 0) + (a.v && S.inHome(p) ? 1 : 0), 2, '']; } },
  expert: { n: 'Become an expert', d: 'Reach level 8 in any skill', at: (S, p) => [Math.max(...Object.values(p.sk || { a: 0 }).map(levelOf)), 8, 'level'] }
};
export const Skills = {
  lv(p, k) { return p.sk ? levelOf(p.sk[k] || 0) : 0; },
  gain(p, k, n) {
    if (!p?.sk || p.off) return; const was = levelOf(p.sk[k] || 0); if (was >= TOP) return; p.sk[k] = Math.round(((p.sk[k] || 0) + n) * 100) / 100; const l = levelOf(p.sk[k]); if (l > was) { const h = this.S.heroes.find(h => h.p === p); h?.say(`${SKILLS[k].n} is now level ${l}. ${SKILLS[k].d(l)}`, 'good'); if (l === 5 || l === TOP) this.S.remember(p, `Got ${l === TOP ? 'as good as anybody could be' : 'good'} at ${SKILLS[k].n.toLowerCase()}`, .5, undefined, 'good'); }
  },
  tally(p, k, n = 1) { if (p?.sk) (p.tal ??= {})[k] = Math.round((p.tal[k] || 0) * 100 + n * 100) / 100; },
  /* ---- aims: two at a time */
  aimList(p) { const S = this.S, A = p.aims ??= { now: [], done: [] }; return Object.entries(AIMS).map(([id, a]) => ({ id, n: a.n, d: a.d, on: A.now.some(q => q.id === id), done: A.done.find(q => q[0] === id)?.[1], no: a.can && !a.can(S, p) ? 1 : 0 })); },
  aimPick(p, id) { if (!AIMS[id]) return; const A = p.aims ??= { now: [], done: [] }, i = A.now.findIndex(q => q.id === id); if (i >= 0) A.now.splice(i, 1); else { if (A.done.some(q => q[0] === id) || AIMS[id].can && !AIMS[id].can(this.S, p)) return; if (A.now.length > 1) A.now.shift(); A.now.push({ id }); } this.aimTick(p); },
  aimTick(p) {
    const S = this.S, A = p.aims; if (!A || p.off && !p.off.car) return; for (const a of [...A.now]) {
      const K = AIMS[a.id]; if (K.lost?.(S, p)) { A.now.splice(A.now.indexOf(a), 1); S.heroes.find(h => h.p === p)?.say(`${K.n}: that cannot happen now`, 'bad'); continue; } const [v, m, u] = K.at(S, p, a); a.v = Math.min(m, Math.max(0, Math.floor(v))); a.m = m; a.u = u;
      if (v >= m) { A.now.splice(A.now.indexOf(a), 1); A.done.push([a.id, Math.floor(S.min)]); S.heroes.find(h => h.p === p)?.say(`You did it: ${K.n.toLowerCase()}`, 'good'); S.remember(p, `Did what I set out to: ${K.n.toLowerCase()}`, .95, undefined, 'good'); p.needs.stress = Math.max(0, p.needs.stress - .3); p.needs.fear = Math.max(0, (p.needs.fear || 0) - .2); }
    }
  },
  /* the end of somebody you played: only what really happened to them */
  lifeOf(p) {
    const S = this.S, T = p.tal || {}, since = p.since_ ?? 0, best = Object.entries(p.sk || {}).map(([k, x]) => [SKILLS[k].n, levelOf(x)]).sort((a, b) => b[1] - a[1])[0], ds = (p.aims?.done || []).map(q => AIMS[q[0]]?.n).filter(Boolean), g = this.groupOf(p), with_ = S.P.filter(q => q !== p && !gone(q) && (q.home === p.home || g && q.grp === g.id)).length;
    const L = [['Built', T.built ? n_(T.built, 'piece') : ''], ['Trees cut down', T.trees ? `${T.trees}` : ''], ['Walked and ran', T.km_ > .2 ? `${T.km_.toFixed(1)} km` : ''], ['Drove', T.km > .2 ? `${T.km.toFixed(1)} km` : ''], ['Best at', best?.[1] ? `${best[0]}, level ${best[1]}` : ''], ['Achieved', ds.join(', ')], ['People who lived with you, still alive', with_ ? `${with_}` : '']].filter(q => q[1]);
    const J = (S.tale?.journal(p) || []).filter(e => e.m >= since - 5 && !/^Got (good|as good)/.test(e.t)), W = e => (e.big ? 2 : 0) + (e.k === 'bad' ? .6 : e.k === 'good' ? .5 : 0), top = [...J].sort((a, b) => W(b) - W(a)).slice(0, 7).sort((a, b) => a.m - b.m).map(e => ({ day: Math.floor(e.m / DAY) + 1, t: e.t })); return { L, story: top };
  }
};
