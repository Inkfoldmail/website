# Inkfoldmail Admin

> This folder preserves the earlier standalone prototype. [Open the current integrated admin console](https://inkfoldmail.github.io/website/app-prototypes/review.html?screen=overview) for the server walkthrough.

An interactive, responsive prototype for the operator of a self-hosted email server. Open [index.html](index.html) in a browser with the adjacent `app-prototypes/assets/` and `app-prototypes/icons.js` in place. No build step or login is required. Use the moon or sun in the top bar to switch themes. The menu button opens navigation on smaller screens.

**Use fictional data only.** The console starts as a sample server owner. Changes live in the current page and disappear on reload or **Settings → Reset demo**. There is no server authentication, persistent storage, DNS lookup, mail delivery or backend integration. Backups, service status, policies and session changes are simulations. Never publish the sample DNS values.

[Light overview](screenshots/desktop-light-overview.jpg) · [Dark overview](screenshots/desktop-dark-overview.jpg) · [Mobile security](screenshots/mobile-dark-security.jpg)

![Server overview](screenshots/desktop-light-overview.jpg)

## Two domains on one server

Open **Domains** and choose **Users** next to `northwind.example`. The domain selection follows you to aliases, forwarding, queues, delivery logs and quarantine. Choose **All domains** to see both verified domains together. A third sample domain, `papertrail.example`, starts with a DNS issue for you to resolve.

| Hosted domain | Example address | Delivers to |
| --- | --- | --- |
| `inkfold.example` | `support@inkfold.example` | `hana@inkfold.example` |
| `northwind.example` | `support@northwind.example` | `leo@northwind.example` |

Each domain has its own mailboxes, addresses, aliases and DNS checks. When sending or signing in, the full address distinguishes users with the same mailbox name. The primary domain is the default when adding users from **All domains**. Changing the primary domain leaves existing addresses intact.

In a live setup, configure both domains as accepted domains on the server. Their MX records can point to the same public mail hostname. Publish the correct SPF, DKIM and DMARC records in each domain’s DNS zone using your mail server’s actual configuration. The dashboard’s example DKIM value is a placeholder.

## Administrator roles

Open **Administrators** as Jamie Rivera, the sample super admin. Select **Assign admin**, choose a verified domain, then choose an active member. Each domain admin is tied to the domain of their mailbox. More than one admin can manage the same domain. Revoke access before moving an administrator to a different domain. Revoking access ends the sample admin sessions and preserves the mailbox.

| Capability | Super admin | Domain admin |
| --- | --- | --- |
| Manage ordinary members and mailbox limits | All domains | Assigned domain |
| Manage DNS, queues, quarantine and delivery logs | All domains | Assigned domain |
| Search, review activity and export CSVs | Server-wide | Scoped records only |
| Local aliases and forwarding | All domains | Same-domain delivery only |
| Manage cross-domain and external routes | Yes | No |
| Assign roles, edit privileged accounts and manage domains | Yes | No |
| Change server policies, inspect sessions, monitor health or manage backups | Yes | No |

Try **Preview** beside Sofia Reyes for `inkfold.example` or Claire Wilson for `northwind.example`. The preview uses the selected domain’s users, routing rules, DNS, message events and activity. Select **Exit preview** to return to the administrator list. Preview edits carry back to the shared demo in this tab. The standalone `Inkfoldmail-domain-admin.html` build opens Claire’s workspace directly and has no return to the super admin. This build contains only Northwind’s sample records. The public MX value references the shared server hostname.

**Production boundary.** This is an offline interaction prototype containing fictional fixtures. Browser-side checks demonstrate the intended permissions. They cannot secure real tenant data. A live implementation must authenticate each user, resolve their role and domain on the server, authorize every resource and export, filter responses before sending them to the browser and invalidate revoked sessions. Do not deploy these HTML files as an access control system.

![Domain administrator workspace](screenshots/desktop-dark-northwind.jpg)

## Mail operations

- **Mail queues** — Filter queued, held and deferred messages. Open a message to hold, resume, retry or remove it. The sample retry succeeds immediately.
- **Delivery logs** — Search for `IMF-4812` after retrying it. Open an event to see its history. CSV export respects the domain, status and text filters.
- **Spam quarantine** — Inspect sender, recipient, score and reason. Review a confirmation before releasing or deleting a message. Both actions appear in the delivery history and activity log.
- **Aliases** — Create a second address for an active mailbox. A local address can appear only once per domain. Aliases can deliver to a mailbox on either verified domain.
- **Forwarding** — Forward a mailbox to another mailbox or approve an external destination. Choose whether to keep a copy locally. Duplicate sources and circular routes are blocked. Suspending a linked mailbox makes its rules unavailable.
- **Server health** — Refresh CPU, memory and SMTP latency samples manually or every 15 seconds. Review disk usage, service checks, queue depth, certificate expiry and backups. These readings use fixtures. No service probes run.


## Review flows

- **Users** — Invite someone on a verified domain, change a role, suspend or restore access, and export a CSV. The owner cannot be suspended or demoted.
- **Domains and DNS** — Open **Review DNS records** from the overview, select **DMARC**, choose **Use recommended value**, save and run **Check records**. Watch the pending alert disappear. The comparison uses fixed MX, SPF, DKIM and DMARC examples. A domain with users, aliases or pending mail cannot be removed.
- **Storage** — Raise Hana Mori’s limit to 30 GB and check that her warning clears. Adjust capacity, default quota, alert threshold and retention. Preview reclaiming expired trash or refreshing a backup.
- **Security** — Review accounts missing two-step verification, change enrollment and TLS policies, or revoke a session on another device. The current session is protected. Demoting or suspending an administrator removes their sessions.
- **Activity and settings** — Filter and export events or edit the server display name. Press `/` to search sections, users and domains.

## Screenshot review

Open [screenshots/index.html](screenshots/index.html) locally to compare 48 screens and dialogs across two sizes and two themes, with zoom and individual downloads. The 192 JPEGs include full scrolling pages and viewport-sized dialogs. Captures pause CSS motion for consistency. The console uses the same Ori envelope mark as the website.

| Area | Desktop light | Desktop dark | Mobile light | Mobile dark |
| --- | --- | --- | --- | --- |
| Administrators | [View](screenshots/desktop-light-admins.jpg) | [View](screenshots/desktop-dark-admins.jpg) | [View](screenshots/mobile-light-admins.jpg) | [View](screenshots/mobile-dark-admins.jpg) |
| Assign domain admin | [View](screenshots/desktop-light-grant.jpg) | [View](screenshots/desktop-dark-grant.jpg) | [View](screenshots/mobile-light-grant.jpg) | [View](screenshots/mobile-dark-grant.jpg) |
| Revoke access | [View](screenshots/desktop-light-revoke-role.jpg) | [View](screenshots/desktop-dark-revoke-role.jpg) | [View](screenshots/mobile-light-revoke-role.jpg) | [View](screenshots/mobile-dark-revoke-role.jpg) |
| Northwind admin | [View](screenshots/desktop-light-northwind.jpg) | [View](screenshots/desktop-dark-northwind.jpg) | [View](screenshots/mobile-light-northwind.jpg) | [View](screenshots/mobile-dark-northwind.jpg) |
| Inkfold admin | [View](screenshots/desktop-light-inkfold.jpg) | [View](screenshots/desktop-dark-inkfold.jpg) | [View](screenshots/mobile-light-inkfold.jpg) | [View](screenshots/mobile-dark-inkfold.jpg) |
| Scoped users | [View](screenshots/desktop-light-local-users.jpg) | [View](screenshots/desktop-dark-local-users.jpg) | [View](screenshots/mobile-light-local-users.jpg) | [View](screenshots/mobile-dark-local-users.jpg) |
| Scoped activity | [View](screenshots/desktop-light-local-log.jpg) | [View](screenshots/desktop-dark-local-log.jpg) | [View](screenshots/mobile-light-local-log.jpg) | [View](screenshots/mobile-dark-local-log.jpg) |
| Overview | [View](screenshots/desktop-light-overview.jpg) | [View](screenshots/desktop-dark-overview.jpg) | [View](screenshots/mobile-light-overview.jpg) | [View](screenshots/mobile-dark-overview.jpg) |
| Users | [View](screenshots/desktop-light-users.jpg) | [View](screenshots/desktop-dark-users.jpg) | [View](screenshots/mobile-light-users.jpg) | [View](screenshots/mobile-dark-users.jpg) |
| Domains | [View](screenshots/desktop-light-domains.jpg) | [View](screenshots/desktop-dark-domains.jpg) | [View](screenshots/mobile-light-domains.jpg) | [View](screenshots/mobile-dark-domains.jpg) |
| DNS | [View](screenshots/desktop-light-dns.jpg) | [View](screenshots/desktop-dark-dns.jpg) | [View](screenshots/mobile-light-dns.jpg) | [View](screenshots/mobile-dark-dns.jpg) |
| Aliases | [View](screenshots/desktop-light-aliases.jpg) | [View](screenshots/desktop-dark-aliases.jpg) | [View](screenshots/mobile-light-aliases.jpg) | [View](screenshots/mobile-dark-aliases.jpg) |
| Forwarding | [View](screenshots/desktop-light-forwarding.jpg) | [View](screenshots/desktop-dark-forwarding.jpg) | [View](screenshots/mobile-light-forwarding.jpg) | [View](screenshots/mobile-dark-forwarding.jpg) |
| Mail queues | [View](screenshots/desktop-light-queue.jpg) | [View](screenshots/desktop-dark-queue.jpg) | [View](screenshots/mobile-light-queue.jpg) | [View](screenshots/mobile-dark-queue.jpg) |
| Delivery logs | [View](screenshots/desktop-light-delivery.jpg) | [View](screenshots/desktop-dark-delivery.jpg) | [View](screenshots/mobile-light-delivery.jpg) | [View](screenshots/mobile-dark-delivery.jpg) |
| Quarantine | [View](screenshots/desktop-light-quarantine.jpg) | [View](screenshots/desktop-dark-quarantine.jpg) | [View](screenshots/mobile-light-quarantine.jpg) | [View](screenshots/mobile-dark-quarantine.jpg) |
| Server health | [View](screenshots/desktop-light-health.jpg) | [View](screenshots/desktop-dark-health.jpg) | [View](screenshots/mobile-light-health.jpg) | [View](screenshots/mobile-dark-health.jpg) |
| Second domain | [View](screenshots/desktop-light-domain-queue.jpg) | [View](screenshots/desktop-dark-domain-queue.jpg) | [View](screenshots/mobile-light-domain-queue.jpg) | [View](screenshots/mobile-dark-domain-queue.jpg) |
| Storage | [View](screenshots/desktop-light-storage.jpg) | [View](screenshots/desktop-dark-storage.jpg) | [View](screenshots/mobile-light-storage.jpg) | [View](screenshots/mobile-dark-storage.jpg) |
| Security | [View](screenshots/desktop-light-security.jpg) | [View](screenshots/desktop-dark-security.jpg) | [View](screenshots/mobile-light-security.jpg) | [View](screenshots/mobile-dark-security.jpg) |
| Activity | [View](screenshots/desktop-light-log.jpg) | [View](screenshots/desktop-dark-log.jpg) | [View](screenshots/mobile-light-log.jpg) | [View](screenshots/mobile-dark-log.jpg) |
| Settings | [View](screenshots/desktop-light-settings.jpg) | [View](screenshots/desktop-dark-settings.jpg) | [View](screenshots/mobile-light-settings.jpg) | [View](screenshots/mobile-dark-settings.jpg) |

## Reproduce the review

Run from this directory using Python 3.10 or later. The tests serve local files through offline Playwright routing in Chromium. They require no server credentials.

```sh
python -m pip install "playwright>=1.45"
python -m playwright install chromium
python tests/smoke.py
python tests/roles.py
python tests/layout.py
python tests/capture.py
python tests/bundle.py /tmp/inkfoldmail-review
```

The smoke test exercises the workflows at 320, 390 and 1440 pixels in each theme. The layout test checks for horizontal overflow and chart label collisions at eight widths from 320 to 1440 pixels. The role tests cover assignment, revocation, profile previews, scoped exports, manipulated form values, restricted navigation and cross-domain edits on desktop and mobile in both themes. The bundle command writes three standalone HTML files and a ZIP with the source, shared assets, licenses, tests and gallery. The marketing site lives outside this folder.
