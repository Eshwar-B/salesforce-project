// Makes one PDF book from all notes:  node "_source/build-pdf.mjs"
// Needs Google Chrome or Microsoft Edge. No npm packages. All temporary files stay in this folder and are deleted at the end.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { pages, css, esc, inline, short, problems, ROOT } from './build.mjs';

const SRC = path.dirname(fileURLToPath(import.meta.url));
const TMP = path.join(ROOT, '.pdf-build');
const PDF = path.join(ROOT, 'LWC-Complete-Notes.pdf');
const DATE = '30 December 2026';
const KEEP = process.argv.includes('--keep'); // keep the temporary files, to look for problems

if (problems.length) { console.error('Correct the problems first.'); process.exit(1); }
const browser = [process.env.BROWSER_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find((f) => f && fs.existsSync(f));
if (!browser) { console.error('Chrome or Edge was not found. Set BROWSER_PATH.'); process.exit(1); }

/* ---------- one document: ids and links get the number of the module ---------- */
const key = (p) => `m${p.file.slice(0, 2)}`;
const byOut = Object.fromEntries(pages.map((p) => [p.out, p]));
function chapter(p) {
    const k = key(p);
    const h0 = (at) => src.slice(at, src.indexOf('</table>', at)).split('<tr>').length - 2; // rows without the header
    let src = p.html
        .replace(/ id="(?!ah\d)([^"]+)"/g, (m, id) => ` id="${k}-${id}"`)
        .replace(/<a href="([^"]+)">([\s\S]*?)<\/a>/g, (m, u, t) => {
            if (/^https?:/.test(u)) return m;
            const [f, a] = u.split('#'); const target = f ? byOut[f] : p;
            return target ? `<a href="#${key(target)}${a ? `-${a}` : ''}">${t}</a>` : t; // a link to a file has no use in the PDF
        })
        .replace(/<details><summary>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/g, '<div class="qa"><p class="q">$1</p>$2</div>');
    const h = src
        .replace(/<div class="tw">(?=<table>[\s\S]*?<\/table>)/g, (m, at) => (h0(at) <= 8 ? '<div class="tw short">' : m))
        // only modules and topics are real headings, so the bookmarks stay short
        .replace(/<h([34])((?: [^>]*)?)>([\s\S]*?)<\/h\1>/g, (m, n, at, t) => `<div${/class="/.test(at) ? at.replace('class="', `class="h${n} `) : `${at} class="h${n}"`}>${t}</div>`);
    return `<section class="mod" id="${k}" style="page:${k}">${h}</section>`;
}
const cssText = (s) => s.replace(/["\\]/g, '\\$&');
const running = pages.map((p) => `@page ${key(p)}{@top-left{content:"${cssText(p.ctx.title)}";font:9pt "Segoe UI",sans-serif;color:#51606e;border-bottom:.6pt solid #d8dfe6;margin-bottom:5mm;vertical-align:bottom;padding-bottom:1.5mm;width:100%}}`).join('\n');

const topics = pages.reduce((a, p) => a + p.ctx.toc.filter((t) => /^\d+\.\d+ /.test(t[2])).length, 0);
const cover = `<section class="cover"><div class="band"><p class="kind">Complete study and revision notes</p><p class="big">Lightning Web Components</p><p class="sub">From zero to the level of a Salesforce developer with three years of experience. HTML, CSS, JavaScript and SLDS are explained inside LWC.</p></div>
<svg viewBox="0 0 680 290" role="img" aria-label="A component contains smaller components"><g font-family="Consolas,monospace" font-size="15">
<rect x="1.5" y="1.5" width="677" height="287" rx="10" fill="#fff" stroke="#0b5cab" stroke-width="3"/><text x="22" y="33" fill="#0b5cab" font-weight="700">&lt;c-contact-manager&gt;</text>
<rect x="22" y="52" width="400" height="215" rx="8" fill="#e9f2fb" stroke="#6f9fcd" stroke-width="2"/><text x="40" y="81" fill="#1a2530">&lt;template for:each={contacts}&gt;</text>
<rect x="40" y="98" width="364" height="66" rx="6" fill="#fff" stroke="#6f9fcd" stroke-width="2"/><text x="56" y="126" fill="#1a2530">&lt;c-contact-card</text><text x="80" y="148" fill="#1a2530">contact={contact}&gt;</text>
<rect x="40" y="180" width="364" height="66" rx="6" fill="#fff" stroke="#6f9fcd" stroke-width="2"/><text x="56" y="208" fill="#1a2530">&lt;c-contact-card</text><text x="80" y="230" fill="#1a2530">contact={contact}&gt;</text>
<rect x="444" y="52" width="214" height="98" rx="8" fill="#eaf6ef" stroke="#7fb598" stroke-width="2"/><text x="460" y="81" fill="#1a2530">@wire(getContacts)</text><text x="460" y="106" fill="#1a2530">@api recordId</text>
<rect x="444" y="169" width="214" height="98" rx="8" fill="#fdf4e3" stroke="#d2a963" stroke-width="2"/><text x="460" y="198" fill="#1a2530">onedit={openForm}</text><text x="460" y="223" fill="#1a2530">refreshApex()</text></g></svg>
<div class="foot"><div><b>Release</b>Winter '27, API version 68.0</div><div><b>Content</b>15 modules, ${topics} topics, cheat sheets, glossary</div><div><b>Date</b>${DATE}</div></div></section>`;

const entries = (p) => (/^(00|17|18|19)-/.test(p.file) ? [] : p.ctx.toc); // small parts of the other pages are not in the contents
function book(pageOf) {
    const row = (cls, id, text) => `<a class="${cls}" href="#${id}"><span class="tx">${inline(text)}</span><span class="dots"></span><span class="pg">${pageOf[id] ?? 0}</span></a>`;
    const toc = pages.map((p) => `<div class="tocm">${row('mod', key(p), short(p.ctx.title))}${entries(p).map((t) => row('sub', `${key(p)}-${t[1]}`, t[2])).join('')}</div>`).join('');
    return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Lightning Web Components: complete study and revision notes</title><style>${css}\n${fs.readFileSync(path.join(SRC, 'book.css'), 'utf8')}\n${running}</style></head><body>${cover}<section class="toc" id="contents"><h1>Contents</h1><div class="toccols">${toc}</div></section>${pages.map(chapter).join('\n')}</body></html>`;
}

/* ---------- print, read the page numbers, print again with the numbers ---------- */
function print(html, file) {
    const page = path.join(TMP, 'book.html');
    fs.writeFileSync(page, html);
    fs.rmSync(file, { force: true });
    execFileSync(browser, ['--headless=new', '--disable-gpu', '--no-first-run', '--disable-extensions', '--disable-sync', '--disable-background-networking', '--disable-component-update', `--user-data-dir=${path.join(TMP, 'profile')}`, '--no-pdf-header-footer', '--generate-pdf-document-outline', `--print-to-pdf=${file}`, pathToFileURL(page).href], { stdio: 'ignore', timeout: 240000 });
    if (!fs.existsSync(file)) throw new Error('The browser did not make a PDF.');
}
// The PDF contains "name -> page object" for every link target, and the page objects in the order of the book.
function pageNumbers(file) {
    const s = fs.readFileSync(file, 'latin1');
    const obj = (n) => { const a = s.search(new RegExp(`(?:^|[\\r\\n])${n} 0 obj`)); return s.slice(a, s.indexOf('endobj', a)); };
    const order = [];
    const visit = (n) => { const o = obj(n); if (/\/Type\s*\/Pages/.test(o)) [...o.match(/\/Kids\s*\[([^\]]*)\]/)[1].matchAll(/(\d+) 0 R/g)].forEach((m) => visit(m[1])); else order.push(n); };
    const root = obj(s.match(/\/Root\s+(\d+) 0 R/)[1]);
    visit(root.match(/\/Pages\s+(\d+) 0 R/)[1]);
    const at = Object.fromEntries(order.map((n, i) => [n, i + 1]));
    const dests = obj(root.match(/\/Dests\s+(\d+) 0 R/)[1]);
    const names = {};
    for (const m of dests.matchAll(/\/([^\s/[\]]+)\s*\[(\d+) 0 R/g)) names[m[1].replace(/#([0-9A-Fa-f]{2})/g, (x, h) => String.fromCharCode(parseInt(h, 16)))] = at[m[2]];
    return { names, count: order.length };
}

fs.rmSync(TMP, { recursive: true, force: true });
fs.mkdirSync(TMP, { recursive: true });
try {
    const first = path.join(TMP, 'first.pdf'), last = path.join(TMP, 'last.pdf');
    print(book({}), first);
    const one = pageNumbers(first);
    print(book(one.names), last);
    const two = pageNumbers(last);
    const targets = pages.flatMap((p) => [key(p), ...entries(p).map((t) => `${key(p)}-${t[1]}`)]);
    const wrong = targets.filter((t) => !two.names[t] || one.names[t] !== two.names[t]);
    if (wrong.length) throw new Error(`Page numbers in the contents are not correct: ${wrong.slice(0, 5).join(', ')}`);
    fs.copyFileSync(last, PDF);
    if (KEEP) fs.writeFileSync(path.join(TMP, 'pages.json'), JSON.stringify(two, null, 1));
    console.log(`\n${path.basename(PDF)}: ${two.count} pages, ${(fs.statSync(PDF).size / 1048576).toFixed(1)} MB, ${targets.length} entries in the contents`);
} finally {
    if (!KEEP) fs.rmSync(TMP, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 });
}
