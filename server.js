// Driftwood Island live server: serves the game and relays each player's state to everyone else.
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { WebSocketServer } = require('ws');

const PORT = process.env.PORT || 3000;
const MAX_PLAYERS = 100;          // per server
const MAX_STATE_BYTES = 4096;     // one player's state
const MAX_MSGS_PER_SEC = 40;      // per player

const INDEX = path.join(__dirname, 'public', 'index.html');

const server = http.createServer((req, res) => {
  if (req.url === '/' || req.url.startsWith('/?') || req.url === '/index.html') {
    fs.readFile(INDEX, (err, data) => {
      if (err) { res.writeHead(500); return res.end('Game file missing'); }
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' });
      res.end(data);
    });
  } else if (req.url === '/health') {
    res.writeHead(200, { 'Content-Type': 'text/plain' }); res.end('ok ' + players.size + ' online');
  } else {
    res.writeHead(404); res.end('Not found');
  }
});

const wss = new WebSocketServer({ server, maxPayload: MAX_STATE_BYTES * 2 });
const players = new Map(); // id -> { ws, state, alive, count, windowStart }

function send(ws, msg) { if (ws.readyState === 1) ws.send(JSON.stringify(msg)); }
function broadcast(msg, exceptId) {
  const text = JSON.stringify(msg);
  for (const [id, p] of players) if (id !== exceptId && p.ws.readyState === 1) p.ws.send(text);
}

wss.on('connection', ws => {
  if (players.size >= MAX_PLAYERS) { send(ws, { t: 'full' }); return ws.close(); }
  const id = crypto.randomBytes(8).toString('hex');
  const me = { ws, state: {}, alive: true, count: 0, windowStart: Date.now() };
  players.set(id, me);

  send(ws, { t: 'hello', id, peers: [...players].filter(([pid]) => pid !== id).map(([pid, p]) => ({ id: pid, p: p.state })) });
  broadcast({ t: 'p', id, p: me.state }, id);

  ws.on('pong', () => { me.alive = true; });
  ws.on('message', buf => {
    // simple rate limit
    const now = Date.now();
    if (now - me.windowStart > 1000) { me.windowStart = now; me.count = 0; }
    if (++me.count > MAX_MSGS_PER_SEC) return;
    if (buf.length > MAX_STATE_BYTES * 2) return;
    let m; try { m = JSON.parse(buf); } catch { return; }
    if (!m || m.t !== 'p' || typeof m.d !== 'object' || m.d === null || Array.isArray(m.d)) return;
    const next = m.full ? {} : { ...me.state };
    for (const [k, v] of Object.entries(m.d)) {
      if (typeof k !== 'string' || k.length > 32 || k === '__proto__') continue;
      if (v === null) delete next[k]; else next[k] = v;
    }
    if (Buffer.byteLength(JSON.stringify(next)) > MAX_STATE_BYTES) return;
    me.state = next;
    broadcast({ t: 'p', id, p: next }, id);
  });
  ws.on('close', () => { players.delete(id); broadcast({ t: 'leave', id }); });
  ws.on('error', () => {});
});

// drop players whose connection died silently
setInterval(() => {
  for (const [id, p] of players) {
    if (!p.alive) { p.ws.terminate(); players.delete(id); broadcast({ t: 'leave', id }); continue; }
    p.alive = false; try { p.ws.ping(); } catch {}
  }
}, 30000);

server.listen(PORT, () => console.log(`Driftwood Island is live on http://localhost:${PORT}`));
