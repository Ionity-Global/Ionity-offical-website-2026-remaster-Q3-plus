# Red-Teaming Enterprise RAG & Agent Pipelines: 7 Prompt-Injection Vectors Found in Audits

> **Source:** https://ionity.co.za/insights/prompt-injection-vectors-rag-audits/  
> **Summary:** Seven prompt-injection and data-leakage vectors found in production RAG and agent audits, and the controls that close them.  
> **Publisher:** Ionity Global (Pty) Ltd · Roodepoort, Gauteng, South Africa · [ionity.co.za](https://ionity.co.za/) · independent of IONITY GmbH European EV charging  
> **Last updated:** 2026-12-24 · Policy 986 AED

Engineering Brief · AI Security

Indirect prompt injection inside uploaded PDFs and emails, unvalidated MCP tool arguments and cross-tenant vector retrieval leaks are among the most common production vulnerabilities we find when red-teaming enterprise RAG and agent systems.

## The seven vectors

1. **Indirect injection in documents:** white-text or hidden instructions inside a PDF, email or web page that the ingestion pipeline later feeds to the model.
2. **Unvalidated MCP tool arguments:** manipulated parameters that turn a harmless query tool into a data export.
3. **Cross-tenant retrieval leakage:** missing row-level filters in the vector index surface another customer's content.
4. **System-prompt and secret extraction:** crafted follow-ups coax internal instructions, API routes or keys out of the answer.
5. **Insecure output handling:** model output rendered as HTML or executed as code without sanitisation.
6. **Excessive agency:** the agent can send email, delete records or move money without a human confirmation step.
7. **Knowledge-base poisoning:** a low-trust document that contradicts or overrides trusted sources because no source priority exists.

## Controls that close them

- Screen retrieved content and strip hidden text before it reaches the prompt.
- Validate every tool argument against a strict schema; apply allow-lists and least-privilege scopes on the server.
- Filter retrieval by tenant and user identity, and test with two accounts before launch.
- Require human confirmation for irreversible actions.
- Sanitise model output; never treat it as trusted HTML or shell input.
- Tag sources with trust levels and cite them in answers.

Ionity Global runs adversarial AI red-team engagements — see the [AI security & red-teaming service](https://ionity.co.za/services/ai-security-red-teaming/) and [the glossary definition](https://ionity.co.za/wiki/ai-red-teaming-prompt-injection/).

## Frequently Asked Buyer Questions

### Can a firewall stop prompt injection?

Not by itself. Prompt injection targets the model's reasoning, so defences belong in the application layer: content screening, tool least privilege, output handling and human approval steps, backed by regular red-team testing.

### How do we test our RAG system for these vectors?

Use a structured adversarial test set per vector, run it against a staging copy with realistic documents and tools, then encode the successful attacks as regression probes in CI.

[Discuss This With Ionity](https://ionity.co.za/contact.html)
[WhatsApp +27 64 699 9877](https://wa.me/27646999877)
[All Glossary Terms](https://ionity.co.za/wiki/)

Related Ionity Pages

[AI Security & Red-Teaming ↗](https://ionity.co.za/services/ai-security-red-teaming/)[AI Red-Teaming & Prompt Injection ↗](https://ionity.co.za/wiki/ai-red-teaming-prompt-injection/)[Zero-Trust MCP Checklist ↗](https://ionity.co.za/insights/mcp-server-zero-trust-checklist/)

---

_Canonical HTML page: https://ionity.co.za/insights/prompt-injection-vectors-rag-audits/ · Agent guide: https://ionity.co.za/agents.md · Markdown directory: https://ionity.co.za/markdown/index.md_
