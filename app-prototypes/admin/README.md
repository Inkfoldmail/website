# Inkfoldmail Admin

An interactive, responsive prototype for the operator of a self-hosted email server. Open [index.html](index.html) in a browser with the adjacent `app-prototypes/assets/` and `app-prototypes/icons.js` in place. No build step or login is required. Use the moon or sun in the top bar to switch themes. The menu button opens navigation on smaller screens.

**Use fictional data only.** The console starts as a sample server owner. Changes live in the current page and disappear on reload or **Settings → Reset demo**. There is no server authentication, persistent storage, DNS lookup, mail delivery or backend integration. Backups, service status, policies and session changes are simulations. Never publish the sample DNS values.

[Light overview](screenshots/desktop-light-overview.jpg) · [Dark overview](screenshots/desktop-dark-overview.jpg) · [Mobile security](screenshots/mobile-dark-security.jpg)

![Server overview](screenshots/desktop-light-overview.jpg)

## Review flows

- **Users** — Invite someone on a verified domain, change a role, suspend or restore access, and export a CSV. The owner cannot be suspended or demoted.
- **Domains and DNS** — Open **Review DNS records** from the overview, select **DMARC**, choose **Use recommended value**, save and run **Check records**. Watch the pending alert disappear. The comparison uses fixed MX, SPF, DKIM and DMARC examples. A domain with users cannot be removed.
- **Storage** — Raise Hana Mori’s limit to 30 GB and check that her warning clears. Adjust capacity, default quota, alert threshold and retention. Preview reclaiming expired trash or refreshing a backup.
- **Security** — Review accounts missing two-step verification, change enrollment and TLS policies, or revoke a session on another device. The current session is protected. Demoting or suspending an administrator removes their sessions.
- **Activity and settings** — Filter and export events or edit the server display name. Press `/` to search sections, users and domains.

## Screenshot review

Open [screenshots/index.html](screenshots/index.html) locally to compare 22 screens and dialogs across two sizes and two themes, with zoom and individual downloads. The 88 JPEGs include full scrolling pages and viewport-sized dialogs. Captures use the built-in video poster and pause CSS motion for consistency.

| Area | Desktop light | Desktop dark | Mobile light | Mobile dark |
| --- | --- | --- | --- | --- |
| Overview | [View](screenshots/desktop-light-overview.jpg) | [View](screenshots/desktop-dark-overview.jpg) | [View](screenshots/mobile-light-overview.jpg) | [View](screenshots/mobile-dark-overview.jpg) |
| Users | [View](screenshots/desktop-light-users.jpg) | [View](screenshots/desktop-dark-users.jpg) | [View](screenshots/mobile-light-users.jpg) | [View](screenshots/mobile-dark-users.jpg) |
| Domains | [View](screenshots/desktop-light-domains.jpg) | [View](screenshots/desktop-dark-domains.jpg) | [View](screenshots/mobile-light-domains.jpg) | [View](screenshots/mobile-dark-domains.jpg) |
| DNS | [View](screenshots/desktop-light-dns.jpg) | [View](screenshots/desktop-dark-dns.jpg) | [View](screenshots/mobile-light-dns.jpg) | [View](screenshots/mobile-dark-dns.jpg) |
| Storage | [View](screenshots/desktop-light-storage.jpg) | [View](screenshots/desktop-dark-storage.jpg) | [View](screenshots/mobile-light-storage.jpg) | [View](screenshots/mobile-dark-storage.jpg) |
| Security | [View](screenshots/desktop-light-security.jpg) | [View](screenshots/desktop-dark-security.jpg) | [View](screenshots/mobile-light-security.jpg) | [View](screenshots/mobile-dark-security.jpg) |
| Activity | [View](screenshots/desktop-light-log.jpg) | [View](screenshots/desktop-dark-log.jpg) | [View](screenshots/mobile-light-log.jpg) | [View](screenshots/mobile-dark-log.jpg) |
| Settings | [View](screenshots/desktop-light-settings.jpg) | [View](screenshots/desktop-dark-settings.jpg) | [View](screenshots/mobile-light-settings.jpg) | [View](screenshots/mobile-dark-settings.jpg) |

## Reproduce the review

Run from this directory using Python 3.10 or later. The tests serve local files through offline Playwright routing in Chromium. They require no server credentials.

```sh
python -m pip install playwright
python -m playwright install chromium
python tests/smoke.py
python tests/layout.py
python tests/capture.py
python tests/bundle.py /tmp/inkfoldmail-review
```

The smoke test exercises the workflows at 320, 390 and 1440 pixels in each theme. The layout test checks for horizontal overflow and chart label collisions at eight widths from 320 to 1440 pixels. The bundle command writes two standalone HTML files and a ZIP with the source, shared assets, licenses, tests and gallery. The marketing site lives outside this folder.
