<div align="center">

<img src="assets/favicon.svg" width="72" alt="Paperwing logo">

# Paperwing · Flight Playground

**Fold a paper plane on a craft desk, then throw it across the sky.**

[**▶ Try the live demo**](https://danquintiliano.github.io/paperwing-flight-playground/) · [Screenshots](#screenshots) · [How AI built it](#how-ai-built-it)

![Shelf](https://img.shields.io/badge/shelf-Playful-f2a33a?style=flat-square)
![Stack](https://img.shields.io/badge/stack-HTML_·_CSS_·_vanilla_JS_·_canvas-3fd0c9?style=flat-square)
![Dependencies](https://img.shields.io/badge/dependencies-0-3ddc97?style=flat-square)
![Data](https://img.shields.io/badge/data-local_only-ffb547?style=flat-square)
![License](https://img.shields.io/badge/license-all_rights_reserved-lightgrey?style=flat-square)

<img src="media/demo.gif" width="720" alt="Paperwing demo">

</div>

> **Portfolio demo.** Everything you see is invented sample content. Your changes are saved only in this browser, and the page makes no network calls.

Drag the red handles to reshape the wings and nose, pick a paper-tab preset, and hit the big rubber-stamp THROW! button. Or pull back the slingshot and aim it yourself. Your favorite planes get pinned to a corkboard.

## Why

Most physics toys are a single fixed plane or a wall of numbers. Paperwing makes the folding the fun part: you shape the plane with your hands and feel the difference in the next throw.

## What it does

| | Feature | Details |
|---|---|---|
| ✂ | **Craft desk** | A top-view plane on graph paper. Drag the wingtip to change span and sweep, drag the nose to add weight. Arrow keys work too. |
| 🏷 | **Paper-tab presets** | Dart, Glider, Stunt and Arrow, each with a different flight personality. |
| 🎯 | **Two ways to throw** | The THROW! stamp, or drag back on the sky to slingshot-aim. |
| ☁ | **Follow-cam sky** | Paper clouds, distance flags every 10 m, and confetti past 90 m. |
| 📌 | **Corkboard hangar** | Pin up to eight designs. Duplicates update their best distance instead of piling up. |
| 🌇 | **Evening flight** | A dusk version of the whole desk and sky. |

**Keyboard:** `Space` throws · arrow keys move the selected handle

## Its own design

Sunny craft-desk look: warm wood, graph paper, sticker-style sliders, a rubber-stamp button and a handwritten font stack. Deliberately light and toy-like, unlike the rest of the lineup.

Every app in this portfolio gets its own layout, type and interaction for its purpose. None of them share a template.

## Screenshots

| Desktop | Phone |
|---|---|
| <img src="media/screenshots/desktop.png" alt="Paperwing on desktop" width="560"> | <img src="media/screenshots/mobile.png" alt="Paperwing on a phone" width="220"> |

## How AI built it

I designed and directed this project with an AI agent team:

1. **Brief.** I wrote the concept, the feel I wanted and the rules (own design, invented data, no network calls).
2. **Build.** A builder agent wrote the static HTML, CSS and vanilla JavaScript, with no frameworks and no dependencies.
3. **Self-check.** Automated browser runs at desktop, tablet and phone widths checked for console errors, layout overflow and outside requests.
4. **Real-user QA.** A separate tester agent used it like a first-time visitor and sent back fixes before publishing.
5. **Privacy pass.** A scan made sure no personal details ended up in the code, text or images.

## Run it locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## License

All rights reserved. See [LICENSE](LICENSE). Shared to show my work; please don't reuse the code or design without asking.
