// Servid: a self-check of server.mjs without Claude Code.
// It plays the part of Claude Code (MCP over stdin and stdout) and the part of the app (HTTP), in a projects folder that it throws away.
// Run: node plugin/server/check.mjs
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import http from 'node:http';
import readline from 'node:readline';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const projects = fs.mkdtempSync(path.join(os.tmpdir(), 'servid-check-'));
const child = spawn('node', [path.join(here, 'server.mjs')], { env: { ...process.env, SERVID_NO_OPEN: '1', SERVID_PING_MS: '100', SERVID_PROJECTS: projects, SERVID_PORT: '0' }, stdio: ['pipe', 'pipe', 'pipe'] });
const inbox = [], waiting = [];
readline.createInterface({ input: child.stdout }).on('line', l => { const m = JSON.parse(l); const i = waiting.findIndex(w => w.test(m)); if (i >= 0) waiting.splice(i, 1)[0].resolve(m); else inbox.push(m); });
const got = test => new Promise((resolve, reject) => {
  const i = inbox.findIndex(test); if (i >= 0) return resolve(inbox.splice(i, 1)[0]);
  waiting.push({ test, resolve }); setTimeout(() => reject(new Error('No answer from the server in 5 seconds')), 5000).unref();
});
const say = m => child.stdin.write(JSON.stringify({ jsonrpc: '2.0', ...m }) + '\n');
let callId = 100;
const call = async (name, args = {}, meta) => { const id = callId++; say({ id, method: 'tools/call', params: { name, arguments: args, _meta: meta } }); const r = (await got(m => m.id === id)).result; return { text: r.content[0].text, isError: r.isError }; };
const base = await new Promise(r => readline.createInterface({ input: child.stderr }).on('line', l => { const m = l.match(/http:\/\/127\.0\.0\.1:\d+\//); if (m) r(m[0]); }));
const pause = ms => new Promise(r => setTimeout(r, ms));
let n = 0; const ok = what => console.log('ok ' + (++n) + ': ' + what);

try {
  say({ id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'check', version: '0' } } });
  await got(m => m.id === 1); say({ method: 'notifications/initialized' });
  say({ id: 2, method: 'tools/list' });
  assert.deepEqual((await got(m => m.id === 2)).result.tools.map(t => t.name), ['page_address', 'next_request', 'report', 'save_found']);
  assert.equal((await call('page_address')).text, base);
  ok('the server starts and lists its four tools');

  // The app: the page, the token and the guards
  const page = await fetch(base + 'prototype/');
  const html = await page.text();
  const token = html.match(/window\.SERVID_TOKEN='([0-9a-f]{32})'/)[1];
  assert.match(html, /js\/live\.js/);
  assert.equal((await fetch(base + 'prototype/prototype.css')).status, 200);
  assert.equal((await fetch(base + 'design-system/tokens.css')).status, 200);
  assert.equal((await fetch(base + 'plugin/server/server.mjs')).status, 404);
  assert.equal((await fetch(base + 'prototype/..%2Fplugin%2Fserver%2Fserver.mjs')).status, 404);
  const H = { 'x-servid-token': token, 'content-type': 'application/json' };
  const get = async p => (await fetch(base + p, { headers: H })).json();
  const post = async (p, body) => { const r = await fetch(base + p, { method: 'POST', headers: H, body: JSON.stringify(body) }); return { status: r.status, ...(await r.json()) }; };
  assert.equal((await fetch(base + 'api/state')).status, 403);
  assert.equal((await fetch(base + 'api/project', { method: 'POST', body: '{"name":"x"}' })).status, 403);
  assert.equal(await new Promise(r => http.get(base + 'prototype/', { headers: { host: 'evil.example' } }, res => r(res.statusCode))), 403);
  ok('the app is served with its token; a call with no token or a wrong host is refused, and files outside the app are not served');

  // A project folder and the folder check
  let s = await get('api/state');
  assert.equal(s.claude, 'away'); assert.equal(s.projects.length, 0); assert.equal(s.questions.length, 7); assert.equal(s.synced, false);
  assert.equal((await post('api/project', { name: '  ' })).status, 400);
  const empty = await post('api/project', { name: 'Empty Vidéo: test!' });
  assert.equal(empty.id, 'empty-video-test'); // the accent is dropped, not the letter
  assert.equal(empty.check.ok, false); assert.deepEqual(empty.check.documents, []); assert.equal(empty.check.screenshots, 0);
  for (const f of ['01_Documents', '02_Assets/screenshots', '03_Video-References', '04_Working/servid-state.json', '04_Working/intake-log.md', '05_Outputs']) assert.ok(fs.existsSync(path.join(projects, empty.id, f)), f);
  const p = await post('api/project', { name: 'River Watch', sample: true });
  assert.equal(p.id, 'river-watch'); assert.equal(p.path, path.join(projects, 'river-watch'));
  assert.deepEqual(p.check, { documents: ['SAMPLE-concept-note.md'], screenshots: 3, prototype: 0, logos: 0, brand: 0, references: 0, ok: true });
  assert.equal((await post('api/project', { name: 'River Watch' })).id, 'river-watch-2');
  fs.rmSync(path.join(projects, 'river-watch', '02_Assets/screenshots/SAMPLE-screen-3.png'));
  assert.equal((await get('api/project?id=river-watch')).check.ok, false);
  fs.writeFileSync(path.join(projects, 'river-watch', '02_Assets/prototype/index.html'), '<p>prototype</p>');
  assert.equal((await get('api/project?id=river-watch')).check.ok, true);
  assert.equal((await fetch(base + 'api/project?id=..%2F..', { headers: H })).status, 400);
  assert.equal((await fetch(base + 'api/project?id=nothing-here', { headers: H })).status, 404);
  assert.equal((await get('api/state')).projects.length, 3);
  ok('a project folder is made with its subfolders and state file, and the folder check counts the files');

  // Reading the documents: only when Claude listens
  const refused = await post('api/read-documents', { id: 'river-watch' });
  assert.equal(refused.status, 409); assert.match(refused.error, /does not listen/);
  assert.equal((await post('api/read-documents', { id: empty.id })).status, 409);
  assert.equal((await get('api/project?id=river-watch')).state.intake.status, 'none');
  const wait = call('next_request', {}, { progressToken: 'p1' });
  await got(m => m.method === 'notifications/progress' && m.params.progressToken === 'p1');
  assert.equal((await get('api/state')).claude, 'waiting');
  assert.equal((await post('api/read-documents', { id: 'river-watch' })).state.intake.status, 'reading');
  const req = JSON.parse((await wait).text);
  assert.equal(req.kind, 'read-documents'); assert.deepEqual(req.documents, ['01_Documents/SAMPLE-concept-note.md']);
  assert.equal(req.folder, path.join(projects, 'river-watch')); assert.equal(req.questions.length, 7);
  assert.equal((await get('api/state')).claude, 'working');
  await call('report', { request: req.request, status: 'working', text: 'Reading SAMPLE-concept-note.md' });
  assert.equal((await get('api/project?id=river-watch')).reports[0].text, 'Reading SAMPLE-concept-note.md');
  ok('a read-documents request is refused when Claude does not listen, and reaches a waiting Claude with the documents and the questions');

  // The guardrail: an answer needs a quote that is in the file
  const src = '01_Documents/SAMPLE-concept-note.md';
  let bad = await call('save_found', { request: req.request, found: [{ key: 'for', value: 'A funding proposal', source: src, quote: 'The video is for a grant application of 2 million dollars.' }] });
  assert.equal(bad.isError, true); assert.match(bad.text, /quote is not in the file/);
  bad = await call('save_found', { request: req.request, found: [{ key: 'for', value: 'A funding proposal', source: '../../etc/passwd', quote: 'root' }, { key: 'budget', value: 'x', source: src, quote: 'y' }] });
  assert.equal(bad.isError, true); assert.match(bad.text, /one of the documents/); assert.match(bad.text, /not a question/);
  assert.deepEqual((await get('api/project?id=river-watch')).state.answers, {});
  const good = await call('save_found', { request: req.request, found: [
    { key: 'for', value: 'A funding proposal', source: src, quote: 'The video is for a funding proposal.' },
    { key: 'after', value: 'Support the pilot', source: src, quote: 'we want them to   support the pilot in two wards' }] });
  assert.equal(good.isError, false);
  let v = await get('api/project?id=river-watch');
  assert.equal(v.state.intake.status, 'done'); assert.equal(v.state.step, 'gaps');
  assert.deepEqual(v.state.answers.for, { value: 'A funding proposal', from: 'document', source: src, quote: 'The video is for a funding proposal.', checked: true });
  assert.equal((await call('save_found', { request: req.request, found: [] })).isError, true);
  assert.equal((await get('api/state')).claude, 'away');
  ok('an answer with a quote that is not in the file, a wrong source or an unknown key is refused; a right one is saved');

  // The answers of the requester
  v = await post('api/answers', { id: 'river-watch', answers: { for: 'A demo for partners', length: '2 to 3 minutes', budget: 'x', show: '  ' } });
  assert.deepEqual(v.state.answers.for, { value: 'A demo for partners', from: 'requester', was: { value: 'A funding proposal', source: src } });
  assert.deepEqual(v.state.answers.length, { value: '2 to 3 minutes', from: 'requester' });
  assert.equal(v.state.answers.budget, undefined); assert.equal(v.state.answers.show, undefined); assert.equal(v.state.step, 'gaps');
  v = await post('api/answers', { id: 'river-watch', answers: { audience: 'Funders', funder: 'No funder rules', show: 'The map of neighbourhoods to warn first', deadline: 'This month' } });
  assert.equal(v.state.step, 'look');
  const logText = fs.readFileSync(path.join(projects, 'river-watch', '04_Working/intake-log.md'), 'utf8');
  assert.match(logText, /## The video is for\n\nA demo for partners\n\nAnswered by the requester\. Claude had found "A funding proposal"/);
  assert.match(logText, /## What they should do after\n\nSupport the pilot\n\nFound by Claude in `01_Documents\/SAMPLE-concept-note\.md`: "we want them to   support the pilot in two wards"/);
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(projects, 'river-watch', '04_Working/servid-state.json'), 'utf8')).answers, v.state.answers);
  ok('the answers of the requester are saved in the state file and in intake-log.md, and a changed answer keeps what Claude had found');

  // A second reading keeps the answers of the requester
  const wait2 = call('next_request');
  await pause(50);
  await post('api/read-documents', { id: 'river-watch' });
  const req2 = JSON.parse((await wait2).text);
  await call('save_found', { request: req2.request, found: [{ key: 'for', value: 'A funding proposal', source: src, quote: 'The video is for a funding proposal.' }] });
  v = await get('api/project?id=river-watch');
  assert.equal(v.state.answers.for.from, 'requester'); assert.equal(v.state.answers.after, undefined); assert.equal(v.state.answers.length.value, '2 to 3 minutes');
  ok('a second reading replaces what Claude found before and keeps what the requester answered');

  // A request that fails, and Claude Code closing
  const wait3 = call('next_request');
  await pause(50);
  await post('api/read-documents', { id: 'river-watch' });
  const req3 = JSON.parse((await wait3).text);
  await call('report', { request: req3.request, status: 'failed', text: 'I cannot read the file.' });
  v = await get('api/project?id=river-watch');
  assert.equal(v.state.intake.status, 'failed'); assert.equal(v.state.intake.note, 'I cannot read the file.');
  const exit = new Promise(r => child.on('exit', r));
  child.stdin.end();
  assert.equal(await exit, 0);
  await assert.rejects(fetch(base));
  ok('a failed request shows as failed, and the server stops when Claude Code closes');
  console.log('All ' + n + ' checks passed.');
} catch (e) {
  child.kill();
  console.error('FAILED after check ' + n + ': ' + (e.stack || e.message));
  process.exitCode = 1;
} finally {
  fs.rmSync(projects, { recursive: true, force: true });
}
