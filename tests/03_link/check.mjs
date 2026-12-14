// Servid link test: a self-check of plugin/server.mjs without Claude Code.
// It plays the part of Claude Code (MCP over stdin and stdout) and the part of the page (HTTP).
// Run: node check.mjs
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import http from 'node:http';
import readline from 'node:readline';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const out = fs.mkdtempSync(path.join(os.tmpdir(), 'servid-link-check-')); // keeps the log of the real test clean
const child = spawn('node', [path.join(here, 'plugin', 'server.mjs')], { env: { ...process.env, SERVID_NO_OPEN: '1', SERVID_PING_MS: '100', SERVID_OUT: out }, stdio: ['pipe', 'pipe', 'pipe'] });
const inbox = [], waiting = [];
readline.createInterface({ input: child.stdout }).on('line', l => { const m = JSON.parse(l); const i = waiting.findIndex(w => w.test(m)); if (i >= 0) waiting.splice(i, 1)[0].resolve(m); else inbox.push(m); });
const got = test => new Promise((resolve, reject) => {
  const i = inbox.findIndex(test); if (i >= 0) return resolve(inbox.splice(i, 1)[0]);
  waiting.push({ test, resolve }); setTimeout(() => reject(new Error('No answer from the server in 5 seconds')), 5000).unref();
});
const say = m => child.stdin.write(JSON.stringify({ jsonrpc: '2.0', ...m }) + '\n');
const call = (id, name, args = {}, meta) => say({ id, method: 'tools/call', params: { name, arguments: args, _meta: meta } });
const answer = async id => JSON.parse((await got(m => m.id === id)).result.content[0].text);
const base = await new Promise(r => readline.createInterface({ input: child.stderr }).on('line', l => { const m = l.match(/http:\/\/127\.0\.0\.1:\d+\//); if (m) r(m[0]); }));
const pause = ms => new Promise(r => setTimeout(r, ms));
let n = 0; const ok = what => console.log('ok ' + (++n) + ': ' + what);

try {
  // Claude Code side: start
  say({ id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'check', version: '0' } } });
  assert.equal((await got(m => m.id === 1)).result.protocolVersion, '2025-06-18');
  say({ method: 'notifications/initialized' });
  say({ id: 2, method: 'tools/list' });
  assert.deepEqual((await got(m => m.id === 2)).result.tools.map(t => t.name), ['page_address', 'next_request', 'report']);
  call(3, 'page_address');
  assert.equal((await got(m => m.id === 3)).result.content[0].text, base);
  ok('the server starts and lists its three tools');

  // Page side: the token and the guards
  const html = await (await fetch(base)).text();
  const token = html.match(/var T='([0-9a-f]{32})'/)[1];
  const H = { 'x-servid-token': token, 'content-type': 'application/json' };
  const state = async () => (await fetch(base + 'api/state', { headers: H })).json();
  const post = body => fetch(base + 'api/request', { method: 'POST', headers: H, body: JSON.stringify(body) });
  assert.equal((await fetch(base + 'api/state')).status, 403);
  assert.equal((await fetch(base + 'api/request', { method: 'POST', body: '{"kind":"ping"}' })).status, 403);
  const wrongHost = await new Promise(r => http.get(base, { headers: { host: 'evil.example' } }, res => r(res.statusCode)));
  assert.equal(wrongHost, 403);
  assert.equal((await post({ kind: 'delete everything' })).status, 400);
  assert.equal((await post({ kind: 'stop' })).status, 409); // Claude does not wait yet, so a stop must not wait in the queue
  assert.equal((await state()).requests.length, 0);
  ok('a call with no token, a wrong host or an unknown kind is refused');

  // A request reaches a waiting call
  assert.equal((await state()).claude, 'away');
  call(10, 'next_request', {}, { progressToken: 'p1' });
  await got(m => m.method === 'notifications/progress' && m.params.progressToken === 'p1');
  assert.equal((await state()).claude, 'waiting');
  ok('a waiting call sends keep-alive messages');
  await post({ kind: 'ping' });
  assert.deepEqual(await answer(10), { id: 1, kind: 'ping', text: '' });
  assert.equal((await state()).claude, 'working');
  call(11, 'report', { id: 1, status: 'working', text: 'Started' }); await got(m => m.id === 11);
  call(12, 'report', { id: 1, status: 'done', text: 'pong' }); await got(m => m.id === 12);
  let s = await state();
  assert.deepEqual(s.requests[0].reports.map(r => r.status + ':' + r.text), ['working:Started', 'done:pong']);
  assert.equal(s.claude, 'away');
  ok('a request reaches the waiting call, and the reports reach the page');

  // A request that arrives while Claude works waits in the queue
  await post({ kind: 'ask', text: 'Is this a test?' });
  assert.equal((await state()).queued, 1);
  call(13, 'next_request');
  assert.deepEqual(await answer(13), { id: 2, kind: 'ask', text: 'Is this a test?' });
  call(14, 'report', { id: 2, status: 'done', text: 'Yes.' }); await got(m => m.id === 14);
  call(15, 'report', { id: 99, status: 'done', text: 'x' });
  assert.equal((await got(m => m.id === 15)).result.isError, true);
  ok('a request waits in the queue until Claude asks for it');

  // A cancelled wait gets no request
  call(20, 'next_request');
  await pause(50);
  say({ method: 'notifications/cancelled', params: { requestId: 20 } });
  await pause(50);
  s = await state();
  assert.equal(s.waits.at(-1).how, 'cancelled');
  assert.equal(s.claude, 'away');
  await post({ kind: 'ping' });
  await pause(50);
  assert.equal(inbox.some(m => m.id === 20), false);
  assert.equal((await state()).queued, 1);
  ok('a cancelled wait takes no request: the request stays in the queue');

  // A second waiting call replaces the first
  call(21, 'next_request');
  assert.equal((await answer(21)).id, 3);
  call(22, 'next_request');
  await pause(50);
  call(23, 'next_request');
  assert.equal((await answer(22)).kind, 'superseded');
  ok('a newer waiting call replaces an older one');

  // A request for later
  assert.equal((await (await post({ kind: 'ping', delaySeconds: 0.2 })).json()).delay, 0.2);
  assert.equal((await answer(23)).kind, 'ping');
  ok('a request for later arrives later');

  // Claude Code closes
  const exit = new Promise(r => child.on('exit', r));
  child.stdin.end();
  assert.equal(await exit, 0);
  await assert.rejects(fetch(base));
  ok('the server stops when Claude Code closes, so the page shows "not connected"');
  console.log('All ' + n + ' checks passed.');
} catch (e) {
  child.kill();
  console.error('FAILED after check ' + n + ': ' + e.message);
  process.exit(1);
}
