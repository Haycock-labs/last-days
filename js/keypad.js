// The keypad on a locked box. Runs on the screen of whoever is standing at it.
const $ = s => document.querySelector(s), cap = s => s[0].toUpperCase() + s.slice(1);
export class Keypad {
  constructor(o) { // o: set(id, code), try(id, code), open(), close(), tick()
    Object.assign(this, o); this.q = null; this.v = ''; $('#ppadc').innerHTML = `<p id="kpt"></p><div id="kpd" aria-live="polite"></div><div class="kpg">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 'x', 0, 'ok'].map(k => `<button data-k="${k}"${k === 'ok' ? ' class="main"' : ''}>${k === 'x' ? 'Clear' : k === 'ok' ? 'Enter' : k}</button>`).join('')}</div>`; $('#ppadc').onclick = e => { const b = e.target.closest('button'); if (b) this.press(b.dataset.k); };
    addEventListener('keydown', e => { if (!this.on) return; if (/^\d$/.test(e.key)) this.press(e.key); else if (e.key === 'Enter') this.press('ok'); else if (e.key === 'Backspace') { this.v = this.v.slice(0, -1); this.draw(); } else return; e.preventDefault(); e.stopPropagation(); }, true);
  }
  get on() { return $('#ppad').classList.contains('open'); }
  show(q) { this.q = q; this.v = ''; $('#ppad .bh b').textContent = q.set ? q.id ? `Lock the ${q.n}` : 'Change your code' : cap(q.n); $('#kpt').textContent = q.set ? 'Choose 4 numbers. You use the same code on all your locks. Nobody in town can guess it or break in.' : 'Type the 4 number code.'; this.draw(); this.open(); }
  draw() { $('#kpd').textContent = [0, 1, 2, 3].map(i => this.v[i] === undefined ? '–' : this.q.set ? this.v[i] : '•').join(' '); }
  press(k) { this.tick?.(); if (k === 'x') this.v = ''; else if (k === 'ok') { if (this.v.length < 4) return; const q = this.q, v = this.v; this.v = ''; this.close(); return q.set ? this.set(q.id, v) : this.try(q.id, v); } else if (this.v.length < 4) this.v += k; this.draw(); }
}
