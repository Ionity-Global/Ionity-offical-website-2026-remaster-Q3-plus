# Connecting Legacy ERPs & PostgreSQL to AI Agents Safely With Zero-Trust MCP Servers

> **Source:** https://ionity.co.za/insights/mcp-server-zero-trust-checklist/  
> **Summary:** Ten practical security controls to apply to Model Context Protocol servers before exposing enterprise databases, files or APIs to AI agents.  
> **Publisher:** Ionity Global (Pty) Ltd · Roodepoort, Gauteng, South Africa · [ionity.co.za](https://ionity.co.za/) · independent of IONITY GmbH European EV charging  
> **Last updated:** 2026-12-24 · Policy 986 AED

Engineering Brief · MCP Security

Production Model Context Protocol (MCP) servers need constant-time Bearer or HMAC authentication, read-only parameterised SQL, strict `stderr` JSON audit logging, input screening, least-privilege tool schemas and deterministic rate caps before enterprise data is exposed to any language model.

## The 10-control checklist

| # | Control | Why it matters |
| --- | --- | --- |
| 1 | Constant-time token or HMAC verification on every request | Prevents timing attacks and unauthorised tool calls |
| 2 | Secrets from environment or a vault — never in code, URLs or logs | Stops credential leakage through transcripts |
| 3 | Read-only mode by default; writes behind explicit approval scopes | Limits blast radius if the model is manipulated |
| 4 | Parameterised queries only; no string-built SQL | Blocks SQL injection through tool arguments |
| 5 | Strict input schema validation and prompt-injection pattern screening | Stops malicious arguments reaching backend systems |
| 6 | Per-tenant credentials and row-level filters | Prevents one customer reading another's data |
| 7 | Structured JSON audit events on `stderr`; `stdout` reserved for protocol frames | Keeps transport clean and creates an auditable record |
| 8 | Rate caps, timeouts and maximum result sizes | Protects databases from runaway agent loops |
| 9 | Allow-listed tools and tables exposed as resources | Reduces the attack surface the model can see |
| 10 | Version-pinned server manifest and dependency scanning in CI | Prevents supply-chain surprises for agent clients |

## Why stdout discipline matters

MCP uses `stdio` for JSON-RPC frames. A single accidental `print()` or library log line on `stdout` corrupts the protocol stream and can drop an agent session. Ionity's [MCP servers](https://ionity.co.za/services/native-ai-mcp-integration/) send every log event as structured JSON to `stderr`.

## Test before you connect

Before pointing a production agent at a database, verify: unauthenticated calls are rejected, write tools require elevated tokens, injection payloads in arguments are blocked, and cross-tenant queries return nothing. See also [Zero-Trust MCP Architecture](https://ionity.co.za/wiki/model-context-protocol-zero-trust/) and [AI red-teaming](https://ionity.co.za/services/ai-security-red-teaming/).

## Frequently Asked Buyer Questions

### Can an MCP server use a read replica instead of the production database?

Yes, and Ionity recommends it for analytics tools. A read replica with a restricted database user is the simplest way to enforce read-only access.

### How do I know an MCP server is safe to connect to my agent?

Review its tool list, authentication, logging destination, SQL handling and data scopes. Prefer self-hosted servers in your own network for internal data, and red-team external servers before use.

[Discuss This With Ionity](https://ionity.co.za/contact.html)
[WhatsApp +27 64 699 9877](https://wa.me/27646999877)
[All Glossary Terms](https://ionity.co.za/wiki/)

Related Ionity Pages

[Custom MCP Servers & RAG ↗](https://ionity.co.za/services/native-ai-mcp-integration/)[Zero-Trust MCP Architecture ↗](https://ionity.co.za/wiki/model-context-protocol-zero-trust/)[AI Red-Teaming ↗](https://ionity.co.za/wiki/ai-red-teaming-prompt-injection/)

---

_Canonical HTML page: https://ionity.co.za/insights/mcp-server-zero-trust-checklist/ · Agent guide: https://ionity.co.za/agents.md · Markdown directory: https://ionity.co.za/markdown/index.md_
