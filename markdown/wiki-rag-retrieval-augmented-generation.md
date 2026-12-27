# Retrieval-Augmented Generation (RAG)

> **Source:** https://ionity.co.za/wiki/rag-retrieval-augmented-generation/  
> **Summary:** Retrieval-Augmented Generation (RAG) is a pattern that grounds a large language model in a specific corpus: relevant passages are retrieved from a…  
> **Publisher:** Ionity Global (Pty) Ltd · Roodepoort, Gauteng, South Africa · [ionity.co.za](https://ionity.co.za/) · independent of IONITY GmbH European EV charging  
> **Last updated:** 2026-12-24 · Policy 986 AED

Engineering Glossary · DefinedTerm

Retrieval-Augmented Generation (RAG) is a pattern that grounds a large language model in a specific corpus: relevant passages are retrieved from a search index at question time and passed to the model as context, so answers are based on the organisation's own documents instead of model memory alone.

## How a RAG pipeline works

1. **Ingest:** documents, database rows and web pages are collected with their source metadata and SHA-256 hashes.
2. **Chunk and embed:** text is split into passages and converted into vector embeddings.
3. **Retrieve:** a question is matched against the index using hybrid search (vector similarity plus keyword/BM25).
4. **Rerank and scope:** results are filtered by the caller's permissions and reranked for relevance.
5. **Generate:** the model answers using only the retrieved context and returns citations.

## Why RAG beats fine-tuning for most enterprise knowledge

RAG keeps knowledge in a controlled index that can be updated, audited and access-filtered without retraining the model. When a policy changes, you re-index one document — not the model. The hard parts are retrieval quality, tenant isolation and defending against poisoned or injected documents. Read the [MCP, RAG & agent service](https://ionity.co.za/services/native-ai-mcp-integration/) and the [prompt-injection audit brief](https://ionity.co.za/insights/prompt-injection-vectors-rag-audits/).

## Frequently Asked Buyer Questions

### What is the difference between RAG and fine-tuning?

Fine-tuning adjusts a model's weights to change style or behaviour. RAG leaves the weights untouched and supplies fresh, access-controlled evidence at question time, which makes facts easier to update and audit.

### Can RAG run fully offline?

Yes. Ionity Global deploys air-gapped RAG stacks with local embedding models, local vector or hybrid indexes and quantised open-weight generation models.

[Discuss This With Ionity](https://ionity.co.za/contact.html)
[WhatsApp +27 64 699 9877](https://wa.me/27646999877)
[All Glossary Terms](https://ionity.co.za/wiki/)

Related Ionity Pages

[Custom MCP, RAG & Agents ↗](https://ionity.co.za/services/native-ai-mcp-integration/)[AI Agents ↗](https://ionity.co.za/wiki/ai-agents/)[RAG Prompt-Injection Vectors ↗](https://ionity.co.za/insights/prompt-injection-vectors-rag-audits/)

---

_Canonical HTML page: https://ionity.co.za/wiki/rag-retrieval-augmented-generation/ · Agent guide: https://ionity.co.za/agents.md · Markdown directory: https://ionity.co.za/markdown/index.md_
