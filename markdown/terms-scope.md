# Scope — Terms & Conditions

> **Source:** https://www.ionity.co.za/terms-scope/  
> **Summary:** Terms & Conditions for Scope — Forensic Software Analysis by Ionity Global (Pty) Ltd: authorised use, Scope Drive, privacy and POPIA, third-party software, desktop client and liability.  
> **Publisher:** Ionity Global (Pty) Ltd · Roodepoort, Gauteng, South Africa · [ionity.co.za](https://ionity.co.za/) · independent of IONITY GmbH European EV charging  
> **Last updated:** 2026-12-24 · Policy 986 AED

Scope · Legal

Version 1.0 · Effective 22 December 2026 · Ionity Global (Pty) Ltd · Policy 986 AED

These Terms govern your access to and use of Scope — including **scope.ionity.co.za**, the Scope desktop client, the installer, the local bridge, hosted endpoints and related documentation (together, the “Service”). Scope is provided by **Ionity Global (Pty) Ltd / Ionity (Pty) Ltd** (“Ionity”, “we”, “us”). By signing in, installing or using Scope you agree to these Terms. If you do not agree, do not use Scope.

[Open the Scope-hosted copy](https://scope.ionity.co.za/terms)
[Ionity general website terms](https://ionity.co.za/terms-scope/terms.html)

## 1. About these Terms

These Terms are a binding agreement between you (an individual, or the organisation you represent) and Ionity. If you use Scope for an organisation, you confirm that you are authorised to accept these Terms for it. These Terms apply alongside any signed engagement, order or written agreement between you and Ionity; if there is a conflict, the signed agreement prevails for that engagement.

Our general website terms at [www.ionity.co.za/terms.html](https://ionity.co.za/terms-scope/terms.html) and our privacy notices also apply to your use of Ionity websites. These Scope Terms govern the Service itself, and are also published at [scope.ionity.co.za/terms](https://scope.ionity.co.za/terms).

## 2. Eligibility and your Google account

You must be at least 18 years old (or have the consent of a parent or guardian) and legally able to enter into these Terms. Access to the hosted Service uses Google sign-in through Firebase Authentication. Google provides your name, email address and profile picture. Scope does not request access to your Gmail, Google Drive or other Google content.

You are responsible for activity under your Google account and for keeping your account secure. Tell us immediately at [ai@ionity.today](mailto:ai@ionity.today) if you believe your Scope workspace or API key has been compromised. We may suspend access where we reasonably believe there is a security risk or a breach of these Terms.

## 3. The Service

Scope is a forensic software analysis workbench. It includes a browser workbench, per-user storage we call **Scope Drive**, a downloadable desktop client, local analysis bridges, file exports and optional hosted interfaces for integrations.

The Service is currently offered on a free tier with reasonable-use limits that we publish in the product and documentation (for example attachment, upload and context limits, and the free quotas of our infrastructure providers). We may adjust limits to protect the Service or our providers. The free tier is provided without a service-level agreement and may be changed or discontinued.

## 4. Licence and permitted use

Subject to these Terms, Ionity grants you a limited, revocable, non-exclusive, non-transferable and non-sublicensable right to access and use Scope for your internal, lawful and authorised purposes during the period your access is enabled.

Scope is proprietary software. Except as expressly permitted by applicable law or by our prior written consent, you may not: copy, resell, sublicense, rent, publish or distribute the Service or any part of it; reverse engineer, decompile or attempt to extract the source code of Scope itself; bypass usage limits, authentication, access controls or security measures; remove proprietary or third-party notices; or use Scope to build a competing product. Third-party open-source components remain under their own licences as set out in section 10.

## 5. Authorised-use policy

**Use Scope only on software, firmware, files and systems that you own or are expressly authorised to examine.** Scope performs static, read-only analysis and must not be used to cause harm.

You agree not to use Scope, or material produced with it, to:

- create, develop, distribute or improve malware, ransomware, spyware, stalkerware or other malicious code;
- gain unauthorised access to systems, accounts, networks or data, or assist anyone else to do so;
- steal credentials, exfiltrate data, evade detection, or weaponise exploits against systems you are not authorised to test;
- bypass authentication, licensing, DRM or technical protection measures without authorisation;
- conduct unlawful surveillance, stalking, harassment or privacy-invasive monitoring;
- infringe intellectual-property rights, disclose trade secrets or process personal information without a lawful basis;
- upload content that is unlawful, including child sexual abuse material or material that incites violence or terrorism;
- attack, overload, probe, scrape or disrupt the Service or its providers, or evade quotas, rate limits or fees.

You are responsible for having the rights, consent and legal basis needed to analyse every artifact, page or personal information you submit. We may suspend or terminate access, preserve records and report suspected unlawful activity to the appropriate authorities.

## 6. Your content and outputs

You keep ownership of the artifacts, files, notes, drawings, attachments and other content you lawfully submit to Scope (“Your Content”). You grant Ionity a limited licence to host, process, transmit and display Your Content only as needed to provide, secure and support the Service, or as required by law.

You are responsible for Your Content and for the reports, source files, drawings and archives generated for you (“Outputs”). Automated outputs may be similar to outputs generated for other users and are not guaranteed to be unique. You must verify every Output independently before relying on it, especially for forensic, compliance, legal, security or evidentiary purposes.

## 7. Scope Drive, processing and retention

Your workspace is stored under your own path in Scope Drive: `users/{your-user-id}/…`. Workspace files, conversations, canvas data, snapshots, analysis reports, excerpts and machine-learning records are stored in Google Cloud Firestore in the **africa-south1** region. Security rules restrict access to your authenticated user ID.

Uploaded artifacts are analysed read-only. Scope stores the artifact’s hashes, a static-analysis report, excerpts and limited feature data in Scope Drive; the original file bytes are not kept in hosted storage after processing, except where you choose to export them. Files you generate or upload are retained until you delete them or ask us to delete your workspace. Deleted data may remain in backups and logs for a limited period, and we may retain records where the law requires it.

Some processing happens outside South Africa: Cloudflare edge servers deliver the Service; optional automated assistance and web research are processed by the third-party providers listed in section 9; installer downloads use GitHub and Adoptium. By using those features you consent to that processing, subject to section 72 of POPIA and our safeguards.

### Scope machine-learning records

Models you train in Scope are stored under your own drive path (`mlModels`, `mlTensors` and `mlRelations`). Ionity does not use Your Content or your models to train its own models, and does not sell Your Content.

## 8. Automated assistance and web research

Parts of Scope use automated language models and tool calls to explain artifacts, research public sources, suggest code and draw diagrams. When you use chat, the messages you send and the workspace context you attach (including excerpts of evidence and references you pin) are sent to our model provider, **DeepSeek**, to generate the response. Do not attach confidential, regulated or third-party information unless you are authorised to do so.

Automated assistance is probabilistic. It can be incomplete, out of date or wrong, and may produce code or conclusions that need correction. It is not legal, forensic, accounting or other professional advice, and it does not replace an independent examination, verified chain of custody or a qualified expert. Web pages fetched by Scope are third-party content; links are provided for reference only and are not endorsements. You must keep your own evidence records and verify hashes, dates and findings before relying on them.

## 9. Privacy and POPIA

Ionity processes personal information as a responsible party under the Protection of Personal Information Act 4 of 2013 (“POPIA”). We collect account information from Google (name, email, profile picture), Your Content, usage and diagnostic information, and the metadata needed to operate Scope.

**Purposes:** to provide and secure the Service, store your workspace, generate responses you request, prevent abuse, comply with law and improve the Service. **Legal basis:** performance of these Terms, your consent (for example when you use optional automated features or submit attachments), our legitimate interests in operating and securing Scope, and legal obligations.

### Sub-processors and recipients

- **Google Firebase / Google Cloud** — authentication and Firestore storage in `africa-south1`, and hosting downloads.
- **Cloudflare** — edge network, API gateway and abuse protection.
- **DeepSeek** — optional automated assistance when you use chat; messages and attached context are sent to its API.
- **GitHub / Adoptium** — installer downloads for the desktop client and its local toolchain.

Where personal information is transferred across borders, we rely on the safeguards in section 72 of POPIA, including contractual protections with our providers. We do not sell personal information.

### Your POPIA rights

You may ask for access to, correction of, or deletion of your personal information, object to processing, withdraw consent, or lodge a complaint with the Information Regulator (South Africa). Contact our Information Officer at [ai@ionity.today](mailto:ai@ionity.today). We respond within a reasonable period and may need to verify your identity.

### Cookies and local storage

Scope uses strictly necessary cookies and browser storage for Google sign-in, security, remembering your cookie notice choice and your theme. We do not use advertising, profiling or third-party analytics cookies. The full item list, purposes, durations and the “Review cookie choice” control are published in the Scope Cookie Policy at [scope.ionity.co.za/cookies](https://scope.ionity.co.za/cookies).

## 10. Third-party software and services

Scope uses, links to or downloads third-party components that remain under their own licences and terms. These include **Ghidra** (Apache-2.0, National Security Agency), **Eclipse Temurin JDK 25** (GPLv2 with Classpath Exception), **TensorFlow.js** (Apache-2.0), the **Firebase SDK** (Apache-2.0), **CodeMirror** (MIT), **JSZip** (MIT / GPLv3), **React**, **Electron**, **Vite**, the **Model Context Protocol SDK** and other libraries listed in our third-party notices and the notices installed with the desktop client.

Ionity is not affiliated with, sponsored by or endorsed by the National Security Agency, the Ghidra project, DeepSeek, Google or any other third-party provider. Third-party services are subject to their own terms, availability and privacy practices, and Ionity is not responsible for them. If a third-party licence conflicts with these Terms in respect of that component, the third-party licence prevails for that component.

## 11. Desktop client and installer

The Windows desktop client runs the same workbench locally and can open files you choose on your computer. Local analysis and the local bridge run on your machine, using a temporary copy of the file, and do not execute the artifact. The installer also installs a JDK and Ghidra under your user profile for local use.

You are responsible for the files you open and for complying with the licences of software installed on your PC. The installer is currently unsigned; verify its SHA-256 checksum against the published manifest before running it. The local connector listens only on loopback (`127.0.0.1`) for the Scope workbench. Uninstalling the desktop client does not delete your hosted Scope Drive data; delete projects in Scope or contact us to request deletion.

## 12. Security and reporting

We use administrative, technical and organisational safeguards designed to protect the Service, including Google authentication, user-scoped data rules, server-side secret storage and sandboxed page rendering. No system is perfectly secure, and you use the Service at your own risk. Do not perform security testing against Ionity systems without our prior written permission. Report suspected vulnerabilities or misuse to [ai@ionity.today](mailto:ai@ionity.today); we aim to acknowledge reports promptly and will not pursue good-faith researchers who respect privacy and avoid harm.

## 13. Availability, changes and termination

We aim to keep Scope available but do not guarantee uninterrupted or error-free operation. Maintenance, third-party outages, free-tier changes and security incidents may interrupt the Service. We may add, change or remove features, limits or integrations, and may update these Terms by publishing a revised version on this page with a new effective date. Material changes will be notified on the Service where reasonably practicable; continued use after the effective date means you accept the updated Terms.

You may stop using Scope at any time and delete Your Content in the workbench or by contacting us. We may suspend or terminate access if you breach these Terms, create risk or legal exposure, or where required by law. Sections that by their nature should survive termination (including content ownership, disclaimers, liability, indemnity and governing law) will survive.

## 14. Disclaimers and liability

To the maximum extent permitted by law, the Service is provided **“as is”** and **“as available”**, without warranties of any kind, whether express, implied or statutory, including warranties of merchantability, fitness for a particular purpose, accuracy, non-infringement, security or uninterrupted availability. Nothing in these Terms excludes or limits rights you cannot lawfully waive under the Consumer Protection Act 68 of 2008 or any other applicable law, or liability for fraud, wilful misconduct or gross negligence.

To the maximum extent permitted by law, Ionity is not liable for indirect, incidental, special, consequential or punitive damages, or for loss of profits, revenue, data, evidence, goodwill or business opportunity, arising from your use of or inability to use Scope. Our total aggregate liability for all claims relating to the Service in any 12-month period will not exceed the greater of (a) the fees you paid to Ionity for the Service in the 12 months before the event giving rise to the claim, or (b) R1,000. You are responsible for maintaining independent copies of evidence and outputs you need to keep.

## 15. Indemnity, intellectual property and governing law

**Indemnity.** You indemnify Ionity and its directors, employees and agents against third-party claims, losses, liabilities and reasonable costs arising from Your Content, your breach of these Terms, or your unlawful or unauthorised use of Scope, except to the extent caused by Ionity’s own negligence or wilful misconduct.

**Intellectual property.** Ionity and its licensors own the Service, the Scope and Ionity names and marks, the AEDi mark, the website design and all software and documentation we provide, protected by Policy 986 AED and applicable law. If you send suggestions or feedback, you grant us a non-exclusive, perpetual, royalty-free right to use it to improve the Service without obligation to you.

**Governing law and disputes.** These Terms are governed by the laws of the Republic of South Africa. The parties will first attempt in good faith for 30 days to resolve any dispute by negotiation. If unresolved, the dispute is subject to the non-exclusive jurisdiction of the Gauteng Division of the High Court of South Africa, Pretoria, without limiting any right to approach a consumer court, small claims court or regulator. If any provision is unenforceable, it will be severed and the remaining provisions continue to apply. Failure to enforce a provision is not a waiver.

## 16. Contact

**Ionity Global (Pty) Ltd / Ionity (Pty) Ltd**
Roodepoort, Gauteng, South Africa
Email: [ai@ionity.today](mailto:ai@ionity.today) · Web: [www.ionity.co.za](https://www.ionity.co.za/) · Service: [scope.ionity.co.za](https://scope.ionity.co.za/)

These Terms were last updated on 22 December 2026. © 2018–2026 Antwerp Designs | Ionity (Pty) Ltd — All Rights Reserved — TM · Policy 986 AED · Licence AED 900.

---

_Canonical HTML page: https://www.ionity.co.za/terms-scope/ · Agent guide: https://ionity.co.za/agents.md · Markdown directory: https://ionity.co.za/markdown/index.md_
