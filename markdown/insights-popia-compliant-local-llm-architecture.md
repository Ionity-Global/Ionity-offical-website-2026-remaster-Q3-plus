# Deploying Air-Gapped Local LLMs On-Premise for Full POPIA Sec 72 & GDPR Data Residency

> **Source:** https://ionity.co.za/insights/popia-compliant-local-llm-architecture/  
> **Summary:** A layered blueprint for running large language models in South Africa while keeping personal information inside a POPIA-aligned environment.  
> **Publisher:** Ionity Global (Pty) Ltd · Roodepoort, Gauteng, South Africa · [ionity.co.za](https://ionity.co.za/) · independent of IONITY GmbH European EV charging  
> **Last updated:** 2026-12-24 · Policy 986 AED

Engineering Brief · Sovereign AI

A POPIA-conscious local LLM architecture keeps personal information inside an approved environment — typically an air-gapped on-premise node or an in-region cloud service such as Google Cloud `africa-south1` — with PII redaction before inference, access-filtered retrieval and documented operator agreements.

## The six layers

1. **Consent & ingress:** capture the lawful basis and purpose; log consent before any prompt touches personal data.
2. **Redaction gateway:** detect and mask South African ID numbers, account numbers, phone numbers and names that are not needed for the task.
3. **Inference:** quantised open-weight models (GGUF / SafeTensors / ONNX) served on GPU or NPU nodes inside the corporate LAN or in-region cloud.
4. **Scoped retrieval:** a SHA-256-tracked, access-filtered RAG index so the model only sees documents the caller may see.
5. **Guardrails:** prompt-injection screening on inputs and retrieved documents, output filters for PII, rate limits and cost caps.
6. **Audit & oversight:** tamper-evident logs of question, model, retrieved sources and answer; human review for consequential decisions.

## Controls that audit well

| Risk | Control | Evidence to keep |
| --- | --- | --- |
| Cross-border transfer | Local or `africa-south1` inference; redaction before any external call | Architecture diagram, data-flow register |
| Tenant data leakage | Per-tenant retrieval filters and credential isolation | Access-control tests |
| Prompt injection via documents | Retrieved-content screening and tool least privilege | Red-team report, regression probes |
| Excessive retention | Defined retention windows and deletion jobs for prompts, outputs and logs | Retention schedule, deletion logs |

## Common mistakes

- Sending raw prompts containing ID numbers to a foreign hosted model "just for testing".
- Logging full prompts and answers indefinitely in an observability tool hosted abroad.
- Sharing one vector index across tenants without row-level filters.
- Treating local hosting as the whole compliance programme — lawful basis, operator agreements and retention still apply.

Ionity Global designs and deploys this stack under its [Sovereign & Offline AI service](https://ionity.co.za/services/sovereign-offline-ai/). For definitions see [Sovereign AI](https://ionity.co.za/wiki/sovereign-ai/) and [POPIA Section 72 AI Data Residency](https://ionity.co.za/wiki/popia-section-72-ai-data-residency/). This brief is technical information, not legal advice.

## Frequently Asked Buyer Questions

### Can a fully offline LLM still be useful for a medium-sized business?

Yes. Quantised open-weight models running on a single modern GPU or NPU node handle document Q&A, drafting, summarisation and classification well for dozens of concurrent users, with predictable cost and no data leaving the building.

### What is the fastest first step toward POPIA-aligned AI?

Map where personal information currently flows into AI tools, stop sending raw identifiers to external model APIs, and route sensitive tasks to a local or in-region deployment.

[Discuss This With Ionity](https://ionity.co.za/contact.html)
[WhatsApp +27 64 699 9877](https://wa.me/27646999877)
[All Glossary Terms](https://ionity.co.za/wiki/)

Related Ionity Pages

[Sovereign & Offline AI Service ↗](https://ionity.co.za/services/sovereign-offline-ai/)[POPIA Section 72 ↗](https://ionity.co.za/wiki/popia-section-72-ai-data-residency/)[Sovereign AI ↗](https://ionity.co.za/wiki/sovereign-ai/)

---

_Canonical HTML page: https://ionity.co.za/insights/popia-compliant-local-llm-architecture/ · Agent guide: https://ionity.co.za/agents.md · Markdown directory: https://ionity.co.za/markdown/index.md_
