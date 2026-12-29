# Inkfoldmail · Animated client and server review

[Open the demo](https://inkfoldmail.github.io/website/app-prototypes/) · [Explore all 133 screens](https://inkfoldmail.github.io/website/app-prototypes/review.html) · [Open the admin console](https://inkfoldmail.github.io/website/app-prototypes/review.html?screen=overview) · [View screenshots](screenshots#readme)

![Hana’s letter from Kyoto](screenshots/current/light-inbox.jpg)

**Use fictional data only.** The demo runs in your browser. It cannot deliver mail outside the sample installation.

## Offline review

Download and open [Inkfoldmail-review.html](release/Inkfoldmail-review.html) for the interactive screen picker. Choose a destination from the top bar, a platform and a theme. The arrow buttons move through the 133 examples. Changing a review control starts that scene again with fresh data. Some entries are actions, dialogs or temporary states. The mobile layouts use an agenda for the main calendar and a separate month view.

Open [Inkfoldmail.html](release/Inkfoldmail.html) for one uninterrupted walkthrough. The first view is the original Kyoto letter. The mobile opening view is the inbox list. The HTML files contain their assets and run offline in a modern browser. If a file opens in a preview pane without scripting, download and open it in a browser.

## Things to try

1. Choose **Add to calendar** on Hana’s letter. Save the proposed event and follow the link back to Calendar. Open Contacts, select Hana and write another letter.
2. Use the picture in the upper right to open **Your workspace**. Open **Review the animations**. Watch the departure, arrival and Ori thinking. Change the paper friend or browse the seasonal scenes. The gear also opens Paper moments. The operating system’s reduced-motion setting takes priority. The phone layout has its theme switch in navigation.
3. Open **Admin console** from the profile or settings menu. Review Installation, Domains & DNS, Storage, Security, Mail flow and Mail queue. Compare Jamie’s access with Claire’s domain through **Switch demo user**.
4. As Jamie, add `studio.example` and run its demo check. Invite Alex, select that domain and accept on the member device. Confirm both boxes to open Alex’s separate workspace. Send to `hello+tag@inkfold.example`. Wait for the animation and use the recipient preview in Sent to follow the letter to Hana. Reply to return to Alex. This handoff is a review shortcut.
5. In **My addresses**, request a receiving alias. Switch to Jamie and approve it in Addresses. Assign the new user in Administrators and switch back to verify the domain boundary.
6. In Jamie’s Mail queue simulate an arrival while the vault disconnects. Reconnect the vault and open the target member’s inbox. Try device lock, link and recovery in Devices & keys.
7. For a fresh registration, use the sample invitation `INKFOLD` and the displayed demo codes. Use fictional information only. Reload the standalone client to reset the walkthrough.

## Scope

The mockup simulates a self-hosted installation in memory. It has no real DNS, login, SMTP, JMAP, server storage or external delivery. Any example identity can be selected for review. Other recipients produce a simulated Sent copy. The mail, contacts and calendar examples are local. Timed actions depend on keeping the demo open. The optional body-sealing example needs Web Crypto and uses demo keys within the same tab. It is independent of the proposed server’s encryption format. Ori searches locally. Its default writing and scheduling suggestions use sample logic. Optional browser AI depends on availability.

These are responsive browser simulations of Web, iOS, Android, macOS, Windows and Linux. Desktop alternatives and phone frames can be selected in the Web menu. The shared console adapts to the browser or review frame width. No signed native application or live backend has been deployed.

## Artwork, screenshots and source

- [Watch the courier animation](https://inkfoldmail.github.io/website/product/delivery.mp4) or download [Ori.mp4](release/Ori.mp4). The animation source is in [courier.js](courier.js) and the original artwork and font notices are in [assets](assets).
- The [screen index](screenshots#readme) pairs each of the 133 examples with light and dark JPGs. There are 130 web examples and three phone examples in each theme. Open `screenshots/index.html` locally for a searchable gallery. [Additional device captures](screenshots/devices) include delivery frames.
- [Features](FEATURES.md) and [server integration notes](SERVER-NOTES.md) describe the demo boundaries. The earlier [standalone admin design](admin) and [previous screenshot gallery](screenshots/previous.html) remain available for comparison.

## Build and check

Run the following commands inside this directory. Python 3 builds the demo and screen index. The interaction checks also need Python Playwright and Chromium.

```sh
python3 build.py
python3 qa/gallery.py
python3 tests/smoke.py
python3 qa/end.py
```

Edit the source files alongside `index.html`. The picker uses `review.template.html`, `review.js` and the catalog in `build.py`. The build writes to `release/` and mirrors the HTML into `../site/app-prototypes/` for GitHub Pages.
