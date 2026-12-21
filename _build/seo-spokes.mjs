#!/usr/bin/env node
/**
 * Ionity Global — DeepAI-methodology spoke generator (Dec 2026).
 * Generates server-rendered /wiki/<term>/, /insights/<slug>/ and /software/seopilot/ pages in the
 * site's own visual language, re-links the /wiki/ and /insights/ hubs, and returns the new URL list.
 * Run from the site root:  node _build/seo-spokes.mjs
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const ORIGIN = 'https://ionity.co.za';
const TODAY = '2026-12-21';
const ORG_ID = ORIGIN + '/#organization';
const FOUNDER_ID = ORIGIN + '/#founder';

// Reuse the exact header + footer chrome from an existing service spoke (single source of truth).
const template = fs.readFileSync(path.join(ROOT, 'services', 'sovereign-offline-ai', 'index.html'), 'utf8');
const bodyStart = template.indexOf('<body>');
const mainStart = template.indexOf('<main');
const mainEnd = template.indexOf('</main>') + '</main>'.length;
const CHROME_TOP = template.slice(bodyStart, mainStart);          // <body> … header … </header>
const CHROME_BOTTOM = template.slice(mainEnd);                     // </main> footer scripts </html>

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const jsonld = (o) => JSON.stringify(o).replace(/</g, '\\u003c');

const EXTRA_STYLE = `<style>
  .aeo-answer { border-left:3px solid var(--cyan); padding:1rem 1.25rem; background:rgba(0,210,255,.07); border-radius:0 14px 14px 0; font-size:1.02rem; line-height:1.65; margin:0 0 1.6rem; }
  .spk-tbl { width:100%; border-collapse:collapse; margin:1rem 0 2rem; border:1px solid rgba(0,210,255,.24); border-radius:14px; overflow:hidden; font-size:.9rem; }
  .spk-tbl th, .spk-tbl td { padding:.8rem 1rem; border-bottom:1px solid rgba(255,255,255,.08); text-align:left; vertical-align:top; }
  .spk-tbl th { background:rgba(0,210,255,.12); color:var(--cyan); font-family:'JetBrains Mono',monospace; font-size:.76rem; text-transform:uppercase; letter-spacing:.06em; }
</style>`;

function breadcrumb(items) {
  return { '@type': 'BreadcrumbList', itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: it.url })) };
}
function faqNode(faqs) {
  return { '@type': 'FAQPage', mainEntity: faqs.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) };
}

function renderHead({ title, desc, url, ogType = 'article', graph, published = TODAY }) {
  return `<!doctype html>
<html lang="en-ZA">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<!-- IONITY-HREFLANG:START -->
<link rel="alternate" hreflang="en" href="${url}">
<link rel="alternate" hreflang="x-default" href="${url}">
<!-- IONITY-HREFLANG:END -->
<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1">
<meta name="author" content="Johan Wilhelm van Antwerp - Ionity Global (Pty) Ltd">
<meta property="og:type" content="${ogType}">
<meta property="og:site_name" content="Ionity Global">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${ORIGIN}/assets/og/social-card.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Ionity Global — Native-AI, AIoT, Cloud, Edge, Audit">
<meta property="og:locale" content="en_ZA">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${ORIGIN}/assets/og/social-card.png">
<link rel="icon" href="/assets/img/favicon.ico?v=192" sizes="any">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;600&family=Chakra+Petch:wght@500;600;700&display=swap">
<link rel="stylesheet" href="/assets/css/ionity.css?v=204">
<script type="application/ld+json">${jsonld({ '@context': 'https://schema.org', '@graph': graph })}</script>
<meta property="article:published_time" content="${published}">
<meta property="article:modified_time" content="${TODAY}">
${EXTRA_STYLE}
</head>
`;
}

function renderMain({ kicker, h1, answer, sectionsHtml, faqs, ctaHtml, related }) {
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
    <h2>Frequently Asked Buyer Questions</h2>
    <div style="margin-top:1rem">${faqsHtml}</div>
    <div class="flex gap wrapf aic mt-2">${ctaHtml}</div>
    <div class="mt-2" style="padding-top:1.5rem;border-top:1px solid rgba(255,255,255,.08)">
      <p class="kicker" style="margin-bottom:.75rem">Related Ionity Pages</p>
      <div class="tag-row">${tags}</div>
    </div>
  </section>
`;
}

const CTA_WIKI = `<a class="btn btn-primary" href="/contact.html">Discuss This With Ionity</a>
      <a class="btn btn-ghost" href="https://wa.me/27646999877" target="_blank" rel="noopener" style="border-color:rgba(37,211,102,.5);color:#25d366">WhatsApp +27 64 699 9877</a>
      <a class="btn btn-ghost" href="/wiki/">All Glossary Terms</a>`;

/* =================================================================== WIKI TERMS =================================================================== */
const WIKI = [
  {
    slug: 'model-context-protocol-zero-trust',
    name: 'Zero-Trust Model Context Protocol (MCP) Architecture',
    alt: ['MCP', 'Model Context Protocol'],
    def: 'Model Context Protocol (MCP) is an open JSON-RPC 2.0 standard that connects AI agents to enterprise databases, files and APIs through typed tools. A zero-trust MCP architecture adds constant-time token verification, least-privilege schemas and structured audit logging so an agent can never exceed its intended scope.',
    sections: `
    <h2>How MCP works</h2>
    <p>An MCP <strong>host</strong> (an assistant, IDE or agent runtime) connects to one or more <strong>servers</strong>. Each server publishes tools, resources and prompt templates that the model can discover at runtime. Every tool call is a JSON-RPC request with typed arguments, which means permissions, limits and logging can be enforced consistently at the server boundary rather than inside the prompt.</p>
    <h2>Zero-trust controls Ionity builds into MCP servers</h2>
    <ul>
      <li><strong>Authentication:</strong> constant-time HMAC or Bearer token comparison; no tokens in URLs or logs.</li>
      <li><strong>Least privilege:</strong> read-only, parameterised SQL for analytics; write operations only behind explicit approval scopes.</li>
      <li><strong>Clean transport:</strong> structured JSON audit events written to <code>stderr</code> only, so <code>stdout</code> stays reserved for protocol frames.</li>
      <li><strong>Argument screening:</strong> prompt-injection patterns and schema validation applied to every tool call before execution.</li>
      <li><strong>Tenant isolation:</strong> per-tenant credentials, row-level filters and rate caps with timeouts.</li>
    </ul>
    <h2>Where Ionity applies it</h2>
    <p>Ionity Global engineers custom MCP servers (Python, Rust, TypeScript) for ERPs, SQL databases and internal APIs. Read the <a href="/services/native-ai-mcp-integration/">Native-AI &amp; MCP integration service</a> or the practical <a href="/insights/mcp-server-zero-trust-checklist/">zero-trust MCP checklist</a>.</p>`,
    faqs: [
      { q: 'Why does an MCP server need zero-trust security?', a: 'Because an MCP server gives a language model real tools — queries, file reads, writes and API calls. If the server trusts any request blindly, a prompt injection can turn the model into an unintended database or admin client. Zero-trust verification keeps the server authoritative.' },
      { q: 'Which languages does Ionity use for MCP servers?', a: 'Ionity Global builds production MCP servers in Python (FastMCP), Rust and TypeScript, matched to the client stack and latency requirements.' }
    ],
    related: [
      { href: '/services/native-ai-mcp-integration/', label: 'Custom MCP Servers, RAG & Agents ↗' },
      { href: '/insights/mcp-server-zero-trust-checklist/', label: 'Zero-Trust MCP Checklist ↗' },
      { href: '/wiki/ai-red-teaming-prompt-injection/', label: 'AI Red-Teaming & Prompt Injection ↗' }
    ]
  },
  {
    slug: 'sovereign-ai',
    name: 'Sovereign AI',
    alt: ['AI sovereignty', 'air-gapped AI'],
    def: 'Sovereign AI is the practice of running AI models and data pipelines under the control of a specific jurisdiction or organisation — using locally hosted or air-gapped models, in-region cloud infrastructure and auditable governance — so sensitive data and decisions never depend on foreign providers.',
    sections: `
    <h2>Why sovereign AI matters in South Africa</h2>
    <p>South African organisations handling identity numbers, financial records, medical data or legal matters face three pressures at once: <a href="/wiki/popia-section-72-ai-data-residency/">POPIA Section 72</a> limits cross-border transfers of personal information, international clients demand GDPR-grade processing terms, and connectivity or currency shocks make foreign API dependence expensive. Sovereign AI answers all three by keeping models and data under local control.</p>
    <h2>Deployment patterns Ionity delivers</h2>
    <table class="spk-tbl">
      <thead><tr><th>Pattern</th><th>Stack</th><th>Best for</th></tr></thead>
      <tbody>
        <tr><td><strong>Air-gapped on-premise</strong></td><td>Quantised GGUF / SafeTensors / ONNX on GPU or NPU nodes inside your LAN</td><td>Banks, legal, medical, defence, board-confidential workloads</td></tr>
        <tr><td><strong>In-region cloud</strong></td><td>Google Cloud <code>africa-south1</code> (Johannesburg) with private networking</td><td>Teams that need elasticity but must keep data in South Africa</td></tr>
        <tr><td><strong>Hybrid</strong></td><td>Local retrieval and redaction, with optional frontier models only for de-identified tasks</td><td>Cost-sensitive workloads that can separate sensitive from non-sensitive data</td></tr>
      </tbody>
    </table>
    <h2>What good sovereign AI must prove</h2>
    <p>Data residency (where bytes are stored and processed), auditability (who asked what, which model answered), human oversight for consequential decisions, and an exit path if a vendor changes terms. See the <a href="/services/sovereign-offline-ai/">Sovereign &amp; Offline AI service</a> and the <a href="/insights/popia-compliant-local-llm-architecture/">POPIA local LLM architecture blueprint</a>.</p>`,
    faqs: [
      { q: 'Is sovereign AI the same as open-source AI?', a: 'No. Open-source models are often used in sovereign deployments, but sovereignty is about control of data, infrastructure and governance. A commercial model can be sovereign if it runs under your jurisdiction and terms.' },
      { q: 'Can small businesses afford sovereign AI?', a: 'Yes. A single on-premise GPU or NPU node running a quantised open-weight model can serve dozens of users for document Q&A, drafting and support triage at a predictable monthly cost.' }
    ],
    related: [
      { href: '/services/sovereign-offline-ai/', label: 'Sovereign & Offline AI Service ↗' },
      { href: '/wiki/popia-section-72-ai-data-residency/', label: 'POPIA Section 72 Residency ↗' },
      { href: '/insights/popia-compliant-local-llm-architecture/', label: 'Local LLM Architecture Blueprint ↗' }
    ]
  },
  {
    slug: 'popia-section-72-ai-data-residency',
    name: 'POPIA Section 72 AI Data Residency',
    alt: ['POPIA Section 72', 'cross-border transfer'],
    def: 'POPIA Section 72 restricts South African responsible parties from transferring personal information to a third party in another country unless the recipient is subject to a comparable law, binding corporate rules or the data subject consents. For AI projects the simplest safeguard is to keep inference and personal data inside a POPIA-aligned environment in South Africa.',
    sections: `
    <h2>Does sending a prompt to a foreign LLM count as a transfer?</h2>
    <p>If the prompt contains personal information — a client name, ID number, medical note, account balance — and the model is hosted outside South Africa, that processing is generally a cross-border transfer. The same applies to logging prompts abroad. Redaction before inference reduces the risk, but residency removes it.</p>
    <h2>Practical controls</h2>
    <ul>
      <li><strong>In-region hosting:</strong> Cloud Firestore and workloads in <code>africa-south1</code> (Johannesburg).</li>
      <li><strong>Local or air-gapped inference:</strong> open-weight models on-premise for sensitive documents.</li>
      <li><strong>PII redaction:</strong> strip or mask South African ID numbers and account identifiers before any external call.</li>
      <li><strong>Operator agreements:</strong> written contracts with any operator processing data on your behalf, plus a documented assessment of the transfer.</li>
      <li><strong>Retention rules:</strong> define how long prompts, outputs and audit logs are kept.</li>
    </ul>
    <p><em>This definition is technical information, not legal advice; confirm your position with a qualified POPIA practitioner.</em> See also the <a href="/popia/">POPIA hub</a> and the <a href="/services/sovereign-offline-ai/">sovereign AI service</a>.</p>`,
    faqs: [
      { q: 'When is cross-border AI processing acceptable under POPIA?', a: 'Section 72 permits it where the recipient is bound by a law or binding agreement that provides an adequate level of protection, or where the data subject consents after being informed of the risks. Documenting the basis is essential.' },
      { q: 'Does a local cloud region solve POPIA compliance on its own?', a: 'Residency is a strong technical control but not the whole programme. You still need lawful processing grounds, operator agreements, retention limits, access control and security safeguards.' }
    ],
    related: [
      { href: '/services/sovereign-offline-ai/', label: 'Sovereign & Offline AI Service ↗' },
      { href: '/wiki/sovereign-ai/', label: 'Sovereign AI ↗' },
      { href: '/popia/', label: 'POPIA Hub ↗' }
    ]
  },
  {
    slug: 'rag-retrieval-augmented-generation',
    name: 'Retrieval-Augmented Generation (RAG)',
    alt: ['RAG'],
    def: 'Retrieval-Augmented Generation (RAG) is a pattern that grounds a large language model in a specific corpus: relevant passages are retrieved from a search index at question time and passed to the model as context, so answers are based on the organisation\'s own documents instead of model memory alone.',
    sections: `
    <h2>How a RAG pipeline works</h2>
    <ol>
      <li><strong>Ingest:</strong> documents, database rows and web pages are collected with their source metadata and SHA-256 hashes.</li>
      <li><strong>Chunk and embed:</strong> text is split into passages and converted into vector embeddings.</li>
      <li><strong>Retrieve:</strong> a question is matched against the index using hybrid search (vector similarity plus keyword/BM25).</li>
      <li><strong>Rerank and scope:</strong> results are filtered by the caller\'s permissions and reranked for relevance.</li>
      <li><strong>Generate:</strong> the model answers using only the retrieved context and returns citations.</li>
    </ol>
    <h2>Why RAG beats fine-tuning for most enterprise knowledge</h2>
    <p>RAG keeps knowledge in a controlled index that can be updated, audited and access-filtered without retraining the model. When a policy changes, you re-index one document — not the model. The hard parts are retrieval quality, tenant isolation and defending against poisoned or injected documents. Read the <a href="/services/native-ai-mcp-integration/">MCP, RAG &amp; agent service</a> and the <a href="/insights/prompt-injection-vectors-rag-audits/">prompt-injection audit brief</a>.</p>`,
    faqs: [
      { q: 'What is the difference between RAG and fine-tuning?', a: 'Fine-tuning adjusts a model\'s weights to change style or behaviour. RAG leaves the weights untouched and supplies fresh, access-controlled evidence at question time, which makes facts easier to update and audit.' },
      { q: 'Can RAG run fully offline?', a: 'Yes. Ionity Global deploys air-gapped RAG stacks with local embedding models, local vector or hybrid indexes and quantised open-weight generation models.' }
    ],
    related: [
      { href: '/services/native-ai-mcp-integration/', label: 'Custom MCP, RAG & Agents ↗' },
      { href: '/wiki/ai-agents/', label: 'AI Agents ↗' },
      { href: '/insights/prompt-injection-vectors-rag-audits/', label: 'RAG Prompt-Injection Vectors ↗' }
    ]
  },
  {
    slug: 'ai-agents',
    name: 'AI Agents',
    alt: ['autonomous agents', 'agentic AI'],
    def: 'AI agents are software systems that use a language model as a reasoning engine to plan steps, call tools and take actions — querying a database, creating a ticket, sending a message — until a task is complete. Reliable enterprise agents need bounded permissions, structured tools and audit logs.',
    sections: `
    <h2>The anatomy of a production agent</h2>
    <ul>
      <li><strong>Model:</strong> a frontier or local LLM that reasons about the next step.</li>
      <li><strong>Instructions and memory:</strong> task scope, policies and relevant context.</li>
      <li><strong>Tools:</strong> typed functions exposed through MCP or APIs (the agent\'s "hands").</li>
      <li><strong>Control loop:</strong> plan → act → observe → repeat, with step and cost limits.</li>
      <li><strong>Guardrails and audit:</strong> approvals for irreversible actions and a complete action log.</li>
    </ul>
    <h2>Where agents create value</h2>
    <p>High-volume, rule-bounded workflows: client onboarding and document collection, report assembly, support triage, data reconciliation and internal knowledge lookup. <a href="/services/whatsapp-ai-onboarding-automation/">WhatsApp onboarding agents</a> are a common South African first project because the channel is already where clients are.</p>
    <h2>Keeping agents safe</h2>
    <p>Give each agent the minimum tool set, require human approval for payments or deletions, validate every tool argument server-side and log decisions in a tamper-evident store. See <a href="/wiki/model-context-protocol-zero-trust/">zero-trust MCP</a> and <a href="/wiki/ai-red-teaming-prompt-injection/">AI red-teaming</a>.</p>`,
    faqs: [
      { q: 'What is the difference between a chatbot and an AI agent?', a: 'A chatbot mainly answers questions. An agent can also take actions through tools — writing to systems, triggering workflows and completing multi-step tasks within defined permissions.' },
      { q: 'Do AI agents run offline?', a: 'Yes. Agents backed by local models and local MCP servers can operate entirely inside an air-gapped network for sensitive workflows.' }
    ],
    related: [
      { href: '/services/native-ai-mcp-integration/', label: 'Native-AI & MCP Integration ↗' },
      { href: '/wiki/model-context-protocol-zero-trust/', label: 'Zero-Trust MCP Architecture ↗' },
      { href: '/wiki/whatsapp-business-ai-agents/', label: 'WhatsApp Business AI Agents ↗' }
    ]
  },
  {
    slug: 'ai-red-teaming-prompt-injection',
    name: 'AI Red-Teaming & Prompt Injection',
    alt: ['AI red teaming', 'indirect prompt injection', 'LLM security audit'],
    def: 'AI red-teaming is the adversarial testing of AI systems — LLM applications, RAG pipelines, agents and MCP tool servers — to find prompt-injection, data-leakage, tool-abuse and bias vulnerabilities before attackers do. Indirect prompt injection hides malicious instructions in documents, emails or web pages the model later reads.',
    sections: `
    <h2>Common attack classes in production AI</h2>
    <table class="spk-tbl">
      <thead><tr><th>Attack</th><th>What the attacker does</th></tr></thead>
      <tbody>
        <tr><td><strong>Direct jailbreak</strong></td><td>Coaxes the model to ignore its system instructions.</td></tr>
        <tr><td><strong>Indirect prompt injection</strong></td><td>Hides instructions inside an uploaded PDF, email or web page that the RAG or agent pipeline later ingests.</td></tr>
        <tr><td><strong>Tool argument abuse</strong></td><td>Manipulates an agent into calling an MCP tool with malicious parameters.</td></tr>
        <tr><td><strong>Cross-tenant retrieval leak</strong></td><td>Exploits missing access filters so one user\'s query surfaces another tenant\'s documents.</td></tr>
        <tr><td><strong>System-prompt extraction</strong></td><td>Recovers hidden instructions, keys or business rules from responses.</td></tr>
        <tr><td><strong>Excessive agency</strong></td><td>Triggers irreversible actions (payments, deletions, emails) the agent should never take autonomously.</td></tr>
      </tbody>
    </table>
    <h2>What an Ionity red-team engagement covers</h2>
    <p>Adversarial payloads against your live chatbot, RAG or agent stack; review of MCP tool permissions and logging; data-leakage probes; and a prioritised remediation plan with regression probes. See the <a href="/services/ai-security-red-teaming/">AI security &amp; red-teaming service</a> and the <a href="/insights/prompt-injection-vectors-rag-audits/">seven prompt-injection vectors brief</a>.</p>`,
    faqs: [
      { q: 'How often should an AI application be red-teamed?', a: 'Before launch, whenever tools, models or data sources change materially, and at least annually. Automated regression probes should run in CI for high-risk systems.' },
      { q: 'Is prompt injection only a chatbot problem?', a: 'No. Any system that feeds external content to a model — RAG, email assistants, document processors, coding agents — can be targeted indirectly.' }
    ],
    related: [
      { href: '/services/ai-security-red-teaming/', label: 'AI Security & Red-Teaming ↗' },
      { href: '/insights/prompt-injection-vectors-rag-audits/', label: '7 Prompt-Injection Vectors ↗' },
      { href: '/wiki/model-context-protocol-zero-trust/', label: 'Zero-Trust MCP Architecture ↗' }
    ]
  },
  {
    slug: 'edge-aiot',
    name: 'Edge AIoT',
    alt: ['Edge AI', 'AIoT', 'edge computing'],
    def: 'Edge AIoT combines Artificial Intelligence and the Internet of Things where inference runs on or near the physical devices that generate data — microcontrollers, single-board computers and edge NPUs — instead of in a distant cloud. It enables low-latency, privacy-preserving automation that keeps working when connectivity drops.',
    sections: `
    <h2>Hardware tiers Ionity works with</h2>
    <table class="spk-tbl">
      <thead><tr><th>Tier</th><th>Typical hardware</th><th>Use cases</th></tr></thead>
      <tbody>
        <tr><td><strong>Sensing &amp; control</strong></td><td>ESP32-S3, C/C++ and Rust firmware</td><td>Occupancy, power monitoring, sensor fusion, deterministic control</td></tr>
        <tr><td><strong>Edge inference</strong></td><td>Raspberry Pi 5, Hailo-8L, NVIDIA Jetson</td><td>Vision, tiny ML, anomaly detection, local gateways</td></tr>
        <tr><td><strong>Power resilience</strong></td><td>LiFePO4 battery management, solar-ready inputs</td><td>Load-shedding resilience and remote sites</td></tr>
      </tbody>
    </table>
    <h2>When edge beats cloud</h2>
    <p>Choose edge inference when milliseconds matter, when generating raw data in the cloud is wasteful or private (video, audio, biometric-free occupancy), or when the site cannot rely on stable connectivity. A good design keeps data minimised at the source and only sends summaries upstream.</p>
    <h2>Design checklist</h2>
    <ul><li>Signed OTA firmware updates with rollback.</li><li>Watchdog timers and ring-buffer persistence for offline periods.</li><li>Local-only storage of raw sensor data where possible.</li><li>Documented calibration and fail-safe behaviour.</li></ul>
    <p>See <a href="/services/aiot-edge-hardware-firmware/">AIoT hardware, firmware &amp; edge AI</a> and the <a href="/insights/offline-first-edge-ai-node/">offline-first edge node brief</a>.</p>`,
    faqs: [
      { q: 'Can edge AIoT devices work during load-shedding or network outages?', a: 'Yes. Ionity designs nodes with LiFePO4 power backup, local ring-buffer storage and offline-first inference so monitoring and alerts continue until connectivity returns.' },
      { q: 'Does edge AI protect privacy better than cloud AI?', a: 'Edge processing minimises data movement — video or sensor streams can be analysed locally and discarded, with only counts or alerts transmitted. This supports POPIA and GDPR data-minimisation principles.' }
    ],
    related: [
      { href: '/services/aiot-edge-hardware-firmware/', label: 'AIoT Hardware & Edge AI ↗' },
      { href: '/wiki/esp32-s3-wifi-csi-mmwave-sensing/', label: 'Camera-Free Presence Sensing ↗' },
      { href: '/insights/offline-first-edge-ai-node/', label: 'Offline-First Edge AI Node ↗' }
    ]
  },
  {
    slug: 'esp32-s3-wifi-csi-mmwave-sensing',
    name: 'ESP32-S3 Wi-Fi CSI & 24 GHz mmWave Presence Sensing',
    alt: ['Wi-Fi CSI sensing', 'mmWave presence detection'],
    def: 'Camera-free presence sensing combines ESP32-S3 Wi-Fi Channel State Information (CSI) multipath analysis with 24 GHz mmWave radar to detect occupancy, motion and falls without capturing images. Because no faces or video are recorded, it simplifies POPIA and GDPR privacy compliance in workplaces and homes.',
    sections: `
    <h2>How it works</h2>
    <ul>
      <li><strong>Wi-Fi CSI:</strong> the ESP32-S3 measures how Wi-Fi signals change across subcarriers; a moving or breathing body alters the multipath pattern.</li>
      <li><strong>24 GHz mmWave radar:</strong> detects micro-motion and presence even through light obstructions and can measure distance and motion speed.</li>
      <li><strong>Sensor fusion:</strong> combining both signals reduces false positives from fans, curtains or nearby corridors.</li>
    </ul>
    <h2>What you can build</h2>
    <p>Occupancy-driven HVAC and lighting, room-utilisation analytics, bed-exit or fall alerts for care facilities, and safety-zone detection in industrial sites — all without a camera stream. See the <a href="/services/aiot-edge-hardware-firmware/">Edge AIoT service</a> and the <a href="/insights/camera-free-presence-sensing-esp32-mmwave/">deployment brief</a>.</p>
    <h2>Limits to plan for</h2>
    <p>RF sensing does not identify individuals, needs site calibration, and can be attenuated by dense metal walls. Results should always be validated on site before relying on them for safety-critical actions.</p>`,
    faqs: [
      { q: 'Does Wi-Fi CSI or mmWave sensing capture personal information?', a: 'It captures occupancy and motion patterns, not images or voices, which is far less intrusive than cameras. A POPIA assessment should still cover purpose limitation, retention and transparency.' },
      { q: 'Can it detect presence through walls?', a: 'mmWave can sense through some non-metallic materials at short range, while Wi-Fi CSI covers the surrounding radio field. Thick or metal walls attenuate both, so sensor placement is part of the design.' }
    ],
    related: [
      { href: '/services/aiot-edge-hardware-firmware/', label: 'AIoT Hardware & Edge AI ↗' },
      { href: '/wiki/edge-aiot/', label: 'Edge AIoT ↗' },
      { href: '/insights/camera-free-presence-sensing-esp32-mmwave/', label: 'Camera-Free Presence Sensing Brief ↗' }
    ]
  },
  {
    slug: 'ecta-section-13-electronic-signatures',
    name: 'ECTA Section 13 Electronic Signatures',
    alt: ['ECTA', 'electronic signatures South Africa'],
    def: 'Section 13 of South Africa\'s Electronic Communications and Transactions Act (Act 25 of 2002) gives electronic signatures the same legal force as handwritten signatures where the parties agree and a reliable authentication method is used. For onboarding systems this means capturing consent with a verifiable audit trail: authenticated session, timestamp and tamper-evident document hash.',
    sections: `
    <h2>What gives an electronic signature evidentiary weight</h2>
    <ul>
      <li>The signer is identified and authenticated at the time of signing.</li>
      <li>The signed document is bound to the signer\'s action (for example a SHA-256 hash stored with the audit record).</li>
      <li>A reliable timestamp (UTC) and an immutable log of the consent flow are kept.</li>
      <li>The parties have agreed to conduct the transaction electronically, as Section 13 requires.</li>
    </ul>
    <h2>How Ionity onboarding implements it</h2>
    <p>Ionity Global's <a href="/sally/">Sally WhatsApp onboarding agent</a> collects client details and documents via the official WhatsApp Cloud API, verifies identity, pre-fills mandates and seals each accepted document with a SHA-256 hash and UTC audit record before syncing the case to the CRM. See the <a href="/services/whatsapp-ai-onboarding-automation/">WhatsApp AI onboarding service</a>.</p>`,
    faqs: [
      { q: 'Is a typed name or WhatsApp confirmation a valid electronic signature in South Africa?', a: 'ECTA recognises electronic signatures where a reliable method identifies the signer and the parties agree to transact electronically. High-value transactions may require an advanced electronic signature; your legal adviser should confirm the standard for each document type.' }
    ],
    related: [
      { href: '/services/whatsapp-ai-onboarding-automation/', label: 'WhatsApp AI Onboarding ↗' },
      { href: '/sally/', label: 'Sally — 24/7 WhatsApp Onboarding ↗' },
      { href: '/wiki/whatsapp-business-ai-agents/', label: 'WhatsApp Business AI Agents ↗' }
    ]
  },
  {
    slug: 'whatsapp-business-ai-agents',
    name: 'WhatsApp Business AI Agents',
    alt: ['WhatsApp AI chatbot', 'WhatsApp Cloud API agent'],
    def: 'WhatsApp Business AI agents are automated assistants connected to the official WhatsApp Cloud API that handle customer conversations — answering questions, collecting documents, booking appointments and routing leads — while syncing structured outcomes into an organisation\'s CRM. In South Africa they are often the lowest-friction client-onboarding channel.',
    sections: `
    <h2>What they do in production</h2>
    <ul>
      <li><strong>Client onboarding:</strong> guided capture of details and KYC/FICA documents with private OCR, including South African smart ID cards.</li>
      <li><strong>Electronic mandates:</strong> pre-filled consent and signing flows with audit trails (<a href="/wiki/ecta-section-13-electronic-signatures/">ECTA Section 13</a>).</li>
      <li><strong>Natural conversation:</strong> text or multilingual voice notes, with automatic handoff to a human when confidence is low.</li>
      <li><strong>CRM sync:</strong> structured cases written straight into the organisation\'s CRM or ERP.</li>
    </ul>
    <h2>Architecture</h2>
    <p>WhatsApp Cloud API webhooks feed a workflow engine that pairs deterministic steps with LLM understanding; documents are processed with private OCR and stored according to POPIA retention rules. See the <a href="/services/whatsapp-ai-onboarding-automation/">WhatsApp onboarding automation service</a> and <a href="/sally/">Sally</a>.</p>`,
    faqs: [
      { q: 'Do users need to install an app to use a WhatsApp AI agent?', a: 'No. Clients use WhatsApp itself; the Cloud API integration runs on the business side.' },
      { q: 'Is WhatsApp onboarding POPIA compliant?', a: 'It can be, when consent is captured, data is minimised, documents are stored securely with defined retention and the WhatsApp Business terms are followed. Ionity designs the flow with POPIA controls from the start.' }
    ],
    related: [
      { href: '/services/whatsapp-ai-onboarding-automation/', label: 'WhatsApp AI Onboarding Service ↗' },
      { href: '/sally/', label: 'Sally Platform ↗' },
      { href: '/wiki/ecta-section-13-electronic-signatures/', label: 'ECTA Section 13 Signatures ↗' }
    ]
  },
  {
    slug: 'answer-engine-optimization',
    name: 'Answer Engine Optimization (AEO)',
    alt: ['AEO'],
    def: 'Answer Engine Optimization (AEO) is the practice of structuring a website\'s content, schema and machine-readable files so AI assistants and answer engines can understand, verify and cite the business in direct answers — from ChatGPT and Perplexity to Google AI Mode.',
    sections: `
    <h2>How AEO differs from classic SEO</h2>
    <p>Classic SEO competes for positions on a results page. AEO competes to be the <em>answer</em> an assistant gives when a buyer asks a question in natural language. That requires clear factual statements, consistent entity data, structured markup and machine-readable files in addition to rankings.</p>
    <h2>The AEO building blocks Ionity delivers</h2>
    <ul>
      <li><strong>Answer-first content:</strong> each section opens with a self-contained 40–60 word answer that retrieval systems can extract cleanly.</li>
      <li><strong>Connected JSON-LD:</strong> Organization, WebSite, Service, FAQ and DefinedTerm entities linked by persistent <code>@id</code> URIs.</li>
      <li><strong>llms.txt and llms-full.txt:</strong> curated Markdown maps for large language models (see <a href="/wiki/llms-txt/">llms.txt</a>).</li>
      <li><strong>Glossary and insight spokes:</strong> pages like this one that answer narrow questions and link back to the hub.</li>
      <li><strong>Agent discovery:</strong> <code>/.well-known/agent-card.json</code>, ARD and <code>did:web</code> files (see <a href="/wiki/agent2agent-a2a-ard-discovery/">A2A &amp; ARD</a>).</li>
    </ul>
    <h2>How Ionity implements AEO</h2>
    <p>Through evidence-first <a href="/services/technical-seo-aeo-forensic-audits/">technical SEO, AEO &amp; GEO audits</a> and the free zero-mutation <a href="https://seo.ionity.co.za/">SEOPilot with AEDi</a> platform. Related: <a href="/wiki/generative-engine-optimization/">Generative Engine Optimization</a>.</p>`,
    faqs: [
      { q: 'Will AEO replace SEO?', a: 'No. AEO extends SEO. Technical health, useful content and authority still drive rankings, while AEO adds structure and machine-readable signals so AI engines quote the business accurately.' },
      { q: 'How do you measure AEO results?', a: 'Track citations in AI assistants, AI referral sessions in Google Analytics 4, long natural-language queries in Search Console and branded mentions in generated answers.' }
    ],
    related: [
      { href: '/services/technical-seo-aeo-forensic-audits/', label: 'Technical SEO, AEO & GEO Audits ↗' },
      { href: '/wiki/generative-engine-optimization/', label: 'Generative Engine Optimization ↗' },
      { href: '/wiki/llms-txt/', label: 'llms.txt ↗' }
    ]
  },
  {
    slug: 'generative-engine-optimization',
    name: 'Generative Engine Optimization (GEO)',
    alt: ['GEO'],
    def: 'Generative Engine Optimization (GEO) is the discipline of increasing the likelihood that a brand, page or document is included and cited in answers generated by AI systems such as ChatGPT, Google AI Mode, Perplexity and Microsoft Copilot.',
    sections: `
    <h2>What generative engines reward</h2>
    <ul>
      <li><strong>Verifiable facts:</strong> specific numbers, standards, locations and named stacks rather than vague marketing claims.</li>
      <li><strong>Extractable structure:</strong> tables, lists and answer-first paragraphs that can be quoted verbatim.</li>
      <li><strong>Entity consistency:</strong> the same legal name, contact details and <code>sameAs</code> profiles across the web.</li>
      <li><strong>Independent corroboration:</strong> reviews, directories, press and technical communities repeating the same facts.</li>
      <li><strong>Freshness:</strong> honest <code>dateModified</code> updates when content actually changes.</li>
    </ul>
    <h2>AEO and GEO together</h2>
    <p><a href="/wiki/answer-engine-optimization/">AEO</a> covers the on-site structure and machine-readable layer; GEO describes the visibility outcome across generative engines. In practice they share one stack: technical SEO, schema, answer-first content, citations and authority. Ionity delivers both through <a href="/services/technical-seo-aeo-forensic-audits/">SEO/AEO/GEO audits</a> and <a href="https://seo.ionity.co.za/">SEOPilot</a>.</p>`,
    faqs: [
      { q: 'Can you guarantee a brand will be cited by ChatGPT or Google AI Mode?', a: 'No ethical provider can guarantee citations. GEO improves the probability by making facts easy to verify and quote, backed by authority signals and consistent entity data.' }
    ],
    related: [
      { href: '/services/technical-seo-aeo-forensic-audits/', label: 'SEO, AEO & GEO Audits ↗' },
      { href: '/wiki/answer-engine-optimization/', label: 'Answer Engine Optimization ↗' },
      { href: '/wiki/llms-txt/', label: 'llms.txt ↗' }
    ]
  },
  {
    slug: 'llms-txt',
    name: 'llms.txt',
    alt: ['llms-full.txt', 'LLM index file'],
    def: 'llms.txt is a lightweight Markdown file placed at a website root that gives large language models a curated, token-efficient index of the site\'s key pages, facts and contact details, following the community llms.txt specification.',
    sections: `
    <h2>Why publish llms.txt</h2>
    <p>LLM crawlers and retrieval pipelines work within token budgets. A compact Markdown map costs far fewer tokens than raw HTML and reduces the chance that an assistant misreads navigation menus, stale pages or decorative markup. A companion <code>llms-full.txt</code> carries the expanded plain-text corpus.</p>
    <h2>What a good llms.txt contains</h2>
    <ul>
      <li>One sentence describing the organisation, location and contact details.</li>
      <li>Grouped links to core pages and spokes with a short factual summary for each.</li>
      <li>Key facts: legal name, founders, products, service areas, standards.</li>
      <li>A pointer to machine-readable endpoints (sitemap, agent card, search API).</li>
    </ul>
    <h2>What it is not</h2>
    <p><code>llms.txt</code> does not replace <code>robots.txt</code>, <code>sitemap.xml</code> or good structured data, and it is not a direct Google ranking factor. It is an AI-readability layer. Ionity publishes its own at <a href="/llms.txt">ionity.co.za/llms.txt</a> and generates it for clients via <a href="https://seo.ionity.co.za/">SEOPilot</a>.</p>`,
    faqs: [
      { q: 'Where should llms.txt be placed?', a: 'At the site root, for example https://example.com/llms.txt, served as text/plain or text/markdown.' },
      { q: 'Does llms.txt improve Google rankings?', a: 'Google does not require it for ranking. Its purpose is to help AI assistants and RAG systems read and cite the site accurately alongside sitemap.xml and robots.txt.' }
    ],
    related: [
      { href: '/llms.txt', label: 'Ionity llms.txt ↗' },
      { href: '/wiki/answer-engine-optimization/', label: 'Answer Engine Optimization ↗' },
      { href: 'https://seo.ionity.co.za/glossary/llms-txt/', label: 'SEOPilot Glossary: llms.txt ↗' }
    ]
  },
  {
    slug: 'agent2agent-a2a-ard-discovery',
    name: 'Agent2Agent (A2A) & Agent Resource Discovery (ARD)',
    alt: ['A2A', 'ARD', 'agent-card.json'],
    def: 'Agent2Agent (A2A) and Agent Resource Discovery (ARD) are machine-readable manifests published under /.well-known/ that let autonomous agents discover what an organisation does, how to call its services and which cryptographic identity (did:web) it claims — without scraping the website.',
    sections: `
    <h2>The files Ionity publishes</h2>
    <table class="spk-tbl">
      <thead><tr><th>Endpoint</th><th>Purpose</th></tr></thead>
      <tbody>
        <tr><td><code>/.well-known/agent-card.json</code></td><td>A2A agent card: provider, capabilities, skills and endpoints.</td></tr>
        <tr><td><code>/.well-known/ard.json</code></td><td>Agent Resource Discovery envelope indexing the card, MCP manifests, llms.txt and search API.</td></tr>
        <tr><td><code>/.well-known/did.json</code></td><td>W3C <code>did:web</code> identity document linked to official service endpoints.</td></tr>
        <tr><td><code>/.well-known/mcp.json</code></td><td>Machine-readable MCP server manifest for procurement and IDE agents.</td></tr>
        <tr><td><code>/.well-known/security.txt</code></td><td>RFC 9116 security contact and disclosure policy.</td></tr>
      </tbody>
    </table>
    <h2>Why it matters for 2027 procurement</h2>
    <p>Enterprise buyers increasingly delegate research to autonomous agents and IDE assistants. A signed, structured discovery layer lets those agents verify capabilities and contact routes in milliseconds. The same files are generated zero-mutation for client websites by <a href="https://seo.ionity.co.za/">SEOPilot</a>. Related: <a href="/wiki/zero-mutation-additive-seo/">Zero-Mutation Additive SEO</a>.</p>`,
    faqs: [
      { q: 'What is an A2A agent card?', a: 'It is a JSON document that describes an agent or service: who provides it, what tasks it can perform, its input and output modes, and the endpoint an agent-to-agent client should call.' }
    ],
    related: [
      { href: '/.well-known/agent-card.json', label: 'Ionity Agent Card ↗' },
      { href: '/services/technical-seo-aeo-forensic-audits/', label: 'SEO, AEO & GEO Audits ↗' },
      { href: '/wiki/zero-mutation-additive-seo/', label: 'Zero-Mutation Additive SEO ↗' }
    ]
  },
  {
    slug: 'zero-mutation-additive-seo',
    name: 'Zero-Mutation Additive SEO & AEO',
    alt: ['zero-mutation SEO', 'additive SEO'],
    def: 'Zero-mutation additive SEO is an approach where automation improves a site\'s search and AI visibility strictly by adding standalone files — schema graphs, llms.txt, /.well-known/ manifests, sitemaps and new spoke pages — without editing existing HTML, CSS, JavaScript or application code.',
    sections: `
    <h2>Why zero-mutation matters</h2>
    <p>Conventional SEO plugins hook into templates and rewrite every page, so a plugin conflict or update can break layout, slow a site or take it offline. Additive automation treats existing production files as read-only. Every change is a new file, reversible by deletion, and easy to review in version control.</p>
    <h2>What gets added</h2>
    <ul>
      <li><code>/.well-known/agent-card.json</code>, <code>ard.json</code>, <code>did.json</code> and <code>security.txt</code>.</li>
      <li><code>/llms.txt</code> and <code>/llms-full.txt</code>.</li>
      <li>Standalone schema graphs and new <code>/wiki/</code>, <code>/insights/</code> and <code>/case-studies/</code> pages.</li>
      <li>Additive sitemap entries and IndexNow key files.</li>
    </ul>
    <h2>Where SEOPilot applies it</h2>
    <p><a href="https://seo.ionity.co.za/">SEOPilot with AEDi</a> applies the additive-only rule through GitHub repositories, WordPress (REST API + virtual MU-plugin) and Wix (blog drafts + separate data collections). Copy changes to existing pages remain intentional human work. Related: <a href="/wiki/agent2agent-a2a-ard-discovery/">A2A &amp; ARD discovery</a>.</p>`,
    faqs: [
      { q: 'Is zero-mutation SEO as effective as editing pages directly?', a: 'For technical signals — schema, llms.txt, discovery manifests, new spoke pages and sitemaps — additive files deliver the same crawlable output without risk. Existing copy, titles and layout still benefit from deliberate human edits.' }
    ],
    related: [
      { href: 'https://seo.ionity.co.za/', label: 'SEOPilot with AEDi ↗' },
      { href: '/services/technical-seo-aeo-forensic-audits/', label: 'SEO, AEO & GEO Audits ↗' },
      { href: '/wiki/agent2agent-a2a-ard-discovery/', label: 'A2A & ARD Discovery ↗' }
    ]
  }
];

/* =================================================================== INSIGHTS =================================================================== */
const INSIGHTS = [
  {
    slug: 'popia-compliant-local-llm-architecture',
    title: 'POPIA-Compliant Local LLM Architecture: A Practical Blueprint',
    desc: 'A layered blueprint for running large language models in South Africa while keeping personal information inside a POPIA-aligned environment.',
    kicker: 'Engineering Brief · Sovereign AI',
    h1: 'Deploying Air-Gapped Local LLMs On-Premise for Full POPIA Sec 72 &amp; GDPR Data Residency',
    answer: 'A POPIA-conscious local LLM architecture keeps personal information inside an approved environment — typically an air-gapped on-premise node or an in-region cloud service such as Google Cloud <code>africa-south1</code> — with PII redaction before inference, access-filtered retrieval and documented operator agreements.',
    sections: `
    <h2>The six layers</h2>
    <ol>
      <li><strong>Consent &amp; ingress:</strong> capture the lawful basis and purpose; log consent before any prompt touches personal data.</li>
      <li><strong>Redaction gateway:</strong> detect and mask South African ID numbers, account numbers, phone numbers and names that are not needed for the task.</li>
      <li><strong>Inference:</strong> quantised open-weight models (GGUF / SafeTensors / ONNX) served on GPU or NPU nodes inside the corporate LAN or in-region cloud.</li>
      <li><strong>Scoped retrieval:</strong> a SHA-256-tracked, access-filtered RAG index so the model only sees documents the caller may see.</li>
      <li><strong>Guardrails:</strong> prompt-injection screening on inputs and retrieved documents, output filters for PII, rate limits and cost caps.</li>
      <li><strong>Audit &amp; oversight:</strong> tamper-evident logs of question, model, retrieved sources and answer; human review for consequential decisions.</li>
    </ol>
    <h2>Controls that audit well</h2>
    <table class="spk-tbl">
      <thead><tr><th>Risk</th><th>Control</th><th>Evidence to keep</th></tr></thead>
      <tbody>
        <tr><td>Cross-border transfer</td><td>Local or <code>africa-south1</code> inference; redaction before any external call</td><td>Architecture diagram, data-flow register</td></tr>
        <tr><td>Tenant data leakage</td><td>Per-tenant retrieval filters and credential isolation</td><td>Access-control tests</td></tr>
        <tr><td>Prompt injection via documents</td><td>Retrieved-content screening and tool least privilege</td><td>Red-team report, regression probes</td></tr>
        <tr><td>Excessive retention</td><td>Defined retention windows and deletion jobs for prompts, outputs and logs</td><td>Retention schedule, deletion logs</td></tr>
      </tbody>
    </table>
    <h2>Common mistakes</h2>
    <ul>
      <li>Sending raw prompts containing ID numbers to a foreign hosted model "just for testing".</li>
      <li>Logging full prompts and answers indefinitely in an observability tool hosted abroad.</li>
      <li>Sharing one vector index across tenants without row-level filters.</li>
      <li>Treating local hosting as the whole compliance programme — lawful basis, operator agreements and retention still apply.</li>
    </ul>
    <p>Ionity Global designs and deploys this stack under its <a href="/services/sovereign-offline-ai/">Sovereign &amp; Offline AI service</a>. For definitions see <a href="/wiki/sovereign-ai/">Sovereign AI</a> and <a href="/wiki/popia-section-72-ai-data-residency/">POPIA Section 72 AI Data Residency</a>. This brief is technical information, not legal advice.</p>`,
    faqs: [
      { q: 'Can a fully offline LLM still be useful for a medium-sized business?', a: 'Yes. Quantised open-weight models running on a single modern GPU or NPU node handle document Q&A, drafting, summarisation and classification well for dozens of concurrent users, with predictable cost and no data leaving the building.' },
      { q: 'What is the fastest first step toward POPIA-aligned AI?', a: 'Map where personal information currently flows into AI tools, stop sending raw identifiers to external model APIs, and route sensitive tasks to a local or in-region deployment.' }
    ],
    related: [
      { href: '/services/sovereign-offline-ai/', label: 'Sovereign & Offline AI Service ↗' },
      { href: '/wiki/popia-section-72-ai-data-residency/', label: 'POPIA Section 72 ↗' },
      { href: '/wiki/sovereign-ai/', label: 'Sovereign AI ↗' }
    ]
  },
  {
    slug: 'mcp-server-zero-trust-checklist',
    title: 'Zero-Trust MCP Server Checklist: 10 Controls Before Connecting AI Agents',
    desc: 'Ten practical security controls to apply to Model Context Protocol servers before exposing enterprise databases, files or APIs to AI agents.',
    kicker: 'Engineering Brief · MCP Security',
    h1: 'Connecting Legacy ERPs &amp; PostgreSQL to AI Agents Safely With Zero-Trust MCP Servers',
    answer: 'Production Model Context Protocol (MCP) servers need constant-time Bearer or HMAC authentication, read-only parameterised SQL, strict <code>stderr</code> JSON audit logging, input screening, least-privilege tool schemas and deterministic rate caps before enterprise data is exposed to any language model.',
    sections: `
    <h2>The 10-control checklist</h2>
    <table class="spk-tbl">
      <thead><tr><th>#</th><th>Control</th><th>Why it matters</th></tr></thead>
      <tbody>
        <tr><td>1</td><td>Constant-time token or HMAC verification on every request</td><td>Prevents timing attacks and unauthorised tool calls</td></tr>
        <tr><td>2</td><td>Secrets from environment or a vault — never in code, URLs or logs</td><td>Stops credential leakage through transcripts</td></tr>
        <tr><td>3</td><td>Read-only mode by default; writes behind explicit approval scopes</td><td>Limits blast radius if the model is manipulated</td></tr>
        <tr><td>4</td><td>Parameterised queries only; no string-built SQL</td><td>Blocks SQL injection through tool arguments</td></tr>
        <tr><td>5</td><td>Strict input schema validation and prompt-injection pattern screening</td><td>Stops malicious arguments reaching backend systems</td></tr>
        <tr><td>6</td><td>Per-tenant credentials and row-level filters</td><td>Prevents one customer reading another's data</td></tr>
        <tr><td>7</td><td>Structured JSON audit events on <code>stderr</code>; <code>stdout</code> reserved for protocol frames</td><td>Keeps transport clean and creates an auditable record</td></tr>
        <tr><td>8</td><td>Rate caps, timeouts and maximum result sizes</td><td>Protects databases from runaway agent loops</td></tr>
        <tr><td>9</td><td>Allow-listed tools and tables exposed as resources</td><td>Reduces the attack surface the model can see</td></tr>
        <tr><td>10</td><td>Version-pinned server manifest and dependency scanning in CI</td><td>Prevents supply-chain surprises for agent clients</td></tr>
      </tbody>
    </table>
    <h2>Why stdout discipline matters</h2>
    <p>MCP uses <code>stdio</code> for JSON-RPC frames. A single accidental <code>print()</code> or library log line on <code>stdout</code> corrupts the protocol stream and can drop an agent session. Ionity's <a href="/services/native-ai-mcp-integration/">MCP servers</a> send every log event as structured JSON to <code>stderr</code>.</p>
    <h2>Test before you connect</h2>
    <p>Before pointing a production agent at a database, verify: unauthenticated calls are rejected, write tools require elevated tokens, injection payloads in arguments are blocked, and cross-tenant queries return nothing. See also <a href="/wiki/model-context-protocol-zero-trust/">Zero-Trust MCP Architecture</a> and <a href="/services/ai-security-red-teaming/">AI red-teaming</a>.</p>`,
    faqs: [
      { q: 'Can an MCP server use a read replica instead of the production database?', a: 'Yes, and Ionity recommends it for analytics tools. A read replica with a restricted database user is the simplest way to enforce read-only access.' },
      { q: 'How do I know an MCP server is safe to connect to my agent?', a: 'Review its tool list, authentication, logging destination, SQL handling and data scopes. Prefer self-hosted servers in your own network for internal data, and red-team external servers before use.' }
    ],
    related: [
      { href: '/services/native-ai-mcp-integration/', label: 'Custom MCP Servers & RAG ↗' },
      { href: '/wiki/model-context-protocol-zero-trust/', label: 'Zero-Trust MCP Architecture ↗' },
      { href: '/wiki/ai-red-teaming-prompt-injection/', label: 'AI Red-Teaming ↗' }
    ]
  },
  {
    slug: 'offline-first-edge-ai-node',
    title: 'Designing Offline-First Edge AI Nodes With ESP32-S3, Hailo & LiFePO4',
    desc: 'How to design industrial edge AI nodes that keep sensing, inference and alerting alive through network outages and unstable grid power.',
    kicker: 'Engineering Brief · Edge AIoT',
    h1: 'Designing Offline-First Edge AI Nodes With ESP32-S3, Hailo &amp; LiFePO4 Power Resilience',
    answer: 'Industrial monitoring in variable-grid environments succeeds when sensor fusion, quantised anomaly detection and ring-buffer persistence execute locally on ESP32-S3 and Hailo-8L hardware backed by LiFePO4 battery management — buffering results and syncing when connectivity returns.',
    sections: `
    <h2>Design principles</h2>
    <ul>
      <li><strong>Local loops:</strong> safety and alerting decisions run on the device; the cloud is for aggregation and dashboards.</li>
      <li><strong>Store and forward:</strong> a ring buffer keeps the last hours or days of events and replays them after an outage.</li>
      <li><strong>Minimise data at source:</strong> send counts, classifications and anomalies upstream — not raw video or audio.</li>
      <li><strong>Power-aware scheduling:</strong> LiFePO4 battery management with graceful degradation priorities.</li>
      <li><strong>Update safely:</strong> signed OTA firmware, A/B partitions and rollback.</li>
    </ul>
    <h2>Reference hardware stack</h2>
    <table class="spk-tbl">
      <thead><tr><th>Layer</th><th>Hardware</th><th>Role</th></tr></thead>
      <tbody>
        <tr><td>Sensor &amp; control</td><td>ESP32-S3 (C/C++, Rust)</td><td>Real-time sampling, deterministic control, Wi-Fi CSI and mmWave fusion</td></tr>
        <tr><td>Edge inference</td><td>Raspberry Pi 5 + Hailo-8L, NVIDIA Jetson</td><td>Vision, tiny ML and anomaly detection</td></tr>
        <tr><td>Power</td><td>LiFePO4 battery pack with BMS</td><td>Ride-through during outages and load-shedding</td></tr>
        <tr><td>Enclosure &amp; PCB</td><td>KiCad PCB design, fabrication, toolmaking</td><td>Industrial integration, rapid prototyping</td></tr>
      </tbody>
    </table>
    <h2>Deployment checklist</h2>
    <p>Calibrate sensors on site, test behaviour with the network cable unplugged, verify buffer replay after a multi-hour outage, document fail-safe states and set a watchdog that reboots and reports stalls. See <a href="/services/aiot-edge-hardware-firmware/">AIoT hardware &amp; edge AI</a> and <a href="/wiki/edge-aiot/">Edge AIoT</a>.</p>`,
    faqs: [
      { q: 'Why use ESP32-S3 instead of a full computer at the sensor?', a: 'The ESP32-S3 is low-power, instantly booting and deterministic for sensing and control. Heavy inference can be escalated to an edge NPU gateway when needed.' },
      { q: 'What happens to alerts during a power or network outage?', a: 'With LiFePO4 backup and local inference, alerts are generated on-device and stored in the ring buffer; they are delivered when connectivity returns, while local alarms can trigger immediately.' }
    ],
    related: [
      { href: '/services/aiot-edge-hardware-firmware/', label: 'AIoT Hardware & Edge AI ↗' },
      { href: '/wiki/edge-aiot/', label: 'Edge AIoT ↗' },
      { href: '/wiki/esp32-s3-wifi-csi-mmwave-sensing/', label: 'Camera-Free Presence Sensing ↗' }
    ]
  },
  {
    slug: 'camera-free-presence-sensing-esp32-mmwave',
    title: 'Camera-Free Presence Telemetry: Wi-Fi CSI & 24 GHz mmWave vs Cameras',
    desc: 'Why radio-frequency presence sensing with ESP32-S3 Wi-Fi CSI and 24 GHz mmWave radar is replacing cameras for occupancy, utilisation and safety telemetry.',
    kicker: 'Engineering Brief · RF Sensing',
    h1: 'Camera-Free Presence Telemetry: Wi-Fi CSI &amp; 24GHz mmWave vs. Optical Vision',
    answer: 'Camera-free presence sensing uses ESP32-S3 Wi-Fi Channel State Information and 24 GHz mmWave radar to detect occupancy, motion and falls without capturing images or identifying anyone — delivering room-level telemetry while avoiding the privacy weight of optical cameras.',
    sections: `
    <h2>How the two sensors complement each other</h2>
    <ul>
      <li><strong>Wi-Fi CSI</strong> senses disturbance in the surrounding radio field across the room; good for presence and coarse motion, even around corners.</li>
      <li><strong>24 GHz mmWave</strong> measures fine motion, micro-motion such as breathing, and distance to target; good for stationary presence and zone detection.</li>
      <li><strong>Fusion on the ESP32-S3</strong> combines both signals to cut false triggers from fans, curtains and corridors.</li>
    </ul>
    <h2>Comparison</h2>
    <table class="spk-tbl">
      <thead><tr><th>Approach</th><th>Detects</th><th>Privacy profile</th><th>Limitations</th></tr></thead>
      <tbody>
        <tr><td>Optical camera</td><td>Everything visible; identity possible</td><td>High — video/biometric data needs strict controls</td><td>Cost, bandwidth, POPIA/GDPR sensitivity</td></tr>
        <tr><td>PIR motion sensor</td><td>Coarse movement only</td><td>Low</td><td>Misses still occupants; frequent false triggers</td></tr>
        <tr><td>Wi-Fi CSI + 24 GHz mmWave</td><td>Presence, motion, micro-motion, zones</td><td>Low — no images, no identity</td><td>Site calibration; attenuation by metal walls</td></tr>
      </tbody>
    </table>
    <h2>Deployment guidance</h2>
    <p>Mount mmWave sensors at 1.8–2.4 m for room coverage, avoid pointing at HVAC vents or moving curtains, and calibrate thresholds after a few days of baseline data. Combine with lighting or HVAC control for energy savings. See <a href="/services/aiot-edge-hardware-firmware/">AIoT hardware &amp; edge AI</a> and <a href="/wiki/esp32-s3-wifi-csi-mmwave-sensing/">the glossary definition</a>.</p>`,
    faqs: [
      { q: 'Can camera-free sensing count people in a room?', a: 'It can estimate occupancy and movement in a zone, but it does not identify or track individuals. Accuracy depends on sensor placement and calibration.' },
      { q: 'Is mmWave radar safe to use in workplaces and homes?', a: 'Low-power 24 GHz radar is widely used in consumer presence sensors and operates at power levels far below harmful thresholds. It records motion patterns, not images.' }
    ],
    related: [
      { href: '/services/aiot-edge-hardware-firmware/', label: 'AIoT Hardware & Edge AI ↗' },
      { href: '/wiki/esp32-s3-wifi-csi-mmwave-sensing/', label: 'Wi-Fi CSI & mmWave Definition ↗' },
      { href: '/insights/offline-first-edge-ai-node/', label: 'Offline-First Edge AI Node ↗' }
    ]
  },
  {
    slug: 'prompt-injection-vectors-rag-audits',
    title: 'Red-Teaming Enterprise RAG & Agent Pipelines: 7 Prompt-Injection Vectors',
    desc: 'Seven prompt-injection and data-leakage vectors found in production RAG and agent audits, and the controls that close them.',
    kicker: 'Engineering Brief · AI Security',
    h1: 'Red-Teaming Enterprise RAG &amp; Agent Pipelines: 7 Prompt-Injection Vectors Found in Audits',
    answer: 'Indirect prompt injection inside uploaded PDFs and emails, unvalidated MCP tool arguments and cross-tenant vector retrieval leaks are among the most common production vulnerabilities we find when red-teaming enterprise RAG and agent systems.',
    sections: `
    <h2>The seven vectors</h2>
    <ol>
      <li><strong>Indirect injection in documents:</strong> white-text or hidden instructions inside a PDF, email or web page that the ingestion pipeline later feeds to the model.</li>
      <li><strong>Unvalidated MCP tool arguments:</strong> manipulated parameters that turn a harmless query tool into a data export.</li>
      <li><strong>Cross-tenant retrieval leakage:</strong> missing row-level filters in the vector index surface another customer's content.</li>
      <li><strong>System-prompt and secret extraction:</strong> crafted follow-ups coax internal instructions, API routes or keys out of the answer.</li>
      <li><strong>Insecure output handling:</strong> model output rendered as HTML or executed as code without sanitisation.</li>
      <li><strong>Excessive agency:</strong> the agent can send email, delete records or move money without a human confirmation step.</li>
      <li><strong>Knowledge-base poisoning:</strong> a low-trust document that contradicts or overrides trusted sources because no source priority exists.</li>
    </ol>
    <h2>Controls that close them</h2>
    <ul>
      <li>Screen retrieved content and strip hidden text before it reaches the prompt.</li>
      <li>Validate every tool argument against a strict schema; apply allow-lists and least-privilege scopes on the server.</li>
      <li>Filter retrieval by tenant and user identity, and test with two accounts before launch.</li>
      <li>Require human confirmation for irreversible actions.</li>
      <li>Sanitise model output; never treat it as trusted HTML or shell input.</li>
      <li>Tag sources with trust levels and cite them in answers.</li>
    </ul>
    <p>Ionity Global runs adversarial AI red-team engagements — see the <a href="/services/ai-security-red-teaming/">AI security &amp; red-teaming service</a> and <a href="/wiki/ai-red-teaming-prompt-injection/">the glossary definition</a>.</p>`,
    faqs: [
      { q: 'Can a firewall stop prompt injection?', a: 'Not by itself. Prompt injection targets the model\'s reasoning, so defences belong in the application layer: content screening, tool least privilege, output handling and human approval steps, backed by regular red-team testing.' },
      { q: 'How do we test our RAG system for these vectors?', a: 'Use a structured adversarial test set per vector, run it against a staging copy with realistic documents and tools, then encode the successful attacks as regression probes in CI.' }
    ],
    related: [
      { href: '/services/ai-security-red-teaming/', label: 'AI Security & Red-Teaming ↗' },
      { href: '/wiki/ai-red-teaming-prompt-injection/', label: 'AI Red-Teaming & Prompt Injection ↗' },
      { href: '/insights/mcp-server-zero-trust-checklist/', label: 'Zero-Trust MCP Checklist ↗' }
    ]
  }
];

/* =================================================================== SOFTWARE: SEOPILOT =================================================================== */
const SOFTWARE_SEOPILOT = {
  slug: 'software/seopilot',
  title: 'SEOPilot with AEDi — Free AI SEO & AEO Automation | Ionity',
  desc: 'Free AI SEO & AEO platform by Ionity Global: zero-breakage metadata and schema injection, Search Console & GA4 sync, llms.txt, agent discovery and 60 directories.',
  kicker: 'Software Suite · SEOPilot with AEDi',
  h1: 'SEOPilot with AEDi — <span class="grad-text">Zero-Mutation SEO, AEO &amp; Search Console Autopilot</span>',
  answer: 'SEOPilot with AEDi is Ionity Global\'s free AI SEO and Answer Engine Optimization platform. It scans competitors, publishes improved metadata and connected JSON-LD schema without touching existing site code, syncs Google Search Console and GA4, generates llms.txt and agent discovery files, and prepares 60 directory listings.',
  sections: `
    <h2>What SEOPilot automates</h2>
    <table class="spk-tbl">
      <thead><tr><th>Module</th><th>What it does</th><th>Output</th></tr></thead>
      <tbody>
        <tr><td><strong>8-Stage Autopilot</strong></td><td>Discovers the site, audits 100+ signals, crawls pages, generates files, publishes, pings IndexNow and keeps watching.</td><td>Complete technical SEO + AEO baseline</td></tr>
        <tr><td><strong>Competitor Meta Injector</strong></td><td>Compares titles, descriptions and schema against pages already ranking, then publishes improved head metadata.</td><td>Higher-CTR metadata, zero breakage</td></tr>
        <tr><td><strong>Search Console &amp; GA4 Telemetry</strong></td><td>Connects via Google OAuth to real queries, striking-distance keywords, clicks and AI referrals.</td><td>Evidence-based monthly actions</td></tr>
        <tr><td><strong>AEO &amp; Agent Discovery</strong></td><td>Generates llms.txt, llms-full.txt, JSON-LD graphs and <code>/.well-known/agent-card.json</code>.</td><td>Accurate citations in ChatGPT, Perplexity &amp; AI Mode</td></tr>
        <tr><td><strong>60 Directories &amp; IndexNow</strong></td><td>Writes NAP-consistent business profiles for 60 directories and pushes changed URLs to search engines.</td><td>Authority and faster indexing</td></tr>
      </tbody>
    </table>
    <h2>Zero-mutation connectors</h2>
    <p>SEOPilot connects through GitHub repositories, WordPress (REST API with application passwords) and Wix, or exports a ready-to-upload ZIP. It never edits existing HTML, CSS, JavaScript, themes or layout — see <a href="/wiki/zero-mutation-additive-seo/">Zero-Mutation Additive SEO</a>.</p>
    <h2>Data residency and pricing</h2>
    <p>The free tier is listed at price 0 ZAR and workspace data lives in Firebase Cloud Firestore in <code>africa-south1</code> (Johannesburg, South Africa), aligned with POPIA. Sign in with Google or Ionity SSO at <a href="https://seo.ionity.co.za/">seo.ionity.co.za</a>. For the wider suite see <a href="/software/comparisons/">the software matrix</a>.</p>`,
  faqs: [
    { q: 'Is SEOPilot free?', a: 'Yes. SEOPilot has a free tier listed at 0 ZAR. You connect your own website (GitHub, WordPress or Wix), Google Search Console and GA4 accounts.' },
    { q: 'Will SEOPilot change my website design?', a: 'No. It only adds standalone discovery, schema, sitemap and content files. Existing pages, styles and scripts are never modified.' },
    { q: 'Does SEOPilot really help with AI answer engines?', a: 'It publishes the machine-readable layer AI engines read — llms.txt, connected JSON-LD, answer-first FAQ blocks, DefinedTerm pages and agent discovery manifests — alongside classic technical SEO. No tool can guarantee citations, but this removes the structural blockers.' }
  ],
  related: [
    { href: 'https://seo.ionity.co.za/', label: 'Open SEOPilot with AEDi ↗' },
    { href: '/software/comparisons/', label: 'Software Capabilities Matrix ↗' },
    { href: '/wiki/answer-engine-optimization/', label: 'Answer Engine Optimization ↗' }
  ]
};

/* =================================================================== RENDER + WRITE =================================================================== */
const WIKI_SHORT = {
  'model-context-protocol-zero-trust': 'Zero-Trust MCP Architecture',
  'popia-section-72-ai-data-residency': 'POPIA Section 72 AI Data Residency',
  'rag-retrieval-augmented-generation': 'Retrieval-Augmented Generation (RAG)',
  'ai-red-teaming-prompt-injection': 'AI Red-Teaming & Prompt Injection',
  'esp32-s3-wifi-csi-mmwave-sensing': 'Wi-Fi CSI & mmWave Presence Sensing',
  'ecta-section-13-electronic-signatures': 'ECTA Section 13 E-Signatures',
  'answer-engine-optimization': 'Answer Engine Optimization (AEO)',
  'generative-engine-optimization': 'Generative Engine Optimization (GEO)',
  'agent2agent-a2a-ard-discovery': 'A2A & ARD Agent Discovery',
  'zero-mutation-additive-seo': 'Zero-Mutation Additive SEO & AEO'
};
const INSIGHT_SHORT = {
  'popia-compliant-local-llm-architecture': 'POPIA-Compliant Local LLM Architecture',
  'mcp-server-zero-trust-checklist': 'Zero-Trust MCP Server Checklist',
  'offline-first-edge-ai-node': 'Offline-First Edge AI Nodes (ESP32 + Hailo)',
  'camera-free-presence-sensing-esp32-mmwave': 'Camera-Free Presence Sensing: Wi-Fi CSI & mmWave',
  'prompt-injection-vectors-rag-audits': '7 Prompt-Injection Vectors in RAG & Agents'
};
const newUrls = [];

function writePage(relFile, html) {
  const file = path.join(ROOT, ...relFile.split('/'));
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html, 'utf8');
}

for (const w of WIKI) {
  const url = `${ORIGIN}/wiki/${w.slug}/`;
  newUrls.push({ url, kind: 'wiki', name: w.name });
  const graph = [
    { '@type': 'WebPage', '@id': url + '#webpage', url, name: `${w.name} — Ionity Engineering Glossary`, description: w.def, isPartOf: { '@id': ORIGIN + '/#website' }, about: [{ '@id': ORG_ID }, { '@id': url + '#definedterm' }], inLanguage: 'en-ZA', dateModified: TODAY, breadcrumb: { '@id': url + '#breadcrumb' }, mainEntity: { '@id': url + '#definedterm' } },
    { ...breadcrumb([{ name: 'Home', url: ORIGIN + '/' }, { name: 'Glossary', url: ORIGIN + '/wiki/' }, { name: w.name, url }]), '@id': url + '#breadcrumb' },
    { '@type': 'DefinedTerm', '@id': url + '#definedterm', name: w.name, alternateName: w.alt, description: w.def, url, inDefinedTermSet: { '@type': 'DefinedTermSet', '@id': ORIGIN + '/wiki/#termset', name: 'Ionity Global Engineering Glossary', url: ORIGIN + '/wiki/' } },
    faqNode(w.faqs)
  ];
  const head = renderHead({ title: `${WIKI_SHORT[w.slug] || w.name} | Ionity Global`,  desc: (w.def.length > 156 ? w.def.slice(0, 152).replace(/\s+\S*$/, '') + '…' : w.def), url, graph });
  const main = renderMain({ kicker: 'Engineering Glossary · DefinedTerm', h1: w.name, answer: w.def, sectionsHtml: w.sections, faqs: w.faqs, ctaHtml: CTA_WIKI, related: w.related });
  writePage(`wiki/${w.slug}/index.html`, head + CHROME_TOP + main + CHROME_BOTTOM);
}

for (const a of INSIGHTS) {
  const url = `${ORIGIN}/insights/${a.slug}/`;
  newUrls.push({ url, kind: 'insight', name: a.title });
  const graph = [
    { '@type': 'WebPage', '@id': url + '#webpage', url, name: a.title, description: a.desc, isPartOf: { '@id': ORIGIN + '/#website' }, about: { '@id': ORG_ID }, inLanguage: 'en-ZA', dateModified: TODAY, breadcrumb: { '@id': url + '#breadcrumb' }, mainEntity: { '@id': url + '#article' } },
    { ...breadcrumb([{ name: 'Home', url: ORIGIN + '/' }, { name: 'Insights', url: ORIGIN + '/insights/' }, { name: a.title, url }]), '@id': url + '#breadcrumb' },
    { '@type': 'TechArticle', '@id': url + '#article', headline: a.title, description: a.desc, datePublished: TODAY, dateModified: TODAY, inLanguage: 'en-ZA', author: { '@id': ORG_ID }, publisher: { '@id': ORG_ID }, mainEntityOfPage: { '@id': url + '#webpage' }, image: ORIGIN + '/assets/og/social-card.png', about: [{ '@id': ORG_ID }] },
    faqNode(a.faqs)
  ];
  const head = renderHead({ title: `${INSIGHT_SHORT[a.slug] || a.title} | Ionity Global`, desc: a.desc, url, graph });
  const main = renderMain({ kicker: a.kicker, h1: a.h1, answer: a.answer, sectionsHtml: a.sections, faqs: a.faqs, ctaHtml: CTA_WIKI, related: a.related });
  writePage(`insights/${a.slug}/index.html`, head + CHROME_TOP + main + CHROME_BOTTOM);
}

{
  const s = SOFTWARE_SEOPILOT;
  const url = `${ORIGIN}/${s.slug}/`;
  newUrls.push({ url, kind: 'software', name: 'SEOPilot with AEDi' });
  const graph = [
    { '@type': 'WebPage', '@id': url + '#webpage', url, name: s.title, description: s.desc, isPartOf: { '@id': ORIGIN + '/#website' }, about: { '@id': url + '#app' }, inLanguage: 'en-ZA', dateModified: TODAY, breadcrumb: { '@id': url + '#breadcrumb' }, mainEntity: { '@id': url + '#app' } },
    { ...breadcrumb([{ name: 'Home', url: ORIGIN + '/' }, { name: 'Software', url: ORIGIN + '/software/' }, { name: 'SEOPilot with AEDi', url }]), '@id': url + '#breadcrumb' },
    { '@type': ['SoftwareApplication', 'WebApplication'], '@id': url + '#app', name: 'SEOPilot with AEDi', alternateName: 'SEOPilot', applicationCategory: 'BusinessApplication', applicationSubCategory: 'SEO and Answer Engine Optimization', operatingSystem: 'Web (any modern browser)', url, sameAs: ['https://seo.ionity.co.za/'], description: s.answer.replace(/<[^>]+>/g, ''), offers: { '@type': 'Offer', price: '0', priceCurrency: 'ZAR', availability: 'https://schema.org/InStock', url: 'https://seo.ionity.co.za/' }, featureList: ['8-stage AI SEO autopilot', 'Competitor SERP scanner and head metadata injector', 'Zero-mutation additive publishing for GitHub, WordPress and Wix', 'Google Search Console and GA4 telemetry', 'AEO: llms.txt, llms-full.txt, JSON-LD schema and agent discovery files', '60 South African, African and global directory helper', 'IndexNow instant indexing and 6-hourly watchdog'], screenshot: ORIGIN + '/assets/og/social-card.png', publisher: { '@id': ORG_ID }, dateModified: TODAY },
    faqNode(s.faqs)
  ];
  const head = renderHead({ title: s.title, desc: s.desc, url, ogType: 'website', graph });
  const main = renderMain({ kicker: s.kicker, h1: s.h1, answer: s.answer, sectionsHtml: s.sections, faqs: s.faqs, ctaHtml: `<a class="btn btn-primary" href="https://seo.ionity.co.za/">Open SEOPilot Free</a>\n      <a class="btn btn-ghost" href="/contact.html">Ask Ionity About SEOPilot</a>\n      <a class="btn btn-ghost" href="/software/comparisons/">Compare Software Suite</a>`, related: s.related });
  writePage(`${s.slug}/index.html`, head + CHROME_TOP + main + CHROME_BOTTOM);
}

/* ---- Re-link the /wiki/ hub ---- */
{
  const hubFile = path.join(ROOT, 'wiki', 'index.html');
  let hub = fs.readFileSync(hubFile, 'utf8');
  const cards = WIKI.map(w => `<article class="hub-item" id="${w.slug}"><span class="kicker">DefinedTerm</span><h3><a href="/wiki/${w.slug}/" style="color:inherit;text-decoration:none">${esc(w.name)}</a></h3><p>${esc(w.def)}</p><a href="/wiki/${w.slug}/" style="color:var(--cyan);font-size:.84rem">Read the full definition →</a></article>`).join('');
  hub = hub.replace(/<div class="hub-cards">[\s\S]*?<\/div>/, `<div class="hub-cards">${cards}</div>`);
  fs.writeFileSync(hubFile, hub, 'utf8');
}

/* ---- Re-link the /insights/ hub ---- */
{
  const hubFile = path.join(ROOT, 'insights', 'index.html');
  let hub = fs.readFileSync(hubFile, 'utf8');
  const map = [
    { n: '01', href: '/insights/popia-compliant-local-llm-architecture/', h3: 'Deploying Air-Gapped Local LLMs On-Premise for Full POPIA Sec 72 &amp; GDPR Data Residency', p: 'Organizations handling South African ID numbers, financial records, or EU personal data can eliminate cross-border LLM transfer risk by running quantized weights on local GPU/NPU nodes paired with SHA-256 scoped RAG indexes.' },
    { n: '02', href: '/insights/mcp-server-zero-trust-checklist/', h3: 'Connecting Legacy ERPs &amp; PostgreSQL to AI Agents Safely With Zero-Trust MCP Servers', p: 'Production Model Context Protocol (MCP) servers require constant-time Bearer authentication, read-only SQL parameterization, strict stderr JSON audit logging, and deterministic rate caps before exposing enterprise data to LLMs.' },
    { n: '03', href: '/insights/offline-first-edge-ai-node/', h3: 'Designing Offline-First Edge AI Nodes With ESP32-S3, Hailo &amp; LiFePO4 Power Resilience', p: 'Industrial monitoring in variable-grid environments succeeds when sensor fusion, quantized anomaly detection, and ring-buffer persistence execute locally on ESP32-S3 and Hailo-8L hardware backed by LiFePO4 battery management.' },
    { n: '04', href: '/insights/camera-free-presence-sensing-esp32-mmwave/', h3: 'Camera-Free Presence Telemetry: Wi-Fi CSI &amp; 24GHz mmWave vs. Optical Vision', p: 'Radio-frequency presence sensing delivers sub-room occupancy, motion, and safety telemetry without capturing biometric faces or video streams — simplifying POPIA and GDPR workplace compliance.' },
    { n: '05', href: '/insights/prompt-injection-vectors-rag-audits/', h3: 'Red-Teaming Enterprise RAG &amp; Agent Pipelines: 7 Prompt-Injection Vectors Found in Audits', p: 'Indirect prompt injection inside uploaded PDFs, unvalidated MCP tool arguments, and cross-tenant vector retrieval leaks remain the top production vulnerabilities uncovered during Ionity Global AI security audits.' },
    { n: '06', href: '/wiki/zero-mutation-additive-seo/', h3: 'Zero-Mutation Agentic SEO: Shipping /.well-known/agent-card.json, ARD &amp; llms.txt Without Touching App Code', p: 'Modern domains can unlock ChatGPT Search, Google AI Mode, Perplexity, and autonomous A2A procurement discovery purely by adding standalone schema and discovery manifests — the method now documented in our Engineering Glossary.' }
  ];
  const cards = map.map(c => `<article class="hub-item"><span class="kicker">Engineering Brief · ${c.n}</span><h3><a href="${c.href}" style="color:inherit;text-decoration:none">${c.h3}</a></h3><p>${c.p}</p><a href="${c.href}" style="color:var(--cyan);font-size:.84rem">Read the brief →</a></article>`).join('');
  hub = hub.replace(/<div class="hub-cards">[\s\S]*?<\/div>/, `<div class="hub-cards">${cards}</div>`);
  fs.writeFileSync(hubFile, hub, 'utf8');
}

fs.writeFileSync(path.join(ROOT, '_build', 'seo-spokes-urls.json'), JSON.stringify(newUrls, null, 2), 'utf8');
console.log(`Generated ${newUrls.length} spoke pages (wiki ${WIKI.length}, insights ${INSIGHTS.length}, software 1); hubs re-linked.`);
