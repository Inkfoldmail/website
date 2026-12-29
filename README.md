# inkfoldmail

<picture>
  <source media="(prefers-reduced-motion: reduce) and (prefers-color-scheme: dark)" srcset="site/downloads/banners/readme-night.png">
  <source media="(prefers-reduced-motion: reduce)" srcset="site/downloads/banners/readme-day.png">
  <source media="(prefers-color-scheme: dark)" srcset="site/downloads/banners/readme-night.gif">
  <img src="site/downloads/banners/readme-day.gif" width="1200" alt="Tsuru, a folded paper crane, carries Ori the letter across a mountain lake.">
</picture>

The website and artwork for [inkfoldmail](https://github.com/Inkfoldmail/inkfoldmail), private email for your household.

**[Visit the website](https://inkfoldmail.github.io/website/) · [Brand book](https://inkfoldmail.github.io/website/brand.html#downloads) · [Marketing gallery](https://inkfoldmail.github.io/website/marketing.html#downloads)**

## Explore the apps

[Open the demo](https://inkfoldmail.github.io/website/app-prototypes/) · [Browse 133 screens](https://inkfoldmail.github.io/website/app-prototypes/review.html) · [View light and dark screenshots](app-prototypes/screenshots#readme) · [Watch Ori in flight](https://inkfoldmail.github.io/website/product/delivery.mp4)

The [app prototypes](app-prototypes) simulate a household mail server with sample data. The website, brand book and marketing gallery share a product tour. The two galleries include individual JPG and MP4 downloads.

To rebuild the two standalone demo pages and their published copies under `site/app-prototypes/`, run `python3 app-prototypes/build.py`. Run `python3 app-prototypes/qa/gallery.py` after updating screenshots.

## Download artwork

Open **Downloads** in either gallery to jump to a collection. Select a format under any design to save it individually.

| Collection | Files |
| --- | --- |
| [Logos](site/downloads/logos) | Mist, Light and Dark icons, horizontal and stacked wordmarks, animated SVGs, WebPs and still PNGs |
| [Mobile icons](site/downloads/mobile) | Square PNGs at 1024, 512, 192 and 180 px, plus separate Android adaptive layers at 432 px |
| [GitHub profile pictures](site/downloads/profiles) | 800 px square PNGs with room for a circular crop |
| [Characters](site/downloads/characters) and [paper icons](site/icons) | Transparent WebP loops and PNGs |
| [Illustrations](site/downloads/illustrations) | Mail delivery, the four seasons and the website hero in MP4 and PNG |
| [Campaigns](site/downloads/campaigns) and [postcards](site/downloads/postcards) | MP4 and PNG exports at the advertised dimensions |
| [Patterns](site/downloads/patterns) | Animated SVGs and PNGs |
| [README banners](site/downloads/banners) | Day and night GIFs and PNGs |
| [Avatars](site/season/loops) | Animated WebPs. The galleries can also save the current frame as a PNG. |

The README animation follows the reader’s theme and includes still alternatives for reduced motion. The website uses the same crane and letter, with a pause button that also controls the three privacy icons.

## Run locally

Open `site/index.html`, `site/brand.html` or `site/marketing.html` in a browser. The static site needs no build step. GitHub Pages publishes `site/` on each push to `main`.

Use the moon or sun at the top to switch themes. Append `?theme=night` or `?theme=day` to preview a theme without changing your saved preference. The brand book includes eight type samples. Font credits and license notes are in [site/fonts](site/fonts).

## Rebuild the exports

The original drawing functions live in `site/paper.js` and `site/season.js`. To render the download collections again, use Node.js, FFmpeg with WebP and H.264 support, and the canvas package. You can pass one collection or several.

```sh
npm install --no-save --no-package-lock @napi-rs/canvas@1.2.1
node tools/render.cjs art logos banners ads postcards
```

To create portable copies with every downloadable file embedded, use Python 3. These copies are large, so keep them outside the published directory.

```sh
python3 tools/standalone.py index inkfoldmail-website.html
python3 tools/standalone.py brand inkfoldmail-brand.html
python3 tools/standalone.py marketing inkfoldmail-marketing.html
```
