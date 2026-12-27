# The Ionity AI Stack: MCP, RAG, Local LLMs, Agents & Edge AI

> **Source:** https://ionity.co.za/ai-technology-stack/  
> **Summary:** Inside the Ionity AI stack: Claude, ChatGPT, Gemini and local LLMs via Ollama; MCP servers, RAG, agents, Cloudflare, Firebase, Google Cloud and edge AI.  
> **Publisher:** Ionity Global (Pty) Ltd · Roodepoort, Gauteng, South Africa · [ionity.co.za](https://ionity.co.za/) · independent of IONITY GmbH European EV charging  
> **Last updated:** 2026-12-24 · Policy 986 AED

AI Stack · Architecture, tools & governance

**Ionity Global runs a model-agnostic, security-first AI stack.** Interfaces and models: Claude, ChatGPT, Gemini and open-weight Llama, Qwen, Gemma and Mistral via Ollama, llama.cpp or vLLM. Orchestration: MCP servers, tool calling and agents with guardrails. Knowledge: RAG with vector search, OCR and citations. Data and cloud: Cloudflare Workers, D1, KV and R2; Firebase Auth, Firestore and Hosting; Google Cloud including Johannesburg (africa-south1). Edge: ESP32-S3, Raspberry Pi, Hailo and NVIDIA Jetson. Governance: OAuth 2.1/OIDC, audit logging, human approval points and POPIA-aware data handling.

## The stack at a glance

| Layer | What we use | Why it matters to you |
| --- | --- | --- |
| **Models** | Anthropic Claude, OpenAI, Google Gemini; open-weight Llama, Qwen, Gemma, Mistral via Ollama / llama.cpp / vLLM | Best model per task, no lock-in, offline option |
| **Orchestration** | Model Context Protocol (MCP) servers, tool calling, agent workflows, approval gates | AI that can safely act on your real systems |
| **Knowledge (RAG)** | Document ingestion, chunking, embeddings, hybrid + vector search, OCR (AEDi Sight), citations | Answers grounded in your documents, with sources |
| **Data & cloud** | Cloudflare Workers, D1, KV, R2; Firebase Hosting, Auth, Firestore; Google Cloud africa-south1; PostgreSQL | Low running costs, data-residency options, global edge performance |
| **Edge & AIoT** | ESP32-S3, Raspberry Pi, Hailo accelerators, NVIDIA Jetson, custom PCBs | Inference where the data is born — works offline |
| **Security & identity** | OAuth 2.1 + PKCE, OpenID Connect, RBAC, scoped API keys, secrets management, audit logs | Only the right people and agents can act |
| **Governance** | POPIA-aware processing, data minimisation, retention rules, human-in-the-loop, NDA/DPA | Compliance and trust by design |
| **DevOps** | GitHub Actions, Terraform, Wrangler, Firebase CLI, observability and evaluation sets | Repeatable, testable, maintainable delivery |

## Why MCP matters

The Model Context Protocol (MCP) is an open standard that lets AI assistants such as Claude, ChatGPT, Copilot and Cursor call your systems through well-defined, authenticated tools. Instead of brittle copy-paste or custom plugins for every assistant, one MCP server exposes your approved operations — with scopes, rate limits and audit logs — to any MCP-capable client. Ionity Global builds MCP servers and runs the Ionity MCP Hub at [mcp.ionity.co.za](https://mcp.ionity.co.za/).

## When to use RAG, fine-tuning or plain prompting

- **Prompting / assistants:** for general writing, summarising and reasoning over short inputs.
- **RAG:** for answers that must come from your documents, stay current and cite sources — the right default for most business knowledge.
- **Fine-tuning (LoRA / QLoRA):** when you need consistent tone, structure or domain behaviour that prompting cannot hold — always evaluated against a golden test set.
- **Traditional automation:** when rules are deterministic — no AI needed; we say so.

## What a typical architecture looks like

Users interact through a web app, WhatsApp or an AI assistant. Requests pass through authentication and rate limiting, reach an MCP or API layer that enforces permissions, and retrieve context from RAG over your documents. Models (cloud or local) produce a grounded answer; every tool call and decision is logged. Hosting is chosen per need: Cloudflare Workers at the edge, Firebase/Google Cloud with data residency in Johannesburg, or local servers for confidential data.

## Our delivery process

Great AI systems come from a disciplined process. Every Ionity engagement runs through six clear steps — **discovery call → fixed-scope proposal → measured pilot → build & harden → launch & handover → support** — with acceptance criteria and a fixed price at each phase. [See how we work in detail](https://ionity.co.za/how-we-work/).

| Step | What happens |
| --- | --- |
| **1. Discovery call** | A free 30-minute call to understand your workflows, data, tools and constraints. We tell you honestly where AI helps — and where it does not. |
| **2. Fixed-scope proposal** | We define the deliverable, timeline, acceptance criteria and a fixed price. No open-ended hourly surprises. |
| **3. Pilot** | One high-value workflow is built and tested against clear success metrics, usually in weeks rather than months. |
| **4. Build & harden** | The production system: integrations, security review, authentication, audit logging, evaluation sets and documentation. |
| **5. Launch & handover** | We deploy to your accounts, train your team and walk through the architecture, runbooks and support process. |
| **6. Support & improvement** | Optional monthly support: monitoring, model updates, new workflows and continuous improvement. |

## Frequently Asked Questions

### What is the Ionity AI technology stack?

A model-agnostic stack: Claude, ChatGPT, Gemini and open-weight models via Ollama/llama.cpp/vLLM; MCP servers and agents for orchestration; RAG with vector search for knowledge; Cloudflare Workers, Firebase and Google Cloud for data and hosting; ESP32, Raspberry Pi, Hailo and Jetson on the edge; and OAuth 2.1, audit logging and POPIA-aware governance.

### Do you only use OpenAI, Claude or Gemini?

No. We are model-agnostic and choose per task: frontier models where maximum reasoning quality matters and open-weight local models where privacy, offline operation or cost favours them. Architectures are designed so models can be swapped later.

### What is MCP and why does it matter?

The Model Context Protocol is an open standard that lets AI assistants securely call tools and data through a single, authenticated server. It avoids one-off plugins for every assistant and gives you one place for permissions, rate limits and audit logs.

### What is RAG and when do we need it?

Retrieval-augmented generation lets an AI answer from your own documents by retrieving relevant passages first and citing them. You need it whenever answers must be grounded in company policies, contracts, manuals or product data — and stay current as those documents change.

### Can your stack run completely offline?

Yes for local AI: open-weight models run on your own hardware using Ollama, LM Studio, llama.cpp or vLLM, with a local RAG assistant over your documents. Cloud components are optional and can be replaced with on-premise servers.

### How do you secure AI systems?

Least-privilege scopes, OAuth 2.1/OIDC and PKCE, input validation, prompt-injection testing, human approval for sensitive actions, audit logging, secret hygiene and rate limiting — verified with a security review before launch and periodically afterwards.

### Where is data hosted?

Options include Cloudflare's global edge network, Firebase and Google Cloud — including the Johannesburg region africa-south1 for South African data residency — or on-premise on your own servers. We choose with you based on sensitivity, budget and POPIA requirements.

[Discuss This With Ionity](https://ionity.co.za/contact.html)
[WhatsApp +27 64 699 9877](https://wa.me/27646999877)
[Free AEO Score Checker](https://seo.ionity.co.za/tools/aeo-score-checker/)

Related Ionity Pages

[AI Services](https://ionity.co.za/services/ai-services/)[Hire an AI Engineer](https://ionity.co.za/hire-ai-engineer/)[Local AI Help](https://ionity.co.za/services/local-ai-help/)[Sovereign Offline AI](https://ionity.co.za/services/sovereign-offline-ai/)[Native-AI & MCP](https://ionity.co.za/services/native-ai-mcp-integration/)[Software Development](https://ionity.co.za/services/software-development/)[Ionity MCP](https://ionity.co.za/mcp/)[AI Professional Near Me](https://ionity.co.za/ai-professional-near-me/)[Contact Ionity](https://ionity.co.za/contact.html)

---

_Canonical HTML page: https://ionity.co.za/ai-technology-stack/ · Agent guide: https://ionity.co.za/agents.md · Markdown directory: https://ionity.co.za/markdown/index.md_
