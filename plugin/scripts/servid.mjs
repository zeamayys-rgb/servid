#!/usr/bin/env node
// Servid helper, for the chat door (/servid:start). No dependencies. It checks the computer, installs the video engine once,
// makes a video project folder, saves steps and answers, keeps the approvals in order, and runs the pinned HyperFrames.
// The project code is in ../lib/project.mjs: the app server uses the same code, so both doors write the same files.
// It never reads Claude credentials and never touches ~/.claude.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import * as P from '../lib/project.mjs';
import { textOf } from '../lib/text.mjs';

const { HYPERFRAMES, NODE_MIN, home, engineDir, projectsDir } = P;
const hfBin = path.join(engineDir, 'node_modules', '.bin', process.platform === 'win32' ? 'hyperframes.cmd' : 'hyperframes');
const hfEnv = { ...process.env, HYPERFRAMES_NO_TELEMETRY: '1', HYPERFRAMES_CACHE_DIR: path.join(engineDir, '.hf-cache') };

const out = s => console.log(s);
function fail(msg) { console.error('Servid: ' + msg); process.exit(1); }
function run(cmd, args, opts = {}) { return spawnSync(cmd, args, { encoding: 'utf8', ...opts }); }
function version(cmd, args = ['-version']) { const r = run(cmd, args); return r.status === 0 ? (r.stdout || r.stderr).split('\n')[0].trim() : null; }
function engineVersion() { try { return JSON.parse(fs.readFileSync(path.join(engineDir, 'node_modules', 'hyperframes', 'package.json'), 'utf8')).version; } catch { return null; } }
const project = dir => { if (!dir) fail('Give the project folder.'); return path.resolve(dir); };

function doctor() {
  const rows = []; let ok = true;
  const add = (name, good, text, fix) => { rows.push({ name, ok: good, text, fix: good ? undefined : fix }); if (!good) ok = false; };
  const [maj, min] = process.versions.node.split('.').map(Number);
  add('Node.js', maj > NODE_MIN[0] || (maj === NODE_MIN[0] && min >= NODE_MIN[1]), process.versions.node, `Install Node.js ${NODE_MIN.join('.')} or later from nodejs.org (on a Mac with Homebrew: brew install node).`);
  const ff = version('ffmpeg'), fp = version('ffprobe');
  add('FFmpeg', !!ff && !!fp, ff || 'not found', 'Install FFmpeg on this computer (on a Mac with Homebrew: brew install ffmpeg). It cannot sit inside the project folder.');
  const sync = P.syncedReason(home);
  add('Servid folder', !sync, home, `This folder is inside ${sync}. Set SERVID_HOME to a folder that no sync tool watches.`);
  const ev = engineVersion();
  add('Video engine', ev === HYPERFRAMES, ev ? `HyperFrames ${ev}` : 'not installed', `Run the setup: it installs HyperFrames ${HYPERFRAMES} once in ${engineDir}.`);
  let free = null; try { const s = fs.statfsSync(fs.existsSync(home) ? home : os.homedir()); free = Math.round(s.bavail * s.bsize / 1e9 * 10) / 10; } catch {}
  if (free != null) add('Free disk space', free >= 2, `${free} GB`, 'The engine needs about 0.4 GB, and each video needs room for its renders. Free some space.');
  if (process.argv.includes('--json')) out(JSON.stringify({ ok, home, engineDir, projectsDir, hyperframes: HYPERFRAMES, rows }, null, 1));
  else { for (const r of rows) out(`${r.ok ? 'OK  ' : 'FIX '} ${r.name}: ${r.text}${r.fix ? '\n     ' + r.fix : ''}`); out(ok ? 'Ready.' : 'Not ready yet.'); }
  process.exit(ok ? 0 : 1);
}

function setup() {
  const sync = P.syncedReason(home); if (sync) fail(`${home} is inside ${sync}. Set SERVID_HOME to a folder that no sync tool watches.`);
  fs.mkdirSync(engineDir, { recursive: true }); fs.mkdirSync(projectsDir, { recursive: true });
  const pkg = path.join(engineDir, 'package.json');
  if (!fs.existsSync(pkg)) fs.writeFileSync(pkg, JSON.stringify({ name: 'servid-engine', private: true, description: 'The video engine of Servid. Installed once for this computer.' }, null, 1) + '\n');
  if (engineVersion() !== HYPERFRAMES) {
    out(`Installing HyperFrames ${HYPERFRAMES} in ${engineDir} (about 120 MB) ...`);
    const r = run(process.platform === 'win32' ? 'npm.cmd' : 'npm', ['install', '--save-exact', '--no-audit', '--no-fund', `hyperframes@${HYPERFRAMES}`], { cwd: engineDir, stdio: 'inherit' });
    if (r.status !== 0) fail('npm could not install HyperFrames. Check the internet connection and run the setup again.');
  } else out(`HyperFrames ${HYPERFRAMES} is installed.`);
  out('Getting the browser that HyperFrames renders with (about 210 MB the first time) ...');
  const b = run(hfBin, ['browser', 'ensure'], { env: hfEnv, stdio: 'inherit' });
  if (b.status !== 0) fail('HyperFrames could not get its browser. Run the setup again with an internet connection.');
  out('Setup done.');
}

function list() {
  const rows = P.list().map(p => `${p.name}  |  step: ${p.step}  |  approvals on: ${p.approvals.join(', ') || 'none'}  |  ${p.dir}`);
  out(rows.length ? rows.join('\n') : 'No videos yet.');
}
function status(dir) { const s = P.load(dir); out(JSON.stringify({ name: s.name, step: s.step, approvals: s.approvals, source: s.source, choices: s.choices, answers: s.answers, outputs: s.outputs, lastChanges: s.history.slice(-5) }, null, 1)); }
function canBuild(dir) { const missing = P.missingForBuild(dir); if (missing.length) fail(`The build cannot start. Approvals not on: ${missing.join(', ')}.`); out('The build can start.'); }
function hf(dir, ...args) {
  P.load(dir);
  if (!fs.existsSync(hfBin)) fail('The video engine is not installed. Run the setup first.');
  if (!args.length) fail('Give a HyperFrames command, for example: check, render.');
  if (args[0] === 'usage') fail('Servid never runs "hyperframes usage": that command reads the Claude sign-in.');
  if (['share', 'publish', 'login', 'deploy'].includes(args[0])) fail(`Servid does not run "hyperframes ${args[0]}": videos stay on this computer.`);
  if (args[0] === 'render') { const missing = P.missingForBuild(dir); if (missing.length) fail(`No render before the approvals. Not on: ${missing.join(', ')}.`); }
  const r = run(hfBin, args, { cwd: path.join(path.resolve(dir), '04_Working', 'scenes'), env: hfEnv, stdio: 'inherit' });
  process.exit(r.status ?? 1);
}

const [cmd, ...rest] = process.argv.slice(2).filter(a => a !== '--json');
const commands = {
  doctor, setup, list,
  where: () => out(JSON.stringify({ home, engineDir, projectsDir, hyperframes: HYPERFRAMES }, null, 1)),
  new: () => out(P.newProject(rest.join(' '))),
  status: () => status(rest[0]),
  check: () => { P.load(rest[0]); out(JSON.stringify(P.check(project(rest[0])), null, 1)); },
  step: () => out(P.setStep(rest[0], rest[1])),
  choice: () => out(P.setChoice(rest[0], rest[1], rest.slice(2).join(' '))),
  questions: () => out(JSON.stringify(P.QUESTIONS.map(q => ({ key: q.key, question: q.q, choices: q.o || [], hint: q.h })), null, 1)),
  // The text of a document, as the quote check reads it.
  text: () => { P.load(rest[0]); const docs = P.check(project(rest[0])).documents, name = String(rest[1] || '').replace(/^01_Documents\//, ''); if (!docs.includes(name)) fail('Give one of the documents: ' + docs.join(' | ')); out(textOf(path.join(project(rest[0]), '01_Documents', name)) ?? fail('Servid cannot read the text of this file on this computer. Open it another way; Servid saves its quotes as not checked.')); },
  // An answer that a document gives. The quote must be in the file, word for word.
  found: () => { P.load(rest[0]); P.saveFound(project(rest[0]), [{ key: rest[1], source: rest[2], quote: rest[3], value: rest.slice(4).join(' ') }], { replace: false }); out('Saved, with its source and quote.'); },
  // An answer that the requester gave.
  answer: () => { P.load(rest[0]); const r = P.saveAnswers(project(rest[0]), { [rest[1]]: rest.slice(2).join(' ') }); out(r.saved ? `Saved. Questions left: ${r.left.join(', ') || 'none'}.` : 'Nothing is saved: give the key of a question and an answer.'); },
  // An answer that Claude proposes. It is not the answer of the requester until they confirm it.
  suggest: () => { P.load(rest[0]); out(P.suggest(project(rest[0]), rest[1], rest.slice(2).join(' '))); },
  approve: () => out(P.approve(rest[0], rest[1])),
  unapprove: () => out(P.unapprove(rest[0], rest[1])),
  'can-build': () => canBuild(rest[0]),
  hf: () => hf(...rest),
};
if (!commands[cmd]) { out(`Servid helper. Commands:\n  doctor [--json]            check this computer\n  setup                      install the video engine once\n  where                      show the Servid folders\n  new "<name>"               make a video project folder\n  list                       list the videos\n  status <project>           show the state of a video\n  check <project>            count the documents, screenshots and other files\n  step <project> <step>      save the current step\n  choice <project> <key> <value>   save a choice\n  questions                  show the gap questions and their keys\n  text <project> <document>  print the text of a document (PDF, Word, slides, text)\n  found <project> <key> <source> "<quote>" <value>   save an answer that a document gives\n  answer <project> <key> <value>   save an answer of the requester\n  suggest <project> <key> <value>  save a suggestion of Claude, open until the person confirms it\n  approve <project> <brief|outline|storyline|final>\n  unapprove <project> <gate> turn an approval off, with the later ones\n  can-build <project>        check approvals 1 to 3\n  hf <project> <args...>     run the pinned HyperFrames in the scenes folder`); process.exit(cmd ? 1 : 0); }
try { commands[cmd](); } catch (e) { if (e instanceof P.Problem) fail(e.message); throw e; }
