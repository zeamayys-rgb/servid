#!/usr/bin/env node
// Servid link test. One process with two sides:
//  - an MCP server that Claude Code starts and talks to over stdin and stdout
//  - a web server on this computer only (127.0.0.1) for the test page
// The page puts requests in a queue. Claude takes them with the tool next_request, which waits.
// No dependencies. A throwaway test: it is not the Servid app.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import readline from 'node:readline';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const outDir = process.env.SERVID_OUT || path.join(here, '..', 'out');
const dsDir = path.join(here, '..', '..', '..', 'plugin', 'app', 'design-system');
const token = crypto.randomBytes(16).toString('hex'); // the page gets it inside its HTML and sends it back with each call
const PING_MS = Number(process.env.SERVID_PING_MS) || 20_000; // keep-alive while Claude waits. Claude Code ends a call after 30 minutes with no sign of life.
const NO_TOKEN_RETURN_MS = 25 * 60_000; // if Claude Code gives no progress token, end the wait before that limit and ask Claude to call again
const KINDS = ['ping', 'steps', 'write', 'ask', 'stop'];
const started = Date.now();
let port = 0, opened = false, nextId = 1;
const queue = [];     // requests that Claude has not taken yet
const requests = [];  // every request, with its times
const waits = [];     // every next_request call, and how it ended
const scheduled = []; // requests that the page asked to send later
let waiter = null;    // the one next_request call that waits now

fs.mkdirSync(outDir, { recursive: true });
const logFile = path.join(outDir, 'link-log.jsonl');
function log(event, data = {}) { fs.appendFileSync(logFile, JSON.stringify({ t: new Date().toISOString(), pid: process.pid, event, ...data }) + '\n'); }
const url = () => `http://127.0.0.1:${port}/`;

/* ---------- the Claude Code side (MCP over stdin and stdout) ---------- */
function send(msg) { process.stdout.write(JSON.stringify(msg) + '\n'); }
function result(id, text, isError = false) { send({ jsonrpc: '2.0', id, result: { content: [{ type: 'text', text }], isError } }); }

const tools = [
  { name: 'page_address', description: 'Return the address of the Servid test page on this computer.', inputSchema: { type: 'object', properties: {} } },
  { name: 'next_request', description: 'Wait for the next request from the Servid test page and return it as JSON {id, kind, text}. The call can wait for a long time. That is normal.', inputSchema: { type: 'object', properties: {} } },
  { name: 'report', description: 'Show progress or the result of a request on the Servid test page.',
    inputSchema: { type: 'object', properties: { id: { type: 'number' }, status: { type: 'string', enum: ['working', 'done', 'failed'] }, text: { type: 'string' } }, required: ['id', 'status', 'text'] } },
];

function endWait(how, text) {
  if (!waiter) return;
  const w = waiter; waiter = null;
  clearInterval(w.pinger); clearTimeout(w.limit);
  w.rec.endedAt = Date.now(); w.rec.how = how;
  log('wait-end', { how, seconds: Math.round((w.rec.endedAt - w.rec.startedAt) / 100) / 10, pings: w.rec.pings });
  if (text != null) result(w.id, text);
}
function deliver() {
  if (!waiter || !queue.length) return;
  const r = queue.shift(); r.deliveredAt = Date.now();
  log('delivered', { id: r.id, kind: r.kind, afterMs: r.deliveredAt - r.queuedAt });
  endWait('request', JSON.stringify({ id: r.id, kind: r.kind, text: r.text }));
}
function nextRequest(id, progressToken) {
  endWait('superseded', JSON.stringify({ kind: 'superseded', text: 'A newer next_request call replaced this one. Do nothing for this result.' }));
  const rec = { startedAt: Date.now(), endedAt: null, how: null, pings: 0, progressToken: progressToken != null };
  waits.push(rec); waiter = { id, rec };
  if (progressToken != null) waiter.pinger = setInterval(() => { rec.pings++; send({ jsonrpc: '2.0', method: 'notifications/progress', params: { progressToken, progress: rec.pings, message: 'Waiting for the page' } }); }, PING_MS);
  else waiter.limit = setTimeout(() => endWait('no-request', JSON.stringify({ kind: 'none', text: 'No request yet. Call next_request again.' })), NO_TOKEN_RETURN_MS);
  log('wait-start', { progressToken: rec.progressToken });
  // ponytail: opens the page once, with the system's own "open" command. The real app needs a setting for this.
  if (!opened && !process.env.SERVID_NO_OPEN) { opened = true; spawn(process.platform === 'darwin' ? 'open' : process.platform === 'win32' ? 'explorer' : 'xdg-open', [url()], { stdio: 'ignore', detached: true }).on('error', () => {}).unref(); }
  deliver();
}
function report(id, a) {
  const r = requests.find(x => x.id === a.id);
  if (!r) return result(id, 'No request has the id ' + a.id, true);
  r.reports.push({ at: Date.now(), status: a.status, text: String(a.text).slice(0, 2000) });
  log('report', { id: r.id, status: a.status, afterMs: Date.now() - r.queuedAt });
  result(id, 'Shown on the page.');
}

readline.createInterface({ input: process.stdin }).on('line', line => {
  let m; try { m = JSON.parse(line); } catch { return; }
  if (m.method === 'initialize') send({ jsonrpc: '2.0', id: m.id, result: { protocolVersion: m.params?.protocolVersion ?? '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: 'servid-link-test', version: '0.0.1' } } });
  else if (m.method === 'ping') send({ jsonrpc: '2.0', id: m.id, result: {} });
  else if (m.method === 'tools/list') send({ jsonrpc: '2.0', id: m.id, result: { tools } });
  else if (m.method === 'tools/call') {
    const { name, arguments: a = {}, _meta } = m.params ?? {};
    if (name === 'next_request') nextRequest(m.id, _meta?.progressToken);
    else if (name === 'report') report(m.id, a);
    else if (name === 'page_address') result(m.id, url());
    else send({ jsonrpc: '2.0', id: m.id, error: { code: -32602, message: 'Unknown tool ' + name } });
  }
  else if (m.method === 'notifications/cancelled') { if (waiter && waiter.id === m.params?.requestId) endWait('cancelled'); }
  else if (m.id != null) send({ jsonrpc: '2.0', id: m.id, error: { code: -32601, message: 'Method not found' } });
}).on('close', () => { log('session-closed'); process.exit(0); }); // Claude Code closed: the page then sees "not connected"

/* ---------- the page side (HTTP on this computer only) ---------- */
function add(kind, text) {
  const r = { id: nextId++, kind, text: String(text || '').slice(0, 500), queuedAt: Date.now(), deliveredAt: null, reports: [] };
  requests.push(r); queue.push(r); log('queued', { id: r.id, kind }); deliver();
}
function state() {
  const working = requests.some(r => r.deliveredAt && !r.reports.some(x => x.status !== 'working'));
  return { now: Date.now(), started, claude: waiter ? 'waiting' : working ? 'working' : 'away', waitingSince: waiter?.rec.startedAt ?? null, pings: waiter?.rec.pings ?? 0,
    queued: queue.length, scheduled: scheduled.filter(s => s.dueAt > Date.now()), requests, waits };
}
const server = http.createServer((req, res) => {
  const end = (code, body, type = 'text/plain; charset=utf-8') => { res.writeHead(code, { 'content-type': type, 'cache-control': 'no-store' }); res.end(body); };
  // Only this computer, and only by its own address: another website cannot reach the queue through a changed DNS name.
  if (req.headers.host !== `127.0.0.1:${port}` && req.headers.host !== `localhost:${port}`) return end(403, 'Wrong host');
  const p = new URL(req.url, url()).pathname;
  const file = (f, type, fill) => fs.readFile(f, 'utf8', (e, s) => e ? end(404, 'Not found') : end(200, fill ? fill(s) : s, type));
  if (req.method === 'GET' && p === '/') return file(path.join(here, 'page.html'), 'text/html; charset=utf-8', s => s.replace('__TOKEN__', token));
  if (req.method === 'GET' && p === '/tokens.css') return file(path.join(dsDir, 'tokens.css'), 'text/css; charset=utf-8');
  if (req.method === 'GET' && p === '/bundle.css') return file(path.join(dsDir, 'components', 'bundle.css'), 'text/css; charset=utf-8');
  // Everything below needs the token. Another website cannot read it from the page, so it cannot put a request in the queue.
  if (req.headers['x-servid-token'] !== token) return end(403, 'No token');
  if (req.method === 'GET' && p === '/api/state') return end(200, JSON.stringify(state()), 'application/json');
  if (req.method === 'POST' && p === '/api/request') {
    let body = '';
    req.on('data', c => { body += c; if (body.length > 4000) req.destroy(); }).on('end', () => {
      let b; try { b = JSON.parse(body); } catch { return end(400, 'Bad JSON'); }
      if (!KINDS.includes(b.kind)) return end(400, 'Unknown kind');
      // A stop never waits in the queue. In the first run, eight old stops ended the loop again at each new start.
      if (b.kind === 'stop' && !waiter) { log('refused', { kind: 'stop', why: 'not-waiting' }); return end(409, 'Claude does not wait for requests, so there is nothing to stop.'); }
      // For a long-wait run: SERVID_NO_STOP=1 turns the stop button off, so that a click cannot end the run early.
      if (b.kind === 'stop' && process.env.SERVID_NO_STOP) { log('refused', { kind: 'stop', why: 'turned-off' }); return end(409, 'Stop is turned off for this run.'); }
      const delay = Math.max(0, Math.min(3600, Number(b.delaySeconds) || 0));
      if (delay) { scheduled.push({ kind: b.kind, dueAt: Date.now() + delay * 1000 }); log('scheduled', { kind: b.kind, delay }); setTimeout(() => add(b.kind, b.text), delay * 1000); }
      else add(b.kind, b.text);
      end(200, JSON.stringify({ ok: true, delay }), 'application/json');
    });
    return;
  }
  end(404, 'Not found');
});
server.on('listening', () => { port = server.address().port; console.error('Servid link test page: ' + url()); log('server-start', { port, noOpen: !!process.env.SERVID_NO_OPEN, noStop: !!process.env.SERVID_NO_STOP }); });
function listen(p) {
  server.once('error', e => { if (e.code === 'EADDRINUSE' && p) listen(0); else { console.error(e.message); process.exit(1); } });
  server.listen(p, '127.0.0.1');
}
listen(Number(process.env.SERVID_PORT) || 8791);
