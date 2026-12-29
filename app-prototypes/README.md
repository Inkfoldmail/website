# Inkfoldmail client prototypes

Explore a self-hosted mailbox from six browser layouts. This is a design prototype with sample data. **Use the demo identity and codes only.** The client never sends a password, verifies a server or delivers to an external address.

![Inkfoldmail sign-in](screenshots/screens/web/web-light-login.jpg)

## Open the client

Clone or download this repository, keep the folder together and open [index.html](index.html) in a browser. No build step is needed. Use **Explore the sample inbox** for immediate access. Use Settings → Platform to switch layouts and Settings → Night mode to change themes.

To try onboarding, sign in as `jamie.rivera` with the prefilled sample password. Enter `246810` on the second screen. To register, choose **Create account**, use a new mailbox name, enter invitation `INKFOLD` and verify with `135790`. The recovery example uses `884422`. **Change** on the first screen opens the server configuration.

## Try these flows

- **Find with Ori**. Use the sparkle icon beside Search mail. Try “Trip plans from Hana”, “Unread work emails today” or “Which messages have attachments?” Open any match or summarize the top results.
- **Multiple mailboxes**. Use the arrow beside Inbox. Start in Personal and send a letter to `studio@example.com`, then switch to Studio. Try rules, signatures, a scheduled send or local body encryption.
- **Security**. Open the pill under a sender to inspect the sample transport and authentication details. Settings → Account & security includes two-step verification, sessions, app passwords, server settings and sign-out.
- **Calendar and contacts**. Respond to the invitation in “Launch timeline”. Schedule a repeating meeting, select a guest and send a sample invite. Import contacts from CSV or export a copy.
- **Device handoff**. Serve this folder on localhost or HTTPS and open it in two tabs. Enable sharing on both under Devices & sync. Send a snapshot, then confirm the replacement in the other tab. Use sample data only. This replaces the receiving tab’s demo state.

## Screenshot gallery

Open [screenshots/index.html](screenshots/index.html) locally for theme comparison, enlargement and individual downloads. The links below open actual Chromium captures on GitHub.

| Layout | Light | Dark | All images |
| --- | --- | --- | --- |
| Web | [Ori search](screenshots/screens/web/web-light-ori-results.jpg) | [Ori search](screenshots/screens/web/web-dark-ori-results.jpg) | [180 images](screenshots/screens/web) |
| iOS | [Registration](screenshots/screens/ios/ios-light-registration.jpg) | [Registration](screenshots/screens/ios/ios-dark-registration.jpg) | [184 images](screenshots/screens/ios) |
| Android | [Security details](screenshots/screens/android/android-light-mail-security.jpg) | [Security details](screenshots/screens/android/android-dark-mail-security.jpg) | [184 images](screenshots/screens/android) |
| macOS | [Repeating event](screenshots/screens/macos/macos-light-recurrence.jpg) | [Repeating event](screenshots/screens/macos/macos-dark-recurrence.jpg) | [180 images](screenshots/screens/macos) |
| Windows | [Server setup](screenshots/screens/windows/windows-light-protocols.jpg) | [Server setup](screenshots/screens/windows/windows-dark-protocols.jpg) | [180 images](screenshots/screens/windows) |
| Linux | [Sealed letter](screenshots/screens/linux/linux-light-sealed.jpg) | [Sealed letter](screenshots/screens/linux/linux-dark-sealed.jpg) | [180 images](screenshots/screens/linux) |

## Start on a specific screen

Use a query such as `index.html?platform=ios&theme=dark&start=register`. With no query, the prototype opens sign-in. Use `?demo=1` to open the workspace directly.

| Parameter | Supported values |
| --- | --- |
| `start` | `login`, `register`, `setup`, `recover` |
| `platform` | `web`, `ios`, `android`, `macos`, `windows`, `linux` |
| `view` | `mail`, `calendar`, `contacts` |
| `theme` | `light`, `dark` |
| `moment` | `find`, `compose`, `send`, `receive`, `thinking`, `quiet`, `free` |

The [feature review](FEATURES.md) explains what runs locally and what needs a server. Run `python tests/smoke.py` with Python Playwright and Chromium installed to exercise the core flows in all six layouts and both themes. The test intercepts local resources in an offline browser.

GitHub Pages publishes the separate [marketing website](../site/). This folder contains only the app demo, its local assets, tests and screenshots.
