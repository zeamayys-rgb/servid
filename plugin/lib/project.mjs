// Servid: the project code. The helper (scripts/servid.mjs, the chat door) and the app server (server/server.mjs)
// both use it, so that a video made by chat opens in the app and the other way round. No dependencies.
// One state file per video: <project>/04_Working/servid-state.json (docs/servid-saved-project-state.md).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { textOf, hasQuote } from './text.mjs';

export const HYPERFRAMES = '0.10.43'; // the version of the engine test (14 December 2026). Change it here only.
export const NODE_MIN = [22, 19];
export const GATES = ['brief', 'outline', 'storyline', 'final'];
export const STEPS = ['folder', 'check', 'gaps', 'look', 'brief', 'idea', 'mood', 'outline', 'voice', 'storyline', 'build', 'checks', 'review', 'delivered'];
// The questions of the Gaps step (plan, Phase 1). The app and the chat door ask the same ones.
export const QUESTIONS = [
  { key: 'for', label: 'The video is for', q: 'What is the video for?', o: ['A funding proposal', 'A demo for partners', 'Training for users', 'Public awareness'] },
  { key: 'audience', label: 'Who watches', q: 'Who watches the video?', o: ['Funders', 'Government officials', 'Technical partners', 'Communities'] },
  { key: 'after', label: 'What they should do after', q: 'What should they do after the video?', o: ['Support the pilot', 'Approve the funding', 'Start to use the tool', 'Share the video'] },
  { key: 'length', label: 'Length', q: 'How long should the video be?', o: ['About 1 minute', '2 to 3 minutes', 'Up to 5 minutes'] },
  { key: 'funder', label: 'Funder rules', q: 'Does a funder set rules for the video?', h: 'For example a length limit, or things that the video must show.', o: ['No funder rules', 'Yes, and I will add the document to the folder', 'Yes, and I will type them here'], t: 'Yes, and I will type them here' },
  { key: 'show', label: 'Must show', q: 'What is the most important thing to show on the platform?', h: 'One or two sentences are enough.', open: true },
  { key: 'deadline', label: 'Deadline', q: 'When do you need the video?', o: ['This week', 'In two weeks', 'This month', 'No deadline'] },
];
export const pluginRoot = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
export const VERSION = JSON.parse(fs.readFileSync(path.join(pluginRoot, '.claude-plugin', 'plugin.json'), 'utf8')).version; // the version lives in plugin.json only
export const home = path.resolve(process.env.SERVID_HOME || path.join(os.homedir(), 'Servid'));
export const engineDir = path.join(home, 'engine');
export const projectsDir = path.join(home, 'projects');
const FOLDERS = ['01_Documents', '02_Assets/logos', '02_Assets/screenshots', '02_Assets/prototype', '02_Assets/slides', '02_Assets/photos', '02_Assets/brand', '03_Video-References', '04_Working/audio', '05_Outputs'];
const DOC = /\.(md|txt|pdf|docx?|pptx?|rtf)$/i, IMG = /\.(png|jpe?g|webp|gif)$/i, VID = /\.(mp4|mov|webm)$/i;

// A problem that the person can do something about. The helper prints it; the app server sends it with the code.
export class Problem extends Error { constructor(code, message) { super(message); this.code = code; } }

// A folder that a sync tool watches is a bad place for the engine and for projects (Drive test, 14 December 2026).
// ponytail: this knows the usual cloud folders and names. A folder that Google Drive for desktop mirrors carries no mark to read; list such a folder in SERVID_SYNCED.
export function syncedReason(p) {
  const full = path.resolve(p), h = os.homedir();
  const roots = [
    [path.join(h, 'Library', 'CloudStorage'), 'a cloud storage folder (Google Drive, OneDrive, Dropbox)'],
    [path.join(h, 'Library', 'Mobile Documents'), 'iCloud Drive'],
    ...(process.env.SERVID_SYNCED || '').split(path.delimiter).filter(Boolean).map(r => [path.resolve(r), 'a folder listed in SERVID_SYNCED']),
  ];
  for (const [root, what] of roots) if (full === root || full.startsWith(root + path.sep)) return what;
  const hit = full.split(path.sep).find(part => /^(OneDrive|Dropbox|Google ?Drive|My Drive|iCloud ?Drive|Box)( |-|$)/i.test(part));
  return hit ? `a folder named "${hit}"` : null;
}

/* ---------- the state file ---------- */
export const slug = s => s.normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/[\s_]+/g, '-').slice(0, 60) || 'video';
// The app names a project by its folder name. Only a plain name: never a path.
export function dirOf(id) { if (!/^[A-Za-z0-9][\w.-]{0,119}$/.test(String(id))) throw new Problem(400, 'This is not a project.'); return path.join(projectsDir, String(id)); }
export const stateFile = dir => path.join(dir, '04_Working', 'servid-state.json');
export function load(dir) {
  if (!dir) throw new Problem(400, 'Give the project folder.');
  const f = stateFile(path.resolve(dir));
  if (!fs.existsSync(f)) throw new Problem(404, `${dir} is not a Servid project (no 04_Working/servid-state.json).`);
  const s = JSON.parse(fs.readFileSync(f, 'utf8'));
  s.answers ??= {}; s.intake ??= { status: 'none' };
  return s;
}
export function save(dir, st, note) {
  st.updated = new Date().toISOString();
  if (note) st.history.push({ at: st.updated, note });
  const f = stateFile(path.resolve(dir)), tmp = f + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(st, null, 1) + '\n'); fs.renameSync(tmp, f); // write whole, then swap: a stop in the middle loses nothing
}
function copyDir(from, to) { fs.mkdirSync(to, { recursive: true }); for (const e of fs.readdirSync(from, { withFileTypes: true })) { const a = path.join(from, e.name), b = path.join(to, e.name); e.isDirectory() ? copyDir(a, b) : fs.copyFileSync(a, b); } }

/* ---------- projects ---------- */
export function newProject(name, { sample = false } = {}) {
  name = String(name || '').trim().slice(0, 80);
  if (!name) throw new Problem(400, 'Give the video a name first.');
  const sync = syncedReason(projectsDir);
  if (sync) throw new Problem(409, `${projectsDir} is inside ${sync}. Set SERVID_HOME to a folder that no sync tool watches.`);
  const now = new Date(), dir = path.join(projectsDir, `SERVIR-Video_${slug(name)}_${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`);
  if (fs.existsSync(dir)) throw new Problem(409, `${dir} exists already. Continue that video, or choose another name.`);
  for (const d of FOLDERS) fs.mkdirSync(path.join(dir, d), { recursive: true });
  copyDir(path.join(pluginRoot, 'templates', 'walkthrough'), path.join(dir, '04_Working', 'scenes'));
  if (sample) copyDir(path.join(pluginRoot, 'sample'), dir); // a sample concept note and three sample screenshots; their content is made up
  const st = { version: 1, name, created: now.toISOString(), updated: null, step: 'folder', videoType: 'Platform walkthrough', language: 'English', source: sample ? 'sample' : null, choices: {},
    answers: {}, intake: { status: 'none' }, approvals: Object.fromEntries(GATES.map(g => [g, { on: false, at: null }])), driveFileIds: [], outputs: [], history: [] };
  save(dir, st, 'Project made');
  return dir;
}
export function list() {
  if (!fs.existsSync(projectsDir)) return [];
  return fs.readdirSync(projectsDir).map(n => path.join(projectsDir, n)).filter(d => fs.existsSync(stateFile(d)))
    .map(d => { const s = load(d); return { id: path.basename(d), dir: d, name: s.name, step: s.step, created: s.created, approvals: GATES.filter(g => s.approvals[g].on) }; })
    .sort((a, b) => (a.created < b.created ? 1 : -1));
}
// The files in a folder and in the folders inside it, as paths with "/". No hidden files.
function names(dir, sub, test, inside = '') {
  let found; try { found = fs.readdirSync(path.join(dir, sub, inside), { withFileTypes: true }); } catch { return []; }
  return found.filter(e => !e.name.startsWith('.')).flatMap(e => e.isDirectory() ? names(dir, sub, test, inside + e.name + '/') : e.isFile() && (!test || test.test(e.name)) ? [inside + e.name] : []).sort();
}
// The folder check. Plain code: it counts files, so it is fast and gives the same answer each time. What a document says is for the Gaps step.
export function check(dir) {
  const documents = names(dir, '01_Documents', DOC), screenshots = names(dir, '02_Assets/screenshots', IMG).length, prototype = names(dir, '02_Assets/prototype').length;
  return { documents, screenshots, prototype, logos: names(dir, '02_Assets/logos').length, brand: names(dir, '02_Assets/brand').length,
    references: names(dir, '03_Video-References').filter(n => VID.test(n) || path.posix.basename(n) === 'links.md').length, ok: documents.length > 0 && (screenshots >= 3 || prototype > 0) };
}
export function setStep(dir, to) { if (!STEPS.includes(to)) throw new Problem(400, `Unknown step. Use one of: ${STEPS.join(', ')}.`); const s = load(dir); s.step = to; save(dir, s, `Step: ${to}`); return `Step is now: ${to}`; }
export function setChoice(dir, key, value) { if (!key || !value) throw new Problem(400, 'Give a key and a value.'); const s = load(dir); s.choices[key] = value; save(dir, s, `Choice: ${key}`); return 'Saved.'; }

/* ---------- approvals: in order, and only code turns the later ones off ---------- */
export function approve(dir, gate) {
  if (!GATES.includes(gate)) throw new Problem(400, `Unknown approval. Use one of: ${GATES.join(', ')}.`);
  const s = load(dir), before = GATES.slice(0, GATES.indexOf(gate)).filter(g => !s.approvals[g].on);
  if (before.length) throw new Problem(409, `Approvals go in order. Not on yet: ${before.join(', ')}.`);
  const open = QUESTIONS.filter(q => s.answers[q.key]?.from === 'suggested').map(q => q.key);
  if (open.length) throw new Problem(409, `Claude suggested these answers and the person has not confirmed them: ${open.join(', ')}. Ask the person, then save each one with "answer".`);
  s.approvals[gate] = { on: true, at: new Date().toISOString() }; save(dir, s, `Approval on: ${gate}`); return `Approval on: ${gate}`;
}
export function unapprove(dir, gate) {
  if (!GATES.includes(gate)) throw new Problem(400, `Unknown approval. Use one of: ${GATES.join(', ')}.`);
  const s = load(dir), off = GATES.slice(GATES.indexOf(gate)).filter(g => s.approvals[g].on);
  for (const g of off) s.approvals[g] = { on: false, at: null };
  save(dir, s, `Approval off: ${off.join(', ') || gate}`); return off.length ? `Approval off: ${off.join(', ')}` : 'It was off already.';
}
export function missingForBuild(dir) { const s = load(dir); return GATES.slice(0, 3).filter(g => !s.approvals[g].on); }

/* ---------- the gap questions: what the documents answer, and what the requester answers ---------- */
function intakeLog(s) {
  const L = ['# Intake log: ' + s.name, '', 'Servid writes this file. It shows what Claude found in the documents and what the requester answered.', ''];
  for (const q of QUESTIONS) {
    const a = s.answers[q.key];
    L.push('## ' + q.label, '', a ? a.value : 'No answer yet.', '');
    if (a && a.from === 'document') L.push(`Found by Claude in \`${a.source}\`: "${a.quote}"` + (a.checked ? '' : ' (Servid could not check this quote: it could not read the text of the file.)'), '');
    if (a && a.from === 'suggested') L.push('**Suggested by Claude. The requester has not confirmed it yet.**', '');
    if (a && a.from === 'requester') L.push('Answered by the requester.' + (a.was ? ` Claude had found "${a.was.value}" in \`${a.was.source}\`.` : ''), '');
  }
  return L.join('\n');
}
const writeIntake = (dir, s) => fs.writeFileSync(path.join(dir, '04_Working', 'intake-log.md'), intakeLog(s));
// Guardrail 9, "facts come only from the folder": an answer from a document counts only with a quote that is in the file.
// found: [{key, value, source, quote}]. documents: the files that were read (default: every document of the project).
// replace: a full reading replaces what Claude found before (the app). With replace false, the answers are added one by one (the helper).
// All or nothing: one refused answer and nothing is saved, so that Claude corrects it or leaves it out.
export function saveFound(dir, found, { documents, replace = true } = {}) {
  documents ??= check(dir).documents.map(n => '01_Documents/' + n);
  const kept = {}, refused = [], texts = {};
  for (const f of Array.isArray(found) ? found : []) {
    const value = String(f.value || '').trim(), quote = String(f.quote || '').trim(), source = String(f.source || '');
    let why = '', checked = false;
    if (!QUESTIONS.some(q => q.key === f.key)) why = 'this key is not a question';
    else if (!value || !quote) why = 'the value and the quote are both needed';
    else if (value.length > 200 || quote.length > 300) why = 'the value or the quote is too long';
    else if (!documents.includes(source)) why = 'the source must be one of the documents of the project, as 01_Documents/<file>';
    else {
      if (!(source in texts)) texts[source] = textOf(path.join(dir, source));
      if (texts[source] != null && !(checked = hasQuote(texts[source], quote))) why = 'the quote is not in the file, word for word';
    }
    if (why) refused.push(f.key + ': ' + why); else kept[f.key] = { value, from: 'document', source, quote, checked };
  }
  if (refused.length) throw new Problem(422, 'Nothing is saved. Correct these answers or leave them out, then save again. ' + refused.join('; '));
  const s = load(dir);
  if (replace) for (const k of Object.keys(s.answers)) if (s.answers[k].from === 'document') delete s.answers[k];
  for (const k of Object.keys(kept)) if (s.answers[k]?.from !== 'requester') s.answers[k] = kept[k]; // an answer of the requester stays
  s.intake = { status: 'done', readAt: new Date().toISOString(), documents };
  if (STEPS.indexOf(s.step) < STEPS.indexOf('gaps')) s.step = 'gaps';
  save(dir, s, `Claude found ${Object.keys(kept).length} answers in the documents`); writeIntake(dir, s);
  return Object.keys(kept).length;
}
export function saveAnswers(dir, answers) {
  const s = load(dir); let n = 0;
  for (const [k, v] of Object.entries(answers || {})) {
    const value = String(v || '').trim().slice(0, 500), old = s.answers[k];
    if (!QUESTIONS.some(q => q.key === k) || !value || (old && old.value === value && old.from !== 'suggested')) continue;
    s.answers[k] = { value, from: 'requester', ...(old && old.from === 'document' ? { was: { value: old.value, source: old.source } } : old && old.was ? { was: old.was } : {}) }; n++;
  }
  const left = QUESTIONS.filter(q => !s.answers[q.key] || s.answers[q.key].from === 'suggested').map(q => q.key);
  if (!left.length && STEPS.indexOf(s.step) < STEPS.indexOf('look')) s.step = 'look';
  save(dir, s, n ? `The requester gave ${n} answers` : undefined); writeIntake(dir, s);
  return { saved: n, left };
}
// An answer that Claude proposes because no document gives it. It stays open until the requester confirms or changes it.
export function suggest(dir, key, value) {
  value = String(value || '').trim().slice(0, 500);
  if (!QUESTIONS.some(q => q.key === key) || !value) throw new Problem(400, 'Give the key of a question and an answer.');
  const s = load(dir);
  if (s.answers[key] && s.answers[key].from !== 'suggested') throw new Problem(409, 'This question has an answer already: ' + s.answers[key].value);
  s.answers[key] = { value, from: 'suggested' };
  save(dir, s, `Claude suggested an answer: ${key}`); writeIntake(dir, s);
  return 'Saved as a suggestion. The brief cannot be approved before the person confirms it.';
}
