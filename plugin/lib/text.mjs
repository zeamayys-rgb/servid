// Servid: the text of a document, so that a quote can be checked against it (guardrail 9). No dependencies.
// .md .txt: read as they are. .docx .pptx: unpacked here. .pdf: pdftotext if it is installed, else the PDF reader of macOS.
// .doc .rtf: textutil on macOS. Returns null when the text cannot be read here: a scan, or a PDF on a computer with no reader.
import fs from 'node:fs';
import zlib from 'node:zlib';
import { spawnSync } from 'node:child_process';

const MAX = 64 * 1024 * 1024; // the most text to take from one file
const PDFKIT = 'ObjC.import("PDFKit");function run(a){const d=$.PDFDocument.alloc.initWithURL($.NSURL.fileURLWithPath(a[0]));return d.isNil()?"":ObjC.unwrap(d.string)||""}';

function run(cmd, args) { const r = spawnSync(cmd, args, { encoding: 'utf8', maxBuffer: MAX, timeout: 60_000 }); return r.status === 0 && r.stdout.trim() ? r.stdout : null; }

// The files inside a .docx or .pptx (a zip) whose names match. Reads the central directory, so streamed zips work too.
function unzip(buf, want) {
  let e = buf.length - 22; while (e >= 0 && buf.readUInt32LE(e) !== 0x06054b50) e--;
  if (e < 0) return [];
  const files = []; let p = buf.readUInt32LE(e + 16);
  for (let n = buf.readUInt16LE(e + 10); n > 0 && buf.readUInt32LE(p) === 0x02014b50; n--) {
    const method = buf.readUInt16LE(p + 10), size = buf.readUInt32LE(p + 20), len = buf.readUInt16LE(p + 28), at = buf.readUInt32LE(p + 42);
    const name = buf.toString('utf8', p + 46, p + 46 + len);
    if (want.test(name)) {
      const start = at + 30 + buf.readUInt16LE(at + 26) + buf.readUInt16LE(at + 28), data = buf.subarray(start, start + size);
      files.push({ name, text: (method === 8 ? zlib.inflateRawSync(data, { maxOutputLength: MAX }) : data).toString('utf8') });
    }
    p += 46 + len + buf.readUInt16LE(p + 30) + buf.readUInt16LE(p + 32);
  }
  return files.sort((a, b) => a.name.localeCompare(b.name, 'en', { numeric: true }));
}
const ENTITY = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
const plain = xml => xml.replace(/<\/(w|a):p>|<w:br\b[^>]*>|<a:br\b[^>]*>/g, '\n').replace(/<w:tab\/>/g, '\t').replace(/<[^>]+>/g, '')
  .replace(/&(#x?[0-9a-f]+|\w+);/gi, (m, c) => c[0] === '#' ? String.fromCodePoint(/^#x/i.test(c) ? parseInt(c.slice(2), 16) : +c.slice(1)) : ENTITY[c] ?? m);

export function textOf(file) {
  try {
    if (/\.(md|txt)$/i.test(file)) return fs.readFileSync(file, 'utf8');
    if (/\.docx$/i.test(file)) return unzip(fs.readFileSync(file), /^word\/(document|footnotes|endnotes)\.xml$/).map(f => plain(f.text)).join('\n').trim() || null;
    if (/\.pptx$/i.test(file)) return unzip(fs.readFileSync(file), /^ppt\/(slides|notesSlides)\/\w+\.xml$/).map(f => plain(f.text)).join('\n').trim() || null;
    if (/\.pdf$/i.test(file)) return run('pdftotext', [file, '-']) ?? (process.platform === 'darwin' ? run('osascript', ['-l', 'JavaScript', '-e', PDFKIT, file]) : null);
    if (/\.(doc|rtf)$/i.test(file) && process.platform === 'darwin') return run('textutil', ['-convert', 'txt', '-stdout', file]);
  } catch {} // a damaged file: its text cannot be read here
  return null;
}
// Two texts are the same words when they match without case, spaces, quote marks, hyphens and Markdown signs:
// a PDF breaks lines and words where the page does. Every other character counts, so 2.5 is not 25.
const flat = t => t.normalize('NFKC').toLowerCase().replace(/[\s‘’“”"'`*_\-­‐-―−]/g, '');
export const hasQuote = (text, quote) => flat(quote) !== '' && flat(text).includes(flat(quote));
