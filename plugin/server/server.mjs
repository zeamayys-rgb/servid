#!/usr/bin/env node
// Servid: the app server of the plugin (the app door, /servid:app). One process with two sides:
//  - an MCP server that Claude Code starts and talks to over stdin and stdout (the pull link, see tests/03_link/REPORT.md)
//  - a web server on this computer only (127.0.0.1) for the Servid app
// The app puts requests in a queue. Claude takes them with the tool next_request, which waits.
// Everything about a video is saved in its project folder, by the same code as the chat door (../lib/project.mjs). No dependencies.
// First slice: Phase 1, the folder check (plain code) and the gap questions (Claude reads the documents).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import readline from 'node:readline';
import { spawn } from 'node:child_process';
import * as P from '../lib/project.mjs';

const { Problem, QUESTIONS } = P;
// ponytail: the app is served from the repository (prototype/ and design-system/ beside plugin/). A plugin installed from the marketplace has only its own folder, so it has no app yet: copy the app into the plugin when it is packaged.
const repo = path.join(P.pluginRoot, '..');
const hasApp = fs.existsSync(path.join(repo, 'prototype', 'index.html')) && fs.existsSync(path.join(repo, 'design-system', 'tokens.css'));
const NO_APP = 'The Servid app is not part of this install yet. Work by chat: type /servid:start.';
const token = crypto.randomBytes(16).toString('hex'); // the app gets it inside its HTML and sends it back with each call
const PING_MS = Number(process.env.SERVID_PING_MS) || 20_000; // keep-alive while Claude waits (Claude Code ends a silent call after 30 minutes)
const NO_TOKEN_RETURN_MS = 25 * 60_000; // with no progress token, end the wait before that limit
const STALE_MS = 5 * 60_000;            // a request that Claude took and then left silent for this long has failed
let port = 0, opened = false, nextId = 1, listening = null;
const queue = [], requests = [];
let waiter = null;

function log(event, data = {}) { if (process.env.SERVID_LOG) fs.appendFileSync(process.env.SERVID_LOG, JSON.stringify({ t: new Date().toISOString(), pid: process.pid, event, ...data }) + '\n'); }
const url = () => `http://127.0.0.1:${port}/`;
function view(id) {
  claude(); // marks a request that Claude left silent as failed
  const dir = P.dirOf(id), s = P.load(dir), r = requests.filter(x => x.project === id).at(-1);
  if (s.intake.status === 'reading' && (!r || r.done || r.failed)) s.intake = { status: r && r.failed ? 'failed' : 'none', note: r && r.failed ? r.failed : '' }; // the session that read is gone
  return { id, path: dir, state: s, check: P.check(dir), reports: r && !r.done ? r.reports : [] };
}

/* ---------- the Claude Code side (MCP over stdin and stdout) ---------- */
function send(msg) { process.stdout.write(JSON.stringify(msg) + '\n'); }
function result(id, text, isError = false) { send({ jsonrpc: '2.0', id, result: { content: [{ type: 'text', text }], isError } }); }
const tools = [
  { name: 'page_address', description: 'Return the address of the Servid app on this computer.', inputSchema: { type: 'object', properties: {} } },
  { name: 'next_request', description: 'Wait for the next request from the Servid app and return it as JSON. The call can wait for a long time. That is normal.', inputSchema: { type: 'object', properties: {} } },
  { name: 'report', description: 'Show progress on a request in the Servid app, or say that the request failed.',
    inputSchema: { type: 'object', properties: { request: { type: 'number' }, status: { type: 'string', enum: ['working', 'failed'] }, text: { type: 'string' } }, required: ['request', 'status', 'text'] } },
  { name: 'save_found', description: 'Save the answers that the documents of a project give to the gap questions. Use it once for a read-documents request. Servid checks every quote against the file and refuses an answer whose quote is not there.',
    inputSchema: { type: 'object', properties: { request: { type: 'number' }, found: { type: 'array', items: { type: 'object',
      properties: { key: { type: 'string' }, value: { type: 'string' }, source: { type: 'string' }, quote: { type: 'string' } }, required: ['key', 'value', 'source', 'quote'] } } }, required: ['request', 'found'] } },
];
function endWait(how, text) {
  if (!waiter) return;
  const w = waiter; waiter = null; clearInterval(w.pinger); clearTimeout(w.limit);
  log('wait-end', { how, seconds: Math.round((Date.now() - w.startedAt) / 100) / 10 });
  if (text != null) result(w.id, text);
}
function deliver() {
  if (!waiter || !queue.length) return;
  const r = queue.shift(); r.deliveredAt = r.activeAt = Date.now();
  log('delivered', { id: r.id, kind: r.kind, afterMs: r.deliveredAt - r.queuedAt });
  endWait('request', JSON.stringify(r.payload));
}
function nextRequest(id, progressToken) {
  endWait('superseded', JSON.stringify({ kind: 'superseded', text: 'A newer next_request call replaced this one. Do nothing for this result.' })); // Claude Code does not report a wait that failed: the newest call counts
  waiter = { id, startedAt: Date.now() };
  let n = 0;
  if (progressToken != null) waiter.pinger = setInterval(() => send({ jsonrpc: '2.0', method: 'notifications/progress', params: { progressToken, progress: ++n, message: 'Waiting for the Servid app' } }), PING_MS);
  else waiter.limit = setTimeout(() => endWait('no-request', JSON.stringify({ kind: 'none', text: 'No request yet. Call next_request again.' })), NO_TOKEN_RETURN_MS);
  log('wait-start');
  // ponytail: opens the app once with the system's own "open" command.
  if (!opened && !process.env.SERVID_NO_OPEN) { opened = true; spawn(process.platform === 'darwin' ? 'open' : process.platform === 'win32' ? 'explorer' : 'xdg-open', [url()], { stdio: 'ignore', detached: true }).on('error', () => {}).unref(); }
  deliver();
}
function claude() {
  for (const r of requests) if (r.deliveredAt && !r.done && !r.failed && Date.now() - r.activeAt > STALE_MS) r.failed = 'Claude took the request and did not answer.';
  return waiter ? 'waiting' : requests.some(r => r.deliveredAt && !r.done && !r.failed) ? 'working' : 'away';
}
function report(a) {
  const r = requests.find(x => x.id === a.request);
  if (!r) throw new Problem(0, 'No request has the id ' + a.request + '.');
  r.activeAt = Date.now(); r.reports.push({ at: r.activeAt, status: a.status, text: String(a.text).slice(0, 500) });
  if (a.status === 'failed') { r.failed = String(a.text).slice(0, 500); log('failed', { id: r.id }); }
  return 'Shown in the app.';
}
function saveFound(a) {
  const r = requests.find(x => x.id === a.request && x.kind === 'read-documents');
  if (!r) throw new Problem(0, 'No read-documents request has the id ' + a.request + '.');
  if (r.done) throw new Problem(0, 'The answers of this request are saved already.');
  r.activeAt = Date.now();
  const n = P.saveFound(P.dirOf(r.project), a.found, { documents: r.payload.documents }); // refuses an answer whose quote is not in the file
  r.done = true; log('found-saved', { id: r.id, found: n });
  return 'Saved ' + n + ' answers. The app shows them to the requester now.';
}
readline.createInterface({ input: process.stdin }).on('line', async line => {
  let m; try { m = JSON.parse(line); } catch { return; }
  if (m.method === 'initialize') send({ jsonrpc: '2.0', id: m.id, result: { protocolVersion: m.params?.protocolVersion ?? '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: 'servid', version: P.VERSION } } });
  else if (m.method === 'ping') send({ jsonrpc: '2.0', id: m.id, result: {} });
  else if (m.method === 'tools/list') send({ jsonrpc: '2.0', id: m.id, result: { tools } });
  else if (m.method === 'tools/call') {
    const { name, arguments: a = {}, _meta } = m.params ?? {};
    try {
      if (!tools.some(t => t.name === name)) return send({ jsonrpc: '2.0', id: m.id, error: { code: -32602, message: 'Unknown tool ' + name } });
      if (!hasApp) return result(m.id, NO_APP, true);
      await listen(); // the web server starts at the first tool call, not with every Claude Code session
      if (name === 'next_request') nextRequest(m.id, _meta?.progressToken);
      else if (name === 'page_address') result(m.id, url());
      else if (name === 'report') result(m.id, report(a));
      else result(m.id, saveFound(a));
    } catch (e) { result(m.id, e.message, true); }
  }
  else if (m.method === 'notifications/cancelled') { if (waiter && waiter.id === m.params?.requestId) endWait('cancelled'); }
  else if (m.id != null) send({ jsonrpc: '2.0', id: m.id, error: { code: -32601, message: 'Method not found' } });
}).on('close', () => { log('session-closed'); process.exit(0); }); // Claude Code closed: the app then sees "not connected"

/* ---------- the app side (HTTP on this computer only) ---------- */
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' };
function readDocuments(id) {
  const dir = P.dirOf(id), documents = P.check(dir).documents.map(n => '01_Documents/' + n);
  if (!documents.length) throw new Problem(409, 'The project has no document in 01_Documents.');
  // No old requests (tests/03_link/REPORT.md, part 6): refuse at once when Claude does not listen.
  if (claude() === 'away') throw new Problem(409, 'Claude Code does not listen. Type /servid:app in Claude Code, then try again.');
  const s = P.load(dir);
  const r = { id: nextId++, kind: 'read-documents', project: id, queuedAt: Date.now(), deliveredAt: null, activeAt: null, reports: [], done: false, failed: '' };
  r.payload = { request: r.id, kind: r.kind, project: s.name, folder: dir, documents, questions: QUESTIONS.map(q => ({ key: q.key, question: q.q, choices: q.o || [] })) };
  requests.push(r); queue.push(r); s.intake = { status: 'reading' }; P.save(dir, s); log('queued', { id: r.id }); deliver();
}
const server = http.createServer((req, res) => {
  const end = (code, body, type = 'application/json') => { res.writeHead(code, { 'content-type': type, 'cache-control': 'no-store' }); res.end(typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body)); };
  const fail = e => end(e.code || 500, { error: e.code ? e.message : 'Servid met a problem: ' + e.message });
  // Only this computer, by its own address: another website cannot reach the app through a changed DNS name.
  if (req.headers.host !== `127.0.0.1:${port}` && req.headers.host !== `localhost:${port}`) return end(403, { error: 'Wrong host' });
  try {
    const u = new URL(req.url, url()), p = decodeURIComponent(u.pathname);
    if (req.method === 'GET' && !p.startsWith('/api/')) {
      if (p === '/') { res.writeHead(302, { location: '/prototype/' }); return res.end(); }
      const file = path.join(repo, p === '/prototype/' ? '/prototype/index.html' : p);
      if (!/^\/(prototype|design-system)\//.test(p) || !file.startsWith(repo + path.sep) || !TYPES[path.extname(file)] || !fs.existsSync(file)) return end(404, 'Not found', 'text/plain');
      const body = fs.readFileSync(file);
      // The token goes into the page itself. Another website cannot read the page, so it cannot call the API.
      return end(200, p === '/prototype/' ? body.toString().replace('</head>', `<script>window.SERVID_TOKEN='${token}'</script>\n</head>`) : body, TYPES[path.extname(file)]);
    }
    if (req.headers['x-servid-token'] !== token) return end(403, { error: 'No token' });
    if (req.method === 'GET' && p === '/api/state') return end(200, { claude: claude(), projects: P.list().map(({ id, name, step }) => ({ id, name, step })), folder: P.projectsDir, synced: P.syncedReason(P.projectsDir), questions: QUESTIONS });
    if (req.method === 'GET' && p === '/api/project') return end(200, view(u.searchParams.get('id')));
    if (req.method !== 'POST') return end(404, { error: 'Not found' });
    let body = '';
    req.on('data', c => { body += c; if (body.length > 20000) req.destroy(); }).on('end', () => {
      try {
        const b = JSON.parse(body || '{}');
        if (p === '/api/project') { const dir = P.newProject(b.name, { sample: !!b.sample }); P.setStep(dir, 'check'); log('project-created', { sample: !!b.sample }); return end(200, view(path.basename(dir))); }
        if (p === '/api/read-documents') { readDocuments(b.id); return end(200, view(b.id)); }
        if (p === '/api/answers') { P.saveAnswers(P.dirOf(b.id), b.answers); return end(200, view(b.id)); }
        if (p === '/api/open') { const dir = P.dirOf(b.id); P.load(dir); if (process.platform !== 'darwin') throw new Problem(501, 'Open the folder yourself: ' + dir); spawn('open', [dir], { stdio: 'ignore', detached: true }).on('error', () => {}).unref(); return end(200, { ok: true }); }
        end(404, { error: 'Not found' });
      } catch (e) { fail(e instanceof SyntaxError ? new Problem(400, 'Bad JSON') : e); }
    });
  } catch (e) { fail(e); }
});
function listen() {
  return listening ||= new Promise((resolve, reject) => {
    const first = Number(process.env.SERVID_PORT) || 8790;
    server.on('listening', () => { port = server.address().port; console.error('Servid app: ' + url()); log('server-start', { port, projects: P.projectsDir }); resolve(); });
    server.once('error', e => { if (e.code === 'EADDRINUSE') server.listen(0, '127.0.0.1'); else reject(e); }); // the usual port is taken: take any free one
    server.listen(first, '127.0.0.1');
  });
}
