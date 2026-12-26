# POPIA Section 72 AI Data Residency

> **Source:** https://ionity.co.za/wiki/popia-section-72-ai-data-residency/  
> **Summary:** POPIA Section 72 restricts South African responsible parties from transferring personal information to a third party in another country unless the…  
> **Publisher:** Ionity Global (Pty) Ltd · Roodepoort, Gauteng, South Africa · [ionity.co.za](https://ionity.co.za/) · independent of IONITY GmbH European EV charging  
> **Last updated:** 2026-12-24 · Policy 986 AED

Engineering Glossary · DefinedTerm

POPIA Section 72 restricts South African responsible parties from transferring personal information to a third party in another country unless the recipient is subject to a comparable law, binding corporate rules or the data subject consents. For AI projects the simplest safeguard is to keep inference and personal data inside a POPIA-aligned environment in South Africa.

## Does sending a prompt to a foreign LLM count as a transfer?

If the prompt contains personal information — a client name, ID number, medical note, account balance — and the model is hosted outside South Africa, that processing is generally a cross-border transfer. The same applies to logging prompts abroad. Redaction before inference reduces the risk, but residency removes it.

## Practical controls

- **In-region hosting:** Cloud Firestore and workloads in `africa-south1` (Johannesburg).
- **Local or air-gapped inference:** open-weight models on-premise for sensitive documents.
- **PII redaction:** strip or mask South African ID numbers and account identifiers before any external call.
- **Operator agreements:** written contracts with any operator processing data on your behalf, plus a documented assessment of the transfer.
- **Retention rules:** define how long prompts, outputs and audit logs are kept.

*This definition is technical information, not legal advice; confirm your position with a qualified POPIA practitioner.* See also the [POPIA hub](https://ionity.co.za/popia/) and the [sovereign AI service](https://ionity.co.za/services/sovereign-offline-ai/).

## Frequently Asked Buyer Questions

### When is cross-border AI processing acceptable under POPIA?

Section 72 permits it where the recipient is bound by a law or binding agreement that provides an adequate level of protection, or where the data subject consents after being informed of the risks. Documenting the basis is essential.

### Does a local cloud region solve POPIA compliance on its own?

Residency is a strong technical control but not the whole programme. You still need lawful processing grounds, operator agreements, retention limits, access control and security safeguards.

[Discuss This With Ionity](https://ionity.co.za/contact.html)
[WhatsApp +27 64 699 9877](https://wa.me/27646999877)
[All Glossary Terms](https://ionity.co.za/wiki/)

Related Ionity Pages

[Sovereign & Offline AI Service ↗](https://ionity.co.za/services/sovereign-offline-ai/)[Sovereign AI ↗](https://ionity.co.za/wiki/sovereign-ai/)[POPIA Hub ↗](https://ionity.co.za/popia/)

---

_Canonical HTML page: https://ionity.co.za/wiki/popia-section-72-ai-data-residency/ · Agent guide: https://ionity.co.za/agents.md · Markdown directory: https://ionity.co.za/markdown/index.md_
