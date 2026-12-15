#!/usr/bin/env node
// Servid: the local server of the plugin. One process with two sides:
//  - an MCP server that Claude Code starts and talks to over stdin and stdout (the pull link, see tests/03_link/REPORT.md)
//  - a web server on this computer only (127.0.0.1) for the Servid app
// The app puts requests in a queue. Claude takes them with the tool next_request, which waits.
// Everything about a video is saved in its project folder (docs/servid-saved-project-state.md). No dependencies.
// First slice: Phase 1, the folder check (done here, in code) and the gap questions (Claude reads the documents).
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import readline from 'node:readline';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
// ponytail: the app is served from the repository (prototype/ and design-system/ beside plugin/). A plugin installed from a marketplace has only its own folder: copy the app into the plugin when it is packaged.
const repo = path.join(here, '..', '..');
const SAMPLE = path.join(here, '..', 'sample');
const PROJECTS = path.resolve(process.env.SERVID_PROJECTS || path.join(os.homedir(), 'Servid', 'projects'));
const token = crypto.randomBytes(16).toString('hex'); // the app gets it inside its HTML and sends it back with each call
const PING_MS = Number(process.env.SERVID_PING_MS) || 20_000; // keep-alive while Claude waits (Claude Code ends a silent call after 30 minutes)
const NO_TOKEN_RETURN_MS = 25 * 60_000; // with no progress token, end the wait before that limit
const STALE_MS = 5 * 60_000;            // a request that Claude took and then left silent for this long has failed
let port = 0, opened = false, nextId = 1;
const queue = [], requests = [];
let waiter = null;

class Problem extends Error { constructor(code, message) { super(message); this.code = code; } }
function log(event, data = {}) { if (process.env.SERVID_LOG) fs.appendFileSync(process.env.SERVID_LOG, JSON.stringify({ t: new Date().toISOString(), pid: process.pid, event, ...data }) + '\n'); }
const url = () => `http://127.0.0.1:${port}/`;

/* ---------- the questions of the Gaps step (plan, Phase 1, step 4) ---------- */
const QUESTIONS = [
  { key: 'for', label: 'The video is for', q: 'What is the video for?', o: ['A funding proposal', 'A demo for partners', 'Training for users', 'Public awareness'] },
  { key: 'audience', label: 'Who watches', q: 'Who watches the video?', o: ['Funders', 'Government officials', 'Technical partners', 'Communities'] },
  { key: 'after', label: 'What they should do after', q: 'What should they do after the video?', o: ['Support the pilot', 'Approve the funding', 'Start to use the tool', 'Share the video'] },
  { key: 'length', label: 'Length', q: 'How long should the video be?', o: ['About 1 minute', '2 to 3 minutes', 'Up to 5 minutes'] },
  { key: 'funder', label: 'Funder rules', q: 'Does a funder set rules for the video?', h: 'For example a length limit, or things that the video must show.', o: ['No funder rules', 'Yes, and I will add the document to the folder', 'Yes, and I will type them here'], t: 'Yes, and I will type them here' },
  { key: 'show', label: 'Must show', q: 'What is the most important thing to show on the platform?', h: 'One or two sentences are enough.', open: true },
  { key: 'deadline', label: 'Deadline', q: 'When do you need the video?', o: ['This week', 'In two weeks', 'This month', 'No deadline'] },
];

/* ---------- project folders ---------- */
const FOLDERS = ['01_Documents', '02_Assets/logos', '02_Assets/screenshots', '02_Assets/prototype', '02_Assets/slides', '02_Assets/photos', '02_Assets/brand', '03_Video-References', '04_Working', '05_Outputs'];
const DOC = /\.(md|txt|pdf|docx?|pptx?|rtf)$/i, IMG = /\.(png|jpe?g|webp|gif)$/i, VID = /\.(mp4|mov|webm)$/i, TEXT = /\.(md|txt)$/i;

// The projects folder must not sit in a folder that a sync tool watches (plan, "Local first").
// ponytail: this knows only the usual cloud folders. A folder that Google Drive for desktop mirrors (as ~/SIG on the owner's Mac) carries no mark to read; reading the Drive settings would find it.
function synced(p) {
  const home = os.homedir();
  return [path.join(home, 'Library', 'CloudStorage'), path.join(home, 'Library', 'Mobile Documents')].some(r => p === r || p.startsWith(r + path.sep))
    || /(^|[\\/])(OneDrive|Dropbox|Google Drive|GoogleDrive|iCloud Drive)[^\\/]*([\\/]|$)/i.test(p);
}
function dirOf(id) { if (!/^[a-z0-9][a-z0-9-]{0,62}$/.test(String(id))) throw new Problem(400, 'This is not a project.'); return path.join(PROJECTS, id); }
const stateFile = id => path.join(dirOf(id), '04_Working', 'servid-state.json');
function load(id) { const f = stateFile(id); try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { throw new Problem(404, 'This project does not exist.'); } }
function save(id, s) {
  const f = stateFile(id);
  fs.writeFileSync(f + '.tmp', JSON.stringify(s, null, 2) + '\n'); fs.renameSync(f + '.tmp', f); // a crash never leaves half a file
  fs.writeFileSync(path.join(dirOf(id), '04_Working', 'intake-log.md'), intakeLog(s));
}
function intakeLog(s) {
  const L = ['# Intake log: ' + s.name, '', 'Servid writes this file. It shows what Claude found in the documents and what the requester answered.', ''];
  for (const q of QUESTIONS) {
    const a = s.answers[q.key];
    L.push('## ' + q.label, '', a ? a.value : 'No answer yet.', '');
    if (a && a.from === 'document') L.push(`Found by Claude in \`${a.source}\`: "${a.quote}"` + (a.checked ? '' : ' (Servid could not check this quote: the file is not plain text.)'), '');
    if (a && a.from === 'requester') L.push('Answered by the requester.' + (a.was ? ` Claude had found "${a.was.value}" in \`${a.was.source}\`.` : ''), '');
  }
  return L.join('\n');
}
function names(id, sub, test) {
  try { return fs.readdirSync(path.join(dirOf(id), sub), { withFileTypes: true }).filter(e => e.isFile() && !e.name.startsWith('.') && (!test || test.test(e.name))).map(e => e.name).sort(); }
  catch { return []; }
}
// The folder check. Plain code: it counts files, so it is fast and gives the same answer each time. Claude reads the documents in the Gaps step.
function check(id) {
  const documents = names(id, '01_Documents', DOC), screenshots = names(id, '02_Assets/screenshots', IMG).length, prototype = names(id, '02_Assets/prototype').length;
  return { documents, screenshots, prototype, logos: names(id, '02_Assets/logos').length, brand: names(id, '02_Assets/brand').length,
    references: names(id, '03_Video-References').filter(n => VID.test(n) || n === 'links.md').length, ok: documents.length > 0 && (screenshots >= 3 || prototype > 0) };
}
function create(name, sample) {
  name = String(name || '').trim().slice(0, 80);
  if (!name) throw new Problem(400, 'Give the video a name first.');
  if (synced(PROJECTS)) throw new Problem(409, 'The projects folder is inside a folder that a sync tool watches. Servid does not make projects there.');
  const base = name.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 50) || 'video';
  let id = base; for (let n = 2; fs.existsSync(path.join(PROJECTS, id)); n++) id = base + '-' + n;
  for (const f of FOLDERS) fs.mkdirSync(path.join(PROJECTS, id, f), { recursive: true });
  if (sample) fs.cpSync(SAMPLE, path.join(PROJECTS, id), { recursive: true });
  save(id, { servid: 1, name, created: new Date().toISOString(), step: 'check', sample: !!sample, answers: {}, intake: { status: 'none' }, approvals: {} });
  log('project-created', { id, sample: !!sample });
  return id;
}
function list() {
  try { return fs.readdirSync(PROJECTS, { withFileTypes: true }).filter(e => e.isDirectory() && /^[a-z0-9][a-z0-9-]{0,62}$/.test(e.name) && fs.existsSync(stateFile(e.name)))
    .map(e => { const s = load(e.name); return { id: e.name, name: s.name, step: s.step, created: s.created }; }).sort((a, b) => (a.created < b.created ? 1 : -1)); }
  catch { return []; }
}
function view(id) {
  claude(); // marks a request that Claude left silent as failed
  const s = load(id), r = requests.filter(x => x.project === id).at(-1);
  if (s.intake.status === 'reading' && (!r || r.done || r.failed)) s.intake = { status: r && r.failed ? 'failed' : 'none', note: r && r.failed ? r.failed : '' }; // the session that read is gone
  return { id, path: dirOf(id), state: s, check: check(id), reports: r && !r.done ? r.reports : [] };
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
const flat = t => t.toLowerCase().replace(/[‘’“”"'`*_]/g, '').replace(/\s+/g, ' ').trim();
// Guardrail "facts only from the folder, with the source named": an answer counts only with a quote that is in the file.
function saveFound(a) {
  const r = requests.find(x => x.id === a.request && x.kind === 'read-documents');
  if (!r) throw new Problem(0, 'No read-documents request has the id ' + a.request + '.');
  if (r.done) throw new Problem(0, 'The answers of this request are saved already.');
  r.activeAt = Date.now();
  const kept = {}, refused = [];
  for (const f of Array.isArray(a.found) ? a.found : []) {
    const value = String(f.value || '').trim(), quote = String(f.quote || '').trim(), source = String(f.source || '');
    let why = '', checked = false;
    if (!QUESTIONS.some(q => q.key === f.key)) why = 'this key is not a question';
    else if (!value || !quote) why = 'the value and the quote are both needed';
    else if (value.length > 200 || quote.length > 300) why = 'the value or the quote is too long';
    else if (!r.payload.documents.includes(source)) why = 'the source must be one of the documents of the request';
    else if (TEXT.test(source)) { checked = flat(fs.readFileSync(path.join(dirOf(r.project), source), 'utf8')).includes(flat(quote)); if (!checked) why = 'the quote is not in the file, word for word'; }
    if (why) refused.push(f.key + ': ' + why); else kept[f.key] = { value, from: 'document', source, quote, checked };
  }
  if (refused.length) throw new Problem(0, 'Nothing is saved. Correct these answers or leave them out, then call save_found again. ' + refused.join('; '));
  const s = load(r.project);
  for (const k of Object.keys(s.answers)) if (s.answers[k].from === 'document') delete s.answers[k]; // a new reading replaces the old one
  for (const k of Object.keys(kept)) if (!s.answers[k]) s.answers[k] = kept[k];                   // an answer of the requester stays
  s.intake = { status: 'done', readAt: new Date().toISOString(), documents: r.payload.documents }; s.step = 'gaps';
  save(r.project, s); r.done = true; log('found-saved', { id: r.id, found: Object.keys(kept).length });
  return 'Saved ' + Object.keys(kept).length + ' answers. The app shows them to the requester now.';
}
readline.createInterface({ input: process.stdin }).on('line', line => {
  let m; try { m = JSON.parse(line); } catch { return; }
  if (m.method === 'initialize') send({ jsonrpc: '2.0', id: m.id, result: { protocolVersion: m.params?.protocolVersion ?? '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: 'servid', version: '0.1.0' } } });
  else if (m.method === 'ping') send({ jsonrpc: '2.0', id: m.id, result: {} });
  else if (m.method === 'tools/list') send({ jsonrpc: '2.0', id: m.id, result: { tools } });
  else if (m.method === 'tools/call') {
    const { name, arguments: a = {}, _meta } = m.params ?? {};
    try {
      if (name === 'next_request') nextRequest(m.id, _meta?.progressToken);
      else if (name === 'page_address') result(m.id, url());
      else if (name === 'report') result(m.id, report(a));
      else if (name === 'save_found') result(m.id, saveFound(a));
      else send({ jsonrpc: '2.0', id: m.id, error: { code: -32602, message: 'Unknown tool ' + name } });
    } catch (e) { result(m.id, e.message, true); }
  }
  else if (m.method === 'notifications/cancelled') { if (waiter && waiter.id === m.params?.requestId) endWait('cancelled'); }
  else if (m.id != null) send({ jsonrpc: '2.0', id: m.id, error: { code: -32601, message: 'Method not found' } });
}).on('close', () => { log('session-closed'); process.exit(0); }); // Claude Code closed: the app then sees "not connected"

/* ---------- the app side (HTTP on this computer only) ---------- */
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' };
function readDocuments(id) {
  const documents = check(id).documents.map(n => '01_Documents/' + n);
  if (!documents.length) throw new Problem(409, 'The project has no document in 01_Documents.');
  // No old requests (tests/03_link/REPORT.md, part 6): refuse at once when Claude does not listen.
  if (claude() === 'away') throw new Problem(409, 'Claude Code does not listen. Type /servid:start in Claude Code, then try again.');
  const s = load(id);
  const r = { id: nextId++, kind: 'read-documents', project: id, queuedAt: Date.now(), deliveredAt: null, activeAt: null, reports: [], done: false, failed: '' };
  r.payload = { request: r.id, kind: r.kind, project: s.name, folder: dirOf(id), documents, questions: QUESTIONS.map(q => ({ key: q.key, question: q.q, choices: q.o || [] })) };
  requests.push(r); queue.push(r); s.intake = { status: 'reading' }; save(id, s); log('queued', { id: r.id }); deliver();
}
function answer(id, answers) {
  const s = load(id);
  for (const [k, v] of Object.entries(answers || {})) {
    const value = String(v || '').trim().slice(0, 500), old = s.answers[k];
    if (!QUESTIONS.some(q => q.key === k) || !value || (old && old.value === value)) continue;
    s.answers[k] = { value, from: 'requester', ...(old && old.from === 'document' ? { was: { value: old.value, source: old.source } } : old && old.was ? { was: old.was } : {}) };
  }
  s.step = QUESTIONS.every(q => s.answers[q.key]) ? 'look' : 'gaps';
  save(id, s);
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
    if (req.method === 'GET' && p === '/api/state') return end(200, { claude: claude(), projects: list(), folder: PROJECTS, synced: synced(PROJECTS), questions: QUESTIONS });
    if (req.method === 'GET' && p === '/api/project') return end(200, view(u.searchParams.get('id')));
    if (req.method !== 'POST') return end(404, { error: 'Not found' });
    let body = '';
    req.on('data', c => { body += c; if (body.length > 20000) req.destroy(); }).on('end', () => {
      try {
        const b = JSON.parse(body || '{}');
        if (p === '/api/project') return end(200, view(create(b.name, b.sample)));
        if (p === '/api/read-documents') { readDocuments(b.id); return end(200, view(b.id)); }
        if (p === '/api/answers') { answer(b.id, b.answers); return end(200, view(b.id)); }
        if (p === '/api/open') { load(b.id); if (process.platform !== 'darwin') throw new Problem(501, 'Open the folder yourself: ' + dirOf(b.id)); spawn('open', [dirOf(b.id)], { stdio: 'ignore', detached: true }).on('error', () => {}).unref(); return end(200, { ok: true }); }
        end(404, { error: 'Not found' });
      } catch (e) { fail(e instanceof SyntaxError ? new Problem(400, 'Bad JSON') : e); }
    });
  } catch (e) { fail(e); }
});
server.on('listening', () => { port = server.address().port; console.error('Servid app: ' + url()); log('server-start', { port, projects: PROJECTS }); });
function listen(p) {
  server.once('error', e => { if (e.code === 'EADDRINUSE' && p) listen(0); else { console.error(e.message); process.exit(1); } });
  server.listen(p, '127.0.0.1');
}
listen(Number(process.env.SERVID_PORT) || 8790);
