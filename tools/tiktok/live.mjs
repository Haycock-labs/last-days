// Reads the chat of your TikTok LIVE and passes each message to the game on this computer.
// It never asks for a password, never posts anything, and listens only to this computer (127.0.0.1).
// Viewers' names are not passed on or saved: each viewer becomes a code that changes every time this starts.
import http from 'node:http';
import { createHash, randomBytes } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { createInterface } from 'node:readline/promises';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';

const PORT = 8317, HERE = path.dirname(fileURLToPath(import.meta.url)), CONFIG = path.join(HERE, 'config.json');
const GAME = 'https://nextgenlabsuk.github.io/last-days/', LOCAL = process.env.GAME_DIR ? path.resolve(process.env.GAME_DIR) : ''; // GAME_DIR: use a copy of the game on this computer
const ALLOWED = new Set([`http://127.0.0.1:${PORT}`, `http://localhost:${PORT}`, 'https://nextgenlabsuk.github.io']), HOSTS = new Set([`127.0.0.1:${PORT}`, `localhost:${PORT}`]);
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.woff2': 'font/woff2', '.wasm': 'application/wasm', '.zip': 'application/zip' };
const say = t => console.log(`${new Date().toTimeString().slice(0, 8)}  ${t}`);

/* ---- your TikTok name, remembered in config.json */
const tidy = s => String(s || '').trim().replace(/^https?:\/\/(www\.)?tiktok\.com\/@?/i, '').replace(/^@/, '').split(/[/?\s]/)[0];
async function whoAmI() {
  const given = tidy(process.argv[2]); let old = ''; try { old = tidy(JSON.parse(await readFile(CONFIG, 'utf8')).name); } catch { }
  let name = given; if (!name && process.stdin.isTTY) { const rl = createInterface({ input: process.stdin, output: process.stdout }); while (!name) name = tidy(await rl.question(old ? `Your TikTok name (press Enter for ${old}): ` : 'Your TikTok name, for example dukeondemand: ')) || old; rl.close(); } name ||= old;
  if (!/^[\w.]{2,30}$/.test(name)) { console.log('That does not look like a TikTok name. Start this again and type the name after the @.'); process.exit(1); }
  await writeFile(CONFIG, JSON.stringify({ name }, null, 2)).catch(() => { }); return name;
}

/* ---- the game, served from this computer so the page is allowed to talk to this program */
async function page(req, res) {
  if (!HOSTS.has(req.headers.host)) { res.writeHead(403).end(); return; } if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405).end(); return; }
  let p; try { p = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { res.writeHead(400).end(); return; } if (p.endsWith('/')) p += 'index.html'; p = path.posix.normalize(p).replace(/^\/+/, ''); if (p.startsWith('..') || p.includes('\\') || p.includes('\0')) { res.writeHead(400).end(); return; }
  try {
    let body; if (LOCAL) { const f = path.join(LOCAL, p); if (!f.startsWith(LOCAL + path.sep)) throw 0; body = await readFile(f); } else { const r = await fetch(new URL(p.split('/').map(encodeURIComponent).join('/'), GAME)); if (!r.ok) { res.writeHead(r.status).end(); return; } body = Buffer.from(await r.arrayBuffer()); }
    res.writeHead(200, { 'content-type': TYPES[path.extname(p).toLowerCase()] || 'application/octet-stream', 'content-length': body.length, 'cache-control': 'no-cache' }); res.end(req.method === 'HEAD' ? undefined : body);
  } catch { res.writeHead(LOCAL ? 404 : 502, { 'content-type': 'text/plain' }).end(LOCAL ? 'Not found' : 'Could not fetch the game. Is this computer online?'); }
}

/* ---- the line to the game */
let state = { t: 'state', s: 'waiting', m: '' }; const server = http.createServer(page), wss = new WebSocketServer({ noServer: true, maxPayload: 1024 });
server.on('upgrade', (req, sock, head) => { if (req.url !== '/chat' || !ALLOWED.has(req.headers.origin)) { sock.destroy(); return; } wss.handleUpgrade(req, sock, head, w => { w.on('error', () => { }); w.on('message', () => { }); w.send(JSON.stringify(state)); say('The game is connected.'); w.on('close', () => say('The game disconnected.')); }); });
const send = o => { const s = JSON.stringify(o); for (const w of wss.clients) if (w.readyState === 1 && w.bufferedAmount < 1e6) w.send(s); };
const tell = (s, m = '') => { if (state.s === s && state.m === m) return; state = { t: 'state', s, m }; send(state); };
const salt = randomBytes(16), code = id => createHash('sha256').update(salt).update(String(id)).digest('base64url').slice(0, 16);
const chat = (id, text) => { const m = String(text || '').trim().slice(0, 60); if (id && m) send({ t: 'chat', u: code(id), m }); };

/* ---- TikTok */
const wait = s => new Promise(r => setTimeout(r, s * 1000));
async function listen(name) {
  const { TikTokLiveConnection } = await import('tiktok-live-connector'); let gap = 30, heard = 0;
  for (; ;) {
    const c = new TikTokLiveConnection(name, { processInitialData: false, ...(process.env.SIGN_API_KEY ? { signApiKey: process.env.SIGN_API_KEY } : {}) }); let pause = gap, end; const over = new Promise(r => end = r);
    c.on('chat', d => { if (!heard++) say('The first message has arrived.'); chat(d.user?.userId || d.user?.uniqueId, d.comment); }); c.on('streamEnd', () => end('Your LIVE has ended.')); c.on('disconnected', () => end('The connection to TikTok dropped.')); c.on('error', e => { if (process.env.DEBUG) console.error(e); });
    try { await c.connect(); say(`Connected. Reading the chat of @${name}.`); tell('live', `Votes are open to everyone watching @${name}`); gap = 30; const why = await over; say(why); tell('waiting', why); pause = 10; }
    catch (e) {
      const n = e?.name || e?.constructor?.name || '', t = `${n} ${e?.message || e}`; if (process.env.DEBUG) console.error(e);
      if (n === 'UserOfflineError' || /offline|isn't online|not live/i.test(t)) { say(`@${name} is not live yet. Looking again in ${gap} seconds.`); tell('waiting', `@${name} is not live yet`); }
      else if (n === 'SignatureRateLimitError' || /rate.?limit|429/i.test(t)) { pause = Math.min(3600, Math.max(gap, Math.ceil(+e.retryAfter / (+e.retryAfter > 1e4 ? 1000 : 1)) || 120)); say(`Too many tries for the free limit. Waiting ${pause} seconds.`); tell('trouble', `Free limit reached. It tries again in ${Math.ceil(pause / 60)} min`); }
      else if (/room ?id/i.test(t)) { say(`Could not find a LIVE for @${name}. Check the name is right and that you are live. Looking again in ${gap} seconds.`); tell('waiting', `No LIVE found for @${name} yet`); }
      else { say(`Could not connect: ${String(e?.message || e).split('\n')[0].slice(0, 200)}`); tell('trouble', 'TikTok did not answer. It keeps trying'); }
      gap = Math.min(120, gap * 1.5 | 0);
    }
    try { c.removeAllListeners(); c.on('error', () => { }); await c.disconnect(); } catch { } await wait(pause);
  }
}
/* made-up viewers, for checking the connection only. The game is told so. Start with: node live.mjs --pretend */
function pretend() { state = { t: 'state', s: 'live', m: 'Made-up viewers, for testing. Not a real chat', p: 1 }; send(state); setInterval(() => chat('p' + Math.floor(Math.random() * 40), ['1', '2', '3', 'hello', '2!'][Math.floor(Math.random() * 5)]), 300); }

const fake = process.argv.includes('--pretend'), name = fake ? '' : await whoAmI(), url = `http://127.0.0.1:${PORT}/`;
server.on('error', e => { console.log(e.code === 'EADDRINUSE' ? 'This is already running in another window. Close that one first.' : e.message); process.exit(1); });
server.listen(PORT, '127.0.0.1', () => {
  say(`The game is at ${url}`); say('Keep this window open while you stream. Close it to stop.');
  if (!process.env.NO_OPEN) { const [cmd, a] = process.platform === 'win32' ? ['cmd', ['/c', 'start', '', url]] : [process.platform === 'darwin' ? 'open' : 'xdg-open', [url]]; spawn(cmd, a, { stdio: 'ignore', detached: true }).on('error', () => { }).unref(); }
  if (fake) pretend(); else listen(name).catch(e => { console.log(e); process.exit(1); });
});
