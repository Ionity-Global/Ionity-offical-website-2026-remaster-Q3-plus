# AI Red-Teaming & Prompt Injection

> **Source:** https://ionity.co.za/wiki/ai-red-teaming-prompt-injection/  
> **Summary:** AI red-teaming is the adversarial testing of AI systems — LLM applications, RAG pipelines, agents and MCP tool servers — to find prompt-injection,…  
> **Publisher:** Ionity Global (Pty) Ltd · Roodepoort, Gauteng, South Africa · [ionity.co.za](https://ionity.co.za/) · independent of IONITY GmbH European EV charging  
> **Last updated:** 2026-12-24 · Policy 986 AED

Engineering Glossary · DefinedTerm

AI red-teaming is the adversarial testing of AI systems — LLM applications, RAG pipelines, agents and MCP tool servers — to find prompt-injection, data-leakage, tool-abuse and bias vulnerabilities before attackers do. Indirect prompt injection hides malicious instructions in documents, emails or web pages the model later reads.

## Common attack classes in production AI

| Attack | What the attacker does |
| --- | --- |
| **Direct jailbreak** | Coaxes the model to ignore its system instructions. |
| **Indirect prompt injection** | Hides instructions inside an uploaded PDF, email or web page that the RAG or agent pipeline later ingests. |
| **Tool argument abuse** | Manipulates an agent into calling an MCP tool with malicious parameters. |
| **Cross-tenant retrieval leak** | Exploits missing access filters so one user's query surfaces another tenant's documents. |
| **System-prompt extraction** | Recovers hidden instructions, keys or business rules from responses. |
| **Excessive agency** | Triggers irreversible actions (payments, deletions, emails) the agent should never take autonomously. |

## What an Ionity red-team engagement covers

Adversarial payloads against your live chatbot, RAG or agent stack; review of MCP tool permissions and logging; data-leakage probes; and a prioritised remediation plan with regression probes. See the [AI security & red-teaming service](https://ionity.co.za/services/ai-security-red-teaming/) and the [seven prompt-injection vectors brief](https://ionity.co.za/insights/prompt-injection-vectors-rag-audits/).

## Frequently Asked Buyer Questions

### How often should an AI application be red-teamed?

Before launch, whenever tools, models or data sources change materially, and at least annually. Automated regression probes should run in CI for high-risk systems.

### Is prompt injection only a chatbot problem?

No. Any system that feeds external content to a model — RAG, email assistants, document processors, coding agents — can be targeted indirectly.

[Discuss This With Ionity](https://ionity.co.za/contact.html)
[WhatsApp +27 64 699 9877](https://wa.me/27646999877)
[All Glossary Terms](https://ionity.co.za/wiki/)

Related Ionity Pages

[AI Security & Red-Teaming ↗](https://ionity.co.za/services/ai-security-red-teaming/)[7 Prompt-Injection Vectors ↗](https://ionity.co.za/insights/prompt-injection-vectors-rag-audits/)[Zero-Trust MCP Architecture ↗](https://ionity.co.za/wiki/model-context-protocol-zero-trust/)

---

_Canonical HTML page: https://ionity.co.za/wiki/ai-red-teaming-prompt-injection/ · Agent guide: https://ionity.co.za/agents.md · Markdown directory: https://ionity.co.za/markdown/index.md_
