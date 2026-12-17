// Servid: a self-check of the plugin's code without Claude Code.
// It plays the part of Claude Code (MCP over stdin and stdout) and the part of the app (HTTP) against server/server.mjs,
// runs the helper scripts/servid.mjs as the chat door does, and checks that both write the same project files.
// Everything happens in a Servid folder that it throws away. Run: node plugin/check.mjs
import { spawn, spawnSync } from 'node:child_process';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import http from 'node:http';
import readline from 'node:readline';
import zlib from 'node:zlib';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const servidHome = fs.mkdtempSync(path.join(os.tmpdir(), 'servid-check-')), projects = path.join(servidHome, 'projects');
const env = { ...process.env, SERVID_NO_OPEN: '1', SERVID_PING_MS: '100', SERVID_HOME: servidHome, SERVID_PORT: '' };
const child = spawn('node', [path.join(here, 'server', 'server.mjs')], { env, stdio: ['pipe', 'pipe', 'ignore'] });
const helper = (...args) => { const r = spawnSync('node', [path.join(here, 'scripts', 'servid.mjs'), ...args], { env, encoding: 'utf8' }); return { code: r.status, out: r.stdout.trim(), err: r.stderr.trim() }; };
const inbox = [], waiting = [];
readline.createInterface({ input: child.stdout }).on('line', l => { const m = JSON.parse(l); const i = waiting.findIndex(w => w.test(m)); if (i >= 0) waiting.splice(i, 1)[0].resolve(m); else inbox.push(m); });
const got = test => new Promise((resolve, reject) => {
  const i = inbox.findIndex(test); if (i >= 0) return resolve(inbox.splice(i, 1)[0]);
  waiting.push({ test, resolve }); setTimeout(() => reject(new Error('No answer from the server in 5 seconds')), 5000).unref();
});
const say = m => child.stdin.write(JSON.stringify({ jsonrpc: '2.0', ...m }) + '\n');
let callId = 100;
const call = async (name, args = {}, meta) => { const id = callId++; say({ id, method: 'tools/call', params: { name, arguments: args, _meta: meta } }); const r = (await got(m => m.id === id)).result; return { text: r.content[0].text, isError: r.isError }; };
const pause = ms => new Promise(r => setTimeout(r, ms));
// A small Word file with these paragraphs: a zip with one packed file.
function docx(...paragraphs) {
  const name = Buffer.from('word/document.xml'), data = zlib.deflateRawSync('<w:document><w:body>' + paragraphs.map(p => `<w:p><w:r><w:t>${p}</w:t></w:r></w:p>`).join('') + '</w:body></w:document>');
  const local = Buffer.alloc(30), entry = Buffer.alloc(46), end = Buffer.alloc(22);
  local.writeUInt32LE(0x04034b50); local.writeUInt16LE(8, 8); local.writeUInt16LE(name.length, 26);
  entry.writeUInt32LE(0x02014b50); entry.writeUInt16LE(8, 10); entry.writeUInt32LE(data.length, 20); entry.writeUInt16LE(name.length, 28);
  end.writeUInt32LE(0x06054b50); end.writeUInt16LE(1, 10); end.writeUInt32LE(30 + name.length + data.length, 16);
  return Buffer.concat([local, name, data, entry, name, end]);
}
const month = new Date().getFullYear() + '-' + String(new Date().getMonth() + 1).padStart(2, '0');
let n = 0; const ok = what => console.log('ok ' + (++n) + ': ' + what);

try {
  say({ id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'check', version: '0' } } });
  await got(m => m.id === 1); say({ method: 'notifications/initialized' });
  say({ id: 2, method: 'tools/list' });
  assert.deepEqual((await got(m => m.id === 2)).result.tools.map(t => t.name), ['page_address', 'next_request', 'report', 'save_found']);
  const base = (await call('page_address')).text; // the web server starts at the first tool call
  assert.match(base, /^http:\/\/127\.0\.0\.1:\d+\/$/);
  ok('the server starts, lists its four tools and opens its web side at the first call');

  // The app: the page, the token and the guards
  const html = await (await fetch(base + 'prototype/')).text();
  const token = html.match(/window\.SERVID_TOKEN='([0-9a-f]{32})'/)[1];
  assert.match(html, /js\/live\.js/);
  assert.equal((await fetch(base + 'prototype/prototype.css')).status, 200);
  assert.equal((await fetch(base + 'design-system/tokens.css')).status, 200);
  assert.equal((await fetch(base + 'plugin/server/server.mjs')).status, 404);
  assert.equal((await fetch(base + 'prototype/..%2F..%2Fserver%2Fserver.mjs')).status, 404);
  assert.equal((await fetch(base + 'prototype/..%2F..%2F.mcp.json')).status, 404);
  const H = { 'x-servid-token': token, 'content-type': 'application/json' };
  const get = async p => (await fetch(base + p, { headers: H })).json();
  const post = async (p, body) => { const r = await fetch(base + p, { method: 'POST', headers: H, body: JSON.stringify(body) }); return { status: r.status, ...(await r.json()) }; };
  assert.equal((await fetch(base + 'api/state')).status, 403);
  assert.equal((await fetch(base + 'api/project', { method: 'POST', body: '{"name":"x"}' })).status, 403);
  assert.equal(await new Promise(r => http.get(base + 'prototype/', { headers: { host: 'evil.example' } }, res => r(res.statusCode))), 403);
  ok('the app is served with its token; a call with no token or a wrong host is refused, and files outside the app are not served');

  // A project folder and the folder check
  let s = await get('api/state');
  assert.equal(s.claude, 'away'); assert.equal(s.projects.length, 0); assert.equal(s.questions.length, 7); assert.equal(s.synced, null); assert.equal(s.folder, projects);
  assert.equal((await post('api/project', { name: '  ' })).status, 400);
  const empty = await post('api/project', { name: 'Empty Vidéo: test!' });
  assert.equal(empty.id, `SERVIR-Video_Empty-Video-test_${month}`); // the folder name of the plan; the accent is dropped, not the letter
  assert.equal(empty.state.step, 'check'); assert.equal(empty.check.ok, false); assert.deepEqual(empty.check.documents, []);
  for (const f of ['01_Documents', '02_Assets/screenshots', '03_Video-References', '04_Working/servid-state.json', '04_Working/scenes/index.html', '04_Working/audio', '05_Outputs']) assert.ok(fs.existsSync(path.join(projects, empty.id, f)), f);
  // The engine's check fails when the scenes folder has two root pages (found with HyperFrames 0.10.43 in version 0.1.0).
  assert.deepEqual(fs.readdirSync(path.join(projects, empty.id, '04_Working/scenes')).filter(f => /\.html?$/i.test(f)), ['index.html'], 'the template must have one root page');
  const p = await post('api/project', { name: 'River Watch', sample: true }), id = p.id, dir = path.join(projects, id);
  assert.equal(id, `SERVIR-Video_River-Watch_${month}`); assert.equal(p.path, dir);
  assert.deepEqual(p.check, { documents: ['SAMPLE-concept-note.md'], screenshots: 3, prototype: 0, logos: 0, brand: 0, references: 0, ok: true });
  const twice = await post('api/project', { name: 'River Watch' });
  assert.equal(twice.status, 409); assert.match(twice.error, /exists already/);
  fs.rmSync(path.join(dir, '02_Assets/screenshots/SAMPLE-screen-3.png'));
  assert.equal((await get('api/project?id=' + id)).check.ok, false);
  fs.writeFileSync(path.join(dir, '02_Assets/prototype/index.html'), '<p>prototype</p>');
  assert.equal((await get('api/project?id=' + id)).check.ok, true);
  assert.equal((await fetch(base + 'api/project?id=..%2F..', { headers: H })).status, 400);
  assert.equal((await fetch(base + 'api/project?id=nothing-here', { headers: H })).status, 404);
  ok('a project folder is made with its subfolders, scenes and state file, and the folder check counts the files');

  // Reading the documents: only when Claude listens
  const refused = await post('api/read-documents', { id });
  assert.equal(refused.status, 409); assert.match(refused.error, /does not listen/);
  assert.equal((await post('api/read-documents', { id: empty.id })).status, 409);
  assert.equal((await get('api/project?id=' + id)).state.intake.status, 'none');
  const wait = call('next_request', {}, { progressToken: 'p1' });
  await got(m => m.method === 'notifications/progress' && m.params.progressToken === 'p1');
  assert.equal((await get('api/state')).claude, 'waiting');
  assert.equal((await post('api/read-documents', { id })).state.intake.status, 'reading');
  const req = JSON.parse((await wait).text);
  assert.equal(req.kind, 'read-documents'); assert.deepEqual(req.documents, ['01_Documents/SAMPLE-concept-note.md']);
  assert.equal(req.folder, dir); assert.equal(req.questions.length, 7);
  assert.equal((await get('api/state')).claude, 'working');
  await call('report', { request: req.request, status: 'working', text: 'Reading SAMPLE-concept-note.md' });
  assert.equal((await get('api/project?id=' + id)).reports[0].text, 'Reading SAMPLE-concept-note.md');
  ok('a read-documents request is refused when Claude does not listen, and reaches a waiting Claude with the documents and the questions');

  // The guardrail: an answer needs a quote that is in the file
  const src = '01_Documents/SAMPLE-concept-note.md';
  let bad = await call('save_found', { request: req.request, found: [{ key: 'for', value: 'A funding proposal', source: src, quote: 'The video is for a grant application of 2 million dollars.' }] });
  assert.equal(bad.isError, true); assert.match(bad.text, /quote is not in the file/);
  bad = await call('save_found', { request: req.request, found: [{ key: 'for', value: 'A funding proposal', source: '../../etc/passwd', quote: 'root' }, { key: 'budget', value: 'x', source: src, quote: 'y' }] });
  assert.equal(bad.isError, true); assert.match(bad.text, /one of the documents/); assert.match(bad.text, /not a question/);
  assert.deepEqual((await get('api/project?id=' + id)).state.answers, {});
  const good = await call('save_found', { request: req.request, found: [
    { key: 'for', value: 'A funding proposal', source: src, quote: 'The video is for a funding proposal.' },
    { key: 'after', value: 'Support the pilot', source: src, quote: 'we want them to   support the pilot in two wards' }] });
  assert.equal(good.isError, false);
  let v = await get('api/project?id=' + id);
  assert.equal(v.state.intake.status, 'done'); assert.equal(v.state.step, 'gaps');
  assert.deepEqual(v.state.answers.for, { value: 'A funding proposal', from: 'document', source: src, quote: 'The video is for a funding proposal.', checked: true });
  assert.equal((await call('save_found', { request: req.request, found: [] })).isError, true);
  assert.equal((await get('api/state')).claude, 'away');
  ok('an answer with a quote that is not in the file, a wrong source or an unknown key is refused; a right one is saved');

  // The answers of the requester
  v = await post('api/answers', { id, answers: { for: 'A demo for partners', length: '2 to 3 minutes', budget: 'x', show: '  ' } });
  assert.deepEqual(v.state.answers.for, { value: 'A demo for partners', from: 'requester', was: { value: 'A funding proposal', source: src } });
  assert.deepEqual(v.state.answers.length, { value: '2 to 3 minutes', from: 'requester' });
  assert.equal(v.state.answers.budget, undefined); assert.equal(v.state.answers.show, undefined); assert.equal(v.state.step, 'gaps');
  v = await post('api/answers', { id, answers: { audience: 'Funders', funder: 'No funder rules', show: 'The map of neighbourhoods to warn first', deadline: 'This month' } });
  assert.equal(v.state.step, 'look');
  const logText = fs.readFileSync(path.join(dir, '04_Working/intake-log.md'), 'utf8');
  assert.match(logText, /## The video is for\n\nA demo for partners\n\nAnswered by the requester\. Claude had found "A funding proposal"/);
  assert.match(logText, /## What they should do after\n\nSupport the pilot\n\nFound by Claude in `01_Documents\/SAMPLE-concept-note\.md`: "we want them to   support the pilot in two wards"/);
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(dir, '04_Working/servid-state.json'), 'utf8')).answers, v.state.answers);
  ok('the answers of the requester are saved in the state file and in intake-log.md, and a changed answer keeps what Claude had found');

  // A second reading keeps the answers of the requester
  const wait2 = call('next_request');
  await pause(50);
  await post('api/read-documents', { id });
  const req2 = JSON.parse((await wait2).text);
  await call('save_found', { request: req2.request, found: [{ key: 'for', value: 'A funding proposal', source: src, quote: 'The video is for a funding proposal.' }] });
  v = await get('api/project?id=' + id);
  assert.equal(v.state.answers.for.from, 'requester'); assert.equal(v.state.answers.after, undefined); assert.equal(v.state.answers.length.value, '2 to 3 minutes');
  assert.equal(v.state.step, 'look'); // a reading never moves a video back
  ok('a second reading replaces what Claude found before and keeps what the requester answered');

  // The chat door: the helper works on the same files
  assert.match(helper('list').out, new RegExp('River Watch {2}\\| {2}step: look .*' + id));
  const made = helper('new', 'Chat video');
  assert.equal(made.code, 0); const chat = made.out; assert.equal(chat, path.join(projects, `SERVIR-Video_Chat-video_${month}`));
  assert.ok((await get('api/state')).projects.some(x => x.name === 'Chat video' && x.step === 'folder'));
  fs.writeFileSync(path.join(chat, '01_Documents', 'note.md'), 'We need the video in two weeks, before the board meeting.\n');
  assert.deepEqual(JSON.parse(helper('check', chat).out), { documents: ['note.md'], screenshots: 0, prototype: 0, logos: 0, brand: 0, references: 0, ok: false });
  assert.equal(JSON.parse(helper('questions').out).length, 7);
  let h = helper('found', chat, 'deadline', '01_Documents/note.md', 'We need the video tomorrow.', 'This week');
  assert.equal(h.code, 1); assert.match(h.err, /quote is not in the file/);
  assert.equal(helper('found', chat, 'deadline', '01_Documents/note.md', 'We need the video in two weeks', 'In two weeks').code, 0);
  // a Word file in a folder inside 01_Documents: found, read, and its quotes checked
  fs.mkdirSync(path.join(chat, '01_Documents', 'funder call')); fs.writeFileSync(path.join(chat, '01_Documents', 'funder call', 'rules.docx'), docx('Budget: 2.5 million.', 'The video is for the donor\u2019s review panel &amp; the city.'));
  const rules = '01_Documents/funder call/rules.docx';
  assert.deepEqual(JSON.parse(helper('check', chat).out).documents, ['funder call/rules.docx', 'note.md']);
  assert.match(helper('text', chat, rules).out, /donor\u2019s review panel & the city\./); assert.equal(helper('text', chat, '../04_Working/servid-state.json').code, 1);
  h = helper('found', chat, 'audience', rules, 'Budget: 25 million', 'Funders'); assert.equal(h.code, 1); assert.match(h.err, /quote is not in the file/);
  assert.equal(helper('found', chat, 'audience', rules, "for the donor's review panel", 'Funders').code, 0);
  fs.writeFileSync(path.join(chat, '01_Documents', 'damaged.pdf'), 'not a PDF'); // no text to read: saved, and marked as not checked
  assert.equal(helper('found', chat, 'funder', '01_Documents/damaged.pdf', 'At most 5 minutes', 'At most 5 minutes').code, 0);
  assert.match(helper('answer', chat, 'length', 'About', '1', 'minute').out, /Saved\. Questions left: for, after, show\./);
  v = await get('api/project?id=' + path.basename(chat));
  assert.equal(v.state.answers.audience.checked, true); assert.equal(v.state.answers.funder.checked, false);
  assert.equal(v.state.answers.deadline.checked, true); assert.equal(v.state.answers.length.value, 'About 1 minute'); assert.equal(v.state.step, 'gaps');
  ok('a video made by chat shows in the app, and the helper checks quotes in text and Word files, also in subfolders');

  // Approvals go in order, in code
  h = helper('approve', chat, 'outline'); assert.equal(h.code, 1); assert.match(h.err, /Approvals go in order\. Not on yet: brief/);
  // a suggestion of Claude is not an answer of the requester
  assert.equal(helper('suggest', chat, 'after', 'Support the pilot').code, 0);
  h = helper('suggest', chat, 'length', 'Up to 5 minutes'); assert.equal(h.code, 1); assert.match(h.err, /has an answer already/);
  assert.match(fs.readFileSync(path.join(chat, '04_Working/intake-log.md'), 'utf8'), /Support the pilot\n\n\*\*Suggested by Claude\. The requester has not confirmed it yet/);
  h = helper('approve', chat, 'brief'); assert.equal(h.code, 1); assert.match(h.err, /has not confirmed them: after/);
  assert.match(helper('answer', chat, 'after', 'Support the pilot').out, /Questions left: for, show\./);
  assert.equal((await get('api/project?id=' + path.basename(chat))).state.answers.after.from, 'requester');
  assert.equal(helper('approve', chat, 'brief').code, 0); assert.equal(helper('approve', chat, 'outline').code, 0);
  h = helper('can-build', chat); assert.equal(h.code, 1); assert.match(h.err, /Approvals not on: storyline/);
  assert.equal(helper('unapprove', chat, 'brief').out, 'Approval off: brief, outline');
  h = helper('hf', chat, 'render'); assert.equal(h.code, 1);
  assert.equal(helper('status', path.join(projects, 'nothing')).code, 1);
  assert.deepEqual(Object.values((await get('api/project?id=' + path.basename(chat))).state.approvals).map(a => a.on), [false, false, false, false]);
  ok('a suggestion of Claude blocks the brief until the person confirms it, approvals go in order, turning one off turns the later ones off, and nothing renders before them');

  // A request that fails, and Claude Code closing
  const wait3 = call('next_request');
  await pause(50);
  await post('api/read-documents', { id });
  const req3 = JSON.parse((await wait3).text);
  await call('report', { request: req3.request, status: 'failed', text: 'I cannot read the file.' });
  v = await get('api/project?id=' + id);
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
  fs.rmSync(servidHome, { recursive: true, force: true });
}
