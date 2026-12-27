#!/usr/bin/env node
/**
 * Ionity Global - AI Services, Local AI & Software Development batch (27 Dec 2026).
 * Adds 6 new pages (nothing removed):
 *   /services/ai-services/            - AI services South Africa
 *   /services/local-ai-help/          - local AI help near me / private offline AI setup
 *   /ai-professional-near-me/         - AI professional near me (Gauteng on-site + remote SA)
 *   /hire-ai-engineer/                - hire an AI engineer in South Africa
 *   /services/software-development/   - custom software development & related stack
 *   /ai-technology-stack/             - our AI technology stack (MCP, RAG, local LLMs, agents, edge)
 * Each page has its own metadata (title, description, canonical, OG/Twitter), JSON-LD @graph
 * (WebPage, Service / ProfessionalService, BreadcrumbList, FAQPage) and visible FAQs.
 * Also updates: sitemap.xml, llms.txt, search-index.json, /services/ hub cards, homepage links block.
 * Run from the site root: node _build/seo-ai-stack-pages.mjs
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const ORIGIN = 'https://ionity.co.za';
const TODAY = '2026-12-27';
const ORG_ID = ORIGIN + '/#organization';
const SEO = 'https://seo.ionity.co.za';
const CSS_V = '211';
const CORE_V = '210';

const template = fs.readFileSync(path.join(ROOT, 'services', 'sovereign-offline-ai', 'index.html'), 'utf8');
const CHROME_TOP = template.slice(template.indexOf('<body>'), template.indexOf('<main'));
const CHROME_BOTTOM = template.slice(template.indexOf('</main>') + '</main>'.length);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const jsonld = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
const faqNode = (url, faqs) => ({ '@type': 'FAQPage', '@id': url + '#faq', mainEntity: faqs.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) });

const STYLE = `<style>
  .aeo-answer { border-left:3px solid var(--cyan); padding:1rem 1.25rem; background:rgba(0,210,255,.07); border-radius:0 14px 14px 0; font-size:1.02rem; line-height:1.65; margin:0 0 1.6rem; }
  .spk-tbl { width:100%; border-collapse:collapse; margin:1rem 0 2rem; border:1px solid rgba(0,210,255,.24); border-radius:14px; overflow:hidden; font-size:.9rem; }
  .spk-tbl th, .spk-tbl td { padding:.8rem 1rem; border-bottom:1px solid rgba(255,255,255,.08); text-align:left; vertical-align:top; }
  .spk-tbl th { background:rgba(0,210,255,.12); color:var(--cyan); font-family:'JetBrains Mono',monospace; font-size:.76rem; text-transform:uppercase; letter-spacing:.06em; }
</style>`;

function head(title, desc, canonical, graph, ogType = 'website') {
  return `<!doctype html>
<html lang="en-ZA">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${canonical}">
<!-- IONITY-HREFLANG:START -->
<link rel="alternate" hreflang="en" href="${canonical}">
<link rel="alternate" hreflang="x-default" href="${canonical}">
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
<meta property="og:locale" content="en_ZA">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${ORIGIN}/assets/og/social-card.png">
<link rel="icon" href="/assets/img/favicon.ico?v=192" sizes="any">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;600&family=Chakra+Petch:wght@500;600;700&display=swap">
<link rel="stylesheet" href="/assets/css/ionity.css?v=${CSS_V}">
<script type="application/ld+json">${jsonld({ '@context': 'https://schema.org', '@graph': graph })}</script>
${STYLE}
</head>
`;
}

const CTA = (service = '') => `<a class="btn btn-primary" href="/contact.html${service ? '?service=' + service : ''}">Discuss This With Ionity</a>
      <a class="btn btn-ghost" href="https://wa.me/27646999877" target="_blank" rel="noopener" style="border-color:rgba(37,211,102,.5);color:#25d366">WhatsApp +27 64 699 9877</a>
      <a class="btn btn-ghost" href="${SEO}/tools/aeo-score-checker/">Free AEO Score Checker</a>`;

function bodyHtml({ kicker, h1, answer, sections, faqs, related, service = '', faqTitle = 'Frequently Asked Questions' }) {
  const faqsHtml = faqs.map(f => `<article class="card" style="margin-bottom:.9rem"><h3 style="font-size:1.02rem;margin:0 0 .4rem">${esc(f.q)}</h3><p style="margin:0;opacity:.88">${esc(f.a)}</p></article>`).join('');
  const tags = related.map(r => `<a class="tag" href="${r[0]}">${esc(r[1])}</a>`).join('');
  return `<main id="main">
  <section class="hero" style="min-height:42svh;padding-bottom:1.1rem">
    <div class="inner">
      <span class="kicker" style="justify-content:center">${esc(kicker)}</span>
      <h1 class="mt-1">${h1}</h1>
    </div>
  </section>
  <section class="wrap" style="padding-top:0">
    <div class="aeo-answer ion-aeo-answer">${answer}</div>
${sections}
    <h2>${esc(faqTitle)}</h2>
    <div style="margin-top:1rem">${faqsHtml}</div>
    <div class="flex gap wrapf aic mt-2">${CTA(service)}</div>
    <div class="mt-2" style="padding-top:1.5rem;border-top:1px solid rgba(255,255,255,.08)">
      <p class="kicker" style="margin-bottom:.75rem">Related Ionity Pages</p>
      <div class="tag-row">${tags}</div>
    </div>
  </section>
`;
}

const newPages = [];
function write(rel, html) {
  const dir = path.join(ROOT, ...rel.split('/'));
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html, 'utf8');
  newPages.push({ rel, url: `${ORIGIN}/${rel}/` });
}
const webPageNode = (url, name, desc) => ({ '@type': 'WebPage', '@id': url + '#webpage', url, name, description: desc, isPartOf: { '@id': ORIGIN + '/#website' }, about: { '@id': ORG_ID }, inLanguage: 'en-ZA', dateModified: TODAY });
const crumbs = (items) => ({ '@type': 'BreadcrumbList', '@id': items[items.length - 1].url + '#breadcrumb', itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: it.url })) });
const serviceNode = (url, name, desc, areaServed = ['South Africa', 'Worldwide'], type = 'Service') => ({ '@type': type, '@id': url + (type === 'ProfessionalService' ? '#business' : '#service'), name, description: desc, provider: { '@id': ORG_ID }, areaServed, serviceType: name, url, ...(type === 'ProfessionalService' ? { address: { '@type': 'PostalAddress', addressLocality: 'Centurion', addressRegion: 'Gauteng', addressCountry: 'ZA' }, telephone: '+27-64-699-9877', email: 'ai@ionity.today', priceRange: 'Project-based quotes' } : {}) });
const renderSections = (sections) => sections.map(([h, p]) => `<h2>${h}</h2>\n    ${p.startsWith('<') ? p : `<p>${p}</p>`}`).join('\n    ');

/* =====================================================================
 * 1. AI SERVICES SOUTH AFRICA
 * ===================================================================== */
const PAGES = [
  {
    rel: 'services/ai-services',
    card: 'AI Services',
    title: 'AI Services South Africa | AI Agents and MCP — Ionity Global',
    h1: 'AI Services in South Africa — Built for Real Business Results',
    kicker: 'AI Services · South Africa &amp; Global · Fixed-scope delivery',
    desc: 'AI services in South Africa: AI audits, custom MCP servers, AI agents, WhatsApp onboarding, RAG assistants and private local AI. Fixed-scope, POPIA-aware.',
    answer: '<strong>Ionity Global is a South African Native-AI company that delivers AI services end to end:</strong> AI strategy and opportunity audits, custom Model Context Protocol (MCP) servers, AI agents and copilots, WhatsApp AI onboarding with document OCR, private RAG knowledge assistants, local and offline AI, AIoT and edge AI, AI security testing and AI visibility (AEO). Every engagement is senior-led, scoped in phases with a fixed-price proposal, POPIA-aware, and handed over with the code and documentation in your own accounts.',
    service: 'native-ai',
    schema: { type: 'Service', name: 'AI Services', areaServed: ['South Africa', 'Africa', 'Worldwide'] },
    sections: [
      ['What our AI services cover', `<table class="spk-tbl"><thead><tr><th>Service</th><th>What you get</th><th>Typical buyer</th></tr></thead><tbody>
<tr><td><strong>AI strategy &amp; opportunity audit</strong></td><td>Workflow review, ranked use cases by effort vs return, data-readiness check, roadmap and budget</td><td>Founders, COOs, IT managers</td></tr>
<tr><td><strong>Custom MCP servers</strong></td><td>Secure Model Context Protocol tools that connect Claude, ChatGPT, Copilot and Cursor to your ERP, CRM, files or databases</td><td>Teams adopting AI assistants</td></tr>
<tr><td><strong>AI agents &amp; copilots</strong></td><td>Task agents with tool use, guardrails, human approval where needed and full audit logs</td><td>Operations, sales, support</td></tr>
<tr><td><strong>WhatsApp &amp; web AI onboarding</strong></td><td>Conversational intake with FICA/KYC document OCR, ECTA agreements and CRM handoff</td><td>Financial services, agencies, SMEs</td></tr>
<tr><td><strong>RAG knowledge assistants</strong></td><td>Private chat over your policies, contracts, manuals and product data with citations</td><td>Legal, HR, engineering, support</td></tr>
<tr><td><strong>Local &amp; offline AI</strong></td><td>Private models running on your own PCs or servers (Ollama, LM Studio, llama.cpp, vLLM)</td><td>POPIA-sensitive organisations</td></tr>
<tr><td><strong>AIoT &amp; edge AI</strong></td><td>On-site inference, sensing, ESP32/Hailo/Jetson edge nodes and telemetry dashboards</td><td>Industrial, mining, agriculture</td></tr>
<tr><td><strong>AI visibility (AEO) &amp; security</strong></td><td>Get recommended by ChatGPT, Perplexity and Google AI; red-team your AI and MCP endpoints</td><td>Marketing and security leads</td></tr>
</tbody></table>`],
      ['How an Ionity AI engagement runs', '<ul><li><strong>1 · Discovery (free first call):</strong> we map your workflows, data and constraints, and tell you honestly where AI helps and where it does not.</li><li><strong>2 · Fixed-scope proposal:</strong> deliverables, timeline, acceptance criteria and a fixed price — no open-ended hourly surprises.</li><li><strong>3 · Pilot:</strong> one high-value workflow shipped in weeks, measured against clear success metrics.</li><li><strong>4 · Build &amp; harden:</strong> security review, OAuth/SSO, audit logging, evaluation and documentation.</li><li><strong>5 · Handover &amp; support:</strong> code, infrastructure and runbooks in your accounts; optional monthly support.</li></ul>'],
      ['Why South African organisations choose Ionity Global', '<p>We are engineers first: founder-led by Johan Wilhelm van Antwerp (Antwerp Designs, est. 2018) in Centurion, Gauteng, with senior-only delivery and our own AEDi agent systems running in production. You get POPIA-aware data handling, options for local hosting (including Google Cloud <span class="mono">africa-south1</span> in Johannesburg or on-premise), and local support in your time zone. We are independent of IONITY GmbH (the European EV-charging network).</p>'],
      ['AI services by location and delivery mode', '<p>We deliver <strong>on-site in Gauteng</strong> — Centurion, Pretoria, Johannesburg, Sandton, Midrand and surrounding areas — and <strong>remotely across South Africa</strong> (Cape Town, Durban, Gqeberha, Bloemfontein and beyond) and internationally. Workshops, discovery sessions and local AI installations can be booked in person; builds and support run through secure remote sessions.</p>']
    ],
    faqs: [
      { q: 'What are AI services?', a: 'AI services are professional services that help a business adopt artificial intelligence usefully: identifying the right opportunities, building AI agents, copilots, MCP integrations and knowledge assistants, running AI securely on-premise, and securing and maintaining the systems after launch.' },
      { q: 'Which AI services does Ionity Global offer in South Africa?', a: 'Ionity Global offers AI strategy and audits, custom MCP servers, AI agents and copilots, WhatsApp AI onboarding, private RAG assistants, local and offline AI setup, AIoT and edge AI, AI security red-teaming and AI visibility (AEO) — delivered from Centurion, Gauteng, on-site or remotely.' },
      { q: 'Do you offer AI services near me?', a: 'Yes. We work on-site with clients across Gauteng (Centurion, Pretoria, Johannesburg, Sandton, Midrand) and remotely with businesses throughout South Africa and abroad. Book a free discovery call and we will confirm whether an on-site visit is useful.' },
      { q: 'How much do AI services cost?', a: 'Every engagement starts with a fixed-scope proposal after a free discovery call. Focused pilots and single-workflow automations are quoted separately from larger multi-agent or RAG platforms, and we give you clear phase boundaries so you can stop after any phase.' },
      { q: 'Can your AI services work with our existing software?', a: 'Yes. We integrate with common ERP, CRM, accounting, helpdesk and document systems through APIs, webhooks and MCP connectors. If a system has no API, we usually find a database or file-based route and secure it properly.' },
      { q: 'Do you offer local or on-premise AI?', a: 'Yes. We install open-weight models such as Llama, Qwen and Gemma locally with Ollama, LM Studio, llama.cpp or vLLM, connect them to your documents with private RAG, and keep your data on your own machines.' },
      { q: 'Is Ionity Global POPIA-compliant?', a: 'We design with POPIA in mind from day one: data minimisation, lawful processing, access control, audit logging, retention rules, and options for local or in-country hosting. We sign NDAs and data-processing terms before project data is shared.' }
    ],
    related: [['/services/local-ai-help/', 'Local AI Help'], ['/ai-professional-near-me/', 'AI Professional Near Me'], ['/hire-ai-engineer/', 'Hire an AI Engineer'], ['/services/software-development/', 'Software Development'], ['/ai-technology-stack/', 'AI Technology Stack'], ['/services/native-ai-mcp-integration/', 'Native-AI &amp; MCP Servers'], ['/services/sovereign-offline-ai/', 'Sovereign Offline AI'], ['/ai-automation-south-africa/', 'AI Automation South Africa'], ['/contact.html', 'Contact Ionity']]
  },

  /* =====================================================================
   * 2. LOCAL AI HELP
   * ===================================================================== */
  {
    rel: 'services/local-ai-help',
    card: 'Local AI Help',
    title: 'Local AI Help Near Me | Private Offline AI — Ionity Global',
    h1: 'Local AI Help Near You — Private AI That Runs on Your Own Machines',
    kicker: 'Local AI Help · Private, offline &amp; on-premise AI',
    desc: 'Local AI help in South Africa: we set up private AI on your own PCs with Ollama or LM Studio, connect your documents and train your team. On-site in Gauteng.',
    answer: '<strong>Local AI help means getting AI running privately on your own computers instead of sending your data to a cloud service.</strong> Ionity Global helps South African firms install, configure and actually use local AI: choosing the right open model for your hardware, setting up Ollama, LM Studio, llama.cpp or vLLM, building a private assistant over your documents, and training your team. We come on-site in Gauteng (Centurion, Pretoria, Johannesburg, Sandton, Midrand) and help remotely anywhere in South Africa.',
    service: 'sovereign-offline-ai',
    schema: { type: 'Service', name: 'Local AI Help (Private &amp; On-Premise AI)', areaServed: ['South Africa'] },
    sections: [
      ['What local AI help includes', '<ul><li><strong>Readiness check:</strong> we look at your PCs/servers (RAM, GPU, storage) and pick models that will actually run well.</li><li><strong>Installation &amp; setup:</strong> Ollama, LM Studio, llama.cpp or vLLM; desktop chat apps; local APIs that your tools can call.</li><li><strong>Private knowledge assistant:</strong> RAG over your own documents, contracts, manuals or case files — with citations and access controls.</li><li><strong>Offline operation:</strong> assistants that keep working with no internet connection and a documented model policy.</li><li><strong>Team training:</strong> clear, jargon-free sessions so staff know when to use local AI and how to ask good questions.</li><li><strong>Support &amp; maintenance:</strong> model updates, backup of prompts/settings, monitoring and optional monthly support.</li></ul>'],
      ['Local AI vs cloud AI — what to expect', `<table class="spk-tbl"><thead><tr><th>Factor</th><th>Local AI (on your machines)</th><th>Cloud AI (ChatGPT, Claude, Gemini)</th></tr></thead><tbody>
<tr><td>Data privacy</td><td>Prompts and documents stay on your hardware</td><td>Data is sent to the provider under their terms</td></tr>
<tr><td>Works offline</td><td>Yes</td><td>No</td></tr>
<tr><td>Running cost</td><td>Your hardware + electricity; no per-token fees</td><td>Monthly subscription or usage-based fees</td></tr>
<tr><td>Smartest answers</td><td>Good for most business tasks; smaller models are less creative</td><td>Strongest frontier models</td></tr>
<tr><td>Best fit</td><td>Confidential documents, POPIA-sensitive work, stable high-volume tasks</td><td>Complex reasoning, coding, content ideation</td></tr>
</tbody></table>
      <p>Many clients use both: local AI for confidential material and cloud AI (via our MCP servers) for everything else.</p>`],
      ['Where we provide local AI help', '<p><strong>On-site in Gauteng:</strong> Centurion, Pretoria, Johannesburg, Sandton, Midrand, Roodepoort, Kempton Park, Benoni and nearby. <strong>Remote across South Africa:</strong> Cape Town, Durban, Gqeberha (Port Elizabeth), East London, Bloemfontein, Polokwane, Nelspruit and smaller towns — we guide the install over a screen share and ship pre-configured hardware if needed. We also help with <strong>local AI hardware</strong>: AI PCs, GPU workstations and edge boxes for teams that want a dedicated machine.</p>'],
      ['Who local AI help is for', '<p>Law firms, accountants, financial advisors, medical and veterinary practices, consultancies, manufacturers, municipalities and IT teams who cannot or should not put sensitive information into public AI tools — but still want the productivity benefits of AI.</p>']
    ],
    faqs: [
      { q: 'What is local AI help?', a: 'Local AI help is hands-on assistance with installing, configuring and using AI models that run on your own computers or servers instead of the cloud, so your documents and prompts stay private.' },
      { q: 'Do you offer local AI help near me?', a: 'Yes. Ionity Global visits businesses on-site across Gauteng — Centurion, Pretoria, Johannesburg, Sandton and Midrand — and provides local AI setup and support remotely anywhere in South Africa.' },
      { q: 'Which local AI models do you install?', a: 'It depends on your hardware and task. Common open-weight models include Llama, Qwen, Gemma and Mistral, run through Ollama, LM Studio, llama.cpp or vLLM. We test the options on your machine and recommend the best balance of speed and quality.' },
      { q: 'What hardware do I need to run local AI?', a: 'Small 7B–8B models run acceptably on a modern laptop with 16 GB RAM; 14B–32B models do much better with a dedicated GPU (8–24 GB VRAM) or an AI workstation. We do a quick hardware check in the first session so you do not overspend.' },
      { q: 'Can local AI work without internet?', a: 'Yes. Once models are downloaded, everything runs offline — including the chat interface and the private knowledge assistant over your documents.' },
      { q: 'Is local AI compliant with POPIA?', a: 'Running AI locally removes the main POPIA concern — sending personal data to third-party clouds — but you still need access control, audit logs and retention rules. We set those up as part of the installation and document the processing.' },
      { q: 'Can you help my staff learn to use local AI?', a: 'Yes. Every setup includes a practical, jargon-free training session and a one-page guide so staff know what the local assistant can do, how to ask good questions and what not to paste in.' }
    ],
    related: [['/services/ai-services/', 'AI Services'], ['/services/sovereign-offline-ai/', 'Sovereign Offline AI'], ['/ai-professional-near-me/', 'AI Professional Near Me'], ['/hire-ai-engineer/', 'Hire an AI Engineer'], ['/ai-technology-stack/', 'AI Technology Stack'], ['/ai-pretoria/', 'AI in Pretoria'], ['/ai-johannesburg/', 'AI in Johannesburg'], ['/ai-centurion/', 'AI in Centurion'], ['/contact.html', 'Contact Ionity']]
  },

  /* =====================================================================
   * 3. AI PROFESSIONAL NEAR ME
   * ===================================================================== */
  {
    rel: 'ai-professional-near-me',
    card: 'AI Professional Near Me',
    title: 'AI Professional Near Me | Senior AI Expert — Ionity Global',
    h1: 'AI Professional Near Me — Hire an AI Expert Who Ships Working Systems',
    kicker: 'AI Professional · Near Me · Gauteng on-site &amp; remote South Africa',
    desc: 'Looking for an AI professional near you? Ionity Global is a senior-led AI consultancy in Centurion, Gauteng — on-site in Gauteng, remote across South Africa.',
    answer: '<strong>If you are searching for an AI professional near you, Ionity Global gives you direct access to a senior, founder-led AI expert based in Centurion, Gauteng.</strong> We help you decide where AI is worth it, then build and ship the working system — AI audits, agents, RAG assistants, MCP integrations and private local AI. Meet on-site in Gauteng (Centurion, Pretoria, Johannesburg, Sandton, Midrand) or work remotely with clients across South Africa and abroad.',
    schema: { type: 'ProfessionalService', name: 'AI Professional (Consulting &amp; Implementation)', areaServed: ['Centurion', 'Pretoria', 'Johannesburg', 'Sandton', 'Midrand', 'Gauteng', 'South Africa'] },
    sections: [
      ['Who you actually work with', '<p>Ionity Global is founder-led by <strong>Johan Wilhelm van Antwerp</strong> (Antwerp Designs, est. 2018; ORCID 0009-0005-7181-0347), a systems architect and AI engineer who has shipped edge AI, AIoT, MCP servers, WhatsApp AI agents and private AI systems for clients in South Africa and abroad. Delivery is senior-only: the person you meet in discovery is the person who builds and reviews your solution. We are independent and not affiliated with IONITY GmbH (EV charging).</p>'],
      ['What an AI professional can do for your business', '<ul><li><strong>Tell you what not to do:</strong> an honest AI opportunity audit that separates real value from hype.</li><li><strong>Build production AI:</strong> custom MCP servers, agents and copilots, RAG knowledge assistants, WhatsApp and web automation.</li><li><strong>Keep it private:</strong> local/offline AI on your own hardware and POPIA-aware data handling.</li><li><strong>Make it safe:</strong> AI security reviews, prompt-injection testing, access control, audit logging and human approval points.</li><li><strong>Make it findable:</strong> AI visibility (AEO) so ChatGPT, Perplexity and Google AI recommend your business.</li><li><strong>Support you after launch:</strong> documentation, handover and optional monthly support.</li></ul>'],
      ['How to choose an AI professional near you', '<ul><li><strong>Ask what they have shipped:</strong> working systems you can see, not slide decks about trends.</li><li><strong>Require fixed scope and acceptance criteria:</strong> you should know exactly what you get and when.</li><li><strong>Check ownership:</strong> code and infrastructure in your own accounts, with documentation.</li><li><strong>Ask about data and POPIA:</strong> where data goes, how access is controlled and what is logged.</li><li><strong>Start small:</strong> a paid pilot on one workflow before committing to a larger programme.</li></ul>'],
      ['Areas we serve', '<p><strong>On-site in Gauteng:</strong> Centurion, Pretoria, Johannesburg, Sandton, Midrand, Rosebank, Roodepoort, Kempton Park and Benoni. <strong>Remote across South Africa:</strong> Cape Town, Durban, Gqeberha, East London, Bloemfontein and beyond. <strong>International:</strong> UK, Europe, UAE, US, Canada and Australia online. First discovery call is free and usually takes 30 minutes.</p>']
    ],
    faqs: [
      { q: 'How do I find a good AI professional near me in South Africa?', a: 'Look for a senior practitioner with shipped systems you can inspect, fixed-scope proposals, clear data ownership and POPIA awareness. Ask for references or case studies, start with a small paid pilot, and make sure code and infrastructure land in your own accounts.' },
      { q: 'Who is Ionity Global?', a: 'Ionity Global (Pty) Ltd is a South African Native-AI and software engineering company led by Johan Wilhelm van Antwerp in Centurion, Gauteng. It builds AI agents, MCP servers, private RAG assistants, local AI setups and AIoT systems for clients in South Africa and abroad.' },
      { q: 'Do you come on-site for meetings?', a: 'Yes. We schedule on-site workshops and discovery sessions across Gauteng — Centurion, Pretoria, Johannesburg, Sandton and Midrand — and work remotely with clients elsewhere in South Africa and internationally.' },
      { q: 'What is the difference between an AI consultant and an AI engineer?', a: 'An AI consultant focuses on strategy, opportunity mapping and governance; an AI engineer designs and builds the actual systems. Ionity Global does both — the same senior team that advises you also builds and ships the solution.' },
      { q: 'Can I hire an AI professional for a short engagement?', a: 'Yes. Engagements range from a one-week AI opportunity audit or architecture review to multi-week fixed-scope builds and optional monthly retainers. Scope and price are agreed in writing before any work starts.' },
      { q: 'Do you sign NDAs?', a: 'Yes. We sign NDAs and data-processing terms before discussing confidential information, and we treat client data under POPIA-aligned rules.' },
      { q: 'What should I prepare for the first call?', a: 'Bring one or two workflows that take your team too long, a rough idea of where the data lives (files, spreadsheets, ERP, CRM) and who will use the AI. That is enough for us to tell you what is realistic in a 30-minute call.' }
    ],
    related: [['/ai-consultant-south-africa/', 'AI Consultant South Africa'], ['/hire-ai-engineer/', 'Hire an AI Engineer'], ['/services/ai-services/', 'AI Services'], ['/services/local-ai-help/', 'Local AI Help'], ['/services/software-development/', 'Software Development'], ['/ai-pretoria/', 'AI in Pretoria'], ['/ai-johannesburg/', 'AI in Johannesburg'], ['/ai-cape-town/', 'AI in Cape Town'], ['/contact.html', 'Contact Ionity']]
  },

  /* =====================================================================
   * 4. HIRE AI ENGINEER
   * ===================================================================== */
  {
    rel: 'hire-ai-engineer',
    card: 'Hire an AI Engineer',
    title: 'Hire an AI Engineer in South Africa | Ionity Global',
    h1: 'Hire an AI Engineer Who Builds Reliable AI Systems',
    kicker: 'Hire an AI Engineer · South Africa &amp; remote · Senior only',
    desc: 'Hire a senior AI engineer in South Africa: MCP servers, RAG pipelines, AI agents, local LLMs and AIoT. Fixed-scope, code in your accounts, POPIA-aware.',
    answer: '<strong>To hire an AI engineer in South Africa, start with a fixed-scope discovery or pilot, then scale to a production build.</strong> Ionity Global\'s AI engineers build model-agnostic AI systems — MCP servers, RAG pipelines with vector search, agent workflows with guardrails, local and offline LLM deployments, and AIoT/edge inference. We work in Python, TypeScript, Rust and SQL on Cloudflare, Firebase and Google Cloud (including <span class="mono">africa-south1</span> in Johannesburg), keeping all code and infrastructure in your accounts.',
    service: 'native-ai',
    schema: { type: 'Service', name: 'AI Engineering (Hire an AI Engineer)', areaServed: ['South Africa', 'Worldwide'] },
    sections: [
      ['What our AI engineers build', `<table class="spk-tbl"><thead><tr><th>Capability</th><th>What it includes</th><th>Typical stack</th></tr></thead><tbody>
<tr><td><strong>MCP servers &amp; tool APIs</strong></td><td>Secure tools AI assistants can call: auth, schemas, rate limits, audit logs, discovery manifest</td><td>TypeScript, Cloudflare Workers, OAuth 2.1, JSON-RPC</td></tr>
<tr><td><strong>RAG &amp; knowledge assistants</strong></td><td>Ingestion, chunking, embeddings, hybrid search, citations, access control, evaluation sets</td><td>Python / TypeScript, vector search, OCR, LLM APIs or local models</td></tr>
<tr><td><strong>AI agents &amp; automation</strong></td><td>Task agents with tool calling, retries, human approval, observability and cost limits</td><td>MCP, workflow queues, D1/Firestore, webhooks</td></tr>
<tr><td><strong>Local &amp; offline LLMs</strong></td><td>On-premise model serving on your hardware, private assistants for confidential data</td><td>Ollama, llama.cpp, vLLM, GPU workstations</td></tr>
<tr><td><strong>AIoT &amp; edge AI</strong></td><td>On-device inference, sensing, telemetry dashboards and OTA updates</td><td>ESP32-S3, Raspberry Pi, Hailo, Jetson, Rust/C++</td></tr>
<tr><td><strong>AI delivery hygiene</strong></td><td>CI/CD, infrastructure as code, monitoring, evals and runbooks</td><td>GitHub Actions, Terraform, Wrangler, Firebase CLI</td></tr>
</tbody></table>`],
      ['Engagement options', '<ul><li><strong>Fixed-scope project:</strong> clearly defined deliverable, timeline and acceptance criteria — best for new builds or a specific integration.</li><li><strong>Pilot / proof of value:</strong> one workflow, one measurable outcome, in weeks.</li><li><strong>Technical audit / rescue:</strong> review an existing AI build, identify risks and deliver a prioritised remediation plan (or fix it).</li><li><strong>Monthly retainer:</strong> ongoing development, monitoring and improvements with a set number of days per month.</li></ul><p>Rates depend on scope and are confirmed in writing after a free discovery call. Code and cloud accounts stay in your name.</p>'],
      ['How we work (and why it matters)', '<ul><li><strong>Model-agnostic:</strong> we pick frontier or open models per task and design so you can swap providers.</li><li><strong>Evaluation first:</strong> every AI feature gets a test set and success metrics so regressions are caught early.</li><li><strong>Security by default:</strong> least-privilege scopes, input validation, prompt-injection testing, secret hygiene and audit logs.</li><li><strong>POPIA-aware:</strong> data minimisation, local-hosting options, retention rules and DPAs before data flows.</li><li><strong>Documented handover:</strong> architecture notes, runbooks and a walkthrough so your team is not dependent on us.</li></ul>'],
      ['AI engineer vs ML engineer vs data scientist', '<p>An <strong>AI engineer</strong> builds the applications around models — integrations, RAG, agents, MCP tools, APIs, deployment and reliability. An <strong>ML engineer</strong> trains and optimises models (fine-tuning, LoRA/QLoRA, evaluation, inference performance). A <strong>data scientist</strong> analyses data to answer business questions. Many projects need a mix: we combine application engineering with practical ML when fine-tuning or custom models are truly warranted.</p>']
    ],
    faqs: [
      { q: 'How do I hire an AI engineer in South Africa?', a: 'Define one or two high-value workflows, request a fixed-scope proposal, and start with a short paid pilot before committing to a larger build. Ionity Global offers a free discovery call, fixed-scope proposals and senior-only delivery from Centurion, Gauteng, on-site or remote.' },
      { q: 'What does an AI engineer do?', a: 'An AI engineer designs and builds the systems around AI models: data pipelines, retrieval (RAG), agent workflows, MCP tool integrations, APIs, evaluation, security, deployment and monitoring — so AI works reliably in production.' },
      { q: 'What is the difference between an AI engineer and an ML engineer?', a: 'An AI engineer builds the application and integrations around models; an ML engineer focuses on model training, fine-tuning (such as LoRA/QLoRA), evaluation and inference performance. Ionity Global combines both skills when a project needs them.' },
      { q: 'Which AI stack do your engineers use?', a: 'Python, TypeScript, Rust and SQL; Cloudflare Workers/D1/KV/R2 and Firebase; Google Cloud (including africa-south1); LLM APIs from Anthropic, OpenAI and Google plus open-weight models via Ollama, llama.cpp or vLLM; MCP and OAuth 2.1 for tool access; GitHub Actions and Terraform for CI/CD.' },
      { q: 'Can you take over or rescue an existing AI project?', a: 'Yes. We start with a short technical audit: architecture, security, data handling, evaluation and cost. You get a written findings report and a prioritised fix plan, and we can implement the fixes if you want us to.' },
      { q: 'How quickly can work start?', a: 'Discovery calls are usually booked within a few days. Pilots commonly start within one to two weeks of a signed proposal, depending on our current schedule and how ready your data and access are.' },
      { q: 'Do you work remotely or offshore?', a: 'Both. We work remotely with clients across South Africa and internationally (UK, Europe, UAE, North America, Australia) and on-site in Gauteng. You own the repositories and cloud accounts either way.' }
    ],
    related: [['/services/ai-services/', 'AI Services'], ['/ai-professional-near-me/', 'AI Professional Near Me'], ['/services/software-development/', 'Software Development'], ['/ai-technology-stack/', 'AI Technology Stack'], ['/ai-agents-south-africa/', 'AI Agents South Africa'], ['/services/native-ai-mcp-integration/', 'Native-AI &amp; MCP'], ['/insights/mcp-server-development-cost/', 'MCP Server Development Guide'], ['/contact.html', 'Contact Ionity']]
  },

  /* =====================================================================
   * 5. SOFTWARE DEVELOPMENT
   * ===================================================================== */
  {
    rel: 'services/software-development',
    card: 'Software Development',
    title: 'Custom Software Development South Africa | Ionity Global',
    h1: 'Custom Software Development in South Africa — From Idea to Shipped Product',
    kicker: 'Software Development · Web apps, APIs, cloud &amp; AI',
    desc: 'Custom software development in South Africa: web apps, APIs, dashboards, integrations and AI features — React, TypeScript, Python, Cloudflare, Firebase.',
    answer: '<strong>Ionity Global is a South African custom software development company in Centurion, Gauteng.</strong> We design, build and maintain web applications and portals, APIs and integrations, internal dashboards, workflow automation and AI-enabled features such as MCP servers, agents and RAG assistants. Our stack is modern and pragmatic — React, TypeScript, Node, Python, Rust, Cloudflare Workers, Firebase and Google Cloud (including <span class="mono">africa-south1</span>) — with CI/CD, security, documentation and handover built into every project.',
    service: 'custom-software',
    schema: { type: 'Service', name: 'Custom Software Development', areaServed: ['South Africa', 'Worldwide'] },
    sections: [
      ['What we build', `<table class="spk-tbl"><thead><tr><th>Type</th><th>Examples</th></tr></thead><tbody>
<tr><td><strong>Web apps &amp; portals</strong></td><td>Customer portals, onboarding platforms, booking and ordering systems, internal admin apps, dashboards</td></tr>
<tr><td><strong>APIs &amp; integrations</strong></td><td>REST APIs, webhooks, ERP/CRM/payments integrations, data sync and ETL</td></tr>
<tr><td><strong>AI-enabled software</strong></td><td>MCP servers, AI agents and copilots, RAG assistants, document OCR and classification, smart search</td></tr>
<tr><td><strong>Automation &amp; workflow</strong></td><td>Replacing spreadsheet processes, quote-to-invoice flows, WhatsApp/email automation, scheduled reporting</td></tr>
<tr><td><strong>Desktop &amp; edge apps</strong></td><td>Windows desktop apps (Tauri), edge devices and IoT dashboards, offline-first tools</td></tr>
<tr><td><strong>Hosting &amp; maintenance</strong></td><td>Managed cloud hosting, monitoring, backups, TLS/DNS, security patching and ongoing improvements</td></tr>
</tbody></table>`],
      ['The stack we use (and why)', '<ul><li><strong>Frontend:</strong> React + TypeScript, modern CSS, accessible responsive UI.</li><li><strong>Backend:</strong> Node/TypeScript, Python (FastAPI), Rust for performance-critical and desktop work (Tauri).</li><li><strong>Cloud:</strong> Cloudflare Workers, D1, KV, R2 and Pages; Firebase Hosting, Auth, Firestore and Cloud Functions; Google Cloud, including the Johannesburg region <span class="mono">africa-south1</span>.</li><li><strong>Data:</strong> SQLite/D1, PostgreSQL, Firestore, vector search for RAG.</li><li><strong>AI:</strong> model-agnostic — Anthropic Claude, OpenAI, Google Gemini, plus open-weight models via Ollama, llama.cpp and vLLM; MCP for tool access.</li><li><strong>DevOps:</strong> GitHub Actions CI/CD, Terraform infrastructure as code, Wrangler and Firebase CLI deploys, automated checks.</li><li><strong>Identity &amp; security:</strong> OAuth 2.1/OIDC, PKCE, RBAC, audit logging, secrets management, POPIA-aware data handling.</li></ul>'],
      ['How we deliver software', '<ul><li><strong>Discovery &amp; scope:</strong> a short, focused session to map users, features, risks and integrations — then a fixed-scope proposal.</li><li><strong>Design &amp; architecture:</strong> simple, maintainable design; we avoid over-engineering and vendor lock-in.</li><li><strong>Build in short cycles:</strong> working software every week or two so you can steer early.</li><li><strong>Test &amp; harden:</strong> functional tests, security checks, performance and accessibility review.</li><li><strong>Launch &amp; handover:</strong> deploy, monitor, document and train your team; optional monthly support.</li></ul>'],
      ['Software development by location', '<p>We are based in Centurion, Gauteng and work <strong>on-site</strong> in Centurion, Pretoria, Johannesburg, Sandton and Midrand, and <strong>remotely</strong> with clients across South Africa and abroad. See also our city pages for <a href="/software-development-pretoria/">software development in Pretoria</a> and <a href="/software-development-centurion/">Centurion</a>.</p>']
    ],
    faqs: [
      { q: 'How much does custom software development cost in South Africa?', a: 'Costs depend on scope: a focused web app or automation typically costs a fraction of a large enterprise platform. After a free discovery call we provide a fixed-scope proposal with clear deliverables, milestones and price — so you can decide before committing.' },
      { q: 'How long does a custom software project take?', a: 'A focused MVP or internal tool typically takes 3–8 weeks; larger platforms with multiple integrations are delivered in phases over several months. You get working software at the end of every cycle, not only at the end.' },
      { q: 'Do you build mobile apps or web apps?', a: 'We specialise in responsive web apps and portals that work on phones, tablets and desktops, plus Windows desktop applications with Tauri. For most businesses a well-built web app is faster, cheaper and easier to maintain than separate native apps.' },
      { q: 'Who owns the code and accounts?', a: 'You do. We build in your GitHub organisation and cloud accounts, with documentation, CI/CD and a handover session so your team or any future developer can maintain the system.' },
      { q: 'Do you offer maintenance and hosting after launch?', a: 'Yes. We offer managed hosting (Cloudflare/Firebase/Google Cloud) with monitoring, backups and updates, plus optional monthly support and improvement blocks.' },
      { q: 'Can you integrate with our existing ERP, CRM or accounting software?', a: 'Yes. We integrate with common systems through REST APIs, webhooks, database views or file exchanges, and we handle the security, retries and audit logging properly.' },
      { q: 'Do you work with startups and small businesses?', a: 'Yes. We work with founders and SMEs who need a reliable technical partner without building a full in-house team, as well as larger organisations that need senior capacity for a specific project.' }
    ],
    related: [['/services/', 'All Services'], ['/services/custom-b2b-software-cloud/', 'Custom B2B Software &amp; Cloud'], ['/services/ai-services/', 'AI Services'], ['/hire-ai-engineer/', 'Hire an AI Engineer'], ['/ai-technology-stack/', 'AI Technology Stack'], ['/software-development-pretoria/', 'Software Development Pretoria'], ['/software-development-centurion/', 'Software Development Centurion'], ['/services/sovereign-offline-ai/', 'Sovereign Offline AI'], ['/contact.html', 'Contact Ionity']]
  },

  /* =====================================================================
   * 6. AI TECHNOLOGY STACK
   * ===================================================================== */
  {
    rel: 'ai-technology-stack',
    card: 'AI Technology Stack',
    title: 'AI Technology Stack: MCP, RAG, Local LLMs and Agents | Ionity',
    h1: 'The Ionity AI Stack: MCP, RAG, Local LLMs, Agents &amp; Edge AI',
    kicker: 'AI Stack · Architecture, tools &amp; governance',
    desc: 'Inside the Ionity AI stack: Claude, ChatGPT, Gemini and local LLMs via Ollama; MCP servers, RAG, agents, Cloudflare, Firebase, Google Cloud and edge AI.',
    answer: '<strong>Ionity Global runs a model-agnostic, security-first AI stack.</strong> Interfaces and models: Claude, ChatGPT, Gemini and open-weight Llama, Qwen, Gemma and Mistral via Ollama, llama.cpp or vLLM. Orchestration: MCP servers, tool calling and agents with guardrails. Knowledge: RAG with vector search, OCR and citations. Data and cloud: Cloudflare Workers, D1, KV and R2; Firebase Auth, Firestore and Hosting; Google Cloud including Johannesburg (<span class="mono">africa-south1</span>). Edge: ESP32-S3, Raspberry Pi, Hailo and NVIDIA Jetson. Governance: OAuth 2.1/OIDC, audit logging, human approval points and POPIA-aware data handling.',
    schema: { type: 'TechArticle', name: 'Ionity AI Technology Stack' },
    sections: [
      ['The stack at a glance', `<table class="spk-tbl"><thead><tr><th>Layer</th><th>What we use</th><th>Why it matters to you</th></tr></thead><tbody>
<tr><td><strong>Models</strong></td><td>Anthropic Claude, OpenAI, Google Gemini; open-weight Llama, Qwen, Gemma, Mistral via Ollama / llama.cpp / vLLM</td><td>Best model per task, no lock-in, offline option</td></tr>
<tr><td><strong>Orchestration</strong></td><td>Model Context Protocol (MCP) servers, tool calling, agent workflows, approval gates</td><td>AI that can safely act on your real systems</td></tr>
<tr><td><strong>Knowledge (RAG)</strong></td><td>Document ingestion, chunking, embeddings, hybrid + vector search, OCR (AEDi Sight), citations</td><td>Answers grounded in your documents, with sources</td></tr>
<tr><td><strong>Data &amp; cloud</strong></td><td>Cloudflare Workers, D1, KV, R2; Firebase Hosting, Auth, Firestore; Google Cloud africa-south1; PostgreSQL</td><td>Low running costs, data-residency options, global edge performance</td></tr>
<tr><td><strong>Edge &amp; AIoT</strong></td><td>ESP32-S3, Raspberry Pi, Hailo accelerators, NVIDIA Jetson, custom PCBs</td><td>Inference where the data is born — works offline</td></tr>
<tr><td><strong>Security &amp; identity</strong></td><td>OAuth 2.1 + PKCE, OpenID Connect, RBAC, scoped API keys, secrets management, audit logs</td><td>Only the right people and agents can act</td></tr>
<tr><td><strong>Governance</strong></td><td>POPIA-aware processing, data minimisation, retention rules, human-in-the-loop, NDA/DPA</td><td>Compliance and trust by design</td></tr>
<tr><td><strong>DevOps</strong></td><td>GitHub Actions, Terraform, Wrangler, Firebase CLI, observability and evaluation sets</td><td>Repeatable, testable, maintainable delivery</td></tr>
</tbody></table>`],
      ['Why MCP matters', '<p>The Model Context Protocol (MCP) is an open standard that lets AI assistants such as Claude, ChatGPT, Copilot and Cursor call your systems through well-defined, authenticated tools. Instead of brittle copy-paste or custom plugins for every assistant, one MCP server exposes your approved operations — with scopes, rate limits and audit logs — to any MCP-capable client. Ionity Global builds MCP servers and runs the Ionity MCP Hub at <a href="https://mcp.ionity.co.za/" target="_blank" rel="noopener">mcp.ionity.co.za</a>.</p>'],
      ['When to use RAG, fine-tuning or plain prompting', '<ul><li><strong>Prompting / assistants:</strong> for general writing, summarising and reasoning over short inputs.</li><li><strong>RAG:</strong> for answers that must come from your documents, stay current and cite sources — the right default for most business knowledge.</li><li><strong>Fine-tuning (LoRA / QLoRA):</strong> when you need consistent tone, structure or domain behaviour that prompting cannot hold — always evaluated against a golden test set.</li><li><strong>Traditional automation:</strong> when rules are deterministic — no AI needed; we say so.</li></ul>'],
      ['What a typical architecture looks like', '<p>Users interact through a web app, WhatsApp or an AI assistant. Requests pass through authentication and rate limiting, reach an MCP or API layer that enforces permissions, and retrieve context from RAG over your documents. Models (cloud or local) produce a grounded answer; every tool call and decision is logged. Hosting is chosen per need: Cloudflare Workers at the edge, Firebase/Google Cloud with data residency in Johannesburg, or local servers for confidential data.</p>']
    ],
    faqs: [
      { q: 'What is the Ionity AI technology stack?', a: 'A model-agnostic stack: Claude, ChatGPT, Gemini and open-weight models via Ollama/llama.cpp/vLLM; MCP servers and agents for orchestration; RAG with vector search for knowledge; Cloudflare Workers, Firebase and Google Cloud for data and hosting; ESP32, Raspberry Pi, Hailo and Jetson on the edge; and OAuth 2.1, audit logging and POPIA-aware governance.' },
      { q: 'Do you only use OpenAI, Claude or Gemini?', a: 'No. We are model-agnostic and choose per task: frontier models where maximum reasoning quality matters and open-weight local models where privacy, offline operation or cost favours them. Architectures are designed so models can be swapped later.' },
      { q: 'What is MCP and why does it matter?', a: 'The Model Context Protocol is an open standard that lets AI assistants securely call tools and data through a single, authenticated server. It avoids one-off plugins for every assistant and gives you one place for permissions, rate limits and audit logs.' },
      { q: 'What is RAG and when do we need it?', a: 'Retrieval-augmented generation lets an AI answer from your own documents by retrieving relevant passages first and citing them. You need it whenever answers must be grounded in company policies, contracts, manuals or product data — and stay current as those documents change.' },
      { q: 'Can your stack run completely offline?', a: 'Yes for local AI: open-weight models run on your own hardware using Ollama, LM Studio, llama.cpp or vLLM, with a local RAG assistant over your documents. Cloud components are optional and can be replaced with on-premise servers.' },
      { q: 'How do you secure AI systems?', a: 'Least-privilege scopes, OAuth 2.1/OIDC and PKCE, input validation, prompt-injection testing, human approval for sensitive actions, audit logging, secret hygiene and rate limiting — verified with a security review before launch and periodically afterwards.' },
      { q: 'Where is data hosted?', a: 'Options include Cloudflare\'s global edge network, Firebase and Google Cloud — including the Johannesburg region africa-south1 for South African data residency — or on-premise on your own servers. We choose with you based on sensitivity, budget and POPIA requirements.' }
    ],
    related: [['/services/ai-services/', 'AI Services'], ['/hire-ai-engineer/', 'Hire an AI Engineer'], ['/services/local-ai-help/', 'Local AI Help'], ['/services/sovereign-offline-ai/', 'Sovereign Offline AI'], ['/services/native-ai-mcp-integration/', 'Native-AI &amp; MCP'], ['/services/software-development/', 'Software Development'], ['/mcp/', 'Ionity MCP'], ['/ai-professional-near-me/', 'AI Professional Near Me'], ['/contact.html', 'Contact Ionity']]
  }
];

for (const p of PAGES) {
  const url = `${ORIGIN}/${p.rel}/`;
  const sc = p.schema;
  const serviceEntity = sc.type === 'TechArticle'
    ? { '@type': 'TechArticle', '@id': url + '#article', headline: p.title, description: p.desc, author: { '@type': 'Person', name: 'Johan Wilhelm van Antwerp', worksFor: { '@id': ORG_ID } }, publisher: { '@id': ORG_ID }, datePublished: TODAY, dateModified: TODAY, mainEntityOfPage: { '@id': url + '#webpage' }, inLanguage: 'en-ZA' }
    : serviceNode(url, sc.name, p.desc, sc.areaServed, sc.type);
  const isServices = p.rel.startsWith('services/');
  const graph = [
    webPageNode(url, p.title, p.desc),
    isServices
      ? crumbs([{ name: 'Home', url: ORIGIN + '/' }, { name: 'Services', url: ORIGIN + '/services/' }, { name: p.h1.replace(/&amp;/g, '&'), url }])
      : crumbs([{ name: 'Home', url: ORIGIN + '/' }, { name: p.h1.replace(/&amp;/g, '&'), url }]),
    serviceEntity,
    faqNode(url, p.faqs)
  ];
  const html = head(p.title, p.desc, url, graph) + CHROME_TOP + bodyHtml({ kicker: p.kicker, h1: p.h1, answer: p.answer, sections: renderSections(p.sections), faqs: p.faqs, related: p.related, service: p.service || '' }) + CHROME_BOTTOM;
  write(p.rel, html);
}
console.log(`Generated ${PAGES.length} AI services / local AI / software pages.`);

/* =====================================================================
 * HUBS, SITEMAP, LLMS, SEARCH INDEX, INTERNAL LINKS
 * ===================================================================== */
// Services hub cards
{
  const f = path.join(ROOT, 'services', 'index.html');
  let hub = fs.readFileSync(f, 'utf8');
  const marker = 'aria-label="AI services, local AI and software development pages"';
  if (!hub.includes(marker)) {
    const cards = PAGES.map((p, i) => `<a class="card reveal d${i % 3}" href="/${p.rel}/" style="text-decoration:none;color:inherit"><h3><span class="svc-lead-word">${esc(p.card.split(' ')[0])}</span> ${esc(p.card.split(' ').slice(1).join(' '))}</h3><p>${esc(p.desc.split('. ')[0])}.</p></a>`).join('\n');
    const block = `\n<section class="wrap svc-group" ${marker} id="ai-services-stack">\n<span class="kicker">Pillar 08 · AI Services &amp; Stack</span><h2 class="mt-1">AI services, local AI help, AI engineers &amp; software development</h2>\n<div class="grid cols-3 mt-2">\n${cards}\n</div>\n</section>\n`;
    if (hub.includes('</main>')) { hub = hub.replace(/<\/main>/, block + '</main>'); fs.writeFileSync(f, hub, 'utf8'); console.log('services hub cards added'); } else console.log('services/index.html: </main> not found');
  } else console.log('services hub cards already present');
}

// Homepage links block
{
  const f = path.join(ROOT, 'index.html');
  let home = fs.readFileSync(f, 'utf8');
  if (!home.includes('aria-label="AI services and stack"')) {
    const links = [['/services/ai-services/', 'AI Services'], ['/services/local-ai-help/', 'Local AI Help'], ['/ai-professional-near-me/', 'AI Professional Near Me'], ['/hire-ai-engineer/', 'Hire an AI Engineer'], ['/services/software-development/', 'Software Development'], ['/ai-technology-stack/', 'AI Technology Stack']].map(([h, l]) => `<a class="tag" href="${h}">${l}</a>`).join('');
    const sec = `\n<section class="wrap" aria-label="AI services and stack" style="padding-top:2rem;padding-bottom:2rem">\n  <p class="kicker">AI services · Local AI · Software development</p>\n  <h2>Need AI help near you? Start here.</h2>\n  <p style="max-width:860px;opacity:.86">From Centurion, Gauteng we deliver AI services, private local AI setup, senior AI engineering and custom software development — on-site across Gauteng and remotely across South Africa and abroad.</p>\n  <div class="tag-row">${links}</div>\n</section>\n`;
    if (home.includes('</main>')) { home = home.replace(/<\/main>/, sec + '</main>'); fs.writeFileSync(f, home, 'utf8'); console.log('homepage AI services section added'); } else console.log('index.html: </main> not found');
  } else console.log('homepage AI services section already present');
}

// Sitemap
{
  const f = path.join(ROOT, 'sitemap.xml'); let sm = fs.readFileSync(f, 'utf8'); let added = 0;
  for (const p of newPages) {
    if (sm.includes(`<loc>${p.url}</loc>`)) continue;
    const pr = p.rel.startsWith('services/') ? '0.90' : '0.88';
    sm = sm.replace('</urlset>', `  <url>\n    <loc>${p.url}</loc>\n    <lastmod>${TODAY}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>${pr}</priority>\n  </url>\n</urlset>`);
    added++;
  }
  fs.writeFileSync(f, sm, 'utf8'); console.log('sitemap: added', added, 'urls; total', (sm.match(/<loc>/g) || []).length);
}

// llms.txt
{
  const f = path.join(ROOT, 'llms.txt'); let s = fs.readFileSync(f, 'utf8');
  const heading = '## AI Services, Local AI Help, AI Engineers & Software Development (added 2026-12-27)';
  if (!s.includes(heading)) {
    const lines = newPages.map(p => {
      const html = fs.readFileSync(path.join(ROOT, ...p.rel.split('/'), 'index.html'), 'utf8');
      const desc = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '';
      const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1] || p.rel;
      return `- [${title.replace(/&amp;/g, '&')}](${p.url}): ${desc.replace(/&amp;/g, '&')}`;
    }).join('\n');
    const section = `${heading}\n\n${lines}\n\n`;
    const anchor = s.includes('## Markdown for AI Agents') ? '## Markdown for AI Agents' : s.includes('## Global Markets, Industries & 2027 Buyer Guides') ? '## Global Markets, Industries & 2027 Buyer Guides' : '';
    if (anchor) s = s.replace(anchor, section + anchor); else s = s.trimEnd() + '\r\n\r\n' + section;
    fs.writeFileSync(f, s, 'utf8'); console.log('llms.txt AI services section added, len', s.length);
  } else console.log('llms.txt AI services section already present');
}

// search-index.json (file has a UTF-8 BOM)
{
  const f = path.join(ROOT, 'search-index.json'); const raw = fs.readFileSync(f, 'utf8'); const si = JSON.parse(raw.replace(/^\uFEFF/, '')); let added = 0;
  for (const p of newPages) {
    if (si.items.some(it => it.url === p.url)) continue;
    const html = fs.readFileSync(path.join(ROOT, ...p.rel.split('/'), 'index.html'), 'utf8');
    const title = ((html.match(/<title>([^<]*)<\/title>/) || [])[1] || p.rel).replace(/&amp;/g, '&');
    const desc = ((html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '').replace(/&amp;/g, '&');
    const h1 = ((html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1] || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    const text = html.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
    si.items.push({ site: 'ionity.co.za', scope: p.rel.startsWith('services/') ? 'ionity.co.za · Services' : 'ionity.co.za · AI', badge: p.rel.startsWith('services/') ? 'ionity.co.za · Services' : 'ionity.co.za · AI', title, description: desc, keywords: [p.rel.replace(/-/g, ' '), p.rel.split('/').pop().replace(/-/g, ' '), 'AI services', 'local AI help', 'AI professional near me', 'AI engineer', 'software development', 'Ionity Global', 'South Africa'].join(', '), headings: h1, body: text.slice(0, 1400), url: p.url, displayUrl: 'ionity.co.za/' + p.rel + '/', priority: 0.88, external: false });
    added++;
  }
  si.total_items = si.items.length; si.generated_at = new Date().toISOString();
  fs.writeFileSync(f, '\uFEFF' + JSON.stringify(si)); console.log('search-index: added', added, 'items; total', si.items.length);
}

fs.writeFileSync(path.join(ROOT, '_build', 'seo-ai-stack-urls.json'), JSON.stringify(newPages.map(p => p.url), null, 2), 'utf8');
console.log(`Done. ${newPages.length} pages: ${newPages.map(p => '/' + p.rel + '/').join(', ')}`);
