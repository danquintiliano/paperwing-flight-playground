<div align="center">

<img src="assets/favicon.svg" width="72" alt="Paperwing logo">

# Paperwing · Flight Playground

**A playful workshop for designing a paper plane and watching it fly.**
Tune the folds, pick a preset, throw, and follow the path across a dusk sky. Designs you like can wait in a hangar, in this browser only.

[**▶ Try the live demo**](https://danquintiliano.github.io/paperwing-flight-playground/) · [Screenshots](#screenshots) · [How AI built it](#how-ai-built-it)

![Category](https://img.shields.io/badge/shelf-Fun_%26_Creative-8b7bff?style=flat-square)
![Stack](https://img.shields.io/badge/stack-HTML_·_CSS_·_vanilla_JS_·_canvas-3fd0c9?style=flat-square)
![Dependencies](https://img.shields.io/badge/dependencies-0-3ddc97?style=flat-square)
![Data](https://img.shields.io/badge/data-local_only-ffb547?style=flat-square)
![License](https://img.shields.io/badge/license-all_rights_reserved-lightgrey?style=flat-square)

<img src="media/demo.gif" width="860" alt="Paperwing demo: choosing a preset and throwing a paper plane">

</div>

> **Portfolio demo.** A from-scratch playground, not a port of a private app. Your designs stay in this browser, and the page makes no network calls.

## The problem

Most little physics toys are either a single fixed plane or a wall of numbers. It is more fun when you can feel how a wider wing, a heavier nose or a crisp fold changes the path, then save a favorite and throw it again.

Paperwing is that workshop: a few honest sliders, a sky, and a hangar.

## What it does

| | Feature | Details |
|---|---|---|
| ✎ | **Workshop** | Sliders for wingspan, nose weight, dihedral, throw angle, power, fold crispness and wind, plus Dart, Glider, Stunt and Arrow presets |
| ✈ | **Sky** | A canvas flight with a simple lift-and-drag model, a path trail, and a readout for distance, airtime and style |
| ⌂ | **Hangar** | Save up to eight designs in this browser, load one back, or remove it |
| ◐ | **Themes** | A night sky and a late-afternoon sky. Keyboard: `1`–`3` jump, `Space` throws, `T` toggles the theme |

## Screenshots

| Workshop (dark) | Workshop (light) |
|---|---|
| ![Workshop dark](media/screenshots/workshop-dark.png) | ![Workshop light](media/screenshots/workshop-light.png) |
| **Sky** | **Hangar** |
| ![Sky](media/screenshots/sky.png) | ![Hangar](media/screenshots/hangar.png) |
| **Mobile** | |
| <img src="media/screenshots/mobile.png" width="260" alt="Mobile"> | |

## How AI built it

I designed the toy and directed the build; AI did most of the typing.

1. **Spec from play.** I wanted a memorable, finished-feeling playground: visible folds, a throw you can watch, and a hangar that does not need an account.
2. **Agentic build.** An AI coding agent from my own multi-agent assistant setup implemented it as a dependency-free static page, with a small canvas flight model, while I reviewed every screen.
3. **Automated QA.** The agent drove a headless Chromium through the workshop, sky and hangar at desktop, tablet and phone widths, checked for console errors and horizontal overflow, and captured the screenshots and GIF above.
4. **Privacy pass.** An automated scan checked the repo for real names, emails, company or internal terms before publishing. Nothing in the hangar leaves your browser.

## Tech

- Plain HTML, CSS and JavaScript. No framework, no build step, no dependencies.
- Canvas sky and plane, with a tiny Euler flight model (lift, drag, gravity and wind).
- `prefers-reduced-motion` support; designs stored in `localStorage`.
- Hosted on GitHub Pages.

## Run it locally

```bash
git clone https://github.com/danquintiliano/paperwing-flight-playground.git && cd paperwing-flight-playground
python3 -m http.server 8000   # open http://localhost:8000
```

## Part of a collection

This project sits on the **Fun & Creative** shelf of my portfolio. See the full collection on my [GitHub profile](https://github.com/danquintiliano).

## License

© 2026 Daniel Quintiliano. **All rights reserved.** Published for viewing and evaluation only; see [LICENSE](LICENSE).
