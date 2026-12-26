#!/usr/bin/env node
/**
 * Ionity Global - Global growth batch (Dec 2026).
 * Generates 20 new global pages: 6 x 3D scanning markets, 4 x 3D scanning industries,
 * 4 x AI automation city pages (Dubai, London, Sydney, Toronto) and 6 x 2027 buyer guides.
 * Adds them to sitemap.xml and llms.txt, adds insights to the /insights/ hub and appends a
 * "Global delivery" link block to the homepage and the 3D scanning page.
 * Run from the site root: node _build/seo-global-pages.mjs
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const ORIGIN = 'https://ionity.co.za';
const TODAY = '2026-12-24';
const ORG_ID = ORIGIN + '/#organization';
const SEO = 'https://seo.ionity.co.za';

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

function head(title, desc, canonical, graph, ogType = 'article') {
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
<link rel="stylesheet" href="/assets/css/ionity.css?v=204">
<script type="application/ld+json">${jsonld({ '@context': 'https://schema.org', '@graph': graph })}</script>
${STYLE}
</head>
`;
}

const CTA = (service = '') => `<a class="btn btn-primary" href="/contact.html${service ? '?service=' + service : ''}">Discuss This With Ionity</a>
      <a class="btn btn-ghost" href="https://wa.me/27646999877" target="_blank" rel="noopener" style="border-color:rgba(37,211,102,.5);color:#25d366">WhatsApp +27 64 699 9877</a>
      <a class="btn btn-ghost" href="${SEO}/tools/aeo-score-checker/">Free AEO Score Checker</a>`;

function bodyHtml({ kicker, h1, answer, sections, faqs, related, service = '', faqTitle = 'Frequently Asked Buyer Questions' }) {
  const faqsHtml = faqs.map(f => `<article class="card" style="margin-bottom:.9rem"><h3 style="font-size:1.02rem;margin:0 0 .4rem">${esc(f.q)}</h3><p style="margin:0;opacity:.88">${esc(f.a)}</p></article>`).join('');
  const tags = related.map(r => `<a class="tag" href="${r.href}">${esc(r.label)}</a>`).join('');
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
  const dir = path.join(ROOT, ...rel.split('/')); fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html, 'utf8');
  newPages.push({ rel, url: `${ORIGIN}/${rel}/` });
}
const webPageNode = (url, name, desc) => ({ '@type': 'WebPage', '@id': url + '#webpage', url, name, description: desc, isPartOf: { '@id': ORIGIN + '/#website' }, about: { '@id': ORG_ID }, inLanguage: 'en-ZA', dateModified: TODAY });
const crumbs = (items) => ({ '@type': 'BreadcrumbList', '@id': items[items.length - 1].url + '#breadcrumb', itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: it.url })) });
const serviceNode = (url, name, desc, areaServed = ['South Africa', 'Worldwide']) => ({ '@type': 'Service', '@id': url + '#service', name, description: desc, provider: { '@id': ORG_ID }, areaServed, serviceType: name, url });

const fmtTable = `<table class="spk-tbl"><thead><tr><th>Deliverable</th><th>Standard formats</th><th>Typical use</th></tr></thead><tbody>
<tr><td><strong>Parametric solid CAD</strong></td><td>STEP, IGES, X_T, SLDPRT, F3D</td><td>Reverse engineering, CNC machining, toolmaking, mould repair, legacy spares</td></tr>
<tr><td><strong>Registered point clouds</strong></td><td>E57, RCP / RCS, LAS / LAZ, XYZ</td><td>Factory layouts, plant engineering, clash detection, large-site archives</td></tr>
<tr><td><strong>BIM &amp; as-built models</strong></td><td>RVT, IFC, DWG, DXF, PDF</td><td>Commercial renovations, tenant fit-outs, GLA certification, AEC coordination</td></tr>
<tr><td><strong>Meshes &amp; scans for 3D printing</strong></td><td>STL, 3MF, OBJ, PLY, FBX</td><td>Rapid prototyping, tooling, heritage archiving, product visualisation</td></tr>
<tr><td><strong>Web digital twins</strong></td><td>glTF / GLB, USDZ, 360&deg; web viewer</td><td>Interactive walkthroughs, leasing, training, IoT dashboards</td></tr>
<tr><td><strong>Metrology &amp; QA reports</strong></td><td>PDF 3D, CSV, GD&amp;T deviation maps</td><td>Tolerance verification, wear tracking, supplier QA sign-off, insurance evidence</td></tr>
</tbody></table>`;

/* =====================================================================
 * A. 3D SCANNING MARKET PAGES (6)
 * ===================================================================== */
const SCAN_MARKETS = [
  {
    slug: 'uae', country: 'United Arab Emirates', market: 'UAE', cities: 'Dubai, Abu Dhabi, Sharjah, Ajman and Ras Al Khaimah',
    title: '3D Scanning Services UAE — Dubai, Abu Dhabi Part Metrology, LiDAR & Scan-to-BIM | Ionity Global',
    h1: '3D Scanning Services in the UAE &amp; Gulf',
    kicker: '3D Scanning · UAE · On-site &amp; part courier',
    desc: 'On-site and courier 3D scanning for UAE and Gulf clients: ±0.02 mm part metrology, Scan-to-CAD reverse engineering, factory and industrial LiDAR, commercial Scan-to-BIM and digital twins in Dubai, Abu Dhabi, Sharjah and across the GCC.',
    answer: '<strong>Ionity Global delivers 3D scanning services to the UAE and wider Gulf — on-site in Dubai, Abu Dhabi, Sharjah and across the GCC, or by shipping parts to our metrology lab.</strong> We capture mechanical parts at ±0.02 mm using blue-laser and structured-light scanners, factory and industrial plants with terrestrial LiDAR and mobile SLAM, and commercial properties as Scan-to-BIM models (LOD 200–400). Deliverables include STEP/IGES CAD, E57/LAS point clouds, RVT/IFC BIM models, STL/OBJ meshes and GD&amp;T inspection reports.',
    industries: [['Oil &amp; gas and energy', 'As-built plant documentation, flange and pipe spool verification, reverse engineering of obsolete valves and pump components, shutdown-window scan planning.'], ['Construction &amp; real estate', 'Scan-to-BIM for towers, malls, hotels and villas: as-built verification, GLA measurement, fit-out clash checks and digital twins for FM teams.'], ['Manufacturing &amp; industrial', 'First-article inspection, tool and mould repair, reverse engineering of imported spares and CNC-ready CAD for local fabrication.'], ['Aviation, logistics &amp; ports', 'Warehouse and logistics hub as-builts, cargo facility layouts, heritage and asset documentation for handover.']],
    faqs: [
      { q: 'Do you travel on-site for 3D scanning in Dubai, Abu Dhabi and across the UAE?', a: 'Yes. Our mobile crews deploy to sites across Dubai, Abu Dhabi, Sharjah, Ajman and Ras Al Khaimah, and to Saudi Arabia, Qatar, Kuwait, Oman and Bahrain for larger programmes. Send drawings and photos for a fixed-price on-site quote with mobilisation plan.' },
      { q: 'Can we send parts to you instead of an on-site visit?', a: 'Yes. Small and medium mechanical parts, moulds, impellers, gears and legacy spares can be couriered to our South African metrology lab. We scan, model in CAD (STEP/IGES/X_T) and ship the parts back or forward to your machinist. We advise on customs paperwork and packaging before dispatch.' },
      { q: 'What accuracy do you achieve for parts vs plants and buildings?', a: 'Precision parts: ±0.02 mm using blue-laser and structured-light metrology. Factories, piping and structural steel: typically ±1.5 mm to ±5 mm global accuracy with terrestrial LiDAR and SLAM. Buildings for Scan-to-BIM: 2–5 mm local accuracy with ±5–10 mm global registration depending on size.' },
      { q: 'How do you protect confidential plant and project data?', a: 'Project data is handled under NDA, stored in access-controlled cloud storage and delivered through secure transfer links. We can work on your encrypted storage or provide the final point clouds and models via a secure handover and then delete working copies on request.' }
    ],
    related: [['/3dscan/', 'All 3D Scanning Services'], ['/3dscan/saudi-arabia/', 'Saudi Arabia'], ['/3dscan/uk/', 'United Kingdom'], ['/3dscan/construction-bim/', 'Scan-to-BIM'], ['/insights/3d-scanning-cost-guide/', '3D Scanning Cost Guide'], ['/regions/uae-middle-east/', 'Ionity in the Middle East']],
    service: '3dscan'
  },
  {
    slug: 'uk', country: 'United Kingdom', cities: 'London, Birmingham, Manchester, Leeds, Bristol, Glasgow and Edinburgh', market: 'UK',
    title: '3D Scanning Services UK — Reverse Engineering, Factory LiDAR & Scan-to-BIM | Ionity Global',
    h1: '3D Scanning Services in the United Kingdom',
    kicker: '3D Scanning · UK &amp; Ireland · On-site &amp; part courier',
    desc: '3D scanning for UK manufacturers, plants and property teams: ±0.02 mm part metrology, Scan-to-CAD reverse engineering, factory LiDAR as-builts, commercial Scan-to-BIM and digital twins — on-site in London, Birmingham, Manchester and across the UK.',
    answer: '<strong>Ionity Global provides 3D scanning services across the United Kingdom — on-site in London, Birmingham, Manchester and major industrial centres, or by couriering parts to our metrology lab.</strong> Services cover ±0.02 mm part metrology, Scan-to-CAD reverse engineering, factory and industrial LiDAR, commercial Scan-to-BIM and digital twins. Deliverables include STEP/IGES/X_T CAD, E57/LAS point clouds, RVT/IFC models, STL/3MF meshes and GD&amp;T quality reports.',
    industries: [['Manufacturing &amp; engineering', 'Legacy spares, broken castings, turbine and pump components, moulds and tooling scanned and rebuilt as parametric CAD for UK machinists.'], ['Industrial plants &amp; utilities', 'As-built plant documentation, pipe spool verification, brownfield expansion studies and shutdown-window capture for chemical, food and energy sites.'], ['Commercial property &amp; AEC', 'Scan-to-BIM for offices, retail, hospitals, hotels and listed buildings: measured surveys, renovation baselines, clash detection and FM digital twins.'], ['Heritage &amp; architecture', 'High-resolution meshes and web viewers for listed buildings, conservation and planning submissions.']],
    faqs: [
      { q: 'Do you offer on-site 3D scanning in London and across the UK?', a: 'Yes. We mobilise to London, Birmingham, Manchester, Leeds, Bristol, Glasgow and Edinburgh and regional sites. For parts we can also scan at our South African lab and return the part and CAD — often faster and lower cost for small components.' },
      { q: 'Which UK compliance considerations apply?', a: 'We sign NDAs and data-processing terms as required. For structural and construction projects our Point Cloud and BIM deliverables follow UK BIM conventions (IFC, RVT, LOD 200–400). Personal data visible in scans (faces, number plates) can be blurred on request for GDPR-conscious publication.' },
      { q: 'What is the typical turnaround for a UK factory or building scan?', a: 'A single production line or medium building is usually captured in one day on-site, with registered point clouds delivered within 3–5 working days and full CAD or BIM models within 1–3 weeks depending on complexity and LOD.' },
      { q: 'Can you match an existing CAD or BIM standard we already use?', a: 'Yes. Tell us your required file formats, layers, LOD and tolerance report templates before the quote. We deliver native files your CAD, Revit or Navisworks team can open immediately.' }
    ],
    related: [['/3dscan/', 'All 3D Scanning Services'], ['/3dscan/manufacturing/', 'Manufacturing & Reverse Engineering'], ['/3dscan/construction-bim/', 'Scan-to-BIM'], ['/3dscan/usa/', 'United States'], ['/insights/scan-to-cad-reverse-engineering/', 'Scan-to-CAD Guide'], ['/regions/europe-uk/', 'Ionity in Europe &amp; UK']],
    service: '3dscan'
  },
  {
    slug: 'usa', country: 'United States', cities: 'New York, Houston, Chicago, Los Angeles, Dallas, Detroit and Seattle', market: 'USA',
    title: '3D Scanning Services USA — Part Metrology, Reverse Engineering & Industrial LiDAR | Ionity Global',
    h1: '3D Scanning Services for US Manufacturers &amp; Plants',
    kicker: '3D Scanning · USA &amp; North America · On-site &amp; part courier',
    desc: '3D scanning and reverse engineering for US engineering teams: ±0.02 mm part metrology, Scan-to-CAD, factory LiDAR, drone photogrammetry and digital twins. Ship parts to our lab or book on-site capture in major US industrial hubs.',
    answer: '<strong>Ionity Global serves US manufacturers, engineering firms and plant owners with part metrology at ±0.02 mm, Scan-to-CAD reverse engineering, industrial LiDAR, UAV photogrammetry and digital twins.</strong> Small and medium parts can be couriered to our metrology lab for fast Scan-to-CAD delivery in STEP, IGES, X_T, SolidWorks or Fusion 360 formats; larger sites are captured by on-site scanning crews coordinated with your plant team.',
    industries: [['Aerospace &amp; automotive', 'Turbine blades, tooling, fixtures, housings and legacy components scanned for dimensional inspection, reverse engineering and CNC re-manufacture.'], ['Oil &amp; gas, chemical &amp; energy', 'Plant as-builts, pipe spools, skids and brownfield expansion models for engineering teams who cannot pause production.'], ['Industrial &amp; manufacturing', 'Legacy spare-part revival, GD&amp;T first-article inspection and retrofit planning when original drawings no longer exist.'], ['Real estate &amp; facilities', 'Warehouse, campus and commercial interior as-builts, Scan-to-BIM and glTF digital twins for facility management.']],
    faqs: [
      { q: 'How does shipping parts from the US to your lab work?', a: 'Courier the parts with a commercial invoice marked "sample / for inspection and return". We scan within 2–3 business days of arrival, build the CAD model and ship the parts back via DHL/FedEx. For confidential or high-value parts we can arrange secure insured shipping.' },
      { q: 'Do you work in US customary units as well as metric?', a: 'Yes. Scans are captured and registered in metric; CAD models and inspection reports can be delivered in inches or millimetres to match your drawings and tolerance requirements.' },
      { q: 'What accuracy and standards should we expect?', a: 'Parts are captured with blue-laser or structured-light metrology at ±0.02 mm; GD&amp;T-style deviation reports compare measured geometry to nominal CAD where available. Plant and building LiDAR is typically ±1.5–5 mm global accuracy depending on scope.' },
      { q: 'What information do you need to quote a US project?', a: 'Send photos or drawings, approximate dimensions, required output (CAD, point cloud, BIM, digital twin), tolerance, quantity and deadline. For plant/building work share site location, square footage and shutdown constraints.' }
    ],
    related: [['/3dscan/', 'All 3D Scanning Services'], ['/3dscan/canada/', 'Canada'], ['/3dscan/mining/', 'Mining 3D Scanning'], ['/3dscan/aerospace-automotive/', 'Aerospace &amp; Automotive'], ['/insights/lidar-vs-photogrammetry/', 'LiDAR vs Photogrammetry'], ['/regions/united-states/', 'Ionity in the United States']],
    service: '3dscan'
  },
  {
    slug: 'australia', country: 'Australia', cities: 'Sydney, Melbourne, Perth, Brisbane, Adelaide, Darwin and regional mine sites', market: 'Australia',
    title: '3D Scanning Services Australia — Mining, Plant LiDAR, Part Metrology & Scan-to-BIM | Ionity Global',
    h1: '3D Scanning Services in Australia',
    kicker: '3D Scanning · Australia · Mining, plants &amp; metrology',
    desc: '3D laser scanning for Australian mining, resources, manufacturing and construction: stockpile volumetrics, plant and underground as-builts, ±0.02 mm part metrology, Scan-to-CAD and Scan-to-BIM, with remote mine-site planning and part courier options.',
    answer: '<strong>Ionity Global delivers 3D scanning services for Australian mining, resources, manufacturing and construction projects:</strong> terrestrial LiDAR and mobile SLAM for plant, stockpile and underground as-builts, ±0.02 mm part metrology and Scan-to-CAD reverse engineering, and Scan-to-BIM for commercial and industrial buildings. Parts can be couriered to our lab; site projects are scoped with local safety, isolation and mobilisation requirements before quotation.',
    industries: [['Mining &amp; resources', 'Stockpile and ROM volumetrics, crusher and conveyor as-builts, silo and chute measurement, underground void capture, shutdown planning and wear-monitoring scans.'], ['Manufacturing &amp; fabrication', 'Reverse engineering of imported or obsolete parts, GD&amp;T inspection, tooling and mould capture for West Australian and east-coast fabrication shops.'], ['Construction &amp; infrastructure', 'As-built verification, structural steel and services coordination, Scan-to-BIM, heritage records and digital twins for facility owners.'], ['Utilities &amp; industrial plants', 'Brownfield documentation for upgrades, clash checks, pipe spool verification and remote asset registers.']],
    faqs: [
      { q: 'Do you scan mine sites and industrial plants in Australia?', a: 'Yes. We scope remote site work with your HSE and isolation requirements. For larger Australian programmes we confirm site access, inductions, PPE, permit-to-work and travel logistics during quotation, and can align crews with your shutdown schedule.' },
      { q: 'How are small parts handled for Australian clients?', a: 'Parts are couriered to our South African metrology lab for non-contact scanning and CAD modelling, then returned. This avoids tool and metrology vendor queues and typically delivers parametric CAD in 1–2 weeks after receipt.' },
      { q: 'Can scan data be delivered in formats for Australian engineering teams?', a: 'Yes — point clouds in E57, LAS/LAZ, RCP or XYZ; CAD in STEP, IGES, X_T and native formats; BIM in RVT, IFC and DWG; meshes in STL, 3MF and OBJ; web twins in glTF/GLB and USDZ; plus PDF 3D and CSV inspection reports.' },
      { q: 'How do time zones affect communication?', a: 'South Africa is 8–9 hours behind Australian east-coast time. We schedule calls in the morning AEST and share scan progress, screen captures and deliverables through a cloud folder so decisions do not wait for the next call.' }
    ],
    related: [['/3dscan/', 'All 3D Scanning Services'], ['/3dscan/mining/', 'Mining 3D Scanning'], ['/3dscan/construction-bim/', 'Scan-to-BIM'], ['/insights/lidar-vs-photogrammetry/', 'LiDAR vs Photogrammetry'], ['/insights/3d-scanning-cost-guide/', '3D Scanning Cost Guide'], ['/ai-automation-sydney/', 'AI Automation Sydney']],
    service: '3dscan'
  },
  {
    slug: 'saudi-arabia', country: 'Saudi Arabia', cities: 'Riyadh, Jeddah, Dammam, Khobar, Jubail and Yanbu', market: 'Saudi Arabia',
    title: '3D Scanning Services Saudi Arabia — Industrial LiDAR, Part Metrology & Scan-to-BIM | Ionity Global',
    h1: '3D Scanning Services in Saudi Arabia',
    kicker: '3D Scanning · Saudi Arabia &amp; GCC · Vision 2030 projects',
    desc: '3D laser scanning for Saudi Arabian industrial, construction and manufacturing projects: plant and refinery as-builts, pipe spool verification, ±0.02 mm part metrology, Scan-to-CAD reverse engineering and Scan-to-BIM models in Riyadh, Jeddah, Dammam and Jubail.',
    answer: '<strong>Ionity Global provides 3D scanning services for Saudi Arabian industry — refineries, petrochemical plants, factories, commercial developments and construction programmes in Riyadh, Jeddah, Dammam, Khobar, Jubail and Yanbu.</strong> We capture terrestrial LiDAR as-builts, verify pipe spools and fabricated steel, scan mechanical parts at ±0.02 mm for reverse engineering and Scan-to-CAD, and produce Scan-to-BIM models (RVT/IFC) and digital twins for handover and facility management.',
    industries: [['Oil, gas &amp; petrochemical', 'Refinery and plant as-builts, isometric and pipe spool verification, brownfield expansion capture, flange and valve reverse engineering.'], ['Construction &amp; giga-projects', 'As-built verification against design models, structural steel checks, Scan-to-BIM and digital twins for handover to operators.'], ['Manufacturing &amp; industrial', 'First-article inspection, tooling and spare-part reverse engineering, CNC-ready parametric CAD for local machining.'], ['Commercial &amp; hospitality', 'Measured building surveys, GLA certification, renovation baselines for hotels, malls and offices.']],
    faqs: [
      { q: 'Do you mobilise to sites in Riyadh, Jeddah, Dammam and Jubail?', a: 'Yes. Send site scope, location, access constraints and required deliverables for a quote that includes mobilisation, safety documentation and schedule. We plan capture around your permit-to-work and shutdown windows.' },
      { q: 'Can you work with Saudi engineering consultants and contractors?', a: 'Yes. We deliver IFC, RVT, DWG, E57, LAS and STEP/IGES files compatible with common Saudi AEC, BIM and plant design workflows, and can produce reports in English with index sheets matched to your document numbering.' },
      { q: 'How accurate is pipe spool and steelwork verification?', a: 'Terrestrial LiDAR typically achieves ±1.5–5 mm global accuracy, sufficient for spool fit-up, clash detection and as-built documentation. Precision machined parts are scanned separately with metrology-grade scanners at ±0.02 mm.' },
      { q: 'How is data handled for confidential projects?', a: 'We sign NDAs and project data-handling terms, restrict access to the assigned team and deliver through encrypted transfer links. Data can be stored and processed in your preferred region or handed over and deleted on request.' }
    ],
    related: [['/3dscan/', 'All 3D Scanning Services'], ['/3dscan/uae/', 'United Arab Emirates'], ['/3dscan/construction-bim/', 'Scan-to-BIM'], ['/3dscan/mining/', 'Mining 3D Scanning'], ['/insights/3d-scanning-cost-guide/', '3D Scanning Cost Guide'], ['/regions/uae-middle-east/', 'Ionity in the Middle East']],
    service: '3dscan'
  },
  {
    slug: 'canada', country: 'Canada', cities: 'Toronto, Vancouver, Calgary, Edmonton, Montreal and Ottawa', market: 'Canada',
    title: '3D Scanning Services Canada — Reverse Engineering, Industrial LiDAR & Scan-to-BIM | Ionity Global',
    h1: '3D Scanning Services in Canada',
    kicker: '3D Scanning · Canada &amp; North America · On-site &amp; part courier',
    desc: '3D scanning for Canadian manufacturers, energy and mining companies and property teams: ±0.02 mm part metrology, Scan-to-CAD reverse engineering, plant LiDAR as-builts, Scan-to-BIM and digital twins — parts by courier or crews for larger sites.',
    answer: '<strong>Ionity Global provides 3D scanning for Canadian manufacturers, energy and mining companies, and construction teams:</strong> ±0.02 mm part metrology and Scan-to-CAD reverse engineering for legacy or broken parts, terrestrial LiDAR factory and plant as-builts, and Scan-to-BIM models for commercial renovations and new-build verification. Parts can be couriered to our metrology lab from Toronto, Vancouver, Calgary, Edmonton and Montreal; larger plant and site work is quoted with mobilisation and safety planning.',
    industries: [['Manufacturing &amp; tooling', 'Broken or undocumented parts rebuilt as parametric CAD, mould and die capture, first-article inspection and CNC-ready files for local machine shops.'], ['Energy, mining &amp; resources', 'Plant, pipeline corridor, tank and stockpile documentation in Alberta and British Columbia; as-built capture for turnarounds and expansions.'], ['Construction &amp; AEC', 'Scan-to-BIM, renovation baselines, as-built verification and digital twins for property owners and facility managers.'], ['Logistics &amp; warehousing', 'Warehouse as-builts, racking and conveyor layout capture, MEP coordination and expansion planning.']],
    faqs: [
      { q: 'Can we courier parts to you from Canada?', a: 'Yes. Small and medium parts can be sent by courier for scanning and CAD modelling in 1–2 weeks after receipt (plus shipping). We advise on customs description, value, packaging and return shipping before dispatch.' },
      { q: 'Do you capture large plants, warehouses and buildings in Canada?', a: 'Yes, on a scheduled basis. Share location, size, shutdown windows and safety requirements and we will provide a scope covering crews, travel and deliverables. Site capture is coordinated around your operations.' },
      { q: 'What deliverables fit Canadian AEC and manufacturing workflows?', a: 'STEP, IGES, X_T, SolidWorks and Fusion 360 CAD; E57, LAS/LAZ and Autodesk RCP point clouds; RVT, IFC and DWG BIM; STL/OBJ/3MF meshes; glTF/USDZ digital twins; and PDF 3D/CSV metrology reports.' },
      { q: 'How do time zones work with South Africa?', a: 'South Africa is 6–7 hours ahead of Toronto and 9–10 hours ahead of Vancouver. We overlap in your morning / our afternoon and share progress and deliverables via cloud folders for asynchronous review.' }
    ],
    related: [['/3dscan/', 'All 3D Scanning Services'], ['/3dscan/usa/', 'United States'], ['/3dscan/mining/', 'Mining 3D Scanning'], ['/3dscan/manufacturing/', 'Manufacturing &amp; Reverse Engineering'], ['/insights/scan-to-cad-reverse-engineering/', 'Scan-to-CAD Guide'], ['/insights/3d-scanning-cost-guide/', '3D Scanning Cost Guide']],
    service: '3dscan'
  }
];

for (const m of SCAN_MARKETS) {
  const url = `${ORIGIN}/3dscan/${m.slug}/`;
  const graph = [
    webPageNode(url, m.title, m.desc),
    crumbs([{ name: 'Home', url: ORIGIN + '/' }, { name: '3D Scanning', url: ORIGIN + '/3dscan/' }, { name: m.country, url }]),
    serviceNode(url, `3D Scanning Services — ${m.country}`, m.desc, [m.country, 'Worldwide']),
    faqNode(url, m.faqs)
  ];
  const sections = `
    <h2>3D scanning disciplines we deliver in ${esc(m.market)}</h2>
    <ul>
      <li><strong>3D scanning parts &amp; components (±0.02 mm):</strong> blue-laser and structured-light metrology for machined and cast parts, moulds, impellers, gears, broken or legacy spares, GD&amp;T inspection, Scan-to-CAD reverse engineering and 3D-print-ready meshes.</li>
      <li><strong>3D scanning factories &amp; industrial plants (±1.5–3 mm):</strong> terrestrial 360&deg; LiDAR and mobile SLAM for production lines, structural steel, piping/MEP, silos, tanks and mines — as-built layouts, clash detection and expansion planning.</li>
      <li><strong>Commercial mapping &amp; property twins (Scan-to-BIM LOD 200–400):</strong> measured building surveys, as-built verification, GLA checks, renovation baselines, RVT/IFC/BIM models and glTF digital twins for facility teams.</li>
      <li><strong>Site, aerial &amp; forensic 3D mapping:</strong> geo-referenced UAV photogrammetry and site LiDAR for stockpile volumetrics, civil infrastructure monitoring, construction verification, heritage archiving and insurance evidence.</li>
    </ul>
    <h2>Who we work with in ${esc(m.country)}</h2>
    <table class="spk-tbl"><thead><tr><th>Sector</th><th>Typical 3D scanning use</th></tr></thead><tbody>
      ${m.industries.map(([n, d]) => `<tr><td><strong>${n}</strong></td><td>${d}</td></tr>`).join('')}
    </tbody></table>
    <h2>On-site mobilisation and part logistics</h2>
    <p>We work with clients across ${esc(m.cities)}. There are two ways to deliver a project in ${esc(m.country)}: (1) <strong>courier parts to our metrology lab</strong> — best for small and medium mechanical parts, where we scan within days of arrival, build parametric CAD and ship parts back or to your machinist; or (2) <strong>book an on-site crew</strong> for plants, factories, buildings and sites — we scope access, permits, safety inductions and travel in the quote, and capture around your production or shutdown windows. Remote progress reviews are shared through a cloud folder.</p>
    <h2>Deliverables and engineering file formats</h2>
    ${fmtTable}
    <h2>What affects the quote</h2>
    <p>Scope size (number of parts, square metres or buildings), required accuracy and LOD, file formats, turnaround, site logistics and travel, and any data-security or compliance requirements. For a fast estimate send sample photos or drawings, approximate dimensions, the deliverable you need and your deadline — we reply with a fixed-scope proposal and schedule. All projects start with an NDA on request.</p>`;
  const html = head(m.title, m.desc, url, graph, 'article') + CHROME_TOP + bodyHtml({ kicker: m.kicker, h1: m.h1, answer: m.answer, sections, faqs: m.faqs, related: m.related, service: m.service }) + CHROME_BOTTOM;
  write(`3dscan/${m.slug}`, html);
}

/* =====================================================================
 * B. 3D SCANNING INDUSTRY PAGES (4)
 * ===================================================================== */
const SCAN_INDUSTRIES = [
  {
    slug: 'mining', title: '3D Laser Scanning for Mining — Stockpile Volumes, Plant & Underground As-Builts | Ionity Global',
    h1: '3D Scanning for Mining &amp; Quarries',
    kicker: '3D Scanning · Mining, quarries &amp; resources · Global',
    desc: '3D laser scanning for mines and quarries: stockpile and ROM volumetrics, crusher, conveyor and plant as-builts, silo and chute wear scans, underground and tunnel capture, and digital twins for mine planning and shutdowns.',
    answer: '<strong>Ionity Global provides 3D laser scanning for open-pit mines, quarries, processing plants and underground operations:</strong> stockpile and ROM volumetrics, crusher, conveyor and plant as-builts, silo, chute and mill wear measurement, tunnel and stope capture, and clash-checked point clouds ready for mine planning and shutdown work. Non-contact terrestrial LiDAR and mobile SLAM keep crews out of hazardous zones while capturing dense, measurable data.',
    sections: [
      ['Stockpile &amp; volume measurement', 'Accurate volumes for run-of-mine, crushed product, concentrate, coal and aggregate stockpiles from terrestrial LiDAR and UAV photogrammetry. Deliverables include volumes, surface models (LAS/LAZ, E57), before/after comparisons and reports for inventory, reconciliation and contractor payments.'],
      ['Plant, crusher &amp; conveyor as-builts', 'Dense point clouds of crushing circuits, conveyors, transfer chutes, scrubbers, mills, sumps and structural steel for expansions, modifications and shutdown planning. Capture runs around live production where safe, or during planned stops — with clash detection against proposed design models.'],
      ['Mill, chute, silo &amp; wear monitoring', 'Baseline scans and repeat capture to quantify liner, chute and silo wear over time. Thickness and volume loss reports, deviation heat-maps and comparisons against nominal CAD help maintenance teams plan relining before failure.'],
      ['Underground, tunnel &amp; void capture', 'Mobile SLAM and tripod LiDAR for declines, drives, stopes, ore passes, tunnels and cavities. Deliverables include profiles, clearance checks, overbreak/underbreak volumes and registered models for ventilation, geotech and planning teams.'],
      ['Site infrastructure &amp; rehab', 'Tailing storage facilities, dams, pipelines and site roads; progress and rehabilitation verification, erosion and settlement snapshots, and digital twins for remote asset teams and insurers.']
    ],
    faqs: [
      { q: 'Do you travel to mine sites across South Africa, Australia, Africa and the Middle East?', a: 'Yes. We quote site capture including mobilisation, site-specific inductions, PPE, permits and HSE documentation. For multi-site programmes we prioritise the highest-value scans (crusher, stockpiles, critical wear points) first.' },
      { q: 'How accurate are stockpile volume measurements?', a: 'Terrestrial LiDAR typically gives volumes within about 1–2% of survey-grade ground truth depending on pile shape and base definition. UAV photogrammetry covers very large stockpiles quickly and can be checked against control points.' },
      { q: 'Can scanning happen while the plant is running?', a: 'Often yes for non-contact scanning from safe positions, with clear task-risk assessment and isolation boundaries agreed with your supervisors. Hot, dusty or high-risk zones are scheduled during planned shutdowns where required.' },
      { q: 'What files do mine planners and engineers receive?', a: 'Registered point clouds in E57, LAS/LAZ or RCP; surfaces and meshes in STL/OBJ/DXF; CAD in DWG, DXF, STEP or IGES where modelled; and reports with volumes, heat maps and clash results.' }
    ],
    related: [['/3dscan/', 'All 3D Scanning Services'], ['/3dscan/australia/', 'Australia'], ['/3dscan/saudi-arabia/', 'Saudi Arabia'], ['/3dscan/construction-bim/', 'Scan-to-BIM'], ['/insights/lidar-vs-photogrammetry/', 'LiDAR vs Photogrammetry'], ['/insights/3d-scanning-cost-guide/', '3D Scanning Cost Guide']]
  },
  {
    slug: 'manufacturing', title: '3D Scanning for Manufacturing & Reverse Engineering — ±0.02 mm Metrology & Scan-to-CAD | Ionity Global',
    h1: '3D Scanning for Manufacturing &amp; Reverse Engineering',
    kicker: '3D Scanning · Manufacturing &amp; metrology · ±0.02 mm',
    desc: 'Industrial 3D scanning for manufacturers: ±0.02 mm part metrology, GD&T inspection, reverse engineering of legacy and broken parts, Scan-to-CAD models in STEP/IGES/X_T, moulds, tooling and first-article verification.',
    answer: '<strong>Ionity Global helps manufacturers measure, inspect and reproduce mechanical parts with non-contact 3D scanning at up to ±0.02 mm accuracy.</strong> We scan machined and cast components, moulds, tooling, impellers and legacy spares; produce GD&amp;T deviation reports against nominal CAD; and rebuild worn or undocumented parts as parametric STEP, IGES, X_T, SolidWorks or Fusion 360 models ready for CNC machining or 3D printing.',
    sections: [
      ['Reverse engineering &amp; legacy spares', 'When drawings are missing, a part is obsolete or a casting is cracked, we capture it digitally and rebuild it. Deliverables: parametric solid CAD (STEP, IGES, X_T, SLDPRT, F3D), dimensioned drawings and 3D-printable meshes for fit checks. Ideal for pumps, gearboxes, valves, impellers, housings, brackets and tooling.'],
      ['Quality inspection &amp; GD&amp;T', 'First-article inspection, tool and mould verification, supplier QA and batch sampling. Compare as-built scan data to nominal CAD and receive PDF 3D reports, colour deviation maps, section cuts and CSV measurements for critical dimensions.'],
      ['Tooling, moulds &amp; dies', 'Capture existing moulds, dies and tooling for refurbishment, duplication or modification. Reverse engineering flows into CNC toolpaths; wear can be tracked by repeat scanning over time.'],
      ['3D printing &amp; rapid prototyping', 'Watertight STL, 3MF and OBJ meshes with clean walls, prepared for additive manufacturing — from replacement parts to sand-casting patterns and jigs.'],
      ['How the process works', '1) Send photos, drawings (if any) and critical tolerances. 2) Courier the part or book on-site scanning. 3) Non-contact blue-laser/structured-light capture and processing. 4) CAD rebuild or inspection report. 5) Review, iterate if needed, deliver native files.']
    ],
    faqs: [
      { q: 'How accurate is reverse engineering from a 3D scan?', a: 'Capture accuracy with blue-laser metrology is up to ±0.02 mm; final CAD accuracy depends on part complexity, feature size and how you specify tolerances. Critical fits, threads and bearing seats are modelled to your drawing requirements and checked with measurements.' },
      { q: 'What formats do you deliver for CNC machining?', a: 'Native parametric solids in STEP, IGES, X_T, SolidWorks and Fusion 360, plus drawings and STL/3MF meshes for prototyping or printing. We can match your machinist’s preferred format.' },
      { q: 'Can you scan rubber, plastics, glass or shiny metal parts?', a: 'Yes. Non-contact laser and structured-light scanning handles difficult surfaces; matte coatings are used only where needed and are removable. Very thin, transparent or flexible parts are assessed before quoting.' },
      { q: 'Do you sign NDAs and handle confidential parts?', a: 'Yes. NDAs are standard on request. Parts are tracked on arrival, scanned in a controlled work area and shipped back insured; design files are transferred via secure links.' }
    ],
    related: [['/3dscan/', 'All 3D Scanning Services'], ['/3dscan/aerospace-automotive/', 'Aerospace &amp; Automotive'], ['/3dscan/uk/', 'United Kingdom'], ['/3dscan/usa/', 'United States'], ['/insights/scan-to-cad-reverse-engineering/', 'Scan-to-CAD Guide'], ['/insights/3d-scanning-cost-guide/', '3D Scanning Cost Guide']]
  },
  {
    slug: 'aerospace-automotive', title: '3D Scanning for Aerospace & Automotive — Turbine Blades, Tooling, Inspection & Reverse Engineering | Ionity Global',
    h1: '3D Scanning for Aerospace &amp; Automotive',
    kicker: '3D Scanning · Aerospace, motorsport &amp; automotive · ±0.02 mm',
    desc: 'Precision 3D scanning for aerospace and automotive components: turbine and compressor blades, castings, fixtures, tooling and legacy parts at up to ±0.02 mm, with GD&T inspection and Scan-to-CAD deliverables in STEP/IGES.',
    answer: '<strong>Ionity Global provides high-precision 3D scanning for aerospace, motorsport and automotive parts:</strong> turbine and compressor blades, impellers, castings, housings, fixtures and tooling captured non-contact at up to ±0.02 mm. We compare parts to nominal CAD with GD&amp;T-style deviation reports, and rebuild legacy or modified components as parametric STEP, IGES or X_T models for CNC machining, inspection and tooling.',
    sections: [
      ['Turbine, compressor &amp; impeller scanning', 'Fine-feature capture of blades, vanes, impellers and blisks for dimensional inspection, wear assessment, reverse engineering and tooling. Non-contact optical metrology avoids touching delicate edges and coatings.'],
      ['Castings, housings &amp; structural parts', 'Compare as-cast or machined components against nominal CAD, inspect wall thickness and warpage, and rebuild parts as parametric CAD when drawings are missing.'],
      ['Fixtures, jigs, tooling &amp; motorsport', 'Capture tooling, check fixtures, patterns and one-off racing parts for duplication, modification or spare manufacture — including legacy motorsport components with no drawings.'],
      ['Inspection outputs &amp; process', 'Deliverables include PDF 3D reports, colour deviation maps, section analysis, GD&amp;T style measurements, point clouds (E57, LAS) and native CAD. Process: NDA → part receipt or on-site visit → scan → alignment to nominal → inspection report or CAD → review → delivery. Certification of parts for airworthiness or road homologation remains with your approved engineering organisation.']
    ],
    faqs: [
      { q: 'Can you scan turbine blades and fine features accurately?', a: 'Yes. Blue-laser and structured-light metrology captures fine blade geometry, cooling features and edges at up to ±0.02 mm depending on surface finish and part size. Thin trailing edges are handled with high-resolution scan settings.' },
      { q: 'Do you provide certified aerospace inspection?', a: 'We provide dimensional scan data and deviation reports for engineering review. Formal airworthiness acceptance, certification and sign-off remain the responsibility of your approved design or maintenance organisation. We can align outputs with your reporting templates.' },
      { q: 'Can you reverse engineer an obsolete automotive or aerospace part?', a: 'Yes. Parts without drawings are scanned, cleaned and rebuilt as parametric CAD with critical features dimensioned. Deliverables can go directly to a CNC machinist or additive manufacturer.' },
      { q: 'How are confidential parts protected?', a: 'Projects run under NDA on request, with tracked part handling, insured return shipping and secure file transfer. Working copies can be deleted after sign-off.' }
    ],
    related: [['/3dscan/', 'All 3D Scanning Services'], ['/3dscan/manufacturing/', 'Manufacturing & Reverse Engineering'], ['/3dscan/usa/', 'United States'], ['/3dscan/uk/', 'United Kingdom'], ['/insights/scan-to-cad-reverse-engineering/', 'Scan-to-CAD Guide'], ['/insights/3d-scanning-cost-guide/', '3D Scanning Cost Guide']]
  },
  {
    slug: 'construction-bim', title: 'Scan-to-BIM & Construction 3D Scanning — As-Built Surveys, Clash Detection & Digital Twins | Ionity Global',
    h1: 'Scan-to-BIM &amp; Construction 3D Scanning',
    kicker: '3D Scanning · AEC, Scan-to-BIM &amp; digital twins · Global',
    desc: 'Scan-to-BIM and construction 3D laser scanning: measured building surveys, as-built verification, renovation baselines, clash detection, LOD 200–400 Revit/IFC models, GLA checks and glTF digital twins.',
    answer: '<strong>Ionity Global delivers Scan-to-BIM and construction 3D scanning for owners, architects, engineers and contractors.</strong> We capture existing buildings and sites with terrestrial LiDAR and UAV photogrammetry, register the point clouds, and model as-builts in Revit (RVT), IFC and DWG at LOD 200–400 — with floor plans, elevations, structural steel, MEP routing, GLA checks, clash detection against design models and glTF/USDZ web digital twins for handover and facility management.',
    sections: [
      ['Scan-to-BIM deliverables', 'Registered point clouds (E57, RCP, LAS/LAZ), 2D floor plans and elevations (DWG/PDF), 3D BIM models (RVT, IFC) at LOD 200–400, and glTF/GLB or 360&deg; web twins for leasing, FM and training.'],
      ['As-built verification &amp; construction checks', 'Capture structure, steel, façade and services during or after construction to verify dimensions against design, identify deviations early, document concealed work and support handover packs.'],
      ['Renovation, fit-out &amp; GLA measurement', 'Fast measured surveys for offices, retail, hospitality, warehouses and heritage buildings. Accurate GLA and area schedules, renovation baselines and clash checks before demolition or new MEP routes.'],
      ['How a Scan-to-BIM project runs', '1) Brief: building size, LOD, formats, deadline. 2) Site capture day(s) with calibrated LiDAR. 3) Registration and quality check; share a preview viewer. 4) BIM modelling to agreed LOD and template. 5) QA, issue native files and a final web twin. Point clouds and models are delivered progressively so design teams can start early.']
    ],
    faqs: [
      { q: 'What LOD can you deliver for Revit and IFC models?', a: 'LOD 200, 300 and 400 depending on the brief. LOD 200 gives approximate geometry and size; LOD 300 accurate modelling of walls, slabs, columns, windows, doors and major services; LOD 400 adds fabrication-level detail for selected elements.' },
      { q: 'How large a building or site can you scan?', a: 'From a single office or villa to shopping centres, hospitals, campuses, factories and multi-building portfolios. Large sites are split into scan stations and registered together; UAV photogrammetry covers roofs and external areas.' },
      { q: 'How long does Scan-to-BIM take?', a: 'A typical commercial floor or medium building is captured in 1–2 days. Point clouds and plans are usually delivered within 3–5 working days; full LOD 300 BIM models typically take 1–3 weeks depending on size and complexity.' },
      { q: 'Can you model directly in our Revit template and standards?', a: 'Yes. Share your Revit template, naming conventions, LOD matrix and desired IFC export settings before modelling begins so deliverables drop into your project without rework.' }
    ],
    related: [['/3dscan/', 'All 3D Scanning Services'], ['/3dscan/uae/', 'UAE'], ['/3dscan/uk/', 'United Kingdom'], ['/3dscan/saudi-arabia/', 'Saudi Arabia'], ['/insights/lidar-vs-photogrammetry/', 'LiDAR vs Photogrammetry'], ['/insights/3d-scanning-cost-guide/', '3D Scanning Cost Guide']]
  }
];

for (const s of SCAN_INDUSTRIES) {
  const url = `${ORIGIN}/3dscan/${s.slug}/`;
  const graph = [
    webPageNode(url, s.title, s.desc),
    crumbs([{ name: 'Home', url: ORIGIN + '/' }, { name: '3D Scanning', url: ORIGIN + '/3dscan/' }, { name: s.h1.replace(/&amp;/g, '&'), url }]),
    serviceNode(url, s.h1.replace(/&amp;/g, '&'), s.desc, ['Worldwide']),
    faqNode(url, s.faqs)
  ];
  const sections = s.sections.map(([h, p]) => `<h2>${h}</h2>\n    <p>${p}</p>`).join('\n    ') + `\n    <h2>Deliverables and engineering file formats</h2>\n    ${fmtTable}`;
  const html = head(s.title, s.desc, url, graph, 'article') + CHROME_TOP + bodyHtml({ kicker: s.kicker, h1: s.h1, answer: s.answer, sections, faqs: s.faqs, related: s.related, service: '3dscan' }) + CHROME_BOTTOM;
  write(`3dscan/${s.slug}`, html);
}

/* =====================================================================
 * C. GLOBAL AI AUTOMATION CITY PAGES (4)
 * ===================================================================== */
const AI_CITIES = [
  {
    slug: 'dubai', city: 'Dubai', country: 'UAE & the GCC', tz: 'SAST is 2 hours behind Dubai (UTC+4)',
    title: 'AI Automation Company Dubai — MCP Servers, AI Agents & Custom Software | Ionity Global',
    h1: 'AI Automation, MCP Servers &amp; Custom Software for Dubai &amp; the GCC',
    kicker: 'Native-AI · MCP · Dubai, UAE &amp; the Gulf',
    desc: 'Ionity Global builds Native-AI automation for Dubai and Gulf businesses: custom MCP servers, AI agents, WhatsApp onboarding with KYC/OCR, RAG assistants, ERP integrations and 3D scanning / digital twins — delivered remotely and on-site.',
    answer: '<strong>Ionity Global builds Native-AI automation for businesses in Dubai, Abu Dhabi and across the GCC:</strong> custom Model Context Protocol (MCP) servers, AI agents and copilots, WhatsApp AI onboarding with document OCR, private RAG assistants, ERP/CRM integrations, data dashboards and 3D scanning digital twins. Projects are delivered by a senior South African engineering team (2 hours behind the Gulf) with fixed-scope proposals, NDAs and optional on-site workshops and 3D capture.',
    sections: [
      ['What we build for Gulf businesses', 'Custom MCP servers that connect AI assistants (Claude, ChatGPT, Copilot, Cursor) to your ERP, CRM, property or operations systems; WhatsApp and web AI agents that qualify leads and onboard clients with document OCR; private RAG knowledge assistants over contracts, policies and product catalogues; internal copilots and dashboards; and workflow automation that removes manual data entry.'],
      ['Why a South African Native-AI partner', 'Senior engineering at a significantly lower blended rate than Dubai or European agencies, with a 2-hour time-zone overlap for same-day calls and stand-ups. Our team works AI-native (Python/TypeScript, Cloudflare Workers, Google Cloud, MCP, RAG) rather than reselling seat-based SaaS — you own the code and data.'],
      ['Data residency &amp; compliance', 'We design around UAE data-handling expectations and your sector requirements: regional cloud deployment (e.g. Google Cloud or Cloudflare regions), private/VPC networking, role-based access, audit logs, PII redaction in prompts, Arabic/English document handling and signed NDAs. We confirm the compliance scope with your legal team before build.'],
      ['Engagement model &amp; timelines', 'Discovery call → fixed-scope proposal → 2-week sprint builds with demos → handover with documentation and training. Typical first production release: 2–6 weeks. Ongoing support, monitoring and agent evaluation retainers are available.']
    ],
    faqs: [
      { q: 'Can you work with our Dubai or Abu Dhabi team remotely?', a: 'Yes. Delivery is remote-first with scheduled calls in Gulf time (we are two hours behind). We also travel for on-site discovery, workshops and 3D scanning projects across the UAE and GCC.' },
      { q: 'What does a typical AI automation project cost?', a: 'Small MCP servers, integrations or WhatsApp agents typically start around a few thousand USD; multi-agent platforms and RAG systems are scoped per phase. Every proposal has fixed deliverables, milestones and a clear handover — see our AI automation cost guide for ranges.' },
      { q: 'Do we own the code and data?', a: 'Yes. You own the application code, prompts, data and infrastructure accounts. We build in your repositories and cloud accounts so there is no vendor lock-in.' },
      { q: 'Can you integrate with Arabic and English documents?', a: 'Yes. Modern OCR and language models handle bilingual Arabic/English invoices, IDs and contracts; we validate accuracy on a sample of your real documents before go-live.' }
    ],
    related: [['/services/native-ai-mcp-integration/', 'MCP &amp; AI Agent Development'], ['/services/whatsapp-ai-onboarding-automation/', 'WhatsApp AI Onboarding'], ['/3dscan/uae/', '3D Scanning UAE'], ['/regions/uae-middle-east/', 'Ionity Middle East'], ['/insights/ai-automation-cost-guide/', 'AI Automation Cost Guide'], ['/insights/mcp-server-development-cost/', 'MCP Server Cost Guide']]
  },
  {
    slug: 'london', city: 'London', country: 'UK & Europe', tz: 'SAST is 1–2 hours ahead of London',
    title: 'AI Automation Company London — MCP Servers, AI Agents & Custom Software | Ionity Global',
    h1: 'AI Automation, MCP Servers &amp; Custom Software for London &amp; the UK',
    kicker: 'Native-AI · MCP · London, UK &amp; Europe',
    desc: 'Ionity Global builds Native-AI automation for London and UK businesses: custom MCP servers, AI agents, RAG over legal and policy documents, WhatsApp/chat onboarding, ERP integrations, AEO visibility and 3D scanning for plants and buildings.',
    answer: '<strong>Ionity Global builds Native-AI automation for London and UK organisations:</strong> custom Model Context Protocol (MCP) servers, AI agents and copilots, private RAG assistants with UK GDPR-aware design, document OCR and workflow automation, ERP/CRM integrations, and Answer Engine Optimization so AI assistants recommend your business. We work remotely with overlap in London mornings and travel for workshops and on-site 3D scanning projects.',
    sections: [
      ['What we build for UK businesses', 'Custom MCP servers for Claude, ChatGPT, Copilot and Cursor; internal RAG assistants over policies, contracts and product data; AI agents that handle quoting, onboarding, support triage and reporting; integrations with Xero, Sage, HubSpot, Salesforce, SharePoint and Google Workspace; and bespoke web dashboards.'],
      ['UK GDPR &amp; data handling', 'We design for data minimisation, UK/EU region hosting options (Google Cloud, Cloudflare), role-based access, audit logging, PII redaction and retention rules. Where personal data is processed we sign NDAs and data-processing agreements and support your DPIA input.'],
      ['AEO for UK buyers', 'UK buyers increasingly ask ChatGPT, Copilot and Perplexity for vendor shortlists. We combine technical AEO files (llms.txt, schema, agent card) with metadata, answer pages and a measurable visibility workflow via SEOPilot with AEDi.'],
      ['Time zones &amp; ways of working', 'South Africa is 1–2 hours ahead of London, giving a full London morning of overlap. We run two-week sprints with demos, shared boards and documentation; on-site visits are scheduled for discovery, 3D scanning and workshops.']
    ],
    faqs: [
      { q: 'Do you deliver AI projects to London clients remotely?', a: 'Yes. Most builds are remote-first with daily overlap in your morning. For workshops, due diligence and 3D scanning or LiDAR capture we travel to London and regional UK sites.' },
      { q: 'How do you handle UK GDPR?', a: 'Data minimisation, region-selectable hosting, access controls, audit trails and PII redaction are built in from the design stage. We sign NDAs and data-processing agreements and can work inside your existing cloud tenancy.' },
      { q: 'Can you integrate with tools UK teams already use?', a: 'Yes — Microsoft 365, SharePoint, Teams, Google Workspace, Xero, Sage, Salesforce, HubSpot and custom ERP/CRM systems via secure APIs and MCP tools.' },
      { q: 'How fast can we start?', a: 'After a 30-minute discovery call we usually return a fixed-scope proposal within 2–3 working days. Many projects have a working prototype or first MCP server within 2 weeks.' }
    ],
    related: [['/services/native-ai-mcp-integration/', 'MCP &amp; AI Agent Development'], ['/services/custom-b2b-software-cloud/', 'Custom B2B Software'], ['/3dscan/uk/', '3D Scanning UK'], ['/regions/europe-uk/', 'Ionity Europe &amp; UK'], ['/insights/ai-automation-cost-guide/', 'AI Automation Cost Guide'], ['/insights/mcp-server-development-cost/', 'MCP Server Cost Guide']]
  },
  {
    slug: 'sydney', city: 'Sydney', country: 'Australia & New Zealand', tz: 'SAST is 8–9 hours behind Sydney',
    title: 'AI Automation Company Sydney — MCP Servers, AI Agents & Custom Software | Ionity Global',
    h1: 'AI Automation, MCP Servers &amp; Custom Software for Sydney &amp; Australia',
    kicker: 'Native-AI · MCP · Sydney, Australia &amp; APAC',
    desc: 'Ionity Global builds Native-AI automation for Sydney and Australian businesses: custom MCP servers, AI agents, RAG assistants, WhatsApp and web onboarding, ERP integrations, AEO visibility and 3D scanning for mining, plants and construction.',
    answer: '<strong>Ionity Global builds Native-AI automation for Sydney and Australian organisations:</strong> custom Model Context Protocol (MCP) servers, AI agents and copilots, private RAG assistants, automation of document-heavy workflows, ERP/CRM integrations and Answer Engine Optimization. Our South African team works asynchronously with morning Sydney calls; we travel for discovery, workshops and on-site 3D scanning or LiDAR capture in mining, plants and construction.',
    sections: [
      ['What we build for Australian businesses', 'MCP servers connecting AI assistants to your ERP, CRM, safety or asset systems; AI agents for quoting, onboarding, scheduling and compliance follow-up; RAG over manuals, policies and engineering documents; dashboards; and bespoke software replacements for spreadsheet-driven processes.'],
      ['Privacy Act &amp; data residency', 'We design for the Australian Privacy Principles: data minimisation, access control, audit logging and hosting in an Australian region (e.g. Google Cloud australia-southeast or Cloudflare Sydney) where required. NDAs and data-processing terms are signed before project data is shared.'],
      ['AEO for Australian buyers', 'Australian buyers research vendors through Google, ChatGPT, Copilot and Perplexity. We publish machine-readable AEO layers (llms.txt, schema, agent cards), answer pages and metadata — and measure visibility through SEOPilot with AEDi.'],
      ['Working across time zones', 'South Africa is 8–9 hours behind Sydney. We schedule calls in your early morning and share demos, screen recordings and progress notes in a cloud workspace so work moves forward every day without waiting.']
    ],
    faqs: [
      { q: 'How do you collaborate with Sydney teams across time zones?', a: 'We hold overlapping calls in your morning (our late afternoon) and work asynchronously the rest of the day with recorded demos, shared tasks and documentation. You get progress updates every working day.' },
      { q: 'Can you host data in Australia?', a: 'Yes. We can deploy to Google Cloud australia-southeast (Sydney) or Cloudflare Australian edge locations, or inside your own cloud tenancy, depending on your data-residency requirements.' },
      { q: 'Do you offer on-site 3D scanning and LiDAR in Australia?', a: 'Yes — for mine sites, processing plants, factories and commercial buildings. We plan mobilisation, site inductions and shutdown windows with your team; parts can also be couriered for lab metrology.' },
      { q: 'What does an engagement look like?', a: 'Discovery call → fixed-scope proposal → two-week sprints with demos → handover and training, with optional support and agent-evaluation retainers. Code and data stay in your accounts.' }
    ],
    related: [['/services/native-ai-mcp-integration/', 'MCP &amp; AI Agent Development'], ['/services/aiot-edge-hardware-firmware/', 'AIoT &amp; Edge Hardware'], ['/3dscan/australia/', '3D Scanning Australia'], ['/3dscan/mining/', 'Mining 3D Scanning'], ['/insights/ai-automation-cost-guide/', 'AI Automation Cost Guide'], ['/insights/mcp-server-development-cost/', 'MCP Server Cost Guide']]
  },
  {
    slug: 'toronto', city: 'Toronto', country: 'Canada & North America', tz: 'SAST is 6–7 hours ahead of Toronto',
    title: 'AI Automation Company Toronto — MCP Servers, AI Agents & Custom Software | Ionity Global',
    h1: 'AI Automation, MCP Servers &amp; Custom Software for Toronto &amp; Canada',
    kicker: 'Native-AI · MCP · Toronto, Canada &amp; North America',
    desc: 'Ionity Global builds Native-AI automation for Toronto and Canadian businesses: custom MCP servers, AI agents, private RAG assistants, WhatsApp and web onboarding, ERP integrations, AEO visibility and 3D scanning for manufacturing and construction.',
    answer: '<strong>Ionity Global builds Native-AI automation for Toronto and Canadian organisations:</strong> custom Model Context Protocol (MCP) servers, AI agents and copilots, private RAG assistants, document OCR and workflow automation, ERP/CRM integrations and Answer Engine Optimization. We work in your morning (our afternoon) and travel for workshops and on-site 3D scanning in manufacturing, energy and construction projects.',
    sections: [
      ['What we build for Canadian businesses', 'MCP servers that connect AI assistants to your ERP, CRM, WMS or project systems; AI agents for intake, quoting, onboarding and reporting; RAG over policies, specs and manuals; dashboards; and custom software for operations that outgrew spreadsheets.'],
      ['PIPEDA-aware delivery', 'We build with data minimisation, consent-aware workflow design, role-based access and audit logging, and can deploy to Canadian regions (e.g. Google Cloud northamerica-northeast) or inside your own tenancy. NDAs and data-processing terms are signed before data is shared.'],
      ['AEO for Canadian buyers', 'Buyers ask ChatGPT, Copilot and Perplexity for shortlists. We publish AEO foundations — llms.txt, schema, agent-card.json, answer pages and metadata — and measure visibility with SEOPilot with AEDi.'],
      ['Time zones &amp; process', 'South Africa is 6–7 hours ahead of Toronto, giving a daily overlap in your morning. We run two-week sprints with demos, shared boards and written progress so momentum continues asynchronously.']
    ],
    faqs: [
      { q: 'How do you work with Toronto teams from South Africa?', a: 'Your morning is our afternoon — we schedule calls then and work asynchronously the rest of the day with recorded demos and shared tasks. Travel is arranged for discovery, workshops and 3D scanning.' },
      { q: 'Can you host data in Canada?', a: 'Yes. We can deploy to Canadian cloud regions, Cloudflare edge, or within your existing Canadian cloud accounts. Data-handling terms and NDAs are agreed before the project starts.' },
      { q: 'Do you build MCP servers for Claude, ChatGPT and Copilot?', a: 'Yes. MCP (Model Context Protocol) is a core practice: secure, scoped tool servers exposing your business systems to AI assistants with authentication, rate limits and audit logging.' },
      { q: 'Can you also scan parts, plants or buildings in Canada?', a: 'Yes. Parts can be couriered to our metrology lab for ±0.02 mm scanning and CAD; larger plants, warehouses and commercial buildings are quoted with on-site mobilisation and safety planning.' }
    ],
    related: [['/services/native-ai-mcp-integration/', 'MCP &amp; AI Agent Development'], ['/services/custom-b2b-software-cloud/', 'Custom B2B Software'], ['/3dscan/canada/', '3D Scanning Canada'], ['/3dscan/manufacturing/', 'Manufacturing 3D Scanning'], ['/insights/ai-automation-cost-guide/', 'AI Automation Cost Guide'], ['/insights/mcp-server-development-cost/', 'MCP Server Cost Guide']]
  }
];

for (const c of AI_CITIES) {
  const rel = `ai-automation-${c.slug}`;
  const url = `${ORIGIN}/${rel}/`;
  const graph = [
    webPageNode(url, c.title, c.desc),
    crumbs([{ name: 'Home', url: ORIGIN + '/' }, { name: 'Services', url: ORIGIN + '/services/' }, { name: `AI Automation ${c.city}`, url }]),
    serviceNode(url, `AI Automation, MCP Servers & Custom Software — ${c.city}`, c.desc, [c.country, 'Worldwide']),
    faqNode(url, c.faqs)
  ];
  const sections = c.sections.map(([h, p]) => `<h2>${h}</h2>\n    <p>${p}</p>`).join('\n    ');
  const html = head(c.title, c.desc, url, graph, 'article') + CHROME_TOP + bodyHtml({ kicker: c.kicker, h1: c.h1, answer: c.answer, sections, faqs: c.faqs, related: c.related }) + CHROME_BOTTOM;
  write(rel, html);
}

/* =====================================================================
 * D. GLOBAL INSIGHT / BUYER GUIDES (6)
 * ===================================================================== */
const INSIGHTS = [
  {
    slug: '3d-scanning-cost-guide', title: '3D Scanning Cost in 2027: Part Metrology, Factory LiDAR & Scan-to-BIM Pricing Factors',
    h1: 'How Much Does 3D Scanning Cost in 2027?',
    kicker: 'Buyer Guide · 3D Scanning · Global',
    desc: 'What drives 3D scanning prices in 2027: part metrology from $150–$600 per part, factory LiDAR from $2–$8 per m², Scan-to-BIM by LOD, plus travel, formats and turnaround — a practical budgeting guide for buyers.',
    answer: '<strong>3D scanning pricing depends on four variables: object size, required accuracy, deliverable type and site logistics.</strong> As a 2027 planning guide, simple mechanical parts scanned and modelled typically range from a few hundred dollars per part, on-site industrial LiDAR from a few thousand dollars per day of capture plus processing, and Scan-to-BIM from per-square-metre rates that rise with LOD 200 → 400. Always compare quotes on identical scope: accuracy, file formats, LOD, number of parts/floors and turnaround.',
    sections: [
      ['Typical 2027 price ranges (planning estimates)', `<table class="spk-tbl"><thead><tr><th>Scope</th><th>Typical driver</th><th>Planning range (USD, excl. travel)</th></tr></thead><tbody>
<tr><td>Small mechanical part scan + CAD</td><td>Part size, features, parametric vs mesh</td><td>$150–$600 per part (volume discounts for 5+)</td></tr>
<tr><td>Complex part / reverse engineering with tolerances</td><td>Freeform surfaces, mating fits, drawings</td><td>$500–$2,500 per part</td></tr>
<tr><td>GD&amp;T inspection report vs nominal CAD</td><td>Number of callouts, report template</td><td>$150–$900 per part / batch</td></tr>
<tr><td>Factory / plant LiDAR capture</td><td>Area, density, registration, shutdown window</td><td>From $2–$8 per m², or $2,500–$7,500 per capture day + processing</td></tr>
<tr><td>Scan-to-BIM (Revit / IFC)</td><td>Area, LOD 200/300/400, MEP detail</td><td>From $8–$35 per m² depending on LOD and complexity</td></tr>
<tr><td>UAV photogrammetry / stockpile volumes</td><td>Site size, control points, aerial permissions</td><td>From $900–$4,500 per site</td></tr>
</tbody></table>`],
      ['What actually drives the price', '<ul><li><strong>Size and number of objects:</strong> a single bracket takes minutes to scan; a factory requires dozens of scan stations and registration.</li><li><strong>Accuracy and resolution:</strong> ±0.02 mm metrology uses different hardware and QA than ±5 mm as-built capture.</li><li><strong>Deliverable depth:</strong> raw point cloud < measured drawings < parametric CAD < LOD 400 BIM < inspection reports.</li><li><strong>Site logistics:</strong> travel, inductions, permits, night or shutdown work, height access and remote locations.</li><li><strong>Turnaround:</strong> standard scheduling versus rush delivery.</li></ul>'],
      ['How to budget a first project', 'Start with the highest-value question: do you need a point cloud, a CAD model, a BIM model or an inspection report? Send sample photos, drawings and the tolerance that matters. Ask for a fixed-scope quote that states accuracy, file formats, number of review rounds and delivery date. A two-stage approach — quick scan and feasibility check first, full modelling second — reduces risk on large or uncertain sites.'],
      ['Ways to reduce cost without losing quality', '<ul><li>Courier small parts rather than paying for a site visit.</li><li>Group parts or floors into one batch.</li><li>Provide existing drawings and your CAD/BIM template.</li><li>Accept standard turnaround and a cloud point-cloud preview instead of multiple site meetings.</li><li>Capture during a planned shutdown when access is faster and safer.</li></ul>']
    ],
    faqs: [
      { q: 'Why do 3D scanning quotes vary so much?', a: 'Because vendors quote different scopes: a raw scan is not the same as parametric CAD or LOD 400 BIM, and accuracy, travel and turnaround change effort. Compare line by line on accuracy, formats, LOD and review rounds.' },
      { q: 'Is it cheaper to scan on-site or courier parts?', a: 'For small and medium mechanical parts, couriering to a metrology lab is usually cheaper and faster than mobilising a crew. On-site capture wins for large assemblies, plants and buildings.' },
      { q: 'How long does a typical project take?', a: 'Simple parts: 3–7 working days from receipt. Complex reverse engineering: 1–3 weeks. Factory or building capture: 1–2 days on site, with point clouds in about a week and BIM/CAD models in 1–3 weeks.' },
      { q: 'Do you provide fixed-price quotes?', a: 'Yes. After reviewing photos, drawings or area schedules we provide a fixed-scope proposal with milestones so budgets do not drift.' }
    ],
    hubTag: '3D Scanning · Buyer Guide'
  },
  {
    slug: 'scan-to-cad-reverse-engineering', title: 'Scan-to-CAD & Reverse Engineering in 2027: Process, Accuracy & File Formats',
    h1: 'Scan-to-CAD &amp; Reverse Engineering: A Practical 2027 Guide',
    kicker: 'Technical Guide · Reverse Engineering · ±0.02 mm',
    desc: 'How Scan-to-CAD reverse engineering works: 3D scanning at ±0.02 mm, alignment, parametric CAD rebuild (STEP, IGES, X_T, SolidWorks, Fusion 360), GD&T checks, timelines and when to choose mesh vs parametric solid.',
    answer: '<strong>Scan-to-CAD reverse engineering converts a physical part into a parametric 3D CAD model.</strong> The part is captured with blue-laser or structured-light 3D scanning (up to ±0.02 mm), cleaned and aligned, sketched into solids with dimensioned features, and checked against the scan. Outputs are native CAD (STEP, IGES, X_T, SLDPRT, F3D), drawings and 3D-printable meshes — letting manufacturers remake obsolete, broken or undocumented parts.',
    sections: [
      ['When reverse engineering is the right call', '<ul><li>The original drawings, CAD or tooling are lost or owned by a supplier who no longer exists.</li><li>A spare part is obsolete and lead times are long or minimum order quantities are high.</li><li>A part failed or wore and must be reproduced or improved.</li><li>An existing product needs modification or a new variant without a full redesign.</li><li>Commercial off-the-shelf parts are unavailable in your region or need local manufacturing.</li></ul>'],
      ['The Scan-to-CAD process step by step', '<ol><li><strong>Brief and NDA:</strong> share photos, dimensions, critical fits, material and how the part will be made (CNC, casting, 3D printing).</li><li><strong>3D scan:</strong> non-contact blue-laser or structured-light capture at up to ±0.02 mm; surfaces prepared only if strictly needed.</li><li><strong>Clean and align:</strong> noise removal, registration of multiple scans, coordinate system choice.</li><li><strong>Rebuild as CAD:</strong> choose hybrid (mesh + exact features) or fully parametric solids for critical mating dimensions and tolerances.</li><li><strong>Validate:</strong> overlay CAD against the scan, measure critical features, share screenshots for review.</li><li><strong>Deliver:</strong> native CAD, STEP/IGES, drawings, STL/3MF if printing is needed.</li></ol>'],
      ['Parametric solid, hybrid or mesh?', '<table class="spk-tbl"><thead><tr><th>Output</th><th>Best for</th><th>Limits</th></tr></thead><tbody><tr><td>Parametric solid (STEP, IGES, X_T, SLDPRT)</td><td>Machining, modifications, drawings, tooling</td><td>Takes longer on organic or freeform surfaces</td></tr><tr><td>Hybrid (exact features + surface NURBS)</td><td>Castings, housings, impellers with freeform areas</td><td>Need CAD expertise to modify organic surfaces</td></tr><tr><td>Mesh (STL, 3MF, OBJ)</td><td>3D printing, visualisation, fit checks</td><td>Not ideal for dimensioned drawings or CNC programming</td></tr></tbody></table>'],
      ['Accuracy expectations and pitfalls', 'Scan accuracy is not CAD accuracy. Expect ±0.02 mm capture on metrology-grade hardware, but modelled features must match the tolerances that matter for function. Threads, splines, bearing seats and seals should be specified explicitly rather than traced. Worn surfaces are idealised to nominal geometry unless you explicitly want the worn shape. Paint, rust and burrs are addressed during capture or modelling.']
    ],
    faqs: [
      { q: 'Can any broken part be reverse engineered?', a: 'Usually yes, unless pieces are missing that cannot be inferred. We reconstruct missing geometry from symmetry, mating parts or engineering judgement and mark assumptions for your approval.' },
      { q: 'How long does Scan-to-CAD take?', a: 'Simple prismatic parts often take 3–5 working days after receipt. Complex freeform or multi-part assemblies take 1–3 weeks depending on review cycles.' },
      { q: 'Will the new part fit without rework?', a: 'We focus modelling on functional mating dimensions and run a CAD-vs-scan check. For high-risk fits we recommend a quick 3D-printed or machined test piece before full production.' },
      { q: 'Do you keep our CAD confidential?', a: 'Yes. NDAs on request, tracked part handling and secure transfer. Working files can be deleted after sign-off.' }
    ],
    hubTag: 'Reverse Engineering · Guide'
  },
  {
    slug: 'lidar-vs-photogrammetry', title: 'LiDAR vs Photogrammetry in 2027: Accuracy, Cost, Speed & When to Use Each',
    h1: 'LiDAR vs Photogrammetry: Which 3D Capture Method Should You Use?',
    kicker: 'Technical Guide · 3D Capture · LiDAR &amp; UAV',
    desc: 'Compare terrestrial LiDAR and drone photogrammetry for 3D scanning projects: accuracy, speed, cost, what each captures well, glass/black-shiny surfaces, stockpiles, buildings and combining both for best results.',
    answer: '<strong>Use LiDAR when you need high accuracy, reliable capture in low light and direct measurement of complex structures, interiors or dark and reflective surfaces; use photogrammetry when you need fast, affordable coverage of large outdoor areas with realistic textured visuals.</strong> Many projects combine both: terrestrial LiDAR for control, interiors and complex plant, plus UAV photogrammetry for roofs, stockpiles and site context.',
    sections: [
      ['Head-to-head comparison', `<table class="spk-tbl"><thead><tr><th>Factor</th><th>Terrestrial / mobile LiDAR</th><th>UAV photogrammetry</th></tr></thead><tbody>
<tr><td>Accuracy</td><td>2–5 mm local, ±5–10 mm global typical</td><td>1–3 cm typical with good control points</td></tr>
<tr><td>Speed over large areas</td><td>Slower; many scan stations</td><td>Very fast: hectares in a flight</td></tr>
<tr><td>Interiors &amp; underground</td><td>Excellent</td><td>Not suitable (no GPS, tight spaces)</td></tr>
<tr><td>Thin / complex geometry</td><td>Captures pipes, cables, edges directly</td><td>Struggles with thin, shiny or moving objects</td></tr>
<tr><td>Visual texture</td><td>Colourised point cloud or photos</td><td>Photorealistic mesh</td></tr>
<tr><td>Cost driver</td><td>Scan days + registration + modelling</td><td>Flight time + control + processing</td></tr>
</tbody></table>`],
      ['Choose LiDAR for these jobs', 'Factories, refineries, plants, buildings and interiors; as-builts and Scan-to-BIM; underground and tunnels; pipe spools and structural steel; clash detection; anything where millimetres matter or where conditions are dark, dusty or without GPS. Terrestrial LiDAR also measures vertical surfaces, pipes and interiors that photogrammetry cannot reach.'],
      ['Choose photogrammetry for these jobs', 'Large open sites: quarries, stockpiles, earthworks, construction progress, solar and agricultural land, roofs and exteriors. It delivers a photorealistic model that stakeholders understand immediately. For stockpile volumetrics, check accuracy against ground control or a LiDAR check scan.'],
      ['Hybrid capture: often the best answer', 'For a mine or large industrial site, we fly UAV photogrammetry for site context, stockpiles and roofs, then use terrestrial LiDAR for the plant, structures and control. Aligning both in one coordinate system gives accurate measurements where needed plus a complete, visual model for planning and communication.'],
      ['Practical planning checklist', '<ul><li>What decision will the data drive, and what accuracy does it need?</li><li>Indoor, outdoor or both?</li><li>Shiny, dark, transparent or moving surfaces present?</li><li>Are control points, airspace permissions and site inductions available?</li><li>What file formats does your CAD, BIM or GIS team need?</li></ul>']
    ],
    faqs: [
      { q: 'Is photogrammetry accurate enough for stockpile volumes?', a: 'Yes for most inventory purposes when flown with ground control points and good overlap — typically around 1–3% volume accuracy. For tighter tolerances, pair it with terrestrial LiDAR check scans.' },
      { q: 'Can LiDAR scan shiny or black surfaces?', a: 'LiDAR handles most dark and reflective industrial surfaces better than photogrammetry, though mirror-like or glass surfaces return poor data and are bridged or modelled. Surfaces are cleaned and verified during registration.' },
      { q: 'How much does a UAV vs LiDAR survey cost?', a: 'UAV photogrammetry is usually the lower-cost option per hectare for open sites; LiDAR costs more per day but provides millimetre-level interior and structural data. Hybrid scopes often give the best value for complex sites.' },
      { q: 'Which method is better for a building interior?', a: 'Terrestrial LiDAR or mobile SLAM — photogrammetry needs GPS and clear sightlines and struggles inside buildings. LiDAR captures rooms, ceilings, MEP and stairwells reliably.' }
    ],
    hubTag: '3D Capture · LiDAR & Photogrammetry'
  },
  {
    slug: 'ai-automation-cost-guide', title: 'AI Automation Cost in 2027: MCP Servers, AI Agents, WhatsApp Bots & RAG Budgets',
    h1: 'How Much Does AI Automation Cost in 2027?',
    kicker: 'Buyer Guide · AI Automation · 2027 budgets',
    desc: 'A practical 2027 guide to AI automation costs: discovery and pilot budgets, MCP server and AI agent build ranges, WhatsApp onboarding bots, RAG assistants, running costs and how to structure fixed-scope phases.',
    answer: '<strong>AI automation costs in 2027 are driven by integrations, data quality and governance — not just the AI model.</strong> As a planning guide: focused pilots or single automation workflows often fall in the low-thousands, production MCP integrations and WhatsApp onboarding agents around $5k–$25k, and multi-agent or enterprise RAG platforms from $20k upward, plus modest monthly running costs for cloud and model usage. Fixed-scope phases with clear acceptance criteria keep budgets predictable.',
    sections: [
      ['Typical 2027 project ranges (planning estimates)', `<table class="spk-tbl"><thead><tr><th>Project type</th><th>Typical scope</th><th>Planning budget (USD)</th></tr></thead><tbody>
<tr><td>Automation pilot / proof of value</td><td>One workflow, one integration, evaluation metrics</td><td>$1,500–$5,000</td></tr>
<tr><td>Custom MCP server</td><td>Secure tool server exposing 5–20 operations + auth + docs</td><td>$3,000–$12,000</td></tr>
<tr><td>WhatsApp / web AI onboarding agent</td><td>Conversation flow, OCR, CRM/email handoff, compliance controls</td><td>$5,000–$25,000</td></tr>
<tr><td>Private RAG assistant</td><td>Document pipeline, permissions, evaluation, chat UI</td><td>$6,000–$30,000</td></tr>
<tr><td>Multi-agent workflow platform</td><td>Several agents, orchestration, dashboards, audit logs</td><td>$20,000+</td></tr>
<tr><td>Running costs</td><td>Cloud hosting, model/API usage, monitoring, support</td><td>From ~$100–$1,500 per month depending on volume</td></tr>
</tbody></table>`],
      ['What drives the cost', '<ul><li><strong>Integrations:</strong> ERP, CRM, accounting and legacy systems vary widely in API quality.</li><li><strong>Data readiness:</strong> clean, permissioned documents make RAG cheaper; messy data adds pipeline work.</li><li><strong>Compliance &amp; security:</strong> SSO, audit logs, data residency, PII redaction and human-in-the-loop approvals.</li><li><strong>Evaluation:</strong> measuring accuracy and preventing regressions is part of a production system, not an add-on.</li></ul>'],
      ['How to structure a sensible budget', 'Phase 1 (2–4 weeks): discovery, data audit and a measurable pilot on one workflow. Phase 2: production build with security, monitoring and training. Phase 3: expansion to more workflows and continuous improvement. Ask for fixed-scope proposals with acceptance criteria and a handover plan so you are not locked into a vendor.'],
      ['Ways to keep costs under control', '<ul><li>Start with one high-volume, rules-heavy workflow.</li><li>Use open standards (MCP, REST, webhooks) and keep code in your own accounts.</li><li>Prefer smaller/task-specific models where they pass evaluation.</li><li>Reuse existing identity, storage and ticketing tools.</li><li>Cap autonomy with approvals where the cost of a mistake is high.</li></ul>']
    ],
    faqs: [
      { q: 'Are AI automation projects worth it for SMEs?', a: 'When they target repetitive, high-volume work — lead intake, quoting, document handling, onboarding — payback is usually months. Start with a small pilot and measure hours saved and error rates before scaling.' },
      { q: 'What are the ongoing costs after launch?', a: 'Cloud hosting and model usage are typically modest, plus monitoring, evaluation and small improvements. We hand over documentation so your team or any developer can maintain the system.' },
      { q: 'Who owns the code and data?', a: 'You do. We build in your repositories and cloud accounts with documentation and a handover session.' },
      { q: 'How long until production?', a: 'A pilot can be live in 2–4 weeks. Production MCP servers and agents typically take 4–8 weeks depending on integrations and compliance requirements.' }
    ],
    hubTag: 'AI Automation · Buyer Guide'
  },
  {
    slug: 'mcp-server-development-cost', title: 'MCP Server Development in 2027: Cost, Timeline, Architecture & Security Checklist',
    h1: 'MCP Server Development: Cost, Timeline &amp; Security Checklist (2027)',
    kicker: 'Technical Guide · Model Context Protocol · MCP',
    desc: 'What a custom Model Context Protocol (MCP) server costs in 2027, what it includes, timeline, architecture patterns, OAuth vs API keys, tool design, audit logging and a security checklist for exposing business systems to AI assistants.',
    answer: '<strong>A production MCP server lets AI assistants such as Claude, ChatGPT, Copilot and Cursor securely call your business systems through well-defined tools.</strong> A focused MCP server exposing 5–20 operations typically takes 2–6 weeks and costs roughly $3k–$12k in 2027, depending on integrations, authentication (OAuth 2.1 or scoped API keys), hosting and audit requirements. The expensive parts are usually the backend integrations and security review — not the MCP protocol itself.',
    sections: [
      ['What an MCP server includes', '<ul><li><strong>Tool design:</strong> clear names, JSON schemas, validation, pagination and helpful error messages so models call tools correctly.</li><li><strong>Authentication:</strong> OAuth 2.1 with PKCE for user-context tools, scoped API keys for service agents, and role/tenant isolation.</li><li><strong>Backend adapters:</strong> connectors to ERP, CRM, databases, ticketing, files and internal APIs.</li><li><strong>Governance:</strong> audit logs of every call, rate limits, read/write separation where needed and human approval for risky actions.</li><li><strong>Discovery &amp; docs:</strong> \`.well-known/mcp.json\`, streaming HTTP endpoint, tool catalog and examples.</li></ul>'],
      ['Timeline and budget by scope', `<table class="spk-tbl"><thead><tr><th>Phase</th><th>Typical duration</th><th>What you get</th></tr></thead><tbody>
<tr><td>Discovery &amp; tool map</td><td>2–5 days</td><td>Use cases, tool list, auth model, risks, fixed-scope proposal</td></tr>
<tr><td>Read-only MCP server</td><td>1–2 weeks</td><td>3–8 safe read tools, hosted, tested with a real client</td></tr>
<tr><td>Write / workflow tools</td><td>1–3 weeks</td><td>Scoped write actions, approvals, audit logging, rate limits</td></tr>
<tr><td>OAuth / SSO integration</td><td>1–2 weeks</td><td>OAuth 2.1 authorisation server connection, consent, token validation</td></tr>
<tr><td>Hardening &amp; handover</td><td>3–5 days</td><td>Security review, monitoring, docs, training, source code in your accounts</td></tr>
</tbody></table>`],
      ['MCP security checklist', '<ul><li>Least-privilege scopes per tool; never expose raw database admin credentials.</li><li>Validate and bound every input; reject prompt-injection-friendly free-form queries where structured input works.</li><li>Authenticate every request, verify token audience/issuer/expiry and isolate tenants.</li><li>Log tool calls with actor, arguments hash, result status and timestamp.</li><li>Rate-limit and add confirmation/approval for destructive or high-value writes.</li><li>Return only the minimum data the model needs; mask personal data where possible.</li><li>Test with adversarial prompts during review.</li></ul>'],
      ['API key vs OAuth: which to use', 'API keys are simple and fine for internal or headless agents where keys can be rotated and scoped. For interactive assistants acting on behalf of a person, prefer OAuth 2.1 with PKCE so tokens are short-lived, tied to an identity and revocable. Production servers often accept both: OAuth for staff clients and scoped keys for automation.']
    ],
    faqs: [
      { q: 'Do we need an MCP server if we already have REST APIs?', a: 'MCP adds a model-friendly contract: tool names, descriptions, input schemas, pagination and safe error messages that AI clients can discover automatically. It saves every assistant from reinventing prompt boilerplate and gives you one place for auth and audit.' },
      { q: 'Which AI clients can use an MCP server?', a: 'Claude, ChatGPT (via connectors), Cursor, VS Code, Copilot Studio and custom agents using the MCP standard over streaming HTTP or stdio bridges such as mcp-remote.' },
      { q: 'Where is the MCP server hosted?', a: 'Commonly Cloudflare Workers, your cloud account (AWS, Google Cloud, Azure) or on-premise behind a private gateway. We deploy in your accounts so you retain control.' },
      { q: 'What does ongoing maintenance involve?', a: 'Monitoring, token/key rotation, updating tool schemas as systems change, and occasional evaluation of new models. Many clients run a small monthly support retainer.' }
    ],
    hubTag: 'MCP · Engineering Guide'
  },
  {
    slug: 'offshore-ai-development-south-africa', title: 'Offshore AI Development from South Africa: Cost, Time Zones, Skills & Compliance (2027)',
    h1: 'Offshore AI Development from South Africa: Why Global Teams Choose It',
    kicker: 'Buyer Guide · Global teams · South Africa',
    desc: 'Why companies in the US, UK, Europe, Australia and the Gulf outsource AI, MCP and software development to South Africa: senior talent, favourable rates, 1–2 hour UK overlap, strong English, data-protection awareness and local cloud regions.',
    answer: '<strong>South Africa has become a practical offshore destination for AI, MCP and custom software development:</strong> senior English-speaking engineers, rates well below US/UK/EU agencies, time-zone overlap with Europe and the Gulf, and growing cloud regions (including Google Cloud africa-south1 in Johannesburg). For regulated data, POPIA-aware delivery and data-residency choices matter — pair it with clear contracts, NDAs and architecture reviews.',
    sections: [
      ['Why South Africa for AI and software', '<ul><li><strong>Senior full-stack and AI engineers:</strong> strong talent in Python, TypeScript, cloud, data and AI engineering.</li><li><strong>Time zones:</strong> SAST (UTC+2) sits 1–2 hours ahead of London, 2 hours behind Dubai, overlapping Europe and the Gulf all day; async with the US and Australia.</li><li><strong>Cost advantage:</strong> often 40–60% lower blended rates than equivalent Western European, UK or US agencies.</li><li><strong>English-first delivery</strong> with a strong technical writing culture.</li></ul>'],
      ['Compliance realities to plan for', 'South Africa’s Protection of Personal Information Act (POPIA) is broadly GDPR-aligned. If your customers are in the EU or UK, you still need appropriate contractual safeguards; for South African data, Google Cloud’s Johannesburg region offers local residency. Whatever the destination, define data classification, residency, retention and access controls in the contract and architecture.'],
      ['How to run a successful offshore engagement', '<ul><li>Start with a small, fixed-scope discovery or pilot with clear acceptance criteria.</li><li>Require code in your repositories, CI/CD and SSO from day one.</li><li>Weekly demos, written decisions and a named technical lead on both sides.</li><li>Design for observability and document runbooks before handover.</li><li>Treat AI features as products: evaluate accuracy, cost and failure modes.</li></ul>'],
      ['Where Ionity Global fits', 'Ionity Global (Pty) Ltd is a South African Native-AI and software engineering company in Roodepoort delivering MCP servers, AI agents, AIoT/edge systems, 3D scanning and AEO visibility to clients in South Africa, the UK, Europe, the Gulf, North America and Australia. We keep the model senior-only and fixed-scope, with optional on-site visits for discovery and 3D capture.']
    ],
    faqs: [
      { q: 'Is South Africa a good option for AI development?', a: 'Yes for many teams: senior talent, cost advantage, English proficiency and time zones that overlap Europe and the Middle East. Validate any vendor with a small paid pilot and clear code-ownership terms.' },
      { q: 'How do time zones work with South Africa?', a: 'SAST is UTC+2: 1–2 hours ahead of London, 2 hours behind Dubai, 6–7 hours ahead of US/Canada east coast and 8–9 hours behind Sydney. Schedule overlap hours daily and work asynchronously otherwise.' },
      { q: 'Does POPIA matter to foreign clients?', a: 'It applies to personal data processed in South Africa and is broadly GDPR-aligned. For EU/UK personal data, put appropriate contracts and residency in place; Johannesburg has a Google Cloud region if local hosting is useful.' },
      { q: 'How do we protect our IP?', a: 'Sign an NDA, require all code and infrastructure in your own accounts, use per-developer access with audit logs, and include IP assignment in the master agreement.' }
    ],
    hubTag: 'Offshore Delivery · Buyer Guide'
  }
];

for (const a of INSIGHTS) {
  const url = `${ORIGIN}/insights/${a.slug}/`;
  const graph = [
    webPageNode(url, a.title, a.desc),
    crumbs([{ name: 'Home', url: ORIGIN + '/' }, { name: 'Insights', url: ORIGIN + '/insights/' }, { name: a.h1.replace(/&amp;/g, '&'), url }]),
    { '@type': 'Article', '@id': url + '#article', headline: a.title, description: a.desc, author: { '@type': 'Person', name: 'Johan Wilhelm van Antwerp', worksFor: { '@id': ORG_ID } }, publisher: { '@id': ORG_ID }, datePublished: TODAY, dateModified: TODAY, mainEntityOfPage: { '@id': url + '#webpage' }, inLanguage: 'en-ZA' },
    faqNode(url, a.faqs)
  ];
  const html = head(a.title, a.desc, url, graph, 'article') + CHROME_TOP + bodyHtml({ kicker: a.kicker, h1: a.h1, answer: a.answer, sections: a.sections.map(([h, p]) => `<h2>${h}</h2>\n    ${p.startsWith('<') ? p : `<p>${p}</p>`}`).join('\n    '), faqs: a.faqs, related: [['/insights/', 'All Insights'], ['/services/', 'All Services'], ['/3dscan/', '3D Scanning Services'], ['/contact.html', 'Contact Ionity']] }) + CHROME_BOTTOM;
  write(`insights/${a.slug}`, html);
}

/* =====================================================================
 * HUBS, SITEMAP, LLMS, SEARCH INDEX, INTERNAL LINKS
 * ===================================================================== */
// Insights hub cards
{
  const f = path.join(ROOT, 'insights', 'index.html');
  let hub = fs.readFileSync(f, 'utf8');
  const re = /<div class="hub-cards">([\s\S]*?)<\/div>/;
  const m = hub.match(re);
  if (m) {
    let add = '';
    INSIGHTS.forEach((a, i) => {
      if (m[1].includes(`/insights/${a.slug}/`)) return;
      add += `<article class="hub-item"><span class="kicker">${esc(a.hubTag || 'Guide')} · 2027</span><h3><a href="/insights/${a.slug}/" style="color:inherit;text-decoration:none">${esc(a.title.replace(/ in 2027| \(2027\)/g, ''))}</a></h3><p>${esc(a.desc)}</p><a class="tag" href="/insights/${a.slug}/">Read the guide →</a></article>`;
    });
    if (add) { hub = hub.replace(re, `<div class="hub-cards">${m[1]}${add}</div>`); fs.writeFileSync(f, hub, 'utf8'); console.log('insights hub cards added'); }
  } else console.log('insights hub-cards container not found');
}

// Sitemap
{
  const f = path.join(ROOT, 'sitemap.xml'); let sm = fs.readFileSync(f, 'utf8'); let added = 0;
  for (const p of newPages) {
    if (sm.includes(`<loc>${p.url}</loc>`)) continue;
    const pr = p.rel.startsWith('3dscan/') ? '0.90' : p.rel.startsWith('insights/') ? '0.84' : '0.86';
    sm = sm.replace('</urlset>', `  <url>\n    <loc>${p.url}</loc>\n    <lastmod>${TODAY}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>${pr}</priority>\n  </url>\n</urlset>`);
    added++;
  }
  fs.writeFileSync(f, sm, 'utf8'); console.log('sitemap: added', added, 'urls; total', (sm.match(/<loc>/g) || []).length);
}

// llms.txt global section
{
  const f = path.join(ROOT, 'llms.txt'); let s = fs.readFileSync(f, 'utf8');
  if (!s.includes('## Global Markets, Industries & 2027 Buyer Guides')) {
    const lines = newPages.map(p => {
      const html = fs.readFileSync(path.join(ROOT, ...p.rel.split('/'), 'index.html'), 'utf8');
      const desc = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '';
      const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1] || p.rel;
      return `- [${title.replace(/&amp;/g, '&')}](${p.url}): ${desc.replace(/&amp;/g, '&')}`;
    }).join('\n');
    const section = `## Global Markets, Industries & 2027 Buyer Guides (added 2026-12-24)\n\n${lines}\n\n`;
    const anchor = '## Markdown for AI Agents';
    if (s.includes(anchor)) s = s.replace(anchor, section + anchor); else s = s.trimEnd() + '\r\n\r\n' + section;
    fs.writeFileSync(f, s, 'utf8'); console.log('llms.txt global section added, len', s.length);
  } else console.log('llms global section already present');
}

// search-index.json
{
  const f = path.join(ROOT, 'search-index.json'); const si = JSON.parse(fs.readFileSync(f, 'utf8')); let added = 0;
  for (const p of newPages) {
    if (si.items.some(it => it.url === p.url)) continue;
    const html = fs.readFileSync(path.join(ROOT, ...p.rel.split('/'), 'index.html'), 'utf8');
    const title = ((html.match(/<title>([^<]*)<\/title>/) || [])[1] || p.rel).replace(/&amp;/g, '&');
    const desc = ((html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '').replace(/&amp;/g, '&');
    const h1 = ((html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1] || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    const text = html.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
    si.items.push({ site: 'ionity.co.za', scope: p.rel.startsWith('3dscan/') ? 'ionity.co.za · 3D Scanning' : p.rel.startsWith('insights/') ? 'ionity.co.za · Insights' : 'ionity.co.za · Services', badge: p.rel.startsWith('3dscan/') ? 'ionity.co.za · 3D Scanning' : p.rel.startsWith('insights/') ? 'ionity.co.za · Buyer Guide' : 'ionity.co.za · Global', title, description: desc, keywords: [p.rel.replace(/-/g, ' '), 'Ionity Global', 'South Africa'].join(', '), headings: h1, body: text.slice(0, 1400), url: p.url, displayUrl: 'ionity.co.za/' + p.rel + '/', priority: 0.86, external: false });
    added++;
  }
  si.total_items = si.items.length; si.generated_at = new Date().toISOString();
  fs.writeFileSync(f, JSON.stringify(si)); console.log('search-index: added', added, 'items; total', si.items.length);
}

// internal links block on the 3D scanning page(s) + homepage
{
  const links = newPages.filter(p => p.rel.startsWith('3dscan/')).map(p => `<a class="tag" href="/${p.rel}/">${esc(p.rel.split('/')[1].replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()))}</a>`).join('');
  const block = `\n<section class="wrap" aria-label="Global and industry 3D scanning pages" style="padding-top:1rem;padding-bottom:2rem">\n  <p class="kicker">3D scanning · markets &amp; industries</p>\n  <h2>Global &amp; industry 3D scanning</h2>\n  <div class="tag-row">${links}<a class="tag" href="/3dscan/">All 3D scanning services</a><a class="tag" href="/insights/3d-scanning-cost-guide/">3D scanning cost guide</a></div>\n</section>\n`;
  for (const f of ['3dscan/index.html', '3dscan.html']) {
    try { let h = fs.readFileSync(path.join(ROOT, f), 'utf8'); if (!h.includes('aria-label="Global and industry 3D scanning pages"')) { if (!h.includes('</main>')) { console.log('no </main> in', f); continue; } h = h.replace(/<\/main>/, block + '</main>'); fs.writeFileSync(path.join(ROOT, f), h, 'utf8'); console.log('3d links added to', f); } } catch (e) { console.log('skip', f, e.message); }
  }
  const homeF = path.join(ROOT, 'index.html'); let home = fs.readFileSync(homeF, 'utf8');
  if (!home.includes('aria-label="Global delivery"')) {
    const items = [['3dscan/uae', '3D Scanning UAE'], ['3dscan/uk', '3D Scanning UK'], ['3dscan/usa', '3D Scanning USA'], ['3dscan/australia', '3D Scanning Australia'], ['3dscan/saudi-arabia', '3D Scanning Saudi Arabia'], ['3dscan/canada', '3D Scanning Canada'], ['3dscan/mining', 'Mining 3D Scanning'], ['3dscan/manufacturing', 'Manufacturing 3D Scanning'], ['3dscan/aerospace-automotive', 'Aerospace &amp; Automotive'], ['3dscan/construction-bim', 'Scan-to-BIM'], ['ai-automation-dubai', 'AI Automation Dubai'], ['ai-automation-london', 'AI Automation London'], ['ai-automation-sydney', 'AI Automation Sydney'], ['ai-automation-toronto', 'AI Automation Toronto'], ['insights/3d-scanning-cost-guide', '3D Scanning Cost Guide'], ['insights/ai-automation-cost-guide', 'AI Automation Cost Guide'], ['insights/mcp-server-development-cost', 'MCP Server Development'], ['insights/lidar-vs-photogrammetry', 'LiDAR vs Photogrammetry'], ['insights/scan-to-cad-reverse-engineering', 'Scan-to-CAD Guide'], ['insights/offshore-ai-development-south-africa', 'Offshore AI Development']];
    const tagHtml = items.map(([r, l]) => `<a class="tag" href="/${r}/">${l}</a>`).join('');
    const sec = `\n<section class="wrap" aria-label="Global delivery" style="padding-top:2rem;padding-bottom:2rem">\n  <p class="kicker">Global delivery · 2027</p>\n  <h2>3D scanning, Native-AI &amp; custom software — worldwide</h2>\n  <p style="max-width:860px;opacity:.86">From Roodepoort, South Africa we deliver remote and on-site projects for clients in the Gulf, UK, Europe, North America, Australia and Africa. Explore our market, industry and buyer-guide pages.</p>\n  <div class="tag-row">${tagHtml}</div>\n</section>\n`;
    if (home.includes('</main>')) { home = home.replace(/<\/main>/, sec + '</main>'); fs.writeFileSync(homeF, home, 'utf8'); console.log('global delivery section added to homepage'); } else console.log('homepage </main> not found');
  }
}

fs.writeFileSync(path.join(ROOT, '_build', 'seo-global-urls.json'), JSON.stringify(newPages.map(p => p.url), null, 2), 'utf8');
console.log(`Generated ${newPages.length} global pages (3D markets 6, 3D industries 4, AI cities 4, insights 6).`);
