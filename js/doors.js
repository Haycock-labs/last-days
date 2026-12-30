// Outlines the doors near you, even when a wall or a roof is in the way, so you can always see how to get in and out.
import { toScreen } from './render.js'; import { FH, W } from './world.js';
const NS = 'http://www.w3.org/2000/svg', FAR = 8, MOST = 8, TALL = 2.02;
export class DoorMarks {
  constructor() { this.el = document.createElementNS(NS, 'svg'); this.el.id = 'doorm'; this.el.setAttribute('aria-hidden', 'true'); this.L = []; for (let i = 0; i < MOST; i++) { const e = document.createElementNS(NS, 'path'); e.style.display = 'none'; this.el.append(e); this.L.push(e); } document.querySelector('#view').after(this.el); this.n = 0; }
  hide() { if (!this.n) return; for (const e of this.L) e.style.display = 'none'; this.n = 0; }
  frame(p, w, cam, dpr) {
    const N = [], doors = w.doors, inside = w.roomAt[p.f]?.[Math.floor(p.y) * W + Math.floor(p.x)] >= 0; for (const d of doors) { if (d.f !== p.f || d.ext === false && !inside || Math.abs(d.x - p.x) > FAR || Math.abs(d.y - p.y) > FAR) continue; const s = Math.hypot(d.x + (d.ax === 'h' ? .5 : 0) - p.x, d.y + (d.ax === 'h' ? 0 : .5) - p.y); if (s < FAR) N.push([s, d]); } N.sort((a, b) => a[0] - b[0]); const k = cam.zoom / dpr, X = innerWidth / 2, Y = innerHeight / 2;
    this.L.forEach((e, i) => {
      const q = N[i]; if (!q) { if (i < this.n) e.style.display = 'none'; return; } const [s, d] = q, v = d.ax === 'v', at = (u, z) => { const [a, b] = toScreen(d.x + (v ? 0 : u), d.y + (v ? u : 0), d.f * FH + z); return `${((a - cam.x) * k + X).toFixed(1)} ${((b - cam.y) * k + Y).toFixed(1)}`; };
      e.setAttribute('d', `M${at(.04, 0)}L${at(.04, TALL)}L${at(.96, TALL)}L${at(.96, 0)}Z`); e.setAttribute('class', (d.board && !d.open ? 'shut' : d.open ? 'open' : '') + (d.ext === false ? ' in' : '')); e.style.opacity = Math.min(1, 1.25 - s / FAR).toFixed(2); e.style.display = '';
    }); this.n = Math.min(MOST, N.length);
  }
}
