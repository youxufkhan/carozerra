# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

This file covers the web player in `web/`. The desktop app (`carozerra.py`, Linux and Windows) and the native Android app (`android/`) are sibling products that share its clips and faceplate.

## Users

In priority order:

1. **Audiophiles.**
2. **Nostalgic fans** of Pioneer's OEL car stereo displays.
3. **Tinkerers** interested in the decoder, the `.lkd` format or other hardware (one asked about driving an SSD1322 OLED in issue #4).
4. **Visualizer users** who want the faceplate running on a desktop or head unit.

The job on the web player: watch and browse the animations, open `.lkd` files of their own, and save clips as GIF or WebM.

_Open: what brings audiophiles in, and in what situation, is not yet established._

## Product Purpose

Older Pioneer head units such as the DEH-P7600MP played custom animations stored as `.lkd` files, which current software does not open. Carozerra decodes those files and plays them on the original faceplate.

Success, in priority order:

1. People play and share clips.
2. People install the desktop and Android apps.
3. The animations and the format are preserved.
4. Income covers the effort (Patreon, ads).

## Positioning

Carozerra reverse-engineered the `.lkd` container and decodes it entirely in the browser, then plays the result on the stereo it was made for. The clips are real decoded files, not recreations.

## Operating Context

- Static HTML, CSS and JavaScript, with no framework or backend. `packaging/build-web.py` stages the site into `dist/web/`.
- Cloudflare Pages deploys every push to `main` to https://carozerra.yousufkhan.uk/. The old GitHub Pages address redirects there.
- App downloads come from GitHub Releases. Feedback goes to GitHub issues.

## Capabilities and Constraints

**The web player does:**

- Plays 83 built-in clips, browsable by category.
- Opens the user's own `.lkd` files by file picker or drag and drop.
- Offers play/pause, previous/next, speed, frame scrubbing and retro glow.
- Exports GIF and WebM with the chosen speed and glow.
- On phones, switches between an enlarged animation and the full stereo.

**Constraints:**

- Clips are 60 frames of 256 × 64 pixels.
- Decoding requires a browser with `DecompressionStream`.
- User files are decoded on the device and never uploaded. The site does make network requests: Google Analytics counts visits and download clicks, and Adsterra serves ads. Copy must not imply otherwise.
- The player must keep working when ads are blocked.
- Carozerra stays free and open source (MIT). No paywall, license keys or paid tier.
- The Pioneer photography is not original work and is not covered by the MIT license.

**Sibling app status:** the Windows and Android builds are beta. Android has not been tested on a real head unit, and its level meters do not work on the one phone tried.

**Terminology:** `.lkd` for the file format, OEL for the display, "clip" or "animation" for the content, "faceplate" or "stereo" for the unit.

**Undecided:** additional head-unit skins are on the roadmap; none is built.

## Brand Commitments

- Name: Carozerra, written `carozerra` in the site header.
- Always presented as an unofficial fan project, not affiliated with or endorsed by Pioneer.
- Plain writing: brief, accurate, no invented claims.
- The real stereo and the decoded clips supply the imagery.
- The approved web design direction is recorded in `DESIGN.md`.

## Evidence on Hand

- 83 decoded clips: `assets/clips/`
- Faceplate image: `assets/pioneer.png`, `web/pioneer.webp`
- Screenshots of the web player and Linux app: `assets/readme/`
- Provenance material: `reference/`
- Format notes: `README.md`

There are no testimonials, press mentions, user counts or benchmarks on hand. Do not fabricate them, and do not invent titles or subjects for unidentified clips.

## Product Principles

1. **Playback comes first.** Visitors can watch immediately; project information, downloads, support and ads never compete with the player.
2. **Make clips easy to take away.** Sharing is the top measure of success, so export is a core feature.
3. **Stay faithful to the source.** Show the real files on the real hardware, and label cosmetic effects such as glow as effects.
4. **State limits plainly.** Betas, untested hardware, tracking and ads are disclosed.
5. **Free stays free.** Income comes from optional support and ads, never from locking features.

## Accessibility & Inclusion

Set by the approved web redesign spec:

- WCAG AA contrast.
- Touch targets of at least 44 × 44 CSS pixels.
- Full keyboard operation with visible focus; shortcuts never override a focused control.
- Reduced-motion preferences respected for previews and transitions.
- No horizontal page scrolling at 320px wide.
