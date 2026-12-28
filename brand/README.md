# inkfoldmail brand kit, Mist edition

Open `index.html` for the brand book. `landing.html` is a sample marketing page and `ads.html` shows the ad set.
Every page is a single file with fonts and artwork inside it, so it opens from disk with no server.

## The mark
A white letter on Mist, sealed with a drop of ink.

- `assets/logo/icon-mist.svg`, `icon-paper.svg`, `icon-night.svg`: the app tile on three grounds
- `assets/logo/icon-small.svg`: the simpler cut for 32 px and below
- `assets/logo/app-icon-full-bleed.svg`: square artwork with no rounded mask, for app stores that add their own
- `assets/logo/lockup-horizontal.svg`, `lockup-stacked.svg`, `lockup-horizontal-reversed.svg`: mark and name
- `assets/logo/mark-ink.svg`, `mark-white.svg`: one colour, transparent background
- `assets/logo/wordmark.svg`, `wordmark-white.svg`: the name, drawn as outlines
- `assets/logo/logo-animated.svg`: the flap folds and the drop lands, once
- `assets/png/`: the tile from 16 to 1024 px, `favicon.ico`, `apple-touch-icon.png`, `share-image.jpg`

## Artwork
- `assets/illustrations/`: four animated scenes (dawn, seal, home, night), SVG with JPG stills
- `assets/characters/`: Sumi, Ori, Tsuru and Kura, animated SVG and PNG
- `assets/patterns/`: Nami, Orime and Shizuku
- `assets/ads/`: five animated ads, one self-contained HTML file each, with JPG stills

All animation is CSS inside the SVG. It stops when the viewer asks for reduced motion.

## Colour and type
`assets/tokens/tokens.css` and `tokens.json` hold the palette, gradients, type sizes, radii and shadows.

Ink `#1E2843` is the only dark colour. Shadows are violet (`#2B2F73` at low opacity), never grey.

## Fonts
Shippori Mincho and Zen Kaku Gothic New, both under the SIL Open Font License 1.1 (see the OFL files in `assets/fonts`).
The files here are subsets with Latin letters, figures and punctuation.
