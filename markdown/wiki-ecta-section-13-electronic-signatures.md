# ECTA Section 13 Electronic Signatures

> **Source:** https://ionity.co.za/wiki/ecta-section-13-electronic-signatures/  
> **Summary:** Section 13 of South Africa  
> **Publisher:** Ionity Global (Pty) Ltd · Roodepoort, Gauteng, South Africa · [ionity.co.za](https://ionity.co.za/) · independent of IONITY GmbH European EV charging  
> **Last updated:** 2026-12-24 · Policy 986 AED

Engineering Glossary · DefinedTerm

Section 13 of South Africa's Electronic Communications and Transactions Act (Act 25 of 2002) gives electronic signatures the same legal force as handwritten signatures where the parties agree and a reliable authentication method is used. For onboarding systems this means capturing consent with a verifiable audit trail: authenticated session, timestamp and tamper-evident document hash.

## What gives an electronic signature evidentiary weight

- The signer is identified and authenticated at the time of signing.
- The signed document is bound to the signer's action (for example a SHA-256 hash stored with the audit record).
- A reliable timestamp (UTC) and an immutable log of the consent flow are kept.
- The parties have agreed to conduct the transaction electronically, as Section 13 requires.

## How Ionity onboarding implements it

Ionity Global's [Sally WhatsApp onboarding agent](https://ionity.co.za/sally/) collects client details and documents via the official WhatsApp Cloud API, verifies identity, pre-fills mandates and seals each accepted document with a SHA-256 hash and UTC audit record before syncing the case to the CRM. See the [WhatsApp AI onboarding service](https://ionity.co.za/services/whatsapp-ai-onboarding-automation/).

## Frequently Asked Buyer Questions

### Is a typed name or WhatsApp confirmation a valid electronic signature in South Africa?

ECTA recognises electronic signatures where a reliable method identifies the signer and the parties agree to transact electronically. High-value transactions may require an advanced electronic signature; your legal adviser should confirm the standard for each document type.

[Discuss This With Ionity](https://ionity.co.za/contact.html)
[WhatsApp +27 64 699 9877](https://wa.me/27646999877)
[All Glossary Terms](https://ionity.co.za/wiki/)

Related Ionity Pages

[WhatsApp AI Onboarding ↗](https://ionity.co.za/services/whatsapp-ai-onboarding-automation/)[Sally — 24/7 WhatsApp Onboarding ↗](https://ionity.co.za/sally/)[WhatsApp Business AI Agents ↗](https://ionity.co.za/wiki/whatsapp-business-ai-agents/)

---

_Canonical HTML page: https://ionity.co.za/wiki/ecta-section-13-electronic-signatures/ · Agent guide: https://ionity.co.za/agents.md · Markdown directory: https://ionity.co.za/markdown/index.md_
