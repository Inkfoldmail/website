# Inkfoldmail app prototypes

One interactive email client with six browser layouts. Try Mail, Calendar, Contacts and Ask Ori with sample data. No account or build step is required.

![Web inbox in light mode](screenshots/screens/web/web-light-inbox.jpg)

## Try the prototype

Download or clone the repository, keep this folder together and open [index.html](index.html) in a browser. Choose a platform in the top bar or under **Settings → Platform**. On phones, open the navigation drawer to switch themes. The interface adapts to the available width.

Open [screenshots/index.html](screenshots/index.html) locally to compare themes, enlarge a capture or download individual images. GitHub shows the source for HTML files. The image links below work directly on GitHub.

| Layout | Light example | Dark example | All captures |
| --- | --- | --- | --- |
| Web | [Inbox](screenshots/screens/web/web-light-inbox.jpg) | [Inbox](screenshots/screens/web/web-dark-inbox.jpg) | [98 images](screenshots/screens/web) |
| iOS | [Open message](screenshots/screens/ios/ios-light-letter.jpg) | [Open message](screenshots/screens/ios/ios-dark-letter.jpg) | [102 images](screenshots/screens/ios) |
| Android | [Agenda](screenshots/screens/android/android-light-calendar.jpg) | [Agenda](screenshots/screens/android/android-dark-calendar.jpg) | [102 images](screenshots/screens/android) |
| macOS | [Contacts](screenshots/screens/macos/macos-light-contacts.jpg) | [Contacts](screenshots/screens/macos/macos-dark-contacts.jpg) | [98 images](screenshots/screens/macos) |
| Windows | [Month view](screenshots/screens/windows/windows-light-month.jpg) | [Month view](screenshots/screens/windows/windows-dark-month.jpg) | [98 images](screenshots/screens/windows) |
| Linux | [Compose](screenshots/screens/linux/linux-light-compose.jpg) | [Compose](screenshots/screens/linux/linux-dark-compose.jpg) | [98 images](screenshots/screens/linux) |

## Three ways to explore

1. Open **A weekend in Kyoto**. Ask Ori for a summary, draft a reply or use the meeting suggestion to create a calendar event.
2. Send a sample reply to watch the letter fold into Ori and leave with Tsuru. Use **Undo send** to return to the draft. In the inbox, use **Check mail** to receive a sample message.
3. Select a paper friend in Settings. Visit an empty folder or open a quiet day in the mobile calendar to see the illustrations.

For a specific starting point, append a query to the local file name, such as `index.html?platform=ios&theme=dark&view=calendar`. Available platforms are `web`, `ios`, `android`, `macos`, `windows` and `linux`. Views are `mail`, `calendar` and `contacts`. The optional `moment` parameter accepts `compose`, `send`, `receive`, `thinking`, `quiet` and `free`.

## Scope

See the [feature review](FEATURES.md) for working interactions, simulations and gaps. The gallery contains 596 Chromium screenshots in light and dark mode. It documents browser layouts, including mobile agenda and desktop week and month views. Native builds and device tests are outside this prototype.

The marketing website and its GitHub Pages deployment use the separate [site directory](../site/). This folder is independent of that deployment.
