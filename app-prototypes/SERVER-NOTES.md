# Server integration notes for the illustrated client

This handoff keeps the architecture of the earlier server review at Inkfoldmail/inkfoldmail commit `32cfc6d`. The website’s original artwork, courier animation and client interactions have been restored. This file supplements the earlier engineering addendum. The production server contract remains subject to the project’s approval process.

## Demo and production boundaries

| UI capability | What the sample does | Server work before launch |
|---|---|---|
| Profile, devices and demo user | Changes the active sample workspace. | Remove persona switching and recipient previews. Require verified, device-bound sessions and a separate unlock step. Clear keys, local display state and all private drafts at the appropriate lock boundary. |
| Registration and recovery | Uses one test invitation and sample verification codes. | Use signed installation descriptors, pinned device enrolment, expiring single-use invitations, the approved OPAQUE and DPoP profiles, and offline recovery on a trusted device. Resolve bootstrap access before certificate issuance. Password reset alone cannot unlock historical mail. App passwords and two-step alternatives need an explicit policy. |
| Super admin and domain grants | Directory and administrator controls are filtered to the active role. | Resolve live grants and both resource domains in a transaction. Revoke tokens and streams on removal. Forbid admin access to mailbox contents, usage, keys and devices. |
| Domains, alias approval, queue | Simulates verification, alias reservations, owner approval and vault replay. | Add freshness-bound doctor results, signed routing revisions, edge acknowledgements, bounded encrypted staging, receipt replay and ciphertext retention. Keep alias receiving separate from sender authorisation. |
| Sending and receiving | Animates the local transition and delivers copies to eligible example inboxes. | Bind each submission to its device, account, message, permitted sender, recipient set and idempotency key. Maintain pending, delayed, rejected, accepted and unknown outcomes. Show per-recipient status only to the sender. Never infer remote delivery from a finished animation. |
| Attachments and rich text | Uses local browser files and a small formatting vocabulary. | Implement authenticated, quota-bounded ciphertext uploads, integrity checks, expiration and malware-safe local opening. Isolate sanitised rendering. Protect headers, bodies and attachments under the approved message format. |
| Rules, undo, schedule and snooze | Keeps timers and rules in the open client. | Use explicit hold and cancellation outcomes. Persist due times, disambiguate time zones, handle restart and duplicate commands, and allow content rules only on authorised devices. |
| Security details | Illustrative SPF, DKIM, DMARC and TLS badges. Optional Web Crypto lab. | Display verified evidence and distinguish missing checks. A local body-sealing demo cannot substantiate production encryption claims. |
| Calendar, contacts and invitations | Local workspaces with meeting suggestions, repeat rules, RSVP and address import. | Review encrypted collection sync separately. Define event IDs, time zones, versioning, single-event exceptions, RSVP validation, conflict copies, tombstones and key rotation. Avoid introducing DAV or server-side plaintext indexing. |
| Ori | Ranks local mail and offers example assistance. | Keep search on an unlocked, trusted device. Require opt-in for any model, isolate prompts from message instructions and require confirmation for changes. |
| Alerts and offline use | Uses local notifications, a sample browser transfer and optional asset caching. | Use content-free wake-ups, signed client distribution, revocation-aware encrypted storage, explicit transfer consent and proof of the receiving device. Resolve the trust model before hosting a production web client. |

## Acceptance checkpoints

- The server must deny cross-domain and cross-account calls on direct invocation. The UI’s conditional navigation provides no security guarantee.
- Replaying an interrupted delivery must leave one committed message. Never promote queued work to a delivery success while the vault is unavailable.
- Missing or stale DNS evidence must preserve the pending state. Admin logs and operational metrics must not expose addresses, bodies, message identifiers or individual recipient activity.
- Verify accessibility, motion preferences, keyboard operation and large type on physical devices before release. Browser viewport checks are an initial review step.
