// Builds the HTML notes from _source/*.md and the real code in ../code.
// Run from anywhere:  node "_source/build.mjs"      (no npm packages needed)
// The PDF book is made by build-pdf.mjs, which uses the pages from this file.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SRC = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.dirname(SRC);
const APP = path.join(ROOT, 'code', 'force-app', 'main', 'default');
const OUT = path.join(ROOT, 'notes');
const problems = [];
const printed = new Set(); // code files that are shown somewhere in the notes
const shownIn = {}; // component name -> topics that show its code

/* ---------- helpers ---------- */
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const slug = (s) => s.toLowerCase().replace(/<[^>]+>|`/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function inline(s) {
    const keep = [];
    const hold = (html) => `\u0001${keep.push(html) - 1}\u0002`;
    s = s.replace(/\\\|/g, '|');
    s = s.replace(/`([^`]+)`/g, (m, c) => hold(`<code>${esc(c)}</code>`));
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, t, u) => hold(`<a href="${esc(u)}">${inline(t)}</a>`));
    s = esc(s);
    s = s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?!\w)/g, '$1<em>$2</em>');
    while (/\u0001/.test(s)) s = s.replace(/\u0001(\d+)\u0002/g, (m, i) => keep[+i]);
    return s;
}

/* ---------- syntax highlighting ---------- */
const KW = {
    js: 'import|from|export|default|class|extends|const|let|var|function|return|if|else|for|of|in|while|switch|case|break|continue|new|this|super|static|get|set|async|await|try|catch|finally|throw|typeof|instanceof|null|undefined|true|false|delete|void',
    apex: 'public|private|protected|global|with|without|inherited|sharing|class|static|final|void|return|new|if|else|for|while|try|catch|finally|throw|List|Map|Set|String|Integer|Decimal|Boolean|Id|Date|Datetime|insert|update|delete|upsert|as|user|system|null|true|false|this|extends|implements|virtual|override|SELECT|FROM|WHERE|LIMIT|ORDER|BY|AND|OR|LIKE|IN|USER_MODE|WITH|ASC|DESC|NULLS|LAST|interface|enum'
};
function hl(code, lang) {
    const run = (re, cls) => {
        let out = '', last = 0, m;
        while ((m = re.exec(code))) {
            if (!m[0]) { re.lastIndex++; continue; }
            out += esc(code.slice(last, m.index));
            const i = m.slice(1).findIndex((x) => x !== undefined);
            out += `<span class="${cls[i]}">${esc(m[0])}</span>`;
            last = m.index + m[0].length;
        }
        return out + esc(code.slice(last));
    };
    if (lang === 'js' || lang === 'json' || lang === 'java' || lang === 'graphql')
        return run(new RegExp(`(\\/\\*[\\s\\S]*?\\*\\/|\\/\\/[^\\n]*)|('(?:[^'\\\\\\n]|\\\\.)*'|"(?:[^"\\\\\\n]|\\\\.)*"|\`(?:[^\`\\\\]|\\\\.)*\`)|(@[A-Za-z]+)|\\b(${KW.js})\\b|\\b(\\d[\\d_.]*)\\b`, 'g'), ['c', 's', 'd', 'k', 'n']);
    if (lang === 'apex')
        return run(new RegExp(`(\\/\\*[\\s\\S]*?\\*\\/|\\/\\/[^\\n]*)|('(?:[^'\\\\\\n]|\\\\.)*')|(@[A-Za-z]+)|\\b(${KW.apex})\\b|\\b(\\d[\\d_.]*)\\b`, 'g'), ['c', 's', 'd', 'k', 'n']);
    if (lang === 'html' || lang === 'xml')
        return run(/(<!--[\s\S]*?-->)|("[^"]*")|(\{[^{}]*\})|(<\/?[\w:.-]+|\/?>)|(\s[\w:.-]+(?==))/g, ['c', 's', 'd', 'k', 'a']);
    if (lang === 'css')
        return run(/(\/\*[\s\S]*?\*\/)|("[^"]*"|'[^']*')|(--[\w-]+)|(@[\w-]+|:host|::?[\w-]+(?=[^;{}]*\{))|(#[0-9a-fA-F]{3,8}\b|\b\d[\d.]*(?:px|rem|em|%|fr|s|ms)?)/g, ['c', 's', 'd', 'k', 'n']);
    if (lang === 'bash') return run(/(#[^\n]*)|('[^']*'|"[^"]*")|((?<=\s)--?[\w-]+)/g, ['c', 's', 'a']);
    return esc(code);
}
const langOf = (f) => ({ '.js': 'js', '.html': 'html', '.css': 'css', '.xml': 'xml', '.cls': 'apex', '.json': 'json', '.cmp': 'xml' })[path.extname(f)] || 'text';
const codeBlock = (code, lang, title) =>
    `<figure class="code${code.trim().split('\n').length > 26 ? ' long' : ''}">${title ? `<figcaption>${esc(title)}</figcaption>` : ''}<pre><code>${hl(code.replace(/\s+$/, ''), lang)}</code></pre></figure>`;

/* ---------- code taken from the real project ---------- */
function lwcBundle(spec, ctx) {
    const [name, parts] = spec.split(':').map((x) => x.trim());
    const dir = path.join(APP, 'lwc', name);
    if (!fs.existsSync(dir)) { problems.push(`Missing LWC ${name}`); return ''; }
    if (ctx.now) (shownIn[name] ??= new Set()).add(ctx.now);
    const order = ['html', 'js', 'css', 'js-meta.xml'];
    const want = parts ? parts.split(',').map((x) => x.trim().replace(/^xml$/, 'js-meta.xml')) : order;
    return want.map((ext) => {
        const f = path.join(dir, `${name}.${ext}`);
        if (!fs.existsSync(f)) { if (parts) problems.push(`Missing ${name}.${ext}`); return ''; }
        printed.add(f);
        return codeBlock(fs.readFileSync(f, 'utf8'), langOf(f), `lwc/${name}/${name}.${ext}`);
    }).join('\n');
}
function srcFile(rel) {
    const f = rel.startsWith('/') ? path.join(ROOT, 'code', rel) : path.join(APP, rel);
    if (!fs.existsSync(f)) { problems.push(`Missing file ${rel}`); return ''; }
    printed.add(f);
    return codeBlock(fs.readFileSync(f, 'utf8'), langOf(f), rel.replace(/^\//, ''));
}

// appendix: every component with its topics and the places where it can be used
const PLACE = { lightning__RecordPage: 'Record page', lightning__AppPage: 'App page', lightning__HomePage: 'Home page', lightning__RecordAction: 'Quick action', lightning__FlowScreen: 'Flow screen', lightning__FlowAction: 'Flow action', lightning__UtilityBar: 'Utility bar', lightning__UrlAddressable: 'Own URL', lightning__Tab: 'Tab', lightningCommunity__Page: 'Site page', lightningCommunity__Default: '' };
function componentIndex() {
    const rows = fs.readdirSync(path.join(APP, 'lwc')).filter((n) => fs.existsSync(path.join(APP, 'lwc', n, `${n}.js-meta.xml`))).map((n) => {
        const xml = fs.readFileSync(path.join(APP, 'lwc', n, `${n}.js-meta.xml`), 'utf8');
        const visual = fs.existsSync(path.join(APP, 'lwc', n, `${n}.html`));
        const places = [...xml.matchAll(/<target>(.*?)<\/target>/g)].map((m) => PLACE[m[1]] ?? m[1]).filter(Boolean);
        const topics = [...(shownIn[n] ?? [])];
        if (!topics.length) problems.push(`Component ${n} is not shown in any topic`);
        return `<tr><td><code>${n}</code></td><td>${topics.join(', ')}</td><td>${/<isExposed>true/.test(xml) ? places.join(', ') : visual ? 'Inside another component' : 'Module without a template'}</td></tr>`;
    });
    return `<div class="tw"><table><thead><tr><th>Component</th><th>Topic</th><th>Can be used in</th></tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
}

/* ---------- diagrams: positions are calculated, so labels cannot overlap ---------- */
const CH = 7.7, LH = 18;
const wrap = (t, max) => {
    const out = [''];
    t.trim().split(/\s+/).forEach((w) => {
        const l = out[out.length - 1];
        if (l && (l + ' ' + w).length > max) out.push(w); else out[out.length - 1] = l ? l + ' ' + w : w;
    });
    return out;
};
const textAt = (lines, x, y, cls = '', anchor = 'middle') =>
    lines.map((l, i) => `<text x="${x}" y="${y + i * LH}" text-anchor="${anchor}" class="${cls}">${esc(l)}</text>`).join('');
let arrowId = 0; // every diagram gets its own arrowhead id
const svg = (w, h, body, title) =>
    `<div class="diagram"><svg viewBox="0 0 ${Math.ceil(w)} ${Math.ceil(h)}" width="${Math.ceil(w)}" role="img" aria-label="${esc(title || 'Diagram')}"><defs><marker id="ah${++arrowId}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahead"/></marker></defs>${body.replaceAll('url(#ah)', `url(#ah${arrowId})`)}</svg></div>`;

function flow(src, title) {
    // each line:  Title | detail        or   -> label on the arrow
    const items = src.trim().split('\n').map((l) => l.trim()).filter(Boolean);
    const W = 430, X = 20; let y = 10, body = '', prev = false, lab = '', maxW = W + 40;
    items.forEach((l) => {
        if (l.startsWith('->')) { lab = l.slice(2).trim(); return; }
        if (prev) {
            const lines = lab ? wrap(lab, 44) : [];
            const h = Math.max(30, lines.length * LH + 14);
            body += `<line x1="${X + 60}" y1="${y}" x2="${X + 60}" y2="${y + h - 2}" class="ln" marker-end="url(#ah)"/>` + textAt(lines, X + 78, y + h / 2 - ((lines.length - 1) * LH) / 2 + 4, 'lab', 'start');
            y += h; lab = '';
        }
        const [t, d] = l.split(' | ');
        const tl = wrap(t, 50), dl = d ? wrap(d, 54) : [];
        const h = (tl.length + dl.length) * LH + 18;
        body += `<rect x="${X}" y="${y}" width="${W}" height="${h}" rx="8" class="bx"/>` + textAt(tl, X + 16, y + 23, 'tt', 'start') + textAt(dl, X + 16, y + 23 + tl.length * LH, 'dt', 'start');
        y += h; prev = true;
    });
    return svg(maxW, y + 10, body, title);
}
function parseIndent(src) {
    const root = { kids: [] }, st = [{ n: root, d: -1 }];
    src.split('\n').filter((l) => l.trim()).forEach((l) => {
        const d = l.search(/\S/); const [t, det] = l.trim().split(' | ');
        const n = { t, det, kids: [] };
        while (st[st.length - 1].d >= d) st.pop();
        st[st.length - 1].n.kids.push(n); st.push({ n, d });
    });
    return root.kids;
}
function tree(src, title) {
    const top = parseIndent(src)[0]; const GX = 16, GY = 42, MAX = 19; let body = '', maxY = 0;
    const size = (n) => {
        n.tl = wrap(n.t, MAX); n.dl = n.det ? wrap(n.det, MAX + 2) : [];
        n.w = Math.max(...n.tl.map((x) => x.length * CH * 1.06), ...n.dl.map((x) => x.length * CH * 0.93), 60) + 22;
        n.h = (n.tl.length + n.dl.length) * LH + 14; n.kids.forEach(size);
        const kw = n.kids.reduce((a, k) => a + k.sw, 0) + GX * Math.max(0, n.kids.length - 1);
        n.sw = Math.max(n.w, kw); n.kw = kw;
    };
    const place = (n, x, y) => {
        const cx = x + n.sw / 2; n.cx = cx;
        const kh = Math.max(0, ...n.kids.map(() => 0));
        let kx = x + (n.sw - n.kw) / 2;
        n.kids.forEach((k) => {
            const kc = kx + k.sw / 2;
            body += `<path d="M${cx} ${y + n.h}V${y + n.h + GY / 2 + kh}H${kc}V${y + n.h + GY - 2}" class="ln" fill="none" marker-end="url(#ah)"/>`;
            place(k, kx, y + n.h + GY); kx += k.sw + GX;
        });
        body += `<rect x="${cx - n.w / 2}" y="${y}" width="${n.w}" height="${n.h}" rx="8" class="bx"/>` + textAt(n.tl, cx, y + 21, 'tt') + textAt(n.dl, cx, y + 21 + n.tl.length * LH, 'dt');
        maxY = Math.max(maxY, y + n.h);
    };
    size(top); place(top, 10, 10);
    return svg(top.sw + 20, maxY + 12, body, title);
}
function nest(src, title) {
    const P = 14; let body = '';
    const size = (n) => {
        n.row = /^\[row\]/.test(n.t); n.t = n.t.replace(/^\[row\]\s*/, '');
        n.tl = wrap(n.t, 52); n.dl = n.det ? wrap(n.det, 56) : []; n.kids.forEach(size);
        n.head = (n.tl.length + n.dl.length) * LH + 16;
        const tw = Math.max(...n.tl.map((x) => x.length * CH * 1.06), ...n.dl.map((x) => x.length * CH * 0.95), 80) + 2 * P;
        if (n.row) { n.cw = n.kids.reduce((a, k) => a + k.w, 0) + P * (n.kids.length - 1); n.ch = Math.max(0, ...n.kids.map((k) => k.h)); }
        else { n.cw = Math.max(0, ...n.kids.map((k) => k.w)); n.ch = n.kids.reduce((a, k) => a + k.h, 0) + P * Math.max(0, n.kids.length - 1); }
        n.w = Math.max(tw, n.cw + 2 * P); n.h = n.head + (n.kids.length ? n.ch + P : 0) + 4;
    };
    const place = (n, x, y, w, lvl) => {
        body += `<rect x="${x}" y="${y}" width="${w}" height="${n.h}" rx="8" class="bx l${lvl % 4}"/>` + textAt(n.tl, x + P, y + 21, 'tt', 'start') + textAt(n.dl, x + P, y + 21 + n.tl.length * LH, 'dt', 'start');
        let cx = x + P, cy = y + n.head;
        const extra = n.row && n.kids.length ? (w - 2 * P - n.cw) / n.kids.length : 0;
        n.kids.forEach((k) => {
            if (n.row) { k.h = n.ch; place(k, cx, cy, k.w + extra, lvl + 1); cx += k.w + extra + P; }
            else { place(k, x + P, cy, w - 2 * P, lvl + 1); cy += k.h + P; }
        });
    };
    const tops = parseIndent(src); let y = 8, W = 0; tops.forEach(size); W = Math.max(...tops.map((t) => t.w));
    tops.forEach((t) => { place(t, 8, y, W, 0); y += t.h + 12; });
    return svg(W + 16, y, body, title);
}
function seq(src, title) {
    const L = src.trim().split('\n').map((l) => l.trim()).filter(Boolean);
    const act = L.shift().replace(/^actors:\s*/, '').split(',').map((x) => x.trim());
    const GAP = act.length > 4 ? 172 : 205, M = 86; const x = (i) => M + i * GAP; const W = 2 * M + (act.length - 1) * GAP;
    const heads = act.map((a) => wrap(a, 18)); const hh = Math.max(...heads.map((h) => h.length)) * LH + 14;
    let y = 8 + hh + 14, body = '';
    L.forEach((l) => {
        if (l.startsWith('note:')) {
            const t = wrap(l.slice(5), Math.floor((W - 60) / CH)); const h = t.length * LH + 12;
            body += `<rect x="16" y="${y}" width="${W - 32}" height="${h}" rx="6" class="nt"/>` + textAt(t, W / 2, y + 20, 'dt'); y += h + 12; return;
        }
        const m = l.match(/^(.+?)\s*(-->|->)\s*(.+?):\s*(.+)$/);
        if (!m) { problems.push(`Bad sequence line: ${l}`); return; }
        const a = act.indexOf(m[1]), b = act.indexOf(m[3]);
        if (a < 0 || b < 0) { problems.push(`Unknown actor in: ${l}`); return; }
        const dash = m[2] === '-->' ? ' stroke-dasharray="5 4"' : '';
        if (a === b) {
            const right = a < act.length - 1; const t = wrap(m[4], Math.floor((GAP - 58) / CH)); const h = Math.max(34, t.length * LH + 6); const s = right ? 1 : -1;
            body += `<path d="M${x(a)} ${y + 6}h${s * 26}v${h - 12}h${-s * 24}" class="ln" fill="none" marker-end="url(#ah)"${dash}/>` + textAt(t, x(a) + s * 34, y + 18, 'lab', right ? 'start' : 'end'); y += h + 10; return;
        }
        const span = Math.abs(b - a) * GAP; const t = wrap(m[4], Math.floor((span - 22) / CH));
        body += textAt(t, (x(a) + x(b)) / 2, y + 12, 'lab halo'); y += t.length * LH + 3;
        body += `<line x1="${x(a)}" y1="${y}" x2="${x(b) + (b > a ? -3 : 3)}" y2="${y}" class="ln" marker-end="url(#ah)"${dash}/>`; y += 18;
    });
    const life = act.map((a, i) => `<line x1="${x(i)}" y1="${8 + hh}" x2="${x(i)}" y2="${y}" class="life"/><rect x="${x(i) - 78}" y="8" width="156" height="${hh}" rx="8" class="bx"/>` + textAt(heads[i], x(i), 29, 'tt')).join('');
    return svg(W, y + 8, life + body, title);
}
const DIAGRAMS = { flow, tree, nest, seq };

/* ---------- small LaTeX subset -> MathML (real formulas only) ---------- */
function math(tex) {
    const toks = tex.match(/\\[a-zA-Z]+|[{}^_]|\\.|[0-9.]+|[a-zA-Z]|[^\s]/g) || []; let i = 0;
    const SYM = { '\\times': '×', '\\lceil': '⌈', '\\rceil': '⌉', '\\cdot': '·', '\\le': '≤', '\\ge': '≥', '\\%': '%', '\\approx': '≈' };
    const text = () => { let s = ''; const start = tex; void start; i++; let d = 1; while (i < toks.length) { if (toks[i] === '{') d++; if (toks[i] === '}' && --d === 0) { i++; break; } s += toks[i++]; } return s; };
    const group = () => { if (toks[i] === '{') { i++; const r = row('}'); i++; return `<mrow>${r}</mrow>`; } return atom(); };
    const atom = () => {
        const t = toks[i++];
        if (t === '\\frac') { const a = group(), b = group(); return `<mfrac>${a}${b}</mfrac>`; }
        if (t === '\\text') return `<mtext>${esc(text().replace(/~/g, '\u00a0'))}</mtext>`;
        if (SYM[t]) return `<mo>${SYM[t]}</mo>`;
        if (/^[0-9.]+$/.test(t)) return `<mn>${t}</mn>`;
        if (/^[a-zA-Z]$/.test(t)) return `<mi>${t}</mi>`;
        return `<mo>${esc(t)}</mo>`;
    };
    const row = (end) => { let o = ''; while (i < toks.length && toks[i] !== end) { let a = atom(); if (toks[i] === '_') { i++; a = `<msub>${a}${group()}</msub>`; } o += a; } return o; };
    return `<math display="block"><mrow>${row()}</mrow></math>`;
}

/* ---------- markdown ---------- */
const PART = {
    what: 'What it is', why: 'Why and when to use it', analogy: 'Real-life analogy', diagram: 'Diagram', example: 'Working example', output: 'Expected output',
    vs: 'Standard web vs LWC', mistakes: 'Common mistakes and fixes', revise: 'Quick revision', practice: 'Practice questions', java: 'Compare with Java and Apex',
    walk: 'How the code works, step by step', deep: 'Step by step'
};
const BOX = { old: 'You may see this in old code', beta: 'Beta or Developer Preview', tip: 'Tip', warn: 'Watch out', note: 'Note', fact: 'Verified fact', unv: 'Not verified' };

function md(src, ctx) {
    const lines = src.replace(/\r/g, '').split('\n'); let i = 0, out = '', cheat = false;
    const list = (ind) => {
        const ordered = /^\s*\d+\./.test(lines[i]); const first = ordered ? parseInt(lines[i], 10) : 1; let h = ordered ? (first === 1 ? '<ol>' : `<ol start="${first}">`) : '<ul>';
        while (i < lines.length) {
            const m = lines[i].match(/^(\s*)(?:[-]|\d+\.)\s+(.*)$/);
            if (!m || m[1].length < ind) break;
            if (m[1].length > ind) { h = h.replace(/<\/li>$/, '') + list(m[1].length) + '</li>'; continue; }
            let t = m[2]; i++;
            while (i < lines.length && /^\s{2,}\S/.test(lines[i]) && !/^\s*(?:-|\d+\.)\s/.test(lines[i]) && !/^\s*```/.test(lines[i])) t += ' ' + lines[i++].trim();
            h += `<li>${inline(t)}</li>`;
        }
        return h + (ordered ? '</ol>' : '</ul>');
    };
    while (i < lines.length) {
        const l = lines[i];
        if (!l.trim()) { i++; continue; }
        let m;
        if ((m = l.match(/^```(\w*)\s*(.*)$/))) {
            const buf = []; i++; while (i < lines.length && !/^```\s*$/.test(lines[i])) buf.push(lines[i++]); i++;
            const b = buf.join('\n');
            out += DIAGRAMS[m[1]] ? (m[2] ? `<p class="dcap">${inline(m[2])}</p>` : '') + DIAGRAMS[m[1]](b, m[2]) : m[1] === 'out' ? `<pre class="screen">${esc(b)}</pre>` : codeBlock(b, m[1], m[2]);
            continue;
        }
        if ((m = l.match(/^::(\w+)\s*(.*)$/))) {
            i++;
            if (m[1] === 'cheat') { const n = ctx.toc.filter((t) => t[1].startsWith('cheat-sheet')).length, cid = n ? `cheat-sheet-${n + 1}` : 'cheat-sheet'; out += `<section class="cheat" id="${cid}"><h2>${inline(m[2] || 'One-page cheat sheet')}</h2><div class="cheatcols">`; ctx.toc.push([2, cid, /^\d+\. /.test(m[2] || '') ? m[2] : 'Cheat sheet']); cheat = true; continue; }
            if (m[1] === 'endcheat') { out += (cheat === 'g' ? '</div>' : '') + '</div></section>'; cheat = false; continue; }
            if (!PART[m[1]]) { problems.push(`${ctx.file}: unknown part ::${m[1]}`); continue; }
            out += `<h3 class="part p-${m[1]}">${PART[m[1]]}${m[2] ? `: ${inline(m[2])}` : ''}</h3>`; ctx.parts.push(m[1]); continue;
        }
        if ((m = l.match(/^\{\{(lwc|src)\s+(.+?)\}\}$/))) { out += m[1] === 'lwc' ? lwcBundle(m[2], ctx) : srcFile(m[2]); i++; continue; }
        if (l.trim() === '{{index}}') { out += componentIndex(); i++; continue; }
        if ((m = l.match(/^\$\$(.+)\$\$$/))) { out += math(m[1]); i++; continue; }
        if ((m = l.match(/^(#{1,4})\s+(.*)$/))) {
            const n = m[1].length, id = slug(m[2]); i++;
            if (n === 1) ctx.title = m[2]; if (n === 2) { ctx.toc.push([2, id, m[2]]); ctx.topics++; ctx.now = m[2].match(/^\d+\.\d+/)?.[0]; }
            if (cheat && n === 3) { out += (cheat === 'g' ? '</div>' : '') + `<div class="g"><h3>${inline(m[2])}</h3>`; cheat = 'g'; continue; }
            out += cheat && n > 2 ? `<h${n}>${inline(m[2])}</h${n}>` : `<h${n} id="${id}">${inline(m[2])}</h${n}>`; continue;
        }
        if (/^>/.test(l)) {
            const buf = []; while (i < lines.length && /^>/.test(lines[i])) buf.push(lines[i++].replace(/^>\s?/, ''));
            const k = buf[0].match(/^\[(\w+)\]\s*/); const kind = k && BOX[k[1]] ? k[1] : 'note'; if (k) buf[0] = buf[0].slice(k[0].length);
            out += `<aside class="box ${kind}"><p class="boxh">${BOX[kind]}</p>${md(buf.join('\n'), { ...ctx, toc: [], parts: [] })}</aside>`; continue;
        }
        if (/^\|/.test(l)) {
            const rows = []; while (i < lines.length && /^\|/.test(lines[i])) rows.push(lines[i++]);
            const cells = (r) => r.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map((c) => inline(c.trim()));
            const head = cells(rows[0]), body = rows.slice(2).map(cells);
            body.forEach((r) => { if (r.length !== head.length) problems.push(`${ctx.file}: table row has ${r.length} cells, header has ${head.length}: ${r[0]}`); });
            out += `<div class="tw"><table><thead><tr>${head.map((c) => `<th>${c}</th>`).join('')}</tr></thead><tbody>${body.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`; continue;
        }
        if (/^\s*(?:-|\d+\.)\s+/.test(l)) { out += list(l.search(/\S/)); continue; }
        if (/^<(svg|div|figure|details)/.test(l)) { const buf = []; while (i < lines.length && lines[i].trim()) buf.push(lines[i++]); out += buf.join('\n'); continue; }
        const buf = []; while (i < lines.length && lines[i].trim() && !/^(```|::|\{\{|#{1,4}\s|>|\||\s*(?:-|\d+\.)\s|<(svg|div|figure|details)|\$\$)/.test(lines[i])) buf.push(lines[i++]);
        if (!buf.length) { buf.push(lines[i++]); }
        const text = inline(buf.join(' ')); // "lead": a line that must stay together with the next block
        out += `<p${/^<strong>(?:(?!<\/strong>).)*<\/strong>$|:$/.test(text) ? ' class="lead"' : ''}>${text}</p>`;
    }
    return out;
}

/* ---------- pages ---------- */
const files = fs.readdirSync(SRC).filter((f) => /^\d\d-.*\.md$/.test(f)).sort();
fs.mkdirSync(OUT, { recursive: true });
const pages = files.map((file) => {
    const ctx = { file, toc: [], parts: [], topics: 0, title: file };
    const html = md(fs.readFileSync(path.join(SRC, file), 'utf8'), ctx);
    return { file, html, ctx, out: file === '00-roadmap.md' ? 'index.html' : file.replace(/\.md$/, '.html') };
});
// "topic 8.3" becomes a link to the topic
const topicAt = {};
pages.forEach((p) => p.ctx.toc.forEach(([, id, t]) => { const m = t.match(/^(\d+\.\d+) /); if (m) topicAt[m[1]] = [p.out, id]; }));
const topicLinks = (p, list, strict) => list.replace(/\d+\.\d+/g, (n) => {
    if (!topicAt[n]) { if (strict) problems.push(`${p.file}: topic ${n} does not exist`); return n; }
    return `<a href="${topicAt[n][0] === p.out ? '' : topicAt[n][0]}#${topicAt[n][1]}">${n}</a>`;
});
pages.forEach((p) => {
    p.html = p.html.split(/(<pre[\s\S]*?<\/pre>|<a [\s\S]*?<\/a>|<svg[\s\S]*?<\/svg>|<h[1-4][\s\S]*?<\/h[1-4]>|<figcaption[\s\S]*?<\/figcaption>|<[^>]+>)/)
        .map((s, i) => (i % 2 ? s : s.replace(/\b([Tt]opics? )(\d+\.\d+(?:(?:, | and | or | to )\d+\.\d+)*)/g, (m, a, b) => a + topicLinks(p, b, true)))).join('');
    if (/^(17|19|20)-/.test(p.file)) p.html = p.html.replace(/<td>(\d+\.\d+(?:, \d+\.\d+)*)<\/td>/g, (m, a) => `<td>${topicLinks(p, a, true)}</td>`);
});
// every code file must be shown, except simple settings and classes without own code
const EMPTY = /^import \{ LightningElement \} from 'lwc';\s*export default class \w+ extends LightningElement \{\s*\}\s*$/;
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.name === 'node_modules' ? [] : e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
walk(path.join(ROOT, 'code')).forEach((f) => {
    if (printed.has(f) || /-meta\.xml$|package-lock\.json$|README\.md$|\.gitignore$|\.forceignore$/.test(f) || EMPTY.test(fs.readFileSync(f, 'utf8'))) return;
    problems.push(`Code file is not shown in the notes: ${path.relative(ROOT, f)}`);
});
const css = fs.readFileSync(path.join(SRC, 'notes.css'), 'utf8');
const short = (t) => t.replace(/^Module (\d+): /, '$1. ');
export { pages, css, esc, inline, short, problems, ROOT };
pages.forEach((p, n) => {
    const prev = pages[n - 1], next = pages[n + 1];
    const nav = pages.map((q) => `<li${q === p ? ' class="on"' : ''}><a href="${q.out}">${esc(short(q.ctx.title))}</a>${q === p && p.ctx.toc.length ? `<ol>${p.ctx.toc.map((t) => `<li><a href="#${t[1]}">${inline(t[2])}</a></li>`).join('')}</ol>` : ''}</li>`).join('');
    const pager = `<nav class="pager" aria-label="Previous and next">${prev ? `<a href="${prev.out}">← ${esc(prev.ctx.title)}</a>` : '<span></span>'}${next ? `<a href="${next.out}">${esc(next.ctx.title)} →</a>` : '<span></span>'}</nav>`;
    fs.writeFileSync(path.join(OUT, p.out), `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(p.ctx.title)} | LWC Notes</title><style>${css}</style></head>
<body><a class="skip" href="#main">Skip to content</a><nav class="side" aria-label="Modules"><p class="brand">LWC Notes</p><ul>${nav}</ul></nav>
<main id="main">${p.html}${pager}</main></body></html>`);
});
// link check
const ids = Object.fromEntries(pages.map((p) => [p.out, new Set([...p.html.matchAll(/id="([^"]+)"/g)].map((m) => m[1]))]));
pages.forEach((p) => [...p.html.matchAll(/href="([^"]+)"/g)].forEach(([, h]) => {
    if (/^https?:/.test(h)) return; const [f, a] = h.split('#'); const t = f || p.out;
    if (ids[t]) { if (a && !ids[t].has(a)) problems.push(`${p.file}: broken anchor ${h}`); } else if (!fs.existsSync(path.join(OUT, t))) problems.push(`${p.file}: broken link ${h}`);
}));
pages.forEach((p) => console.log(`${p.out.padEnd(38)} topics ${String(p.ctx.topics).padStart(2)}  words ${String(p.html.replace(/<[^>]+>/g, ' ').split(/\s+/).length).padStart(6)}`));
console.log(problems.length ? `\nPROBLEMS (${problems.length})\n` + problems.join('\n') : '\nNo problems found.');
process.exitCode = problems.length ? 1 : 0;
