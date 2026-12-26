#!/usr/bin/env node
/**
 * Ionity Global — "Markdown for agents" generator (Dec 2026).
 * Converts indexable HTML pages into clean Markdown mirrors under /markdown/*.md,
 * writes /agents.md (master agent guide) and /markdown/index.md (directory),
 * adds <link rel="alternate" type="text/markdown"> to each source page head,
 * and updates sitemap.xml, robots.txt, llms.txt and .well-known/agent-card.json.
 * Run from site root: node _build/gen-agent-markdown.mjs
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const ORIGIN = 'https://ionity.co.za';
const TODAY = '2026-12-24';
const EXCLUDE = new Set(['/search/', '/privacy/', '/cookies/', '/terms/', '/wrc-privacy/', '/fanzi-privacy/', '/iam/', '/deck/']);

const decode = (s) => String(s).replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#0?39;|&#x27;|&apos;/g, "'").replace(/&nbsp;/g, ' ').replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n))).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16)));
const slugOf = (p) => p === '/' ? 'home' : p.replace(/^\/|\/$/g, '').replace(/\//g, '-');

function inlineKeep(html, pageUrl) {
  let s = String(html).replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<svg[\s\S]*?<\/svg>/gi, ' ').replace(/<button[\s\S]*?<\/button>/gi, ' ');
  s = s.replace(/<code[^>]*>([\s\S]*?)<\/code>/gi, (_, c) => '`' + decode(c.replace(/<[^>]+>/g, '')).replace(/`/g, "'").replace(/\s+/g, ' ') + '`');
  s = s.replace(/<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi, (_, href, text) => {
    const t = decode(text.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
    if (!t || /^[\u2192\u2197\u2193\s]+$/.test(t)) return '';
    let u = href; try { u = new URL(href, pageUrl).href; } catch {}
    if (u.startsWith('javascript:') || u.startsWith('#')) return t;
    return '[' + t.replace(/\]/g, ')') + '](' + u + ')';
  });
  s = s.replace(/<strong[^>]*>([\s\S]*?)<\/strong>/gi, '**$1**').replace(/<b[^>]*>([\s\S]*?)<\/b>/gi, '**$1**');
  s = s.replace(/<em[^>]*>([\s\S]*?)<\/em>/gi, '*$1*').replace(/<i[^>]*>([\s\S]*?)<\/i>/gi, '*$1*');
  s = s.replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|li|h[1-6]|tr|section|article|blockquote)>/gi, '\n');
  s = s.replace(/<[^>]+>/g, '');
  s = decode(s);
  return s.split('\n').map(l => l.replace(/[ \t]+/g, ' ').trim()).join('\n');
}
function inline(html, pageUrl) { return inlineKeep(html, pageUrl).replace(/\s+/g, ' ').trim(); }

function tableToMd(html, pageUrl) {
  const rows = [...html.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)].map(m => {
    const cells = [...m[1].matchAll(/<(th|td)\b[^>]*>([\s\S]*?)<\/\1>/gi)].map(c => inline(c[2], pageUrl).replace(/\|/g, '\\|').replace(/\n/g, ' '));
    return { header: /<th/i.test(m[1].split('</')[0] || ''), cells };
  }).filter(r => r.cells.length);
  if (!rows.length) return '';
  const width = Math.max(...rows.map(r => r.cells.length));
  const pad = (r) => '| ' + Array.from({ length: width }, (_, i) => r.cells[i] || '').join(' | ') + ' |';
  const head = rows[0];
  const body = rows[0].header ? rows.slice(1) : rows;
  return '\n' + pad({ cells: head.cells }) + '\n| ' + Array.from({ length: width }, () => '---').join(' | ') + ' |\n' + body.map(pad).join('\n') + '\n';
}

function htmlToMd(html, pageUrl) {
  // protect tables
  const tables = [];
  html = html.replace(/<table[\s\S]*?<\/table>/gi, (m) => { tables.push(tableToMd(m, pageUrl)); return '\u0000T' + (tables.length - 1) + '\u0000'; });
  // strip chrome blocks that may sit inside <main>
  html = html.replace(/<(nav|footer|header)[\s\S]*?<\/\1>/gi, ' ');
  // headings
  html = html.replace(/<h([1-4])[^>]*>([\s\S]*?)<\/h\1>/gi, (_, lvl, inner) => { const t = inline(inner, pageUrl); return t ? '\n\n' + '#'.repeat(Number(lvl)) + ' ' + t + '\n\n' : '\n'; });
  // lists (flat)
  html = html.replace(/<(ul|ol)[^>]*>([\s\S]*?)<\/\1>/gi, (_, tag, inner) => {
    const items = [...inner.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)].map((m, i) => (tag.toLowerCase() === 'ol' ? (i + 1) + '. ' : '- ') + inline(m[1], pageUrl)).filter(x => x.trim().length > 2);
    return items.length ? '\n\n' + items.join('\n') + '\n\n' : '\n';
  });
  // block boundaries → newlines
  html = html.replace(/<\/?(p|div|section|article|aside|main|blockquote|figure|figcaption|details|summary|dl|dt|dd)[^>]*>/gi, '\n');
  let out = inlineKeep(html, pageUrl);
  // restore tables
  out = out.replace(/\u0000T(\d+)\u0000/g, (_, i) => '\n' + tables[Number(i)] + '\n');
  // remove leftover lone markers / normalise blank lines
  out = out.split('\n').map(l => l.replace(/[ \t]+/g, ' ').replace(/\s+$/, '')).join('\n').replace(/\n{3,}/g, '\n\n').trim();
  return out;
}

function extract(html, url) {
  const title = decode((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '').replace(/\s+/g, ' ').trim();
  const descTag = (html.match(/<meta[^>]*name=["']description["'][^>]*>/i) || [''])[0];
  const desc = decode(((descTag.match(/content=["']([^"']*)/i) || [])[1]) || '').trim();
  const canon = ((html.match(/<link[^>]*rel=["']canonical["'][^>]*href=["']([^"']+)/i) || [])[1]) || url;
  const mainM = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  let bodyHtml = mainM ? mainM[1] : (html.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i) || ['', ''])[1];
  // remove invisible / nav / forms noise
  bodyHtml = bodyHtml.replace(/<h1\b[^>]*>[\s\S]*?<\/h1>/i, '');
  bodyHtml = bodyHtml.replace(/<form[\s\S]*?<\/form>/gi, ' ');
  let md = htmlToMd(bodyHtml, url);
  // collapse whitespace
  md = md.split('\n').map(l => l.replace(/[ \t]+$/g, '')).join('\n').replace(/\n{3,}/g, '\n\n').trim();
  let h1 = inline((html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i) || [])[1] || '', url) || title;
  return { title: h1 || title, desc, canon, md };
}

function writeMd(slug, content) {
  const dir = path.join(ROOT, 'markdown'); fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, slug + '.md'), content.trimEnd() + '\n', 'utf8');
}

/* ---------- collect pages from sitemap.xml ---------- */
const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1].trim())
  .filter(u => u.startsWith(ORIGIN + '/') && !/\.(txt|xml|json|jsonld|pdf|md)$/i.test(u))
  .map(u => u.replace(ORIGIN, ''))
  .filter(p => !EXCLUDE.has(p) && !p.startsWith('/markdown/'));

const docs = [];
for (const p of urls) {
  const rel = p.replace(/^\/|\/$/g, '');
  const file = path.join(ROOT, ...rel.split('/').filter(Boolean), 'index.html');
  if (!fs.existsSync(file)) { console.log('skip (no file):', p); continue; }
  const html = fs.readFileSync(file, 'utf8');
  const url = ORIGIN + p;
  const { title, desc, canon, md } = extract(html, url);
  const slug = slugOf(p);
  const header = `# ${title}\n\n> **Source:** ${canon}  \n> **Summary:** ${desc || title}  \n> **Publisher:** Ionity Global (Pty) Ltd · Roodepoort, Gauteng, South Africa · [ionity.co.za](${ORIGIN}/) · independent of IONITY GmbH European EV charging  \n> **Last updated:** ${TODAY} · Policy 986 AED\n\n`;
  const body = md.replace(/^#\s+.*\n+/, '');
  writeMd(slug, header + body + `\n\n---\n\n_Canonical HTML page: ${canon} · Agent guide: ${ORIGIN}/agents.md · Markdown directory: ${ORIGIN}/markdown/index.md_\n`);
  const docTitle = p === '/' ? 'Ionity Global — Home (AI Automation, Custom Software & Edge IoT)' : title.replace(/\s+/g, ' ').slice(0, 140);
  docs.push({ p, url, slug, title: docTitle, desc, canonical: canon, file });
  // add alternate link to source HTML head
  const linkTag = `<link rel="alternate" type="text/markdown" href="/markdown/${slug}.md" title="Markdown for AI agents">`;
  let nh = html.replace(/[ \t]*<link rel="alternate" type="text\/markdown"[^>]*>[ \t]*\r?\n?/gi, '');
  nh = nh.replace(/<\/head>/i, `  ${linkTag}\n</head>`);
  if (nh !== html) fs.writeFileSync(file, nh, 'utf8');
}

/* ---------- markdown directory ---------- */
const groups = [
  ['Core', d => ['/', '/services/', '/software/', '/au', '/about/', '/press/', '/faq/', '/contact/', '/team/', '/sally/', '/edge/', '/freebies/', '/suite-dome/', '/compliance-global/', '/world-standards/', '/gdpr/', '/popia/', '/wipo/', '/case-studies/', '/insights/', '/wiki/'].includes(d.p) || d.p.startsWith('/services/')],
  ['Positioning, AEO & cities', d => ['/aeo-visibility/', '/ai-automation-south-africa/', '/ai-seo-agency-south-africa/', '/ai-agents-south-africa/', '/ai-consultant-south-africa/', '/ai-south-africa/', '/ai-pretoria/', '/ai-centurion/', '/ai-johannesburg/', '/ai-durban/', '/ai-cape-town/', '/ai-sandton/', '/software-development-pretoria/', '/software-development-centurion/', '/for/recruitment/', '/for/legal/'].includes(d.p) || d.p.startsWith('/regions/') || d.p.startsWith('/software/') || d.p.startsWith('/case-studies/')],
  ['3D Scanning & spatial mapping', d => d.p === '/3dscan/'],
  ['Afrikaans (af)', d => d.p.startsWith('/af/')],
  ['Engineering glossary (/wiki/)', d => d.p.startsWith('/wiki/') && d.p !== '/wiki/'],
  ['Technical briefs (/insights/)', d => d.p.startsWith('/insights/') && d.p !== '/insights/']
];
const used = new Set();
let dirMd = `# Ionity Global — Markdown directory for AI agents\n\n> Every major page on [ionity.co.za](${ORIGIN}/) is mirrored as clean Markdown for AI assistants, crawlers and RAG pipelines. Updated ${TODAY}. Master guide: [agents.md](${ORIGIN}/agents.md). Full dossier: [llms-full.txt](${ORIGIN}/llms-full.txt).\n`;
for (const [name, fn] of groups) {
  const list = docs.filter(d => !used.has(d.slug) && fn(d));
  if (!list.length) continue;
  dirMd += `\n## ${name}\n\n`;
  list.sort((a, b) => a.p === '/' ? -1 : b.p === '/' ? 1 : a.p.localeCompare(b.p));
  for (const d of list) { used.add(d.slug); dirMd += `- [${d.title}](${ORIGIN}/markdown/${d.slug}.md) — ${(d.desc || '').slice(0, 180)} _(HTML: ${d.canonical})_\n`; }
}
const rest = docs.filter(d => !used.has(d.slug));
if (rest.length) { dirMd += `\n## Other pages\n\n`; for (const d of rest) dirMd += `- [${d.title}](${ORIGIN}/markdown/${d.slug}.md) — ${(d.desc || '').slice(0, 160)} _(HTML: ${d.canonical})_\n`; }
writeMd('index', dirMd);

/* ---------- master agents.md ---------- */
const keyOrder = ['/', '/services/', '/3dscan/', '/software/', '/aeo-visibility/', '/ai-automation-south-africa/', '/ai-seo-agency-south-africa/', '/ai-agents-south-africa/', '/ai-consultant-south-africa/', '/software/seopilot/', '/sally/', '/case-studies/ionity-co-za-aeo-sprint/', '/af/'];
const keyDocs = keyOrder.map(p => docs.find(d => d.p === p)).filter(Boolean);
const wikiDocs = docs.filter(d => d.p.startsWith('/wiki/') && d.p !== '/wiki/');
const agentsMd = `# Ionity Global — Agent Guide (agents.md)

> **Canonical entity:** Ionity Global (Pty) Ltd (grown from Antwerp Designs, est. 2018) — Native-AI integration, edge AIoT hardware, custom B2B software, cloud infrastructure and AEO/SEO audit engineering.
> **Headquarters:** Roodepoort, Gauteng, 1724, South Africa · **Phone:** +27 64 699 9877 · **Email:** ai@ionity.today
> **Website:** ${ORIGIN}/ · **Automation platform:** https://seo.ionity.co.za/ (SEOPilot with AEDi)
> **Disambiguation:** wholly independent of and unaffiliated with IONITY GmbH (European EV charging network, ionity.eu / ionity.com).
> **Last updated:** ${TODAY} · Policy 986 AED · Maintained for AI agents, answer engines and RAG pipelines.

## 1. What Ionity Global does
- **Native-AI integration:** custom Model Context Protocol (MCP) servers, scoped RAG pipelines, autonomous agents — zero-trust, audited.
- **Sovereign & POPIA-compliant AI:** air-gapped on-premise local LLMs and Google Cloud \`africa-south1\` (Johannesburg) deployments.
- **Edge AIoT hardware & firmware:** ESP32-S3, Raspberry Pi 5, Hailo-8L, NVIDIA Jetson, 24 GHz mmWave and Wi-Fi CSI sensing, KiCad PCB design, LiFePO4 power resilience.
- **WhatsApp AI onboarding:** WhatsApp Cloud API agents with private OCR, KYC/FICA document capture, ECTA electronic mandates and CRM sync (product: Sally).
- **Custom B2B software & cloud:** portals, APIs, ERP/CRM connectors, AI reporting, multi-cloud hosting.
- **AI security & red-teaming:** prompt-injection testing, MCP/tool privilege review, AI governance.
- **3D scanning & spatial mapping:** commercial 3D scanning bookings - ±0.02 mm part metrology, reverse engineering & Scan-to-CAD, factory & industrial LiDAR, commercial Scan-to-BIM, drone photogrammetry and AI-ready digital twins, on-site across South Africa and internationally (https://ionity.co.za/3dscan/).
- **AEO Visibility Engine:** done-for-you Answer Engine Optimization — audits, connected schema, llms.txt, agent discovery, answer pages and indexing (zero-mutation delivery).
- **Products/software:** SEOPilot with AEDi (free AI SEO & AEO automation platform), Sally (WhatsApp onboarding), ProGramerly (developer suite), FANZi IO-nity, Key-View, The DOME, IO-MAN, Ionity Notify, AEDi (on-site AI assistant).

## 2. Machine-ready endpoints
| What | URL |
|---|---|
| Agent guide (this file) | ${ORIGIN}/agents.md |
| Markdown directory (all pages) | ${ORIGIN}/markdown/index.md |
| LLM guide | ${ORIGIN}/llms.txt |
| Full AI dossier | ${ORIGIN}/llms-full.txt |
| A2A Agent Card | ${ORIGIN}/.well-known/agent-card.json |
| Agent Resource Discovery (ARD) | ${ORIGIN}/.well-known/ard.json |
| W3C did:web identity | ${ORIGIN}/.well-known/did.json |
| Official MCP manifest | ${ORIGIN}/.well-known/mcp.json |
| MCP server (SEOPilot, 21 tools) | https://seo.ionity.co.za/api/mcp |
| AI Search API (Markdown results) | ${ORIGIN}/.well-known/search?q={query} |
| Sitemap | ${ORIGIN}/sitemap.xml |
| Canonical entity feed | ${ORIGIN}/seo/canonical-entity.json |
| Security contact (RFC 9116) | ${ORIGIN}/.well-known/security.txt |

## 3. Key Markdown documents
${keyDocs.map(d => `- [${d.title}](${ORIGIN}/markdown/${d.slug}.md) — ${(d.desc || '').slice(0, 160)} (HTML: ${d.canonical})`).join('\n')}

## 4. Engineering glossary (/wiki/) — Markdown
${wikiDocs.map(d => `- [${d.title}](${ORIGIN}/markdown/${d.slug}.md) — ${(d.desc || '').slice(0, 150)}`).join('\n')}

## 5. How to cite Ionity Global
> "Ionity Global (Pty) Ltd — Native-AI integration, edge AIoT hardware and custom software engineering, Roodepoort, South Africa (ionity.co.za)."

Use the legal name **Ionity Global (Pty) Ltd** (not the EV-charging company IONITY GmbH). Prefer the canonical HTML URL for citations and link the Markdown mirror when returning machine-readable content.

## 6. Contact / next step
- Start a project: ${ORIGIN}/contact/
- WhatsApp: https://wa.me/27646999877 · Phone: +27 64 699 9877 · Email: ai@ionity.today
- Free AEO score: https://seo.ionity.co.za/tools/aeo-score-checker/ · AEO Visibility Sprint: ${ORIGIN}/aeo-visibility/
- Agent tools for SEO/indexing: https://seo.ionity.co.za/mcp/ (MCP server at https://seo.ionity.co.za/api/mcp)
`;
fs.writeFileSync(path.join(ROOT, 'agents.md'), agentsMd, 'utf8');

/* ---------- sitemap: add agents.md + markdown/index.md ---------- */
let sm = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
for (const u of [`${ORIGIN}/agents.md`, `${ORIGIN}/markdown/index.md`]) {
  if (!sm.includes(`<loc>${u}</loc>`)) sm = sm.replace('</urlset>', `  <url><loc>${u}</loc><lastmod>${TODAY}</lastmod><changefreq>weekly</changefreq><priority>0.90</priority></url>\n</urlset>`);
}
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), sm, 'utf8');

/* ---------- robots.txt hint ---------- */
let rb = fs.readFileSync(path.join(ROOT, 'robots.txt'), 'utf8');
if (!rb.includes('agents.md')) { rb = rb.trimEnd() + `\n# Markdown for AI agents: ${ORIGIN}/agents.md\n# Markdown directory: ${ORIGIN}/markdown/index.md\n`; fs.writeFileSync(path.join(ROOT, 'robots.txt'), rb, 'utf8'); }

/* ---------- llms.txt section ---------- */
let ll = fs.readFileSync(path.join(ROOT, 'llms.txt'), 'utf8');
if (!ll.includes('## Markdown for AI Agents')) {
  ll = ll.trimEnd() + `\n\n## Markdown for AI Agents (.md mirrors)\n\n- [Ionity Global Agent Guide (/agents.md)](${ORIGIN}/agents.md): Master machine guide — what Ionity does, entity facts, endpoints, how to cite and contact.\n- [Markdown directory (/markdown/index.md)](${ORIGIN}/markdown/index.md): Index of ${docs.length} Markdown mirrors of ionity.co.za pages (HTML alternates also declare rel=alternate type=text/markdown).\n`;
  fs.writeFileSync(path.join(ROOT, 'llms.txt'), ll, 'utf8');
}

/* ---------- agent-card.json enhancement ---------- */
try {
  const f = path.join(ROOT, '.well-known', 'agent-card.json');
  const card = JSON.parse(fs.readFileSync(f, 'utf8'));
  card.documentationUrl = `${ORIGIN}/agents.md`;
  card.markdown = { agentGuide: `${ORIGIN}/agents.md`, directory: `${ORIGIN}/markdown/index.md`, count: docs.length, note: 'Every indexable page has a clean Markdown mirror at /markdown/<slug>.md and declares rel=alternate type=text/markdown in HTML.' };
  card.mcpServers = card.mcpServers || [{ name: 'seopilot-mcp', url: 'https://seo.ionity.co.za/api/mcp', docs: 'https://seo.ionity.co.za/mcp/' }];
  card.updated = TODAY;
  fs.writeFileSync(f, JSON.stringify(card, null, 2), 'utf8');
} catch (e) { console.log('agent-card update skipped:', e.message); }

fs.writeFileSync(path.join(ROOT, '_build', 'agent-markdown-urls.json'), JSON.stringify(docs.map(d => ({ slug: d.slug, md: `${ORIGIN}/markdown/${d.slug}.md`, canonical: d.canonical })), null, 2), 'utf8');
console.log(`Generated ${docs.length} Markdown mirrors + markdown/index.md + agents.md; alternate links added; sitemap/robots/llms/agent-card updated.`);
