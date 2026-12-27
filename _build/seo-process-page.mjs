#!/usr/bin/env node
/**
 * Ionity Global - "How we work" process page + process section on the AI Technology Stack page (27 Dec 2026).
 * Adds /how-we-work/ (HowTo + FAQPage + WebPage + BreadcrumbList schema), appends an "Our delivery process"
 * section to /ai-technology-stack/, links it from the homepage + /services/ hub, and updates sitemap.xml,
 * llms.txt and search-index.json. Nothing removed.
 * Run from the site root: node _build/seo-process-page.mjs
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const ORIGIN = 'https://ionity.co.za';
const TODAY = '2026-12-27';
const ORG_ID = ORIGIN + '/#organization';
const SEO = 'https://seo.ionity.co.za';
const CSS_V = '211';

const template = fs.readFileSync(path.join(ROOT, 'services', 'sovereign-offline-ai', 'index.html'), 'utf8');
const CHROME_TOP = template.slice(template.indexOf('<body>'), template.indexOf('<main'));
const CHROME_BOTTOM = template.slice(template.indexOf('</main>') + '</main>'.length);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const jsonld = (o) => JSON.stringify(o).replace(/</g, '\\u003c');

const REL = 'how-we-work';
const URL = `${ORIGIN}/${REL}/`;
const TITLE = 'How We Work | AI and Software Delivery Process — Ionity Global';
const DESC = 'Our six-step delivery process: free discovery call, fixed-scope proposal, measured pilot, secure build, launch and handover, then optional support. No lock-in.';
const H1 = 'How We Work — From First Call to Working System';

const STEPS = [
  ['Discovery call', 'A free 30-minute call to understand your workflows, data, tools and constraints. We tell you honestly where AI helps — and where it does not.', 'A short written summary and a recommended next step'],
  ['Fixed-scope proposal', 'We define the deliverable, timeline, acceptance criteria and a fixed price. No open-ended hourly surprises.', 'A written proposal you can approve or decline'],
  ['Pilot', 'One high-value workflow is built and tested against clear success metrics, usually in weeks rather than months.', 'A working pilot with measured results'],
  ['Build &amp; harden', 'The production system: integrations, security review, authentication, audit logging, evaluation sets and documentation.', 'A secure, tested system ready for real users'],
  ['Launch &amp; handover', 'We deploy to your accounts, train your team and walk through the architecture, runbooks and support process.', 'Code, infrastructure and docs in your name'],
  ['Support &amp; improvement', 'Optional monthly support: monitoring, model updates, new workflows and continuous improvement.', 'A reliable system that keeps improving']
];

const FAQS = [
  { q: 'What is your process for AI and software projects?', a: 'We follow six steps: a free discovery call, a fixed-scope proposal, a measured pilot, a secure build and hardening phase, launch and handover into your accounts, and optional monthly support.' },
  { q: 'How much does the first discovery call cost?', a: 'Nothing. The first 30-minute discovery call is free. You leave with a clear view of what is realistic for your workflow, whether or not you decide to work with us.' },
  { q: 'Do you work with fixed-price proposals?', a: 'Yes. After discovery we send a written proposal with deliverables, timeline, acceptance criteria and a fixed price per phase, so you always know what you are paying for.' },
  { q: 'How long does a typical project take?', a: 'A focused pilot is usually delivered in 2–4 weeks. Production builds such as an MCP server, RAG assistant or web app typically take 4–10 weeks depending on integrations and compliance requirements.' },
  { q: 'Can we stop after the pilot?', a: 'Yes. Each phase ends with something useful you own. If the pilot does not prove its value, you can stop there without further commitment.' },
  { q: 'Who owns the code, data and cloud accounts?', a: 'You do. We build in your repositories and cloud accounts and hand over documentation, so your team or any future developer can maintain the system.' }
];

const graph = [
  { '@type': 'WebPage', '@id': URL + '#webpage', url: URL, name: TITLE, description: DESC, isPartOf: { '@id': ORIGIN + '/#website' }, about: { '@id': ORG_ID }, inLanguage: 'en-ZA', dateModified: TODAY },
  { '@type': 'BreadcrumbList', '@id': URL + '#breadcrumb', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: ORIGIN + '/' }, { '@type': 'ListItem', position: 2, name: 'How We Work', item: URL }] },
  { '@type': 'HowTo', '@id': URL + '#howto', name: 'How Ionity Global delivers AI and software projects', description: 'A six-step process from a free discovery call to a supported, working system.', totalTime: 'P6W', step: STEPS.map((s, i) => ({ '@type': 'HowToStep', position: i + 1, name: s[0].replace(/&amp;/g, '&'), text: s[1], url: URL + '#step-' + (i + 1) })) },
  { '@type': 'Service', '@id': URL + '#service', name: 'AI and Software Project Delivery', description: DESC, provider: { '@id': ORG_ID }, areaServed: ['South Africa', 'Worldwide'], serviceType: 'AI and Software Delivery Process', url: URL },
  { '@type': 'FAQPage', '@id': URL + '#faq', mainEntity: FAQS.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) }
];

const head = `<!doctype html>
<html lang="en-ZA">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(TITLE)}</title>
<meta name="description" content="${esc(DESC)}">
<link rel="canonical" href="${URL}">
<!-- IONITY-HREFLANG:START -->
<link rel="alternate" hreflang="en" href="${URL}">
<link rel="alternate" hreflang="x-default" href="${URL}">
<!-- IONITY-HREFLANG:END -->
<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1">
<meta name="author" content="Johan Wilhelm van Antwerp - Ionity Global (Pty) Ltd">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Ionity Global">
<meta property="og:title" content="${esc(TITLE)}">
<meta property="og:description" content="${esc(DESC)}">
<meta property="og:url" content="${URL}">
<meta property="og:image" content="${ORIGIN}/assets/og/social-card.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="en_ZA">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(TITLE)}">
<meta name="twitter:description" content="${esc(DESC)}">
<meta name="twitter:image" content="${ORIGIN}/assets/og/social-card.png">
<link rel="icon" href="/assets/img/favicon.ico?v=192" sizes="any">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;600&family=Chakra+Petch:wght@500;600;700&display=swap">
<link rel="stylesheet" href="/assets/css/ionity.css?v=${CSS_V}">
<script type="application/ld+json">${jsonld({ '@context': 'https://schema.org', '@graph': graph })}</script>
<style>
  .aeo-answer { border-left:3px solid var(--cyan); padding:1rem 1.25rem; background:rgba(0,210,255,.07); border-radius:0 14px 14px 0; font-size:1.02rem; line-height:1.65; margin:0 0 1.6rem; }
  .spk-tbl { width:100%; border-collapse:collapse; margin:1rem 0 2rem; border:1px solid rgba(0,210,255,.24); border-radius:14px; overflow:hidden; font-size:.9rem; }
  .spk-tbl th, .spk-tbl td { padding:.8rem 1rem; border-bottom:1px solid rgba(255,255,255,.08); text-align:left; vertical-align:top; }
  .spk-tbl th { background:rgba(0,210,255,.12); color:var(--cyan); font-family:'JetBrains Mono',monospace; font-size:.76rem; text-transform:uppercase; letter-spacing:.06em; }
</style>
</head>
`;

const stepsTable = `<table class="spk-tbl"><thead><tr><th>Step</th><th>What happens</th><th>What you get</th></tr></thead><tbody>
${STEPS.map((s, i) => `<tr id="step-${i + 1}"><td><strong>${i + 1}. ${s[0]}</strong></td><td>${s[1]}</td><td>${s[2]}</td></tr>`).join('\n')}
</tbody></table>`;

const faqHtml = FAQS.map(f => `<article class="card" style="margin-bottom:.9rem"><h3 style="font-size:1.02rem;margin:0 0 .4rem">${esc(f.q)}</h3><p style="margin:0;opacity:.88">${esc(f.a)}</p></article>`).join('');
const related = [['/services/ai-services/', 'AI Services'], ['/ai-technology-stack/', 'AI Technology Stack'], ['/hire-ai-engineer/', 'Hire an AI Engineer'], ['/ai-professional-near-me/', 'AI Professional Near Me'], ['/services/software-development/', 'Software Development'], ['/services/local-ai-help/', 'Local AI Help'], ['/contact.html', 'Contact Ionity']].map(r => `<a class="tag" href="${r[0]}">${r[1]}</a>`).join('');

const body = `<main id="main">
  <section class="hero" style="min-height:42svh;padding-bottom:1.1rem">
    <div class="inner">
      <span class="kicker" style="justify-content:center">How We Work · Process · Fixed-scope delivery</span>
      <h1 class="mt-1">${H1}</h1>
    </div>
  </section>
  <section class="wrap" style="padding-top:0">
    <div class="aeo-answer ion-aeo-answer"><strong>Our process is simple and predictable: a free discovery call, a fixed-scope proposal, a measured pilot, a secure build, launch and handover into your accounts, then optional support.</strong> Every phase ends with something useful you own, so you can stop after any step. We work senior-only — the person you meet in discovery is the person who builds and reviews your system.</div>
    <h2>The six steps</h2>
    ${stepsTable}
    <h2>What makes our process different</h2>
    <ul>
      <li><strong>Fixed scope, fixed price per phase:</strong> you approve deliverables, timeline and acceptance criteria before work starts.</li>
      <li><strong>Senior only:</strong> no hand-offs to juniors; the founder and senior engineers do the work.</li>
      <li><strong>Your accounts, your code:</strong> everything is built in your GitHub organisation and cloud accounts, with documentation and a handover session.</li>
      <li><strong>Security and POPIA built in:</strong> least-privilege access, audit logging, data minimisation and local-hosting options where needed.</li>
      <li><strong>Measure, don't guess:</strong> pilots and AI features are judged against clear success metrics and test sets.</li>
    </ul>
    <h2>Timelines and how we keep projects on track</h2>
    <p>A focused pilot is typically delivered in 2–4 weeks. Production builds — an MCP server, a RAG assistant, a web app or an automation — usually take 4–10 weeks depending on integrations and compliance work. You get a working demo every week or two, written decisions after each session, and one named technical lead on our side. If something is not going to plan, you hear it early with options.</p>
    <h2>Where the process runs</h2>
    <p><strong>On-site in Gauteng:</strong> Centurion, Pretoria, Johannesburg, Sandton and Midrand. <strong>Remote across South Africa:</strong> Cape Town, Durban, Gqeberha, East London, Bloemfontein and beyond. <strong>International:</strong> UK, Europe, UAE, North America, Canada and Australia online. Start with the free discovery call — usually 30 minutes.</p>
    <h2>Frequently Asked Questions</h2>
    <div style="margin-top:1rem">${faqHtml}</div>
    <div class="flex gap wrapf aic mt-2"><a class="btn btn-primary" href="/contact.html?service=process">Book a Free Discovery Call</a><a class="btn btn-ghost" href="https://wa.me/27646999877" target="_blank" rel="noopener" style="border-color:rgba(37,211,102,.5);color:#25d366">WhatsApp +27 64 699 9877</a><a class="btn btn-ghost" href="${SEO}/tools/aeo-score-checker/">Free AEO Score Checker</a></div>
    <div class="mt-2" style="padding-top:1.5rem;border-top:1px solid rgba(255,255,255,.08)">
      <p class="kicker" style="margin-bottom:.75rem">Related Ionity Pages</p>
      <div class="tag-row">${related}</div>
    </div>
  </section>
`;

if (!fs.existsSync(path.join(ROOT, REL))) fs.mkdirSync(path.join(ROOT, REL), { recursive: true });
fs.writeFileSync(path.join(ROOT, REL, 'index.html'), head + CHROME_TOP + body + CHROME_BOTTOM, 'utf8');
console.log('wrote /how-we-work/');

/* Process section on /ai-technology-stack/ */
{
  const f = path.join(ROOT, 'ai-technology-stack', 'index.html');
  let h = fs.readFileSync(f, 'utf8');
  if (!h.includes('aria-label="Our delivery process"')) {
    const sec = `\n    <section aria-label="Our delivery process">\n    <h2>Our delivery process</h2>\n    <p>Great AI systems come from a disciplined process. Every Ionity engagement runs through six clear steps — <strong>discovery call → fixed-scope proposal → measured pilot → build &amp; harden → launch &amp; handover → support</strong> — with acceptance criteria and a fixed price at each phase. <a href="/how-we-work/">See how we work in detail</a>.</p>\n    <table class="spk-tbl"><thead><tr><th>Step</th><th>What happens</th></tr></thead><tbody>\n${STEPS.map((s, i) => `<tr><td><strong>${i + 1}. ${s[0]}</strong></td><td>${s[1]}</td></tr>`).join('\n')}\n    </tbody></table>\n    </section>\n`;
    if (h.includes('<h2>Frequently Asked Questions</h2>')) { h = h.replace('<h2>Frequently Asked Questions</h2>', sec + '    <h2>Frequently Asked Questions</h2>'); fs.writeFileSync(f, h, 'utf8'); console.log('process section added to /ai-technology-stack/'); } else console.log('stack FAQ heading not found');
  } else console.log('stack process section already present');
  if (!h.includes('href="/how-we-work/"')) console.log('WARN: stack page does not link /how-we-work/');
}

/* Related links: add process link to homepage tag row + /services/ pillar cards */
{
  const f = path.join(ROOT, 'index.html'); let h = fs.readFileSync(f, 'utf8');
  const anchor = '<a class="tag" href="/ai-technology-stack/">AI Technology Stack</a></div>';
  if (h.includes(anchor) && !h.includes('href="/how-we-work/">How We Work</a></div>')) { h = h.replace(anchor, '<a class="tag" href="/ai-technology-stack/">AI Technology Stack</a><a class="tag" href="/how-we-work/">How We Work</a></div>'); fs.writeFileSync(f, h, 'utf8'); console.log('homepage process link added'); } else console.log('homepage process link already present or anchor missing');
  const sf = path.join(ROOT, 'services', 'index.html'); let s = fs.readFileSync(sf, 'utf8');
  const cardAnchor = '<a class="card reveal d2" href="/ai-technology-stack/"';
  if (s.includes(cardAnchor) && !s.includes('href="/how-we-work/" style="text-decoration:none;color:inherit"')) {
    const card = `<a class="card reveal d0" href="/how-we-work/" style="text-decoration:none;color:inherit"><h3><span class="svc-lead-word">How</span> We Work</h3><p>Our six-step delivery process: free discovery call, fixed-scope proposal, measured pilot, secure build, launch and handover, then optional support.</p></a>\n`;
    const lineEnd = s.indexOf('\n', s.indexOf(cardAnchor));
    s = s.slice(0, lineEnd + 1) + card + s.slice(lineEnd + 1); fs.writeFileSync(sf, s, 'utf8'); console.log('services hub process card added');
  } else console.log('services hub process card already present or anchor missing');
}

/* Fix any double-escaped &amp;amp; in the AI pages batch */
{
  const dirs = ['services/ai-services', 'services/local-ai-help', 'ai-professional-near-me', 'hire-ai-engineer', 'services/software-development', 'ai-technology-stack', 'how-we-work'];
  let fixed = 0;
  for (const d of dirs) { const f = path.join(ROOT, ...d.split('/'), 'index.html'); if (!fs.existsSync(f)) continue; let h = fs.readFileSync(f, 'utf8'); if (h.includes('&amp;amp;')) { h = h.split('&amp;amp;').join('&amp;'); fs.writeFileSync(f, h, 'utf8'); fixed++; } }
  console.log('double-escape fixed in', fixed, 'pages');
}

/* sitemap.xml */
{
  const f = path.join(ROOT, 'sitemap.xml'); let sm = fs.readFileSync(f, 'utf8');
  if (!sm.includes(`<loc>${URL}</loc>`)) {
    sm = sm.replace('</urlset>', `  <url>\n    <loc>${URL}</loc>\n    <lastmod>${TODAY}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.88</priority>\n  </url>\n</urlset>`);
    fs.writeFileSync(f, sm, 'utf8'); console.log('sitemap: added', URL, '| total', (sm.match(/<loc>/g) || []).length);
  } else console.log('sitemap already has', URL);
}

/* llms.txt */
{
  const f = path.join(ROOT, 'llms.txt'); let s = fs.readFileSync(f, 'utf8');
  if (!s.includes(URL)) {
    const line = `- [${TITLE.replace(/&amp;/g, '&')}](${URL}): ${DESC.replace(/&amp;/g, '&')}`;
    const heading = '## AI Services, Local AI Help, AI Engineers & Software Development (added 2026-12-27)';
    if (s.includes(heading)) { const i = s.indexOf(heading); const nl = s.indexOf('\n', i); s = s.slice(0, nl + 1) + line + '\n' + s.slice(nl + 1); }
    else { const anchor = '## Markdown for AI Agents'; if (s.includes(anchor)) s = s.replace(anchor, `## How We Work (added 2026-12-27)\n\n${line}\n\n` + anchor); else s = s.trimEnd() + '\n\n' + line + '\n'; }
    fs.writeFileSync(f, s, 'utf8'); console.log('llms.txt: added how-we-work line');
  } else console.log('llms.txt already has how-we-work');
}

/* search-index.json */
{
  const f = path.join(ROOT, 'search-index.json'); const si = JSON.parse(fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, ''));
  if (!si.items.some(it => it.url === URL)) {
    const html = fs.readFileSync(path.join(ROOT, REL, 'index.html'), 'utf8');
    const text = html.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
    si.items.push({ site: 'ionity.co.za', scope: 'ionity.co.za · Process', badge: 'ionity.co.za · Process', title: TITLE.replace(/&amp;/g, '&'), description: DESC, keywords: ['how we work', 'process', 'AI project process', 'software development process', 'fixed scope', 'Ionity Global', 'South Africa'].join(', '), headings: H1, body: text.slice(0, 1400), url: URL, displayUrl: 'ionity.co.za/how-we-work/', priority: 0.88, external: false });
    si.total_items = si.items.length; si.generated_at = new Date().toISOString();
    fs.writeFileSync(f, '\uFEFF' + JSON.stringify(si)); console.log('search-index: added how-we-work | total', si.total_items);
  } else console.log('search-index already has how-we-work');
}
console.log('Done: /how-we-work/ + process section on /ai-technology-stack/.');
