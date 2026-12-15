# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Static HTML/CSS/JavaScript personal homepage hosted on GitHub Pages at `joffreyzhang.github.io`, designed as a scroll-driven 4K multi-plane 2.5D parallax cinema journey for Zheng Zhang (AI Systems Engineer and trustworthy AI researcher).

## File Structure

```
.
├── index.html          # 5-scene fixed 2.5D stage, story beats, and native Dossier/Contact <dialog> modals
├── style.css           # Obsidian-indigo & warm cream cinema styling, shared 16:9 overscan canvas, height-aware typography
├── script.js           # Scroll-driven parallax, one-way/curtain wipes, <=6 active 4K layer culling, and QA hooks
├── assets/layers/      # 4K (3840x2160) WebP scene plates, RGBA midground/near-lens planes, and transition wipes
├── figures/            # Profile portrait and supporting figures
├── dianyingjubian/     # Hosted static build of the Dianying Jubian (电影巨辩) podcast reading archive
├── .nojekyll           # Disables Jekyll processing on GitHub Pages
└── README.md           # Repository summary
```

## Key Technical Details

### Stage & Motion Architecture
- Fixed viewport stage (`position: fixed; inset: 0`) over a `920vh` scroll spacer (`.scroll-track`) driving reversible scroll progress `p` in `[0, 1]`.
- Shared `16:9` cover-sized overscan canvas (`.stage-canvas`, `~8%` overscan) aligns `z-scene`, `z-mid`, `z-near`, and transition wipes identically across `1440x900`, `1366x768`, and mobile viewports.
- Scene 1 features a monumental Z-sandwiched cover title (`Zheng Zhang`) between `s1-scene` and `s1-mid` with top chrome hidden at `p = 0` and a minimal bar-free corner header revealed once `p > 0.04`.
- Native `<dialog>` modals (`#dossier-dialog` and `#contact-dialog`) hold the complete CV (mirrored from `Zhang_Zheng_CV.tex`) and contact links.
- Deterministic QA hooks supported via URL params: `?p=<0..1>`, `?screenshot=1`, and `?reducedMotion=1` (plus `prefers-reduced-motion: reduce`).

### Design System
- Palette: deep obsidian-indigo `#111319`, warm cream `#f2ebe0`, soft secondary cream `#d7cdc0`, warm tungsten amber `#e5a659`, and dark crimson velvet `#8c2f24`.
- Fonts (Google Fonts): `Fraunces` (display, tuned with `opsz 36, SOFT 100, WONK 1` in a Woody Allen / Windsor Light Condensed style), `Plus Jakarta Sans` (body/UI), `JetBrains Mono` (modal dates/tags), and `Noto Serif SC` (subset for `张政电影巨辩`).

## Deployment

Pure static bundle with zero build steps or runtime API calls; GitHub Pages publishes directly from the repository root.
