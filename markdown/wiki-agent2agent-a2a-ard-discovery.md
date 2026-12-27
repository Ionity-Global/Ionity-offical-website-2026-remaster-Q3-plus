# Agent2Agent (A2A) & Agent Resource Discovery (ARD)

> **Source:** https://ionity.co.za/wiki/agent2agent-a2a-ard-discovery/  
> **Summary:** Agent2Agent (A2A) and Agent Resource Discovery (ARD) are machine-readable manifests published under /.well-known/ that let autonomous agents discover…  
> **Publisher:** Ionity Global (Pty) Ltd · Roodepoort, Gauteng, South Africa · [ionity.co.za](https://ionity.co.za/) · independent of IONITY GmbH European EV charging  
> **Last updated:** 2026-12-24 · Policy 986 AED

Engineering Glossary · DefinedTerm

Agent2Agent (A2A) and Agent Resource Discovery (ARD) are machine-readable manifests published under /.well-known/ that let autonomous agents discover what an organisation does, how to call its services and which cryptographic identity (did:web) it claims — without scraping the website.

## The files Ionity publishes

| Endpoint | Purpose |
| --- | --- |
| `/.well-known/agent-card.json` | A2A agent card: provider, capabilities, skills and endpoints. |
| `/.well-known/ard.json` | Agent Resource Discovery envelope indexing the card, MCP manifests, llms.txt and search API. |
| `/.well-known/did.json` | W3C `did:web` identity document linked to official service endpoints. |
| `/.well-known/mcp.json` | Machine-readable MCP server manifest for procurement and IDE agents. |
| `/.well-known/security.txt` | RFC 9116 security contact and disclosure policy. |

## Why it matters for 2027 procurement

Enterprise buyers increasingly delegate research to autonomous agents and IDE assistants. A signed, structured discovery layer lets those agents verify capabilities and contact routes in milliseconds. The same files are generated zero-mutation for client websites by [SEOPilot](https://seo.ionity.co.za/). Related: [Zero-Mutation Additive SEO](https://ionity.co.za/wiki/zero-mutation-additive-seo/).

## Frequently Asked Buyer Questions

### What is an A2A agent card?

It is a JSON document that describes an agent or service: who provides it, what tasks it can perform, its input and output modes, and the endpoint an agent-to-agent client should call.

[Discuss This With Ionity](https://ionity.co.za/contact.html)
[WhatsApp +27 64 699 9877](https://wa.me/27646999877)
[All Glossary Terms](https://ionity.co.za/wiki/)

Related Ionity Pages

[Ionity Agent Card ↗](https://ionity.co.za/.well-known/agent-card.json)[SEO, AEO & GEO Audits ↗](https://ionity.co.za/services/technical-seo-aeo-forensic-audits/)[Zero-Mutation Additive SEO ↗](https://ionity.co.za/wiki/zero-mutation-additive-seo/)

---

_Canonical HTML page: https://ionity.co.za/wiki/agent2agent-a2a-ard-discovery/ · Agent guide: https://ionity.co.za/agents.md · Markdown directory: https://ionity.co.za/markdown/index.md_
