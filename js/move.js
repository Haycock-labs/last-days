// How the person you control moves: speeding up, slowing down, turning, and stepping sideways while aiming.
// Every number that sets the feel is in MOVE. While testing, change them live from the console: LD.move.walk = 2
export const MOVE = {
  /* top speeds, as a multiple of the person's own pace (about 1.15 to 1.4 metres a second) */
  walk: 1.85, run: 3.4, aim: 1.2, sneak: .85, back: .78, // back: how much slower you step backwards while aiming
  /* metres a second, per second */
  accel: 17, accelRun: 13, stop: 19, stopRun: 15, accelAim: 14,
  ease: 13,       // how softly speed settles on its target. Higher is snappier
  /* degrees a second */
  turn: 820, turnRun: 600, pivot: 1100, aimTurn: 900, // pivot: turning when nearly still
  turnEase: 19,   // how softly a turn settles. Higher is snappier
  sharp: 105,     // turns wider than this plant the feet, turn, then go
  /* the picture */
  look: .24,      // seconds of movement that the camera looks ahead
  lean: .075, leanAccel: .06, bank: .030, stride: 1.5, runGrip: 1.12 // lean when running, when speeding up, into turns; longest stride; ground covered per running stride
};
import { FH, W } from './world.js';
const hyp = Math.hypot, D = 57.2958, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), diff = (a, b) => ((a - b) % 360 + 540) % 360 - 180, ease = (k, s) => 1 - Math.exp(-k * s);
export const Move = {
  /* still rolling to a stop after the stick was let go */
  coasting() { return this.sp > .12 && this.t - (this.wt ?? -9) < .25; },
  halt() { this.sp = this.vx = this.vy = 0; },
  /* move the speed towards what is wanted: hard at first, soft at the end */
  toward(v, want, up, down, s) { const d = want - v; if (Math.abs(d) < .03) return want; const r = (d > 0 ? up : down) * s; return v + clamp(d * ease(MOVE.ease, s), -r, r); },
  /* boxed in, by a car on one side and a fence on the other: after a moment of pushing, squeeze out to the nearest open ground */
  wedge(p, stuck, s) {
    this.jam = stuck ? (this.jam || 0) + s : 0; if (this.jam < .9 || p.f) return; this.jam = 0; const S = this.S, ob = S.ob, w = S.w, k0 = w.cell(p.x, p.y, 0), open = k => S.nav.free(k) && ob.flood(k, 60).size >= 60; if (open(k0)) return; let b = null, bd = 3.2; for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) { const q = { x: (Math.floor(p.x * 2) + x + .5) / 2, y: (Math.floor(p.y * 2) + y + .5) / 2 }, d = hyp(q.x - p.x, q.y - p.y); if (d < bd && w.roomAt[0][Math.floor(q.y) * W + Math.floor(q.x)] < 0 && open(w.cell(q.x, q.y, 0))) { bd = d; b = q; } } if (b) { p.x = b.x; p.y = b.y; this.halt(); this.say('You squeeze your way out'); }
  },
  walk(p, s) {
    const S = this.S, M = MOVE, l = Math.min(1, hyp(this.mx, this.my)), on = l > .08, run = on && this.run && !p.sneak && !p.aiming && (p.wind ?? 1) > .06 ? 1 : 0; if (this.t - (this.wt ?? -9) > .25) { this.halt(); this.hd = p.face; } this.wt = this.t;
    const wx = this.mx * .5 + this.my, wy = this.my - this.mx * .5, to = on ? Math.atan2(wy, wx) * D : this.hd; let v = on ? p.v * (p.sneak ? M.sneak : p.aiming ? M.aim : run ? M.run * S.ob.pace(p) : M.walk) * (p.sneak || run ? 1 : .4 + .6 * l) * (this.load() > this.room() * .8 ? .88 : 1) : 0;
    if (p.aiming) { /* the body faces the aim; the feet go anywhere, slower backwards */
      const c = Math.cos(diff(to, p.face) / D); v *= c < 0 ? 1 + c * (1 - M.back) : 1; const tx = Math.cos(to / D) * v, ty = Math.sin(to / D) * v, dx = tx - this.vx, dy = ty - this.vy, d = hyp(dx, dy), k = d < .03 ? 1 : Math.min(ease(M.ease, s), (on ? M.accelAim : M.stop) * s / d); this.vx += dx * k; this.vy += dy * k; this.sp = hyp(this.vx, this.vy); if (this.sp > .1) this.hd = Math.atan2(this.vy, this.vx) * D; p.lead = 0;
    } else { /* go where you face: the heading swings round to the stick, and the feet follow it, so nothing slides sideways */
      const q = diff(to, this.hd), still = this.sp < .7, cap = (still ? M.pivot : this.sp > p.v * 2.4 ? M.turnRun : M.turn) * s, st = clamp(q * ease(M.turnEase, s), -cap, cap), left = Math.abs(q - st); this.hd += st; const gate = left > M.sharp ? 0 : left > 20 ? Math.max(still ? .12 : .06, Math.cos((left - 20) / D * 1.05)) : 1, fast = this.sp > p.v * 2.2 || run;
      this.sp = this.toward(this.sp, v * gate, fast ? M.accelRun : M.accel, fast ? M.stopRun : M.stop, s); this.vx = Math.cos(this.hd / D) * this.sp; this.vy = Math.sin(this.hd / D) * this.sp; const f = diff(this.hd, p.face); p.face = (p.face + f * (Math.abs(f) < 25 ? 1 : ease(24, s)) + 720) % 360; p.lead = on ? diff(to, p.face) : 0;
    }
    const dx = this.vx * s, dy = this.vy * s; p.state = 'go'; p.anim = 'walk'; p.act = { k: 'me', run }; p.doing = p.sneak ? 'Moving quietly' : run ? 'Running' : 'Walking'; p.path = null; p.going = this.hd;
    const x0 = p.x, y0 = p.y, far = hyp(dx, dy); this.slide(p, dx, 0); this.slide(p, 0, dy); if (hyp(p.x - x0, p.y - y0) < far * .3) this.corner(p, dx, dy, far); if (far > 1e-4) { const got = hyp(p.x - x0, p.y - y0) / far; if (got < .7) { const k = Math.max(got, 1 - 9 * s); this.sp *= k; this.vx *= k; this.vy *= k; } } S.doorsNear(p); if (on && far > 1e-4 && this.autoOver(p, hyp(p.x - x0, p.y - y0) < far * .55, run, s)) return; this.wedge(p, on && far > 1e-4 && hyp(p.x - x0, p.y - y0) < far * .12, s); p.z = p.f * FH; if (!on && this.sp < .12) { this.halt(); this.idle(); }
    if (run && (this.ns = (this.ns || 0) - s) < 0) { this.ns = 1.1; if (S.ob.started) S.ob.noise(p, 7); }
  }
};
