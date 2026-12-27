// Several towns, kept in the browser's own database because the small store cannot hold them all.
// The town being played also stays in the small store ('town2'), which can still be written while a page is closing.
export const MAX_TOWNS = 6;
const req = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
/* what the list shows about a town, read from its save */
export function about(d) { const L = d.P.filter(p => !p.off?.dead && !p.off?.left), me = d.P.find(p => p.hero), n = d.P.filter(p => p.co && !p.off?.dead && !p.off?.left).map(p => p.first); return { day: Math.floor(d.min / 1440) + 1, alive: L.length, who: me && !me.off?.dead && !me.off?.left ? me.name : '', friends: n, bad: d.ob?.crisis >= 1 ? 1 : 0 }; }
export class Slots {
  constructor(store) { this.store = store; this.L = []; this.id = store.get('slot') || 0; }
  async open() {
    try { this.db = await new Promise((ok, no) => { const q = indexedDB.open('alder-towns', 1); q.onupgradeneeded = () => { q.result.createObjectStore('meta', { keyPath: 'id' }); q.result.createObjectStore('data'); }; q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); q.onblocked = () => no(new Error('blocked')); setTimeout(() => no(new Error('slow')), 4000); }); this.db.onversionchange = () => this.db.close(); this.L = await req(this.db.transaction('meta').objectStore('meta').getAll()); navigator.storage?.persist?.().catch(() => { }); } catch (e) { console.warn('no town store', e); this.db = null; }
    return this;
  }
  get ok() { return !!this.db; }
  get full() { return this.L.length >= MAX_TOWNS; }
  meta(id) { return this.L.find(q => q.id === id); }
  sorted() { return [...this.L].sort((a, b) => (b.id === this.id) - (a.id === this.id) || b.at - a.at); }
  use(id) { this.id = id; this.store.set('slot', id); }
  /* a number and a name for a town that has not been saved before */
  fresh() { const id = Math.max(Date.now(), ...this.L.map(q => q.id + 1)); this.use(id); this.name_ = null; return id; }
  name() { let n = 1; while (this.L.some(q => q.name === `Town ${n}`)) n++; return `Town ${n}`; }
  /* text: the whole save, already turned into a string */
  async put(id, text, info, name) {
    if (!this.db) return false; const was = this.meta(id), m = { id, name: name || was?.name || this.name(), at: Date.now(), size: text.length, ...info }; const i = this.L.findIndex(q => q.id === id); i < 0 ? this.L.push(m) : this.L[i] = m;
    try { const t = this.db.transaction(['meta', 'data'], 'readwrite'); t.objectStore('meta').put(m); t.objectStore('data').put(text, id); await new Promise((ok, no) => { t.oncomplete = ok; t.onerror = t.onabort = () => no(t.error || new Error('stopped')); }); return true; } catch (e) { console.warn('could not keep the town', e); if (was) this.L[this.L.findIndex(q => q.id === id)] = was; else this.L = this.L.filter(q => q.id !== id); return false; }
  }
  async get(id) { return this.db ? req(this.db.transaction('data').objectStore('data').get(id)) : null; }
  async del(id) { this.L = this.L.filter(q => q.id !== id); const t = this.db.transaction(['meta', 'data'], 'readwrite'); t.objectStore('meta').delete(id); t.objectStore('data').delete(id); await new Promise((ok, no) => { t.oncomplete = ok; t.onerror = t.onabort = () => no(t.error); }); }
  async rename(id, name) { const m = this.meta(id); if (!m) return; m.name = name; const t = this.db.transaction('meta', 'readwrite'); t.objectStore('meta').put(m); }
}
/* a town as a file, squeezed small, to move to another device or keep somewhere safe */
export async function pack(text) { if (typeof CompressionStream === 'undefined') return new Blob([text], { type: 'application/json' }); return new Response(new Blob([text]).stream().pipeThrough(new CompressionStream('gzip'))).blob(); }
export async function unpack(file) {
  if (file.size > 3e7) throw new Error('big'); const b = new Uint8Array(await file.arrayBuffer()), z = b[0] === 0x1f && b[1] === 0x8b, text = z ? await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).text() : new TextDecoder().decode(b), d = JSON.parse(text);
  if (d?.v !== 3 || !Array.isArray(d.P) || !Array.isArray(d.homes) || typeof d.min !== 'number') throw new Error('not a town'); return { text, d };
}
