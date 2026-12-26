# Case Study: ionity.co.za AEO Sprint

> **Source:** https://ionity.co.za/case-studies/ionity-co-za-aeo-sprint/  
> **Summary:** How Ionity Global ran its AEO Visibility Sprint on ionity.co.za: hreflang repair, 21 new answer pages, connected schema and sitemap growth 51 to 75.  
> **Publisher:** Ionity Global (Pty) Ltd · Roodepoort, Gauteng, South Africa · [ionity.co.za](https://ionity.co.za/) · independent of IONITY GmbH European EV charging  
> **Last updated:** 2026-12-24 · Policy 986 AED

Case Study · Own Platform Sprint

In December 2026 Ionity Global ran its own AEO Visibility Sprint on ionity.co.za and seo.ionity.co.za. ionity.co.za grew from 51 to 72 sitemap URLs, gained 21 server-rendered answer pages, had a fake same-URL hreflang cluster repaired on 56 files, and scored 90/100 on the public AEO audit; seo.ionity.co.za went from 1 to 24 URLs and 97/100.

## Before and after

| Metric | Before | After |
| --- | --- | --- |
| Sitemap URLs | 51 | **72** (plus 2 Afrikaans pages and the AEO landing = 75) |
| Answer pages under hubs | 0 | **21** (15 wiki + 5 insights + SEOPilot product page) |
| Hreflang | Fake cluster on 56 files | Valid `en` + `x-default`; `af` added for localisation |
| Public AEO audit score | Not scored | **90/100 (A)** |
| On-site search index | 85 items | 106+ items |
| Indexing | Sitemap only | IndexNow GitHub Action fired on push (success) |

## What we did

1. **Audited** — built a public 100-point audit CLI across six pillars (server-render, head, entity schema, international, AEO files, index depth).
2. **Repaired the head** — removed the fake hreflang cluster and false locale alternates from every built page.
3. **Built the machine layer** — connected JSON-LD, llms.txt/llms-full.txt updates, search index and sitemaps.
4. **Published answer pages** — 15 glossary terms, 5 technical briefs and the SEOPilot product page, each with FAQ, schema and internal links; re-linked both hubs.
5. **Indexed and proved** — pushed to GitHub Pages, ran the IndexNow workflow, and re-ran the audit for the before/after scorecard.

## The same sprint on our SaaS host

On [seo.ionity.co.za](https://seo.ionity.co.za/) we fixed a classic single-page-app trap: `robots.txt`, `sitemap.xml`, `llms.txt` and `/.well-known/agent-card.json` were all returning the HTML page with HTTP 200. We added real static files, rebuilt the head with a connected schema graph, published 22 answer pages plus the OAuth POC app, and raised the public score from effectively zero to **97/100**.

**Operator:** Ionity Global (Pty) Ltd, Roodepoort. **Tools:** Ionity AEO audit CLI, zero-mutation generators, SEOPilot with AEDi. **Want the same?** Start with a [free AEO score](https://seo.ionity.co.za/tools/aeo-score-checker/) or [talk to Ionity](https://ionity.co.za/contact.html).

## Frequently Asked Buyer Questions

### What was the biggest technical problem found?

Every page emitted a fake hreflang cluster — en-ZA, en-US, en-GB, en and x-default all pointing at the same URL — plus false og:locale:alternate values. It was replaced with a valid en + x-default declaration, later extended with Afrikaans alternates.

### How long did the work take?

The core sprint was executed in a single working day using the Ionity generator tooling and reviewed before pushing to GitHub Pages. The public report was produced the same day with the 100-point audit CLI.

### Were any existing pages changed?

Only approved head tags were changed (hreflang and og:locale fixes). Everything else was additive: new wiki, insight, software, city and localisation pages plus sitemaps, llms.txt, llms-full.txt and search index updates.

### What results are not claimed yet?

Search rankings and AI citations take weeks to months to move. We report leading indicators only — score, live pages, valid schema, sitemap growth, indexing submissions — and track rankings via Search Console and the AI citation panel monthly.

[Start a Project With Ionity](https://ionity.co.za/contact.html)
[WhatsApp +27 64 699 9877](https://wa.me/27646999877)
[Run a Free AEO Score](https://seo.ionity.co.za/aeo-visibility/)

Related Ionity Pages

[AEO Visibility Engine ↗](https://ionity.co.za/aeo-visibility/)[Engineering Glossary (15 terms) ↗](https://ionity.co.za/wiki/)[Technical Insights ↗](https://ionity.co.za/insights/)[Run Your Free AEO Score ↗](https://seo.ionity.co.za/aeo-visibility/)[All Case Studies ↗](https://ionity.co.za/case-studies/)

---

_Canonical HTML page: https://ionity.co.za/case-studies/ionity-co-za-aeo-sprint/ · Agent guide: https://ionity.co.za/agents.md · Markdown directory: https://ionity.co.za/markdown/index.md_
