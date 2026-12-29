# Inkfoldmail Admin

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

This prototype models one owner with access to the whole server. The domain filter helps organize a shared installation. It does not enforce access restrictions. Independent domain administrators would need server-side permissions on every request. Disk space, health readings, security policies and the activity log cover the entire server.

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

Open [screenshots/index.html](screenshots/index.html) locally to compare 37 screens and dialogs across two sizes and two themes, with zoom and individual downloads. The 148 JPEGs include full scrolling pages and viewport-sized dialogs. Captures pause CSS motion for consistency. The console uses the same Ori envelope mark as the website.

| Area | Desktop light | Desktop dark | Mobile light | Mobile dark |
| --- | --- | --- | --- | --- |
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
python tests/layout.py
python tests/capture.py
python tests/bundle.py /tmp/inkfoldmail-review
```

The smoke test exercises the workflows at 320, 390 and 1440 pixels in each theme. The layout test checks for horizontal overflow and chart label collisions at eight widths from 320 to 1440 pixels. The bundle command writes two standalone HTML files and a ZIP with the source, shared assets, licenses, tests and gallery. The marketing site lives outside this folder.
