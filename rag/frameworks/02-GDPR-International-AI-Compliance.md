# International GDPR & Cross-Border AI Data Protection — Regulation (EU) 2016/679
**Library ID:** `ION-COMP-GDPR-002`  
**Maintained by:** Ionity Global (Pty) Ltd · Policy 986 AED  
**Canonical Web Index:** https://ionity.co.za/compliance-global#gdpr  
**Primary Official Text:** https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng  

## 1. Extraterritorial Reach (Article 3)
GDPR applies to controllers and processors outside the EEA (including South African and global cloud operators) whenever personal data processing relates to:
1. Offering goods or services to data subjects in the EEA (irrespective of payment), or
2. Monitoring the behavior of data subjects as far as their behavior takes place within the EEA (including web analytics, session telemetry, and conversational AI profiling).
*(UK GDPR & Data Protection Act 2018 mirror these extraterritorial obligations for UK data subjects.)*

## 2. Core GDPR Articles Governing AI, LLM Training, RAG & Agents
- **Article 5 — Core Principles:** Lawfulness, fairness, transparency; **purpose limitation** (preventing unauthorized reuse of customer records for foundation model training); **data minimization** (redacting PII prior to vector embedding); accuracy (mitigating hallucinated personal facts); storage limitation; integrity and confidentiality.
- **Article 6 & Article 9 — Lawful Basis & Special Categories:** Explicit consent, contractual necessity, or documented Legitimate Interests Assessment (LIA — balancing test under Art. 6(1)(f) per EDPB AI opinions). Strict prohibition on biometric/health/special-category ingestion without Art. 9(2) exception.
- **Articles 13–15 — Transparency & Right of Access:** Clear disclosure of AI processing purposes, recipients/sub-processors, retention windows, and logic involved in automated decision-making.
- **Articles 16–17 — Rectification & Erasure ("Right to be Forgotten"):** Architectural preference for **RAG (Retrieval-Augmented Generation)** over raw PII fine-tuning so source documents and vector embeddings can be deterministically deleted upon a valid Art. 17 request.
- **Article 22 — Automated Individual Decision-Making & Profiling:** Right not to be subject to a decision based **solely** on automated processing producing legal or similarly significant effects. Requires meaningful human review, right to contest, and explanation of decision logic.
- **Article 28 — Processor & Sub-Processor Contracts:** Mandatory Data Processing Agreements (DPAs) covering cloud inference APIs, vector stores, and webhook workers.
- **Article 32 & 33 — Security of Processing & 72-Hour Breach Notification:** Encryption in transit (TLS 1.3) and at rest (AES-256), RBAC/SSO, zero-trust MCP scoping, and 72-hour supervisory authority breach reporting.
- **Article 35 — Data Protection Impact Assessment (DPIA):** Mandatory prior to deploying systematic AI evaluation/scoring, large-scale profiling, or novel AIoT/biometric sensing.
- **Articles 44–49 — International Data Transfers:** Standard Contractual Clauses (SCCs) + Transfer Impact Assessments (TIAs), adequacy decisions, or sovereign on-prem / EU-region pinning.
