# Client feature review

## Self-hosted accounts

| Area | Prototype behavior | Production dependency |
| --- | --- | --- |
| Installation | Review edge and vault pairing, domain checks, quotas, queue replay and service health. | Real discovery, certificate validation, signed routing and operational telemetry. |
| Roles and addresses | Switch between the installation owner, a domain administrator and members. Review invitations and alias requests. | Enforce domain and account grants on every operation and revoke active sessions when grants change. |
| Registration and sign-in | Create a sample mailbox, reject duplicate names and invalid invitations, verify a code, sign in, recover access and sign out. The password field is read-only. | Account provisioning, actual identity verification, password handling and session isolation. |
| Account security | Toggle two-step verification, sign out sample sessions and create or revoke simulated app passwords. | Server-generated challenges, real device sessions, credential issuance and revocation. |
| Protocols | Review sample private mailbox access, server transport and device security. Inspect SPF, DKIM and DMARC examples from message details. | Trusted server authentication results, negotiated transport and certificate information. Badges are illustrative. |
| Encryption | Web Crypto seals the body with AES-GCM and wraps the content key for each address with RSA-OAEP. Switch demo inboxes to open or relock the letter. | All keys and both endpoints live in one tab. Identity verification, isolated private keys, independent recipients and encrypted attachments are absent. This cannot provide production end-to-end security. |

## Mail, calendar and contacts

- **Mail** includes unified and individual inboxes, multiple recipients, Cc and Bcc, reply, forward, threads, drafts, files, undo, snooze, scheduled sending and simulated arrivals. Local delivery copies letters to matching demo accounts. Keep the page open for timers.
- **Writing** includes bold, italic, underline, strikethrough, lists, formatted preview and per-account signatures. The editor uses lightweight formatting markers.
- **Organization** includes labels, stars, archives, spam, trash, sender blocking, bulk actions and automatic sender, subject or body rules. Advanced search accepts `from:`, `to:`, `subject:`, `label:`, `in:`, `is:` and `has:attachment`.
- **Calendar** includes week and month layouts on larger screens, a mobile agenda, overlapping events, invitations, RSVPs, daily, weekly and monthly repeat intervals, and single or series deletion. The sample calendar starts on April 8, 2026.
- **Contacts** include search, favorites, create, edit, delete with undo, recent letters, upcoming events and CSV import/export. The import accepts up to 1,000 single-line records in name, email, phone, role order.

## Ori and artwork

Ori classifies topics with a small, locally trained naïve Bayes model and ranks letters by term relevance. It combines names, dates, read status, folders and attachment filters. Its examples cover a limited vocabulary. Ranked results include the match reason and a link to the message. The recap extracts the first sentence of each top match.

Writing suggestions and summaries use sample responses by default. Under **Ori intelligence**, a compatible browser with an already available local Prompt API model can opt into generated drafts and summaries. Encrypted bodies are excluded. Calendar suggestions and free time use local data.

The paper crane carries Ori during sending and receiving. Paper companions, thinking states, empty states, optional handwriting, text size, density, preview privacy and reduced motion are shared across layouts.

## Devices and limits

The client simulates six platforms in a browser. A web app manifest, optional offline asset cache and permission-based notification path support compatible browsers on a secure origin. Browser notifications require an open client. No native installers or background push service are included.

Snapshot transfer uses BroadcastChannel between opted-in tabs on one origin. Sealed messages and files are excluded. It is a demonstration of handoff, without a remote sync service. A receiving tab must accept the replacement. Reloading resets message, account and calendar changes. Browser preferences for paper companions and list width can persist.

## Review coverage

The [current gallery](screenshots#readme) pairs 133 examples with 266 light and dark captures. The previous 1,088 captures remain in the archive. See [server integration notes](SERVER-NOTES.md) for production dependencies. The client and its tests use fixtures. Real server interoperability, native device behavior, remote push and model-dependent generation require separate testing.
