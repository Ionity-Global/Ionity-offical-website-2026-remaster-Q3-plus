#!/usr/bin/env node
/**
 * Ionity Global — keyword-gap & localisation spoke generator (Dec 2026).
 * Generates: /ai-automation-south-africa/, /ai-seo-agency-south-africa/,
 * /software-development-pretoria/, /software-development-centurion/, /ai-agents-south-africa/,
 * /ai-consultant-south-africa/, /aeo-visibility/ (marketing landing),
 * /case-studies/ionity-co-za-aeo-sprint/, /af/ and /af/aeo-sigbaarheid/.
 * Uses the site's own header/footer chrome from services/sovereign-offline-ai/index.html.
 * Run from the site root: node _build/seo-gap-pages.mjs
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const ORIGIN = 'https://ionity.co.za';
const TODAY = '2026-12-21';
const ORG_ID = ORIGIN + '/#organization';
const SEO = 'https://seo.ionity.co.za';

const template = fs.readFileSync(path.join(ROOT, 'services', 'sovereign-offline-ai', 'index.html'), 'utf8');
const bodyStart = template.indexOf('<body>');
const mainStart = template.indexOf('<main');
const mainEnd = template.indexOf('</main>') + '</main>'.length;
const CHROME_TOP = template.slice(bodyStart, mainStart);
const CHROME_BOTTOM = template.slice(mainEnd);

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const jsonld = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
const crumbs = (items) => ({ '@type': 'BreadcrumbList', itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: it.url })) });
const faq = (faqs) => ({ '@type': 'FAQPage', mainEntity: faqs.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) });

const EXTRA_STYLE = `<style>
  .aeo-answer { border-left:3px solid var(--cyan); padding:1rem 1.25rem; background:rgba(0,210,255,.07); border-radius:0 14px 14px 0; font-size:1.02rem; line-height:1.65; margin:0 0 1.6rem; }
  .spk-tbl { width:100%; border-collapse:collapse; margin:1rem 0 2rem; border:1px solid rgba(0,210,255,.24); border-radius:14px; overflow:hidden; font-size:.9rem; }
  .spk-tbl th, .spk-tbl td { padding:.8rem 1rem; border-bottom:1px solid rgba(255,255,255,.08); text-align:left; vertical-align:top; }
  .spk-tbl th { background:rgba(0,210,255,.12); color:var(--cyan); font-family:'JetBrains Mono',monospace; font-size:.76rem; text-transform:uppercase; letter-spacing:.06em; }
  .price-tbl td:first-child { font-weight:600; white-space:nowrap; }
  .aeo-steps { counter-reset:st; list-style:none; padding:0; display:grid; gap:.8rem; }
  .aeo-steps li { counter-increment:st; background:rgba(255,255,255,.03); border:1px solid rgba(255,255,255,.08); border-radius:12px; padding:.9rem 1rem .9rem 3.2rem; position:relative; }
  .aeo-steps li::before { content:counter(st); position:absolute; left:1rem; top:.9rem; width:1.6rem; height:1.6rem; display:grid; place-items:center; border-radius:8px; background:var(--cyan); color:#04101f; font-weight:700; font-size:.85rem; }
</style>`;

function head({ lang = 'en-ZA', title, desc, canonical, ogType = 'article', graph, altLinks = [] }) {
  const alts = altLinks.map(a => `<link rel="alternate" hreflang="${a.lang}" href="${a.href}">`).join('\n');
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${canonical}">
<!-- IONITY-HREFLANG:START -->
${alts}
<!-- IONITY-HREFLANG:END -->
<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1">
<meta name="author" content="Johan Wilhelm van Antwerp - Ionity Global (Pty) Ltd">
<meta property="og:type" content="${ogType}">
<meta property="og:site_name" content="Ionity Global">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${ORIGIN}/assets/og/social-card.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Ionity Global — Native-AI, AIoT, Cloud, Edge, Audit">
<meta property="og:locale" content="${lang === 'af-ZA' ? 'af_ZA' : 'en_ZA'}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${ORIGIN}/assets/og/social-card.png">
<link rel="icon" href="/assets/img/favicon.ico?v=192" sizes="any">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;600&family=Chakra+Petch:wght@500;600;700&display=swap">
<link rel="stylesheet" href="/assets/css/ionity.css?v=204">
<script type="application/ld+json">${jsonld({ '@context': 'https://schema.org', '@graph': graph })}</script>
${EXTRA_STYLE}
</head>
`;
}

function main({ kicker, h1, answer, sectionsHtml, faqs, ctaHtml, related, faqTitle = 'Frequently Asked Buyer Questions', relatedTitle = 'Related Ionity Pages' }) {
  const faqsHtml = faqs.map(f => `<article class="card" style="margin-bottom:.9rem"><h3 style="font-size:1.02rem;margin:0 0 .4rem">${esc(f.q)}</h3><p style="margin:0;opacity:.88">${esc(f.a)}</p></article>`).join('');
  const tags = related.map(r => `<a class="tag" href="${r.href}">${esc(r.label)}</a>`).join('');
  return `<main id="main">
  <section class="hero" style="min-height:44svh;padding-bottom:1.2rem">
    <div class="inner">
      <span class="kicker" style="justify-content:center">${esc(kicker)}</span>
      <h1 class="mt-1">${h1}</h1>
    </div>
  </section>
  <section class="wrap" style="padding-top:0">
    <div class="aeo-answer ion-aeo-answer">${answer}</div>
${sectionsHtml}
    <h2>${esc(faqTitle)}</h2>
    <div style="margin-top:1rem">${faqsHtml}</div>
    <div class="flex gap wrapf aic mt-2">${ctaHtml}</div>
    <div class="mt-2" style="padding-top:1.5rem;border-top:1px solid rgba(255,255,255,.08)">
      <p class="kicker" style="margin-bottom:.75rem">${esc(relatedTitle)}</p>
      <div class="tag-row">${tags}</div>
    </div>
  </section>
`;
}

const CTA_EN = `<a class="btn btn-primary" href="/contact.html">Start a Project With Ionity</a>
      <a class="btn btn-ghost" href="https://wa.me/27646999877" target="_blank" rel="noopener" style="border-color:rgba(37,211,102,.5);color:#25d366">WhatsApp +27 64 699 9877</a>
      <a class="btn btn-ghost" href="${SEO}/aeo-visibility/">Run a Free AEO Score</a>`;

function write(rel, html) { const f = path.join(ROOT, ...rel.split('/')); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, html, 'utf8'); }

function pageNode(url, name, desc, lang = 'en-ZA') { return { '@type': 'WebPage', '@id': url + '#webpage', url, name, description: desc, isPartOf: { '@id': ORIGIN + '/#website' }, about: { '@id': ORG_ID }, inLanguage: lang, dateModified: TODAY, breadcrumb: { '@id': url + '#breadcrumb' } }; }
function serviceNode(url, name, desc, type = 'Service') { return { '@type': type, '@id': url + '#service', name, description: desc, provider: { '@id': ORG_ID }, areaServed: ['South Africa', 'Africa', 'Europe', 'United Kingdom', 'United States', 'Worldwide'], url, isPartOf: { '@id': url + '#webpage' } }; }

const newUrls = [];
function emit(rel, title, desc, lang, ogType, graph, content, altLinks) {
  const url = `${ORIGIN}/${rel}/`;
  newUrls.push(url);
  write(`${rel}/index.html`, head({ lang, title, desc, canonical: url, ogType, graph, altLinks }) + CHROME_TOP + content + CHROME_BOTTOM);
}

/* ============================================================ 1. AI Automation South Africa ============================================================ */
{
  const rel = 'ai-automation-south-africa', url = `${ORIGIN}/${rel}/`;
  const title = 'AI Automation Company South Africa | Ionity Global';
  const desc = 'AI automation agency in South Africa: WhatsApp AI agents, KYC document capture, ERP/CRM integrations and AI reporting built by Ionity Global.';
  const answer = 'Ionity Global is an AI automation company in Roodepoort, South Africa. We design and build production automation — WhatsApp AI agents, document and KYC onboarding, ERP/CRM integrations, AI reporting and autonomous back-office workflows — for South African and international businesses.';
  const faqs = [
    { q: 'What can an AI automation agency automate for a South African business?', a: 'Typical projects include WhatsApp client onboarding and support agents, invoice and document processing with private OCR, CRM and ERP data sync, automated executive reporting and alerts, quote generators and internal knowledge assistants grounded in company documents.' },
    { q: 'How much does AI automation cost in South Africa?', a: 'Ionity Global scopes every project in writing after a short discovery. Smaller workflow automations start as fixed-scope builds; larger agent platforms are quoted per phase. We also deliver a free AEO visibility score and paid AI advisory sessions for teams that are still deciding.' },
    { q: 'Do AI automations keep working without internet?', a: 'Yes — Ionity Global can run models on-premise or in South African cloud regions (africa-south1) so workflows keep running inside your network and POPIA-sensitive data stays in the country.' },
    { q: 'How long does an AI automation project take?', a: 'A focused workflow — for example WhatsApp onboarding or an automated report — typically goes live in 2–6 weeks depending on integrations and approvals. We deliver in phases so value arrives early.' }
  ];
  const related = [
    { href: '/services/whatsapp-ai-onboarding-automation/', label: 'WhatsApp AI Onboarding Automation ↗' },
    { href: '/services/custom-b2b-software-cloud/', label: 'Custom B2B Software & Cloud ↗' },
    { href: '/services/native-ai-mcp-integration/', label: 'MCP, RAG & AI Agents ↗' },
    { href: '/sally/', label: 'Sally — WhatsApp Onboarding Platform ↗' },
    { href: '/ai-south-africa/', label: 'AI Company South Africa ↗' },
  ];
  const graph = [
    pageNode(url, title, desc),
    { ...crumbs([{ name: 'Home', url: ORIGIN + '/' }, { name: 'AI Automation South Africa', url }]), '@id': url + '#breadcrumb' },
    serviceNode(url, 'AI Automation South Africa', answer),
    faq(faqs)
  ];
  const sections = `
    <h2>What we automate</h2>
    <table class="spk-tbl">
      <thead><tr><th>Workflow</th><th>What it does</th><th>Typical outcome</th></tr></thead>
      <tbody>
        <tr><td><strong>WhatsApp AI agents</strong></td><td>Official WhatsApp Cloud API agents for onboarding, FAQs, bookings and lead routing</td><td>24/7 response with structured cases in your CRM</td></tr>
        <tr><td><strong>KYC / FICA document capture</strong></td><td>Private OCR, electronic mandates, audit trail</td><td>Faster onboarding without manual re-typing</td></tr>
        <tr><td><strong>AI reporting &amp; notifications</strong></td><td>Scheduled executive reports, anomaly alerts to WhatsApp, email and Google Chat</td><td>Decisions from live data, not stale spreadsheets</td></tr>
        <tr><td><strong>Agentic back office</strong></td><td>MCP-connected tools that read and act across databases, ERPs and APIs</td><td>Less repetitive admin, full audit logs</td></tr>
        <tr><td><strong>Local &amp; sovereign AI</strong></td><td>Air-gapped LLMs and RAG for POPIA-sensitive data</td><td>Automation without cross-border data risk</td></tr>
      </tbody>
    </table>
    <h2>How an engagement runs</h2>
    <ol class="aeo-steps">
      <li><strong>Discovery (free, 30 minutes):</strong> map one high-friction workflow, the data involved and the systems that must connect.</li>
      <li><strong>Blueprint &amp; fixed scope:</strong> architecture, POPIA/GDPR data flow, milestones and a written quote.</li>
      <li><strong>Build in weeks:</strong> integration, prompt and tool design, human approval steps, logging and testing.</li>
      <li><strong>Launch &amp; improve:</strong> monitor, tune and add the next workflow once the first is paying for itself.</li>
    </ol>
    <h2>Why Ionity Global</h2>
    <p>Ionity Global (Pty) Ltd is headquartered in Roodepoort, Gauteng and works across South Africa, the UK, Europe and the United States. We are engineers first: custom software, MCP servers, RAG and edge AIoT are built in-house — not resold SaaS. Every solution is designed to be machine-readable, auditable and measurable. Explore our <a href="/services/">services</a> or the <a href="/ai-seo-agency-south-africa/">AI SEO agency</a> offer.</p>`;
  emit(rel, title, desc, 'en-ZA', 'website', graph, main({ kicker: 'AI Automation · South Africa & Global', h1: 'AI Automation Company in <span class="grad-text">South Africa</span>', answer, sectionsHtml: sections, faqs, ctaHtml: CTA_EN, related }), [{ lang: 'en', href: url }, { lang: 'x-default', href: url }]);
}

/* ============================================================ 2. AI SEO Agency South Africa ============================================================ */
{
  const rel = 'ai-seo-agency-south-africa', url = `${ORIGIN}/${rel}/`;
  const title = 'AI SEO Agency South Africa — Google & ChatGPT | Ionity';
  const desc = 'AI SEO and AEO agency in South Africa. Rank on Google and get cited by ChatGPT, Perplexity, Copilot and Google AI Mode — zero-mutation delivery.';
  const answer = 'Ionity Global is an AI SEO agency in Roodepoort, South Africa. We make businesses visible in both classic Google search and AI answer engines — ChatGPT, Perplexity, Copilot and Google AI Mode — using zero-mutation answer pages, connected schema, llms.txt and agent-discovery files.';
  const faqs = [
    { q: 'What is an AI SEO agency?', a: 'An AI SEO agency combines classic technical SEO with Answer Engine Optimization (AEO) and Generative Engine Optimization (GEO): structured entity data, llms.txt, answer-first pages, indexing automation and AI visibility tracking so a business is found in Google and cited by AI assistants.' },
    { q: 'How is AI SEO different from traditional SEO?', a: 'Traditional SEO competes for positions in search results. AI SEO also makes your facts machine-readable so assistants such as ChatGPT, Perplexity and Google AI Mode can quote your business accurately in direct answers.' },
    { q: 'How much does your AI SEO service cost?', a: 'The AEO Visibility Engine starts with a R2,450 Snapshot Audit (credited to a Sprint within 30 days), a R9,500 14-day Visibility Sprint, and a R3,950 per month Growth plan. Pricing excludes VAT and is confirmed in a written scope.' },
    { q: 'Can you guarantee we will be recommended by ChatGPT?', a: 'No ethical provider can guarantee citations or rankings — Google and AI assistants decide independently. We commit to deliverables: a measurably better AEO score, valid schema and machine-readable files, live answer pages, indexing submissions and a before/after report.' }
  ];
  const related = [
    { href: '/aeo-visibility/', label: 'AEO Visibility Engine ↗' },
    { href: '/services/technical-seo-aeo-forensic-audits/', label: 'SEO, AEO & GEO Audits ↗' },
    { href: '/insights/', label: 'Technical Insights ↗' },
    { href: '/wiki/answer-engine-optimization/', label: 'What is AEO? ↗' },
    { href: `${SEO}/`, label: 'SEOPilot with AEDi ↗' },
  ];
  const graph = [
    pageNode(url, title, desc),
    { ...crumbs([{ name: 'Home', url: ORIGIN + '/' }, { name: 'AI SEO Agency South Africa', url }]), '@id': url + '#breadcrumb' },
    serviceNode(url, 'AI SEO Agency South Africa', answer),
    faq(faqs)
  ];
  const sections = `
    <h2>What you get with Ionity's AI SEO service</h2>
    <table class="spk-tbl">
      <thead><tr><th>Deliverable</th><th>What it does</th></tr></thead>
      <tbody>
        <tr><td><strong>100-point AEO audit</strong></td><td>Shows exactly what Google and AI systems can read on your site today</td></tr>
        <tr><td><strong>Connected JSON-LD entity graph</strong></td><td>One factual description of your organisation, people, services and FAQs</td></tr>
        <tr><td><strong>Clean head &amp; hreflang</strong></td><td>Titles, descriptions, social cards and valid international tags</td></tr>
        <tr><td><strong>llms.txt &amp; agent discovery</strong></td><td>Machine-readable map plus agent card so AI assistants and agents find and cite you</td></tr>
        <tr><td><strong>Answer pages</strong></td><td>Wiki definitions, technical briefs, product, city and comparison pages that capture real questions</td></tr>
        <tr><td><strong>Indexing &amp; reporting</strong></td><td>IndexNow submission, sitemap, Search Console visibility report and 90-day plan</td></tr>
      </tbody>
    </table>
    <h2>Zero risk to your existing website</h2>
    <p>We work <strong>zero-mutation</strong>: existing pages, colours and code stay untouched. We add standalone files and new pages, so if you do not like something you can delete the added files. Read <a href="/wiki/zero-mutation-additive-seo/">what zero-mutation SEO means</a>.</p>
    <h2>Built in South Africa, benchmarked against global leaders</h2>
    <p>Our <a href="/aeo-visibility/">AEO Visibility Engine</a> methodology was calibrated against deepai.org/chat — one of the world's most visible AI sites — and proven on our own domains with a public 100-point audit. Data stays in <code>africa-south1</code> (Johannesburg). Want a starting point? <a href="${SEO}/aeo-visibility/">Run a free AEO score</a> or book a 15-minute visibility check via <a href="/contact.html">contact</a>.</p>`;
  emit(rel, title, desc, 'en-ZA', 'website', graph, main({ kicker: 'AI SEO · AEO · GEO · South Africa', h1: 'AI SEO Agency in <span class="grad-text">South Africa</span>', answer, sectionsHtml: sections, faqs, ctaHtml: CTA_EN, related }), [{ lang: 'en', href: url }, { lang: 'x-default', href: url }]);
}

/* ============================================================ 3 & 4. Software development Pretoria / Roodepoort ============================================================ */
function softwareCity({ rel, city, regionLine, extra }) {
  const url = `${ORIGIN}/${rel}/`;
  const title = `Software Development Company ${city} | Ionity Global`;
  const desc = `Software development company in ${city}: custom B2B software, AI automation, MCP servers, WhatsApp agents and cloud built by Ionity Global.`;
  const answer = `Ionity Global is a software development company ${regionLine}. We build custom B2B software, AI automation, MCP servers, WhatsApp onboarding agents, cloud infrastructure and edge IoT hardware for clients in ${city} and across South Africa, the UK, Europe and the US.`;
  const faqs = [
    { q: `What does a software development company in ${city} do?`, a: `A software development company in ${city} designs, builds and maintains custom software for local and international businesses — web applications, APIs, integrations, automation and mobile-friendly portals. Ionity Global specialises in AI-native systems, so automation and intelligence are part of the first build rather than an add-on.` },
    { q: `How much does custom software cost in ${city}?`, a: `Every project is scoped in writing. Small workflow automations or websites are quoted at a fixed price; larger platforms are delivered in phases with milestones. Contact Ionity Global for a free 30-minute discovery call.` },
    { q: 'Do you work with clients outside South Africa?', a: 'Yes. Ionity Global is based in Roodepoort, Gauteng (GMT+2) and delivers for clients across South Africa, Africa, the UK, Europe and the United States.' }
  ];
  const related = [
    { href: '/services/custom-b2b-software-cloud/', label: 'Custom B2B Software & Cloud ↗' },
    { href: '/services/native-ai-mcp-integration/', label: 'Custom MCP Servers & AI Agents ↗' },
    { href: '/ai-automation-south-africa/', label: 'AI Automation South Africa ↗' },
    { href: city === 'Pretoria' ? '/ai-pretoria/' : '/ai-centurion/', label: `AI ${city} Hub ↗` },
  ];
  const graph = [
    pageNode(url, title, desc),
    { ...crumbs([{ name: 'Home', url: ORIGIN + '/' }, { name: `Software Development ${city}`, url }]), '@id': url + '#breadcrumb' },
    serviceNode(url, `Software Development Company ${city}`, answer),
    faq(faqs)
  ];
  const sections = `
    <h2>What we build for ${city} businesses</h2>
    <table class="spk-tbl">
      <thead><tr><th>Service</th><th>Examples</th></tr></thead>
      <tbody>
        <tr><td><strong>Custom software &amp; portals</strong></td><td>Client portals, workflow systems, REST/GraphQL APIs, ERP and CRM connectors</td></tr>
        <tr><td><strong>AI automation</strong></td><td>WhatsApp AI onboarding, document processing, AI reporting and notifications</td></tr>
        <tr><td><strong>AI agents &amp; MCP</strong></td><td>Zero-trust Model Context Protocol servers and RAG pipelines over your data</td></tr>
        <tr><td><strong>Cloud &amp; hosting</strong></td><td>Google Cloud, Azure, Cloudflare and Firebase — including <code>africa-south1</code></td></tr>
        <tr><td><strong>Edge &amp; IoT</strong></td><td>ESP32-S3 sensing, mmWave/Wi-Fi CSI, PCB design and industrial monitoring</td></tr>
      </tbody>
    </table>
    <h2>Why a Roodepoort-built team works for ${city}</h2>
    <p>${city === 'Pretoria' ? 'Ionity Global is minutes from Pretoria in neighbouring Roodepoort — same Gauteng time zone, same-day meetings when needed, and a single team that covers engineering disciplines from software to embedded hardware.' : 'Ionity Global is headquartered in Roodepoort, Gauteng. We combine software engineering, AI, cloud and embedded hardware under one roof, so complicated projects do not get split across five suppliers.'} Every engagement includes written scope, milestone delivery and source-code hand-over on completion.</p>
    <p>See our <a href="/services/">full service catalogue</a>, our <a href="/ai-automation-south-africa/">AI automation offer</a>, or run a free visibility check at <a href="${SEO}/aeo-visibility/">SEOPilot</a>.</p>`;
  emit(rel, title, desc, 'en-ZA', 'website', graph, main({ kicker: `Software Development · ${city}`, h1: `Software Development Company in <span class="grad-text">${city}</span>`, answer, sectionsHtml: sections, faqs, ctaHtml: CTA_EN, related }), [{ lang: 'en', href: url }, { lang: 'x-default', href: url }]);
}
softwareCity({ rel: 'software-development-pretoria', city: 'Pretoria', regionLine: 'in Roodepoort, Gauteng — minutes from Pretoria and Tshwane', extra: ' — serving Pretoria, Menlyn, Hatfield and Tshwane' });
softwareCity({ rel: 'software-development-centurion', city: 'Roodepoort', regionLine: 'headquartered in Roodepoort, Gauteng (1724)', extra: ', including Highveld Technopark, Irene and Gauteng' });

/* ============================================================ 5. AI Agents South Africa ============================================================ */
{
  const rel = 'ai-agents-south-africa', url = `${ORIGIN}/${rel}/`;
  const title = 'AI Agents South Africa — Custom AI Agent Development | Ionity';
  const desc = 'AI agent development in South Africa: custom MCP servers, RAG pipelines, WhatsApp agents and audited human-in-the-loop workflows by Ionity Global.';
  const answer = 'Ionity Global builds custom AI agents for South African businesses: autonomous assistants that use language models plus secure tools (MCP servers, APIs and databases) to complete real work — from WhatsApp client onboarding and support triage to reporting — with permissions, approvals and audit logs.';
  const faqs = [
    { q: 'What is an AI agent?', a: 'An AI agent combines a language model with instructions, memory and tools so it can plan steps and take actions — querying a database, drafting a quote, sending a WhatsApp message or creating a ticket — within bounded permissions. Read our plain-English definition in the wiki.' },
    { q: 'Are AI agents safe for business data?', a: 'Agents can be safe when access is least-privilege, tool calls are validated on the server, sensitive workflows require human approval and every action is logged. Ionity Global designs zero-trust MCP servers and offers AI red-teaming audits.' },
    { q: 'Can AI agents run on WhatsApp?', a: 'Yes. Ionity Global builds WhatsApp Cloud API agents for onboarding, KYC/FICA document collection, bookings, alerts and support. Our Sally platform is a production example.' },
    { q: 'Do you offer AI voice agents?', a: 'We focus on text and WhatsApp automation, workflow agents and document-driven assistants. For voice agents we scope the use case first to confirm the right telephony and model stack before committing.' }
  ];
  const related = [
    { href: '/services/native-ai-mcp-integration/', label: 'Custom MCP Servers & Agents ↗' },
    { href: '/wiki/ai-agents/', label: 'What are AI Agents? ↗' },
    { href: '/wiki/model-context-protocol-zero-trust/', label: 'Zero-Trust MCP Architecture ↗' },
    { href: '/services/ai-security-red-teaming/', label: 'AI Red-Teaming & Security ↗' },
    { href: '/services/whatsapp-ai-onboarding-automation/', label: 'WhatsApp AI Agents ↗' },
  ];
  const graph = [
    pageNode(url, title, desc),
    { ...crumbs([{ name: 'Home', url: ORIGIN + '/' }, { name: 'AI Agents South Africa', url }]), '@id': url + '#breadcrumb' },
    serviceNode(url, 'AI Agents South Africa', answer),
    faq(faqs)
  ];
  const sections = `
    <h2>AI agents we build</h2>
    <table class="spk-tbl">
      <thead><tr><th>Agent type</th><th>What it does</th></tr></thead>
      <tbody>
        <tr><td><strong>WhatsApp onboarding agent</strong></td><td>Collects client details and KYC documents, pre-fills mandates and syncs cases to your CRM</td></tr>
        <tr><td><strong>Knowledge agent (RAG)</strong></td><td>Answers staff questions from your documents with citations, on local or in-region models</td></tr>
        <tr><td><strong>Ops &amp; reporting agent</strong></td><td>Pulls live data from ERPs and databases and sends scheduled reports or anomaly alerts</td></tr>
        <tr><td><strong>Internal tools agent</strong></td><td>Uses zero-trust MCP servers to query and update approved systems with audit logs</td></tr>
      </tbody>
    </table>
    <h2>How we keep agents reliable</h2>
    <ul>
      <li><strong>Bounded permissions:</strong> least-privilege tools with server-side validation.</li>
      <li><strong>Human approval:</strong> irreversible actions require a person to confirm.</li>
      <li><strong>Full audit trail:</strong> every tool call and decision is logged.</li>
      <li><strong>Tested against attacks:</strong> indirect prompt injection and tool-argument abuse are red-teamed before launch.</li>
      <li><strong>POPIA-aware hosting:</strong> local models or <code>africa-south1</code> when personal data is involved.</li>
    </ul>
    <p>Learn the basics in the <a href="/wiki/ai-agents/">AI agents wiki</a>, or see the <a href="/services/native-ai-mcp-integration/">MCP, RAG &amp; agent service</a>.</p>`;
  emit(rel, title, desc, 'en-ZA', 'website', graph, main({ kicker: 'AI Agents · South Africa & Global', h1: 'AI Agents Built for <span class="grad-text">South African Business</span>', answer, sectionsHtml: sections, faqs, ctaHtml: CTA_EN, related }), [{ lang: 'en', href: url }, { lang: 'x-default', href: url }]);
}

/* ============================================================ 6. AI Consultant South Africa ============================================================ */
{
  const rel = 'ai-consultant-south-africa', url = `${ORIGIN}/${rel}/`;
  const title = 'AI Consultant South Africa — AI Strategy & Delivery | Ionity';
  const desc = 'Independent AI consultant in South Africa: AI strategy, POPIA-compliant architecture, vendor-neutral model selection and implementation roadmaps.';
  const answer = 'Ionity Global provides AI consulting in South Africa: vendor-neutral AI strategy, feasibility assessments, POPIA-compliant architecture and implementation roadmaps — plus the engineering team to build the recommended solution. Based in Roodepoort, Gauteng, working with clients across South Africa and abroad.';
  const faqs = [
    { q: 'What does an AI consultant do?', a: 'An AI consultant helps leadership decide where AI creates real value, which use cases are feasible with the data and systems available, what the risks and compliance obligations are, and how to implement the chosen solution — either by guiding an internal team or delivering it.' },
    { q: 'How much does an AI consultant cost in South Africa?', a: 'Ionity Global scopes advisory work as a fixed-price assessment or workshop followed by optional implementation phases. Contact us with your goal and we will send a written scope; initial discovery calls are free.' },
    { q: 'Are you tied to a specific AI vendor?', a: 'No. Ionity Global is vendor-neutral and works with frontier hosted models, open-weight local models and hybrid combinations, selected on cost, privacy and capability.' },
    { q: 'Can you help with POPIA and AI governance?', a: 'Yes. We map personal-information flows, recommend local or in-region processing where required, document operator agreements and build audit trails and human oversight into the solution.' }
  ];
  const related = [
    { href: '/services/#advisory', label: 'Technical Advisory Service ↗' },
    { href: '/services/sovereign-offline-ai/', label: 'POPIA-Compliant Local LLMs ↗' },
    { href: '/compliance-global/', label: 'Global Standards & Governance ↗' },
    { href: '/popia/', label: 'POPIA Hub ↗' },
    { href: '/ai-automation-south-africa/', label: 'AI Automation South Africa ↗' },
  ];
  const graph = [
    pageNode(url, title, desc),
    { ...crumbs([{ name: 'Home', url: ORIGIN + '/' }, { name: 'AI Consultant South Africa', url }]), '@id': url + '#breadcrumb' },
    serviceNode(url, 'AI Consultant South Africa', answer, 'ProfessionalService'),
    faq(faqs)
  ];
  const sections = `
    <h2>Where we help</h2>
    <table class="spk-tbl">
      <thead><tr><th>Engagement</th><th>What you get</th></tr></thead>
      <tbody>
        <tr><td><strong>AI opportunity assessment</strong></td><td>Prioritised use cases scored on value, feasibility, data readiness and risk</td></tr>
        <tr><td><strong>Architecture &amp; POPIA review</strong></td><td>Target architecture, data-flow map, model hosting choice (local, in-region cloud or hybrid)</td></tr>
        <tr><td><strong>Vendor-neutral model selection</strong></td><td>Cost, latency, privacy and capability comparison — no reseller bias</td></tr>
        <tr><td><strong>Implementation roadmap</strong></td><td>Phased plan with milestones, budget ranges and ownership</td></tr>
        <tr><td><strong>Delivery</strong></td><td>Optional: our engineers build it — MCP, RAG, agents, WhatsApp automation, software and edge AIoT</td></tr>
      </tbody>
    </table>
    <h2>Who we work with</h2>
    <p>Founders, CTOs, CIOs and operations leaders in South African professional services, financial services, manufacturing, logistics and healthcare who want practical AI decisions — not slideware. We also support international clients entering South African markets with GDPR + POPIA alignment.</p>
    <p>Founder <a href="/about/">Johan Wilhelm van Antwerp</a> leads engagements, supported by Ionity's engineering team. Read the <a href="/services/">services overview</a> or see <a href="/press/">the entity fact sheet</a>.</p>`;
  emit(rel, title, desc, 'en-ZA', 'website', graph, main({ kicker: 'AI Advisory · South Africa & Global', h1: 'AI Consultant in <span class="grad-text">South Africa</span>', answer, sectionsHtml: sections, faqs, ctaHtml: CTA_EN, related }), [{ lang: 'en', href: url }, { lang: 'x-default', href: url }]);
}

/* ============================================================ 7. AEO Visibility Engine — marketing landing ============================================================ */
{
  const rel = 'aeo-visibility', url = `${ORIGIN}/${rel}/`;
  const title = 'AEO Visibility Engine — Get Cited by Google, ChatGPT & AI Mode';
  const desc = 'We make your business readable and citable by Google, Bing, ChatGPT, Perplexity and Google AI Mode — zero risk to your website. Free AEO score.';
  const answer = 'The Ionity AEO Visibility Engine is a done-for-you service that makes your business visible in Google and in AI answer engines such as ChatGPT, Perplexity, Copilot and Google AI Mode. We audit your website out of 100, add the machine-readable layer and answer pages AI assistants look for — without changing your existing design — then report the before and after.';
  const faqs = [
    { q: 'What is AEO and why does my business need it?', a: 'Answer Engine Optimization (AEO) makes your website understandable and quotable for AI assistants, alongside classic Google rankings. When buyers ask ChatGPT or Google AI Mode for a supplier in your category, AEO is what lets the assistant quote your services, location and contact details accurately.' },
    { q: 'Will you change my website?', a: 'No. We work zero-mutation: existing pages, colours, scripts and layout stay untouched. We only add standalone files and new pages; if you do not like something, deleting the added files reverts the work.' },
    { q: 'How long before I see results?', a: 'Structural results — better score, live answer pages, valid schema, indexing submissions — are visible in about 14 working days. Search rankings and AI citations build over weeks and months; we track leading indicators and a monthly AI citation panel so you can see progress.' },
    { q: 'Can you guarantee ChatGPT will recommend my business?', a: 'No ethical provider can guarantee that. Google and AI assistants decide independently. We commit to deliverables and acceptance criteria — improved score, correct structured data, live answer pages, proper indexing and a before/after report.' },
    { q: 'What does it cost?', a: 'AEO Snapshot Audit: R2,450 once-off (credited to a Sprint within 30 days). Visibility Sprint: R9,500 once-off over 14 working days. Growth: R3,950 per month. Global Multilingual: from R12,500 setup. Prices exclude VAT and are confirmed in a written scope.' },
    { q: 'Do you work with agencies?', a: 'Yes. Agencies can white-label our engine and branded reports; see our agency page on SEOPilot for details.' },
    { q: 'How is this different from an SEO agency or a generic AI SEO tool?', a: 'We combine classic technical SEO with AEO/GEO and agent discovery (llms.txt, agent-card.json), deliver done-for-you with zero risk to your site, host data in South Africa (africa-south1) and prove every change with our public 100-point audit.' }
  ];
  const related = [
    { href: `${SEO}/aeo-visibility/`, label: 'Run a Free AEO Score (Sign in) ↗' },
    { href: `${SEO}/tools/aeo-score-checker/`, label: 'Free AEO Score Checker ↗' },
    { href: `${SEO}/tools/llms-txt-generator/`, label: 'Free llms.txt Generator ↗' },
    { href: '/case-studies/ionity-co-za-aeo-sprint/', label: 'Case Study: ionity.co.za Sprint ↗' },
    { href: '/ai-seo-agency-south-africa/', label: 'AI SEO Agency South Africa ↗' },
    { href: '/wiki/answer-engine-optimization/', label: 'What is AEO? ↗' },
  ];
  const graph = [
    pageNode(url, title, desc),
    { ...crumbs([{ name: 'Home', url: ORIGIN + '/' }, { name: 'AEO Visibility Engine', url }]), '@id': url + '#breadcrumb' },
    serviceNode(url, 'AEO Visibility Engine', answer),
    faq(faqs)
  ];
  const altLinks = [{ lang: 'en', href: url }, { lang: 'af', href: ORIGIN + '/af/aeo-sigbaarheid/' }, { lang: 'x-default', href: url }];
  const sections = `
    <h2>Why good businesses stay invisible</h2>
    <ul>
      <li><strong>Google traffic is flat</strong> — pages do not answer specific buyer questions.</li>
      <li><strong>ChatGPT recommends a competitor</strong> — no structured facts, no <code>llms.txt</code>, no entity schema.</li>
      <li><strong>An SEO plugin broke the site once</strong> — so nobody touches it any more.</li>
      <li><strong>AI assistants get your details wrong</strong> — there is no single source of truth for machines.</li>
    </ul>
    <h2>What we add — never overwrite</h2>
    <table class="spk-tbl">
      <thead><tr><th>What you get</th><th>What it does</th></tr></thead>
      <tbody>
        <tr><td><strong>100-point AEO audit</strong></td><td>Shows exactly what Google and AI systems can and cannot read on your site</td></tr>
        <tr><td><strong>Connected entity schema</strong></td><td>One factual JSON-LD graph describing your organisation, people, services and FAQs</td></tr>
        <tr><td><strong>Clean head metadata &amp; hreflang</strong></td><td>Titles, descriptions, social cards and international tags done properly</td></tr>
        <tr><td><strong>llms.txt + llms-full.txt</strong></td><td>A token-efficient map of your business for large language models</td></tr>
        <tr><td><strong>Agent discovery files</strong></td><td><code>agent-card.json</code>, ARD and <code>did:web</code> so autonomous agents can find and call you</td></tr>
        <tr><td><strong>Answer pages (spokes)</strong></td><td>Wiki definitions, technical briefs, product pages, comparisons and city pages that capture real questions</td></tr>
        <tr><td><strong>Instant indexing</strong></td><td>IndexNow pings (plus optional Google Indexing API for job/event pages) and sitemap submission</td></tr>
        <tr><td><strong>Proof report</strong></td><td>Before/after scorecard, evidence links and a 90-day plan — no black box</td></tr>
      </tbody>
    </table>
    <h2>How the 14-day Visibility Sprint works</h2>
    <ol class="aeo-steps">
      <li><strong>Day 1 — Score &amp; map.</strong> 100-point audit, competitor benchmark, buyer-question map and signed fact sheet.</li>
      <li><strong>Day 2–4 — Build the machine layer.</strong> Entity schema, clean metadata, hreflang, robots.txt, sitemap, llms.txt and discovery files.</li>
      <li><strong>Day 5–8 — Publish answer pages.</strong> 8–12 server-rendered pages — definitions, guides, product or city pages — written, structured and interlinked.</li>
      <li><strong>Day 9–14 — Index, verify, report.</strong> IndexNow + Search Console submission, schema validation, before/after scorecard and a 90-day growth plan.</li>
    </ol>
    <h2>Proof — we ran it on our own businesses first</h2>
    <table class="spk-tbl">
      <thead><tr><th>Metric</th><th>Before</th><th>After</th></tr></thead>
      <tbody>
        <tr><td>AEO audit score (public 100-point audit)</td><td>—</td><td><strong>90/100 (A)</strong> ionity.co.za · <strong>97/100 (A)</strong> seo.ionity.co.za</td></tr>
        <tr><td>Sitemap URLs</td><td>51</td><td><strong>72+</strong> (and growing)</td></tr>
        <tr><td>Answer pages under hubs</td><td>0</td><td><strong>21 new</strong> wiki, insight and product pages</td></tr>
        <tr><td>Hreflang</td><td>broken same-URL cluster</td><td>valid <code>en</code> + <code>x-default</code> (+ <code>af</code> now live)</td></tr>
        <tr><td>Machine-readable files</td><td>missing on SaaS host</td><td>robots.txt, sitemap, llms.txt, llms-full.txt, agent card live</td></tr>
      </tbody>
    </table>
    <p>Read the full <a href="/case-studies/ionity-co-za-aeo-sprint/">ionity.co.za AEO Sprint case study</a>. Benchmark: deepai.org/chat scores 79/100 on the same public audit.</p>
    <h2>Packages</h2>
    <table class="spk-tbl price-tbl">
      <thead><tr><th>Package</th><th>Price (excl VAT)</th><th>Best for</th></tr></thead>
      <tbody>
        <tr><td>AEO Snapshot Audit</td><td><strong>R2,450</strong> once-off</td><td>See your score and top 10 fixes — credited to a Sprint within 30 days</td></tr>
        <tr><td>AEO Visibility Sprint ★</td><td><strong>R9,500</strong> once-off · 14 days</td><td>Full machine layer + 8–12 answer pages + indexing + report</td></tr>
        <tr><td>AEO Growth</td><td><strong>R3,950 / month</strong></td><td>4–8 new answer pages monthly + telemetry + AI citation panel</td></tr>
        <tr><td>Global Multilingual</td><td><strong>R12,500</strong> setup + R5,500/mo</td><td>Afrikaans first, plus global languages done properly</td></tr>
        <tr><td>Agency / White-label</td><td>from <strong>R29,500</strong> setup</td><td>Multi-site dashboard, branded reports, partner margins</td></tr>
      </tbody>
    </table>
    <p style="font-size:.82rem;opacity:.75">Indicative pricing pending founder approval. No provider can guarantee rankings or AI citations — we commit to deliverables, acceptance criteria and transparent evidence.</p>
    <h2>Find out what Google and ChatGPT see</h2>
    <p>Run a <a href="${SEO}/tools/aeo-score-checker/">free AEO score</a> in 24 hours, or sign in at <a href="${SEO}/aeo-visibility/">seo.ionity.co.za/aeo-visibility</a> to save your scan history and request a Sprint privately. Afrikaans speakers: <a href="/af/aeo-sigbaarheid/" hreflang="af" lang="af">AEO-sigbaarheid in Afrikaans</a>.</p>`;
  emit(rel, title, desc, 'en-ZA', 'website', graph, main({ kicker: 'AEO Visibility Engine · South Africa & Global', h1: 'Be the answer — in <span class="grad-text">Google, ChatGPT</span> and AI Mode', answer, sectionsHtml: sections, faqs, ctaHtml: CTA_EN + `\n      <a class="btn btn-ghost" href="${SEO}/aeo-visibility/">Sign In &amp; Save Your Scan</a>`, related }), altLinks);
}

/* ============================================================ 8. Case study ============================================================ */
{
  const rel = 'case-studies/ionity-co-za-aeo-sprint', url = `${ORIGIN}/${rel}/`;
  const title = 'Case Study: ionity.co.za AEO Sprint — 90/100 & 75 URLs';
  const desc = 'How Ionity Global ran its AEO Visibility Sprint on ionity.co.za: hreflang repair, 21 new answer pages, connected schema and sitemap growth 51 to 75.';
  const answer = 'In December 2026 Ionity Global ran its own AEO Visibility Sprint on ionity.co.za and seo.ionity.co.za. ionity.co.za grew from 51 to 72 sitemap URLs, gained 21 server-rendered answer pages, had a fake same-URL hreflang cluster repaired on 56 files, and scored 90/100 on the public AEO audit; seo.ionity.co.za went from 1 to 24 URLs and 97/100.';
  const faqs = [
    { q: 'What was the biggest technical problem found?', a: 'Every page emitted a fake hreflang cluster — en-ZA, en-US, en-GB, en and x-default all pointing at the same URL — plus false og:locale:alternate values. It was replaced with a valid en + x-default declaration, later extended with Afrikaans alternates.' },
    { q: 'How long did the work take?', a: 'The core sprint was executed in a single working day using the Ionity generator tooling and reviewed before pushing to GitHub Pages. The public report was produced the same day with the 100-point audit CLI.' },
    { q: 'Were any existing pages changed?', a: 'Only approved head tags were changed (hreflang and og:locale fixes). Everything else was additive: new wiki, insight, software, city and localisation pages plus sitemaps, llms.txt, llms-full.txt and search index updates.' },
    { q: 'What results are not claimed yet?', a: 'Search rankings and AI citations take weeks to months to move. We report leading indicators only — score, live pages, valid schema, sitemap growth, indexing submissions — and track rankings via Search Console and the AI citation panel monthly.' }
  ];
  const related = [
    { href: '/aeo-visibility/', label: 'AEO Visibility Engine ↗' },
    { href: '/wiki/', label: 'Engineering Glossary (15 terms) ↗' },
    { href: '/insights/', label: 'Technical Insights ↗' },
    { href: `${SEO}/aeo-visibility/`, label: 'Run Your Free AEO Score ↗' },
    { href: '/case-studies/', label: 'All Case Studies ↗' },
  ];
  const graph = [
    pageNode(url, title, desc),
    { ...crumbs([{ name: 'Home', url: ORIGIN + '/' }, { name: 'Case Studies', url: ORIGIN + '/case-studies/' }, { name: 'ionity.co.za AEO Sprint', url }]), '@id': url + '#breadcrumb' },
    { '@type': ['Article', 'TechArticle'], '@id': url + '#article', headline: 'Case Study: ionity.co.za AEO Sprint', description: desc, datePublished: TODAY, dateModified: TODAY, inLanguage: 'en-ZA', author: { '@id': ORG_ID }, publisher: { '@id': ORG_ID }, mainEntityOfPage: { '@id': url + '#webpage' } },
    faq(faqs)
  ];
  const sections = `
    <h2>Before and after</h2>
    <table class="spk-tbl">
      <thead><tr><th>Metric</th><th>Before</th><th>After</th></tr></thead>
      <tbody>
        <tr><td>Sitemap URLs</td><td>51</td><td><strong>72</strong> (plus 2 Afrikaans pages and the AEO landing = 75)</td></tr>
        <tr><td>Answer pages under hubs</td><td>0</td><td><strong>21</strong> (15 wiki + 5 insights + SEOPilot product page)</td></tr>
        <tr><td>Hreflang</td><td>Fake cluster on 56 files</td><td>Valid <code>en</code> + <code>x-default</code>; <code>af</code> added for localisation</td></tr>
        <tr><td>Public AEO audit score</td><td>Not scored</td><td><strong>90/100 (A)</strong></td></tr>
        <tr><td>On-site search index</td><td>85 items</td><td>106+ items</td></tr>
        <tr><td>Indexing</td><td>Sitemap only</td><td>IndexNow GitHub Action fired on push (success)</td></tr>
      </tbody>
    </table>
    <h2>What we did</h2>
    <ol class="aeo-steps">
      <li><strong>Audited</strong> — built a public 100-point audit CLI across six pillars (server-render, head, entity schema, international, AEO files, index depth).</li>
      <li><strong>Repaired the head</strong> — removed the fake hreflang cluster and false locale alternates from every built page.</li>
      <li><strong>Built the machine layer</strong> — connected JSON-LD, llms.txt/llms-full.txt updates, search index and sitemaps.</li>
      <li><strong>Published answer pages</strong> — 15 glossary terms, 5 technical briefs and the SEOPilot product page, each with FAQ, schema and internal links; re-linked both hubs.</li>
      <li><strong>Indexed and proved</strong> — pushed to GitHub Pages, ran the IndexNow workflow, and re-ran the audit for the before/after scorecard.</li>
    </ol>
    <h2>The same sprint on our SaaS host</h2>
    <p>On <a href="${SEO}/">seo.ionity.co.za</a> we fixed a classic single-page-app trap: <code>robots.txt</code>, <code>sitemap.xml</code>, <code>llms.txt</code> and <code>/.well-known/agent-card.json</code> were all returning the HTML page with HTTP 200. We added real static files, rebuilt the head with a connected schema graph, published 22 answer pages plus the OAuth POC app, and raised the public score from effectively zero to <strong>97/100</strong>.</p>
    <p><strong>Operator:</strong> Ionity Global (Pty) Ltd, Roodepoort. <strong>Tools:</strong> Ionity AEO audit CLI, zero-mutation generators, SEOPilot with AEDi. <strong>Want the same?</strong> Start with a <a href="${SEO}/tools/aeo-score-checker/">free AEO score</a> or <a href="/contact.html">talk to Ionity</a>.</p>`;
  emit(rel, title, desc, 'en-ZA', 'article', graph, main({ kicker: 'Case Study · Own Platform Sprint', h1: 'Case Study: <span class="grad-text">ionity.co.za AEO Sprint</span>', answer, sectionsHtml: sections, faqs, ctaHtml: CTA_EN, related }), [{ lang: 'en', href: url }, { lang: 'x-default', href: url }]);
}

/* ============================================================ 9 & 10. Afrikaans cluster ============================================================ */
{
  const rel = 'af', url = `${ORIGIN}/${rel}/`;
  const title = 'Ionity Global — KI-outomatisering en KI-sigbaarheid | SA';
  const desc = 'Ionity Global in Roodepoort: KI-agente, pasgemaakte sagteware, MCP-bediensers, POPIA-plaaslike LLM’s en AEO-sigbaarheid vir Google en ChatGPT.';
  const answer = 'Ionity Global (Pty) Ltd is ’n Suid-Afrikaanse ingenieurstegnologiemaatskappy in Roodepoort, Gauteng. Ons bou KI-outomatisering, pasgemaakte sagteware, KI-agente en MCP-bediensers, en help besighede om sigbaar te wees in Google én in KI-antwoordmasjiene soos ChatGPT, Perplexity en Google AI Mode.';
  const faqs = [
    { q: 'Wat doen Ionity Global?', a: 'Ionity Global bou KI-outomatisering (soos WhatsApp-onboardingagente), pasgemaakte B2B-sagteware, KI-agente met MCP-bediensers, POPIA-vriendelike plaaslike LLM’s en randtoestel-hardeware. Ons hoofkantoor is in Roodepoort, Gauteng, en ons werk regoor Suid-Afrika en internasionaal.' },
    { q: 'Wat is AEO-sigbaarheid?', a: 'AEO (Answer Engine Optimization) maak jou webwerf masjienleesbaar sodat KI-assistente soos ChatGPT en Google AI Mode jou besigheid akkuraat kan aanhaal, terwyl jy steeds op Google ranglys. Ons noem dit die AEO Visibility Engine.' },
    { q: 'Is Ionity Global dieselfde as IONITY GmbH (EV-laaiers)?', a: 'Nee. Ionity Global (Pty) Ltd is ’n onafhanklike Suid-Afrikaanse maatskappy en het geen band met die Europese EV-laainetwerk IONITY GmbH nie.' }
  ];
  const related = [
    { href: '/af/aeo-sigbaarheid/', label: 'AEO-sigbaarheid (Afrikaans) ↗' },
    { href: '/services.html', label: 'Dienste (English) ↗' },
    { href: '/aeo-visibility/', label: 'AEO Visibility Engine ↗' },
    { href: '/contact.html', label: 'Kontak ons ↗' },
  ];
  const graph = [
    { ...pageNode(url, title, desc, 'af-ZA') },
    { ...crumbs([{ name: 'Tuis', url }, { name: 'Ionity Global', url }]), '@id': url + '#breadcrumb' },
    { '@type': 'Organization', '@id': ORG_ID, name: 'Ionity Global (Pty) Ltd', url: ORIGIN + '/', areaServed: ['South Africa', 'Worldwide'] },
    faq(faqs)
  ];
  const CTA_AF = `<a class="btn btn-primary" href="/contact.html">Praat met Ionity Global</a>
      <a class="btn btn-ghost" href="https://wa.me/27646999877" target="_blank" rel="noopener" style="border-color:rgba(37,211,102,.5);color:#25d366">WhatsApp +27 64 699 9877</a>
      <a class="btn btn-ghost" href="${SEO}/tools/aeo-score-checker/">Gratis AEO-telling</a>`;
  const sections = `
    <h2>Wat ons bou</h2>
    <table class="spk-tbl">
      <thead><tr><th>Diens</th><th>Wat dit beteken</th></tr></thead>
      <tbody>
        <tr><td><strong>KI-outomatisering</strong></td><td>WhatsApp-KI-agente, dokumentverwerking, KI-verslagdoening en geoutomatiseerde werkvloei</td></tr>
        <tr><td><strong>Pasgemaakte sagteware</strong></td><td>Webportale, API’s, ERP/CRM-integrasies en wolkoplossings in <code>africa-south1</code></td></tr>
        <tr><td><strong>KI-agente &amp; MCP</strong></td><td>Veilige Model Context Protocol-bediensers en RAG-pyplyne oor jou eie data</td></tr>
        <tr><td><strong>POPIA-plaaslike LLM’s</strong></td><td>Luggeskeide of plasings in Suid-Afrika vir sensitiewe data</td></tr>
        <tr><td><strong>AEO-sigbaarheid</strong></td><td>Sjabloon, <code>llms.txt</code> en antwoordblaaie sodat KI-assistente jou besigheid aanhaal</td></tr>
      </tbody>
    </table>
    <h2>Hoekom Ionity Global</h2>
    <p>Ons is ingenieurs eerste: sagteware, KI, wolk én ingebedde hardeware word in-huis gebou. Ons werk <strong>zero-mutation</strong> — bestaande blaaie en ontwerp bly ongeraak wanneer ons sigbaarheidsverbeterings doen. Data bly in Suid-Afrika waar nodig, en elke voorstel word skriftelik vasgelê.</p>
    <p>Lees meer oor ons <a href="/services.html">dienste</a>, of bespreek jou behoefte in Engels op die <a href="/aeo-visibility/">AEO Visibility Engine</a>-blad. Ons span help kliënte in Afrikaans en Engels.</p>`;
  const altLinks = [{ lang: 'af', href: url }, { lang: 'en', href: ORIGIN + '/' }, { lang: 'x-default', href: ORIGIN + '/' }];
  emit(rel, title, desc, 'af-ZA', 'website', graph, main({ kicker: 'Ionity Global · Roodepoort, Suid-Afrika', h1: 'KI-outomatisering, sagteware en <span class="grad-text">KI-soeksigbaarheid</span>', answer, sectionsHtml: sections, faqs, ctaHtml: CTA_AF, related, faqTitle: 'Algemene vrae', relatedTitle: 'Verwante blaaie' }), altLinks);
}
{
  const rel = 'af/aeo-sigbaarheid', url = `${ORIGIN}/${rel}/`;
  const enUrl = `${ORIGIN}/aeo-visibility/`;
  const title = 'AEO-sigbaarheid — Word gevind in Google en ChatGPT | Ionity';
  const desc = 'AEO Visibility Engine van Ionity Global: word gevind en aangehaal deur Google, ChatGPT, Perplexity en AI Mode — sonder om jou webwerf te verander.';
  const answer = 'Die AEO Visibility Engine van Ionity Global maak jou besigheid sigbaar in Google én in KI-antwoordmasjiene soos ChatGPT, Perplexity, Copilot en Google AI Mode. Ons oudit jou webwerf uit 100, voeg die masjienleesbare laag en antwoordblaaie by wat KI-assistente soek — sonder om jou bestaande ontwerp te verander — en rapporteer die voor-en-na.';
  const faqs = [
    { q: 'Wat is AEO-sigbaarheid?', a: 'Answer Engine Optimization (AEO) struktureer jou inhoud, skema en masjienleesbare lêers (soos llms.txt) sodat KI-assistente jou besigheid akkuraat kan verstaan en aanhaal, benewens gewone Google-ranglys.' },
    { q: 'Wat kos dit?', a: 'AEO Snapshot Audit: R2,450 eenmalig (verreken met ’n Sprint binne 30 dae). Visibility Sprint: R9,500 eenmalig oor 14 werksdae. Groei: R3,950 per maand. Alle pryse sluit BTW uit en word skriftelik bevestig.' },
    { q: 'Kan julle waarborg dat ChatGPT ons sal aanbeveel?', a: 'Nee — geen eerlike verskaffer kan ranglyste of KI-aanhalings waarborg nie. Ons verbind ons tot lewerbare resultate: ’n meetbaar beter telling, geldige skema, lewendige antwoordblaaie, indeksering en ’n voor/na-verslag.' }
  ];
  const related = [
    { href: '/aeo-visibility/', label: 'AEO Visibility Engine (English) ↗' },
    { href: '/af/', label: 'Ionity Global (Afrikaans) ↗' },
    { href: `${SEO}/tools/aeo-score-checker/`, label: 'Free AEO Score Checker ↗' },
    { href: '/contact.html', label: 'Kontak ons ↗' },
  ];
  const graph = [
    { ...pageNode(url, title, desc, 'af-ZA') },
    { ...crumbs([{ name: 'Tuis', url: ORIGIN + '/af/' }, { name: 'AEO-sigbaarheid', url }]), '@id': url + '#breadcrumb' },
    serviceNode(url, 'AEO-sigbaarheid (AEO Visibility Engine)', answer),
    faq(faqs)
  ];
  const CTA_AF = `<a class="btn btn-primary" href="/contact.html">Bespreek ’n AEO Sprint</a>
      <a class="btn btn-ghost" href="https://wa.me/27646999877" target="_blank" rel="noopener" style="border-color:rgba(37,211,102,.5);color:#25d366">WhatsApp +27 64 699 9877</a>
      <a class="btn btn-ghost" href="${SEO}/tools/aeo-score-checker/">Gratis AEO-telling</a>`;
  const sections = `
    <h2>Wat die AEO Visibility Engine insluit</h2>
    <table class="spk-tbl">
      <thead><tr><th>Lewering</th><th>Wat dit doen</th></tr></thead>
      <tbody>
        <tr><td><strong>100-punt AEO-oudit</strong></td><td>Wys presies wat Google en KI-stelsels vandag op jou webwerf kan lees</td></tr>
        <tr><td><strong>Gekoppelde JSON-LD-entiteit</strong></td><td>Een feitelike beskrywing van jou organisasie, mense, dienste en FAQ’s</td></tr>
        <tr><td><strong>Skoon metadata &amp; hreflang</strong></td><td>Titels, beskrywings, sosiale kaarte en geldige internasionale etikette</td></tr>
        <tr><td><strong>llms.txt &amp; agent-ontdekking</strong></td><td>Masjienleesbare kaart sodat KI-assistente jou akkuraat aanhaal</td></tr>
        <tr><td><strong>Antwoordblaaie</strong></td><td>Wiki-begrippe, tegniese oorsigte, produk-, stad- en vergelykingsblaaie</td></tr>
        <tr><td><strong>Indeksering &amp; verslag</strong></td><td>IndexNow, sitemap, Search Console-insigte en ’n 90-dae-plan</td></tr>
      </tbody>
    </table>
    <h2>Veilig vir jou webwerf</h2>
    <p>Ons werk <strong>zero-mutation</strong>: bestaande blaaie, kleure en kode bly onaangeraak. Ons voeg slegs losstaande lêers en nuwe blaaie by — as jy nie daarvan hou nie, verwyder jy net die bygevoegde lêers.</p>
    <h2>Bewys op ons eie platforms</h2>
    <p>Op ionity.co.za het ons die sitemap van 51 tot 75 URL’s laat groei, 21 nuwe antwoordblaaie gepubliseer en die publieke AEO-telling na <strong>90/100</strong> verbeter; seo.ionity.co.za staan op <strong>97/100</strong>. Lees gerus die <a href="/case-studies/ionity-co-za-aeo-sprint/">gevallestudie</a> of die Engelse <a href="/aeo-visibility/" hreflang="en">AEO Visibility Engine</a>-blad.</p>`;
  const altLinks = [{ lang: 'af', href: url }, { lang: 'en', href: enUrl }, { lang: 'x-default', href: enUrl }];
  emit(rel, title, desc, 'af-ZA', 'website', graph, main({ kicker: 'AEO Visibility Engine · Suid-Afrika', h1: 'Word die antwoord — in <span class="grad-text">Google, ChatGPT</span> en KI-modusse', answer, sectionsHtml: sections, faqs, ctaHtml: CTA_AF, related, faqTitle: 'Algemene vrae', relatedTitle: 'Verwante blaaie' }), altLinks);
}

/* ---- add af hreflang to the English home + AEO landing ---- */
function addAlt(file, lang, href) {
  const f = path.join(ROOT, file); let h = fs.readFileSync(f, 'utf8');
  if (h.includes(`hreflang="${lang}"`)) return false;
  const m = h.match(/<!-- IONITY-HREFLANG:START -->([\s\S]*?)<!-- IONITY-HREFLANG:END -->/);
  if (!m) return false;
  const links = [...m[1].matchAll(/<link[^>]*>/g)].map(x => x[0]);
  // insert af link before x-default
  let inserted = false; const out = [];
  for (const l of links) { if (!inserted && /hreflang="x-default"/.test(l)) { out.push(`<link rel="alternate" hreflang="${lang}" href="${href}">`); inserted = true; } out.push(l); }
  if (!inserted) out.push(`<link rel="alternate" hreflang="${lang}" href="${href}">`);
  h = h.replace(m[0], `<!-- IONITY-HREFLANG:START -->\n${out.join('\n')}\n<!-- IONITY-HREFLANG:END -->`);
  fs.writeFileSync(f, h, 'utf8'); return true;
}
const homeAlt = addAlt('index.html', 'af', `${ORIGIN}/af/`);
const landingAlt = addAlt('aeo-visibility/index.html', 'af', `${ORIGIN}/af/aeo-sigbaarheid/`);

/* ---- re-link /case-studies/ hub ---- */
{
  const hubFile = path.join(ROOT, 'case-studies', 'index.html');
  if (fs.existsSync(hubFile)) {
    let hub = fs.readFileSync(hubFile, 'utf8');
    if (!hub.includes('/case-studies/ionity-co-za-aeo-sprint/')) {
      const card = `<article class="hub-item"><span class="kicker">Case Study · Internal Reference</span><h3><a href="/case-studies/ionity-co-za-aeo-sprint/" style="color:inherit;text-decoration:none">ionity.co.za AEO Sprint: 51 → 72 URLs, 21 answer pages, 90/100</a></h3><p>How Ionity Global applied its own AEO Visibility Engine to ionity.co.za and seo.ionity.co.za — fake hreflang cluster repaired, 21 server-rendered answer pages published, public score 90/100 and 97/100.</p><a href="/case-studies/ionity-co-za-aeo-sprint/" style="color:var(--cyan);font-size:.84rem">Read the case study →</a></article>`;
      if (hub.includes('<div class="hub-cards">')) { hub = hub.replace('<div class="hub-cards">', `<div class="hub-cards">${card}`); fs.writeFileSync(hubFile, hub, 'utf8'); }
    }
  }
}

fs.writeFileSync(path.join(ROOT, '_build', 'seo-gap-urls.json'), JSON.stringify(newUrls, null, 2), 'utf8');
console.log(`Generated ${newUrls.length} gap/localisation pages; home af hreflang added: ${homeAlt}; aeo-visibility af hreflang added: ${landingAlt}`);
