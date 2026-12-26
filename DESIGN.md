---
name: Carozerra
description: A dark night studio where the playing clip is the lamp that lights a floating Pioneer stereo.
colors:
  studio: "#17070b"
  panel: "#2b1015"
  panel-hover: "#3d181e"
  backlight: "#7a2a22"
  rule: "#55262b"
  text: "#f7e6da"
  muted: "#d3b3a5"
  display: "#35d5e6"
  support: "#ffb98a"
  support-hover: "#ffcdab"
  support-ink: "#24120a"
  key-ink: "#0b0305"
  display-black: "#000000"
typography:
  display:
    fontFamily: "Mona Sans, Segoe UI, Arial, sans-serif"
    fontSize: "clamp(2.5rem, min(6.7vw, 11.5svh), 6rem)"
    fontWeight: 400
    lineHeight: 0.98
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Mona Sans, Segoe UI, Arial, sans-serif"
    fontSize: "clamp(2.25rem, 5vw, 4.5rem)"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "-0.035em"
  topic:
    fontFamily: "Mona Sans, Segoe UI, Arial, sans-serif"
    fontSize: "clamp(1.75rem, 3.2vw, 2.75rem)"
    fontWeight: 400
    lineHeight: 1.08
    letterSpacing: "-0.03em"
  brand:
    fontFamily: "Mona Sans, Segoe UI, Arial, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 600
    lineHeight: 1.5
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Mona Sans, Segoe UI, Arial, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 500
    lineHeight: 1.3
  body-large:
    fontFamily: "Mona Sans, Segoe UI, Arial, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.5
  body:
    fontFamily: "Mona Sans, Segoe UI, Arial, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  caption:
    fontFamily: "Mona Sans, Segoe UI, Arial, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Mona Sans, Segoe UI, Arial, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.4
rounded:
  control: "3px"
  panel: "6px"
  key: "50%"
spacing:
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "20px"
  xl: "24px"
  2xl: "28px"
  3xl: "40px"
components:
  button-support:
    backgroundColor: "{colors.support}"
    textColor: "{colors.support-ink}"
    rounded: "{rounded.control}"
    padding: "0 20px"
    height: "46px"
  button-support-hover:
    backgroundColor: "{colors.support-hover}"
    textColor: "{colors.support-ink}"
  key:
    textColor: "{colors.key-ink}"
    rounded: "{rounded.key}"
    size: "60px"
  key-main:
    textColor: "{colors.key-ink}"
    rounded: "{rounded.key}"
    size: "84px"
  text-control:
    textColor: "{colors.text}"
    typography: "{typography.body}"
    height: "44px"
  text-control-open:
    textColor: "{colors.display}"
  nav-link:
    textColor: "{colors.muted}"
    typography: "{typography.body}"
    height: "44px"
  nav-link-hover:
    textColor: "{colors.text}"
  category:
    textColor: "{colors.muted}"
    height: "48px"
  category-active:
    textColor: "{colors.display}"
  clip-tile:
    textColor: "{colors.muted}"
    typography: "{typography.caption}"
  clip-tile-active:
    textColor: "{colors.display}"
  popover:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.text}"
    rounded: "{rounded.panel}"
    padding: "20px 24px"
    width: "320px"
  export-row:
    textColor: "{colors.text}"
    rounded: "{rounded.control}"
    padding: "0 12px"
    height: "48px"
  export-row-hover:
    backgroundColor: "{colors.panel-hover}"
  status-toast:
    backgroundColor: "{colors.text}"
    textColor: "{colors.studio}"
    rounded: "{rounded.panel}"
    padding: "14px 20px"
  dialog:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.text}"
    rounded: "{rounded.panel}"
    width: "680px"
---

# Design System: Carozerra

## Overview

**Creative North Star: "The Night Studio"**

A premium, almost black photo studio at night. One Pioneer DEH-P7600MP floats in it, tilted toward the visitor, with a deep red backdrop light behind it. The animation on its display is a working lamp: its colors fall on the metal and pool on the floor below. When the clip changes, the room's light changes with it.

Everything else stays quiet so that light can be seen. Type is large, warm and regular in weight. Controls are plain text with line icons, except the machined metal transport keys and the one apricot Support button. The clips keep their hard square pixels; the light around them is soft.

The system rejects the centered product shot with a painted neon halo. Light must come from the clip, the backdrop or the studio strip light. The scene can take more layered depth in future work, provided each new layer belongs to the studio and stays smooth on phones.

**Key Characteristics:**

- Oxblood-black ground with one deep red backdrop light.
- The Pioneer photo, with the clip on its display, is the center of the page.
- Light on the metal is sampled from the frame now playing.
- Large regular-weight Mona Sans in warm off-white.
- Cyan for what is live, apricot for Support.
- Hard pixels, soft light.

## Colors

Warm oxblood darks and skin-toned lights, with one cyan taken from the display and one apricot kept for support.

### Primary

- **Display Cyan** (`display`, #35d5e6): the color of what is live. It marks the selected category, the playing tile, an open settings or export control, focus outlines, range and checkbox accents, export progress, the drop target, the brand bars, and the line that reads out what a stereo button does.

### Secondary

- **Support Apricot** (`support`, #ffb98a): the fill of the header Support button, and text selection. Its hover is **Pale Apricot** (`support-hover`, #ffcdab) and its text is **Burnt Ink** (`support-ink`, #24120a).

### Neutral

- **Oxblood Black** (`studio`, #17070b): the page ground and the browser theme color.
- **Backdrop Red** (`backlight`, #7a2a22): the radial light behind the stereo. It fades to nothing and is never a flat fill.
- **Oxblood Panel** (`panel`, #2b1015): popovers, the phone menu and the changelog dialog.
- **Lit Panel** (`panel-hover`, #3d181e): the hovered row in the export panel.
- **Dark Garnet** (`rule`, #55262b): the progress track and scrollbar thumb.
- **Warm White** (`text`, #f7e6da): headings, body text and text controls. Inverted, it fills the status toast and the skip link.
- **Dusty Skin** (`muted`, #d3b3a5): supporting copy, captions, header links and unselected categories.
- **Key Ink** (`key-ink`, #0b0305): icons on the metal keys, the stereo's contact shadow, and the dialog backdrop at 80%.
- **Display Black** (`display-black`, #000000): the unlit display and tile ground only.

### Named Rules

**The Clip Is the Lamp Rule.** Colored light on the stereo and floor is sampled from the playing frame. Never paint a fixed glow in its place.

**The Live Cyan Rule.** Cyan means active, focused or in progress. A control never turns cyan just because the pointer is over it.

**The One Apricot Rule.** Apricot belongs to the Support button and text selection. No other control may match that button's strength in the header.

## Typography

**Display Font:** Mona Sans (with Segoe UI, Arial, sans-serif)
**Body Font:** Mona Sans (with Segoe UI, Arial, sans-serif)

One self-hosted variable-weight family does all the work. Hierarchy comes from size and tight tracking, not from heavy weight: every large heading is regular (400).

### Hierarchy

- **Display** (400, `clamp(2.5rem, min(6.7vw, 11.5svh), 6rem)`, line-height 0.98, -0.04em): the page headline. On phones it is `clamp(1.75rem, 8.7vw, 3rem)`. The drop overlay uses the same tracking.
- **Headline** (400, `clamp(2.25rem, 5vw, 4.5rem)`, line-height 1, -0.035em): the clip collection heading.
- **Topic** (400, `clamp(1.75rem, 3.2vw, 2.75rem)`, line-height 1.08, -0.03em): About questions. The dialog title is a smaller step at 1.75rem and -0.02em.
- **Brand** (600, 1.5rem, -0.02em): the lowercase wordmark; 1.25rem below 380px.
- **Title** (500, 1.375rem, line-height 1.3): the current clip name. Categories and the drop prompt use this size at weight 400.
- **Body Large** (400, 1.125rem, line-height 1.5, 68ch maximum): About text; 1.0625rem on phones.
- **Body** (400, 1rem, line-height 1.5): introduction, controls and links. The Support button alone uses 650.
- **Caption** (400, 0.875rem): file details, tile names, privacy and legal text. File details are 0.8125rem on phones.
- **Label** (400, 0.75rem): the Beta badge and the word "Advertisement". Set in sentence case with normal tracking.

### Named Rules

**The Size Before Weight Rule.** Make a heading more important by making it larger. Keep it at 400.

## Layout

Content sits in a centered shell, `min(1360px, 100% - 7rem)`, with 28px side margins at 1000px and below and 20px on phones. The stage ignores the shell, so the stereo can run toward the right edge.

The first screen reads in order: header, two-line headline with the introduction at its right, stereo, then the control deck. It fills `min(100svh, 1000px)`. The stereo is `min(1180px, 84vw, 131svh)` wide and centered at 55% across. At 1000px and below it is 96vw wide and centered.

Below it: the banner ad, the clip collection, About, the native ad, and the footer. About pairs a heading with its text in a 5:7 grid that becomes one column at 1000px. Clip tiles sit close together (10px by 6px gaps) in five columns, then three at 1000px, then two on phones.

On phones (639px and below) the stereo comes first, at a fixed 700px width that is larger than the screen, with the headline below it. The metal keys are centered in thumb reach. "View full stereo" turns the stereo flat and fits all of it to the screen. On a phone held sideways (480px tall or less) the stereo and its deck fit one screen together.

Spacing steps are 8, 12, 16, 20, 24, 28 and 40px. Larger gaps mark new sections: 64px above the collection, 112px above About, 72px between topics (32, 80 and 48px on phones). Interactive targets outside the photo are at least 44px high.

### Named Rules

**The Whole Stereo Rule.** The photo keeps all of its controls. Never crop a control out of it or reuse its buttons as page controls. A tilted close-up may run past a phone screen only while a full-stereo view is one tap away.

**The Two Ads Rule.** One banner directly below the player and one native ad below About. Both are labelled, reserve their space, and never come between the visitor and the player.

## Elevation & Depth

Depth is photographic. The stereo is a tilted plane in perspective, a WebGL pass lights its metal, and a dark contact shadow sits in a pool of the clip's own light. The backdrop red is behind it all. Page sections are flat on the ground color; only things that open above the page have a panel fill and a shadow.

**The stereo.** On desktop it rests at rotateY(-20deg) rotateX(9deg) rotate(-1.5deg) in 1500px perspective; on phones at rotateY(-14deg) rotateX(7deg) rotate(-5deg) in 1100px. It leans up to 5 degrees sideways and 3 degrees vertically toward the mouse. While a pointer is on its buttons the resting tilt drops to 22%, so they are easier to hit.

**The light.** Sixteen samples of the current frame, in an 8 by 2 grid, light the metal. Their average colors the floor pool. A warm strip light follows the mouse and sweeps across once, in 1.1 seconds, when the clip changes. The stereo's own blue rings and green legends stay lit. Without WebGL the photo is shown dimmed and everything still works.

**Motion.** Pose, light and knobs glide to their targets with weight. Interface transitions are 0.25s for keys and 0.3s for tiles, on `cubic-bezier(0.16, 1, 0.3, 1)`. Rendering stops when the stereo is off screen, and the light pass is capped at 1600px wide and at 1.5 times pixel density on phones.

### Shadow Vocabulary

- **Key rest** (`0 10px 18px #0009`): a metal key standing off the deck.
- **Key pressed** (`0 3px 6px #000b`): the same key pushed in.
- **Popover** (`0 24px 48px #000a`): settings and export panels. The phone menu uses the same shape at `#0009`.
- **Toast** (`0 16px 40px #000a`): status messages.
- **Dialog** (`0 40px 80px #000c`): the changelog.
- **Display recess** (`inset 0 0 14px #000b`): the inner edge of the OEL display when retro glow is on.

### Named Rules

**The Soft Light, Hard Pixels Rule.** Light and shadow are always soft. Clip pixels are always square and unsmoothed.

**The One Pose Rule.** With reduced motion, the stereo holds one pose, playback starts paused, and there is no light sweep, pointer tracking or tile preview. A view the visitor asks for appears at once, without animation.

## Shapes

Corners are nearly square: 3px on buttons, badges and focus outlines, 6px on panels, toasts and dialogs. Full circles are kept for the metal keys, echoing the stereo's knobs. Clip tiles have square corners and the display's exact 4:1 shape.

Sections are separated by space, not by lines or boxes. The Beta badge has a 1px outline in its own text color. Icons are 1.6px round-capped line drawings at 18px; only transport icons are solid.

## Components

### Buttons

- **Support:** the strongest control in the header. Apricot fill, dark ink, 650 weight, heart icon, 3px corners, 46px high with 20px side padding (44px and 14px on phones). Hover lightens the fill, with no underline. The label is "Support on Patreon", shortened to "Support" at 1180px and below. The footer's Support link is plain text.
- **Metal keys:** round brushed-aluminium caps made from `web/key.webp`, a blank cap generated for this design, not cut from the stereo. Previous and next are 60px and play or pause is 84px (72px and 96px on phones; 48px and 60px on sideways phones). Hover brightens the metal to 1.25. Pressing scales it to 0.95, darkens it to 0.85 and shortens the shadow.
- **Text controls:** settings, export, open file and view switch. Warm white text with a line icon, no box, 44px high. Hover is an underline. An open settings or export control turns cyan.
- **Shared states:** focus is a 2px cyan outline with a 4px offset. Disabled is 50% opacity with a wait cursor.

### Navigation

Header links are muted text with 28px gaps; hover turns them warm white and underlines them. Below 760px they move into a menu panel with 48px rows, while Support stays in the header. Categories are 1.375rem text with no pills or tabs; hover turns them warm white, and the selected one is cyan with a 2px underline. On phones they scroll sideways in one row.

### Clip Tiles

A dense wall of real frames. Each tile is the clip's image above its name, with no card around it. At rest the image is dimmed to 0.72; hover, focus and selection show it at full brightness, and hover plays a preview on devices with a mouse. The playing tile has a 2px cyan outline drawn inside the image, a cyan caption and the word "Playing". A preview that fails has a 1px dashed muted outline and can still be selected.

### Panels

Settings is 320px wide with 20px by 24px padding and opens above its control. Export is 290px wide with 48px rows that fill with the lit panel color on hover. On phones both open below their control at the full content width. Sliders and the checkbox are native controls with the cyan accent. Progress is a 4px bar.

### Messages and Dialog

Status messages are inverted, dark text on warm white, fixed near the bottom center. The changelog opens in a 680px dialog with a sticky header, over a dark backdrop. Dragging a file over the page covers it with the ground color at 90% and large cyan text.

### The Stereo (signature)

The photo is a working control surface. Its presets, knobs and buttons run real player actions, and a line in the deck says what each one does. Pressed buttons move and darken in the light pass. The left knob turns through frames, six degrees each, and shows a grab cursor. Every stereo action also has a labelled control on the page, so keyboard and screen reader users miss nothing.

The clip is drawn on the display at its native pixels. Retro glow adds a blurred screen layer at 85%, scan lines at 45% and the display recess; it is a labelled effect that can be turned off.

## Do's and Don'ts

### Do:

- **Do** keep the Pioneer photo, with the clip on its display, at the center of the first screen.
- **Do** take colored light on the metal and floor from the playing frame.
- **Do** keep the mood dark and premium: #17070b ground, soft #7a2a22 backdrop light.
- **Do** make Support the strongest control in the header.
- **Do** use an underline to show hover on text controls.
- **Do** give every action on the stereo a labelled control on the page.
- **Do** check each visual layer on a phone, for looks and for smooth running.
- **Do** add depth as layers of the studio scene, behind or around the stereo.
- **Do** hold one pose and start paused when reduced motion is requested.

### Don't:

- **Don't** use apricot anywhere except the Support button and text selection.
- **Don't** turn a control cyan on plain hover.
- **Don't** crop controls out of the stereo photo or reuse pieces of it as buttons.
- **Don't** paint a fixed neon halo around the stereo.
- **Don't** add ads beyond the banner below the player and the native ad below About.
- **Don't** smooth or round the clip pixels.
- **Don't** put clip tiles or page sections in cards.
- **Don't** set large headings heavier than 400.
