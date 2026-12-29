# inkfoldmail

A static website and brand kit for private email at home. The three pages share a day and night theme, handwritten type and animated paper illustrations.

- [Website](https://inkfoldmail.github.io/website/)
- [Brand book](https://inkfoldmail.github.io/website/brand.html)
- [Marketing gallery](https://inkfoldmail.github.io/website/marketing.html)

Open `site/index.html`, `site/brand.html` or `site/marketing.html` directly. No build or network dependency is required. GitHub Pages publishes the `site/` directory on each push to `main`.

Use the moon or sun at the top to switch themes. The Type section in the brand book lets you compare eight type options. Each page follows your device until you choose a theme. Append `?theme=night` or `?theme=day` to preview one without changing your preference.

## Assets

The [brand book](https://inkfoldmail.github.io/website/brand.html#icons) and [marketing gallery](https://inkfoldmail.github.io/website/marketing.html#icons) offer individual downloads of the lock, house and moon. The transparent 512 × 512 PNGs and six-second looping WebPs are in `site/icons/`. The previews share the homepage drawing functions in `site/paper.js`.

- `site/season.js` draws four scenes and eight avatars. The galleries in both kits let you download each avatar as a PNG or an animated WebP. The six-second loops are also in `site/season/loops/`.
- `site/paper.js` draws Ori and the original characters. The flight animation uses `site/flight.css` and `site/flight.js`.
- Font credits and license notes are in `site/fonts/`. The default is Phitradesign Handwritten Thin.

The GitHub links open the [mail server repository](https://github.com/Inkfoldmail/inkfoldmail). The pause button in the hero also controls the animated lock, house and moon in the privacy section.
