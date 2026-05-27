# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a static HTML/CSS/JavaScript academic portfolio website hosted on GitHub Pages at `joffreyzhang.github.io`. The site showcases Zheng Zhang's academic background, research interests, publications, and provides contact information for PhD applications.

## File Structure

```
.
├── index.html          # Main page with all content sections (About, News, Publications, Research, Contact)
├── script.js           # Client-side JavaScript for smooth scrolling, navbar effects, and intersection observers
├── style.css           # Responsive styling with CSS custom properties for colors, typography, and spacing
├── figures/            # Directory containing images/assets (photos, diagrams, etc.)
├── README.md           # Minimal project description
└── .git/               # Git repository
```

## Key Technical Details

### Technologies
- **HTML5** — Semantic markup with proper meta tags (charset, viewport, description)
- **CSS3** — Custom properties (CSS variables) for theming, flexbox/grid layouts, responsive design
- **Vanilla JavaScript** — No frameworks; implements:
  - Smooth anchor link scrolling with offset for sticky navbar
  - Navbar scroll effects (shadow changes on scroll)
  - Intersection Observer for fade-in animations on elements as they scroll into view

### Styling System
CSS uses custom properties defined in `:root` for:
- **Colors**: Primary (#2c3e50), secondary (#3498db), accent (#e74c3c)
- **Gradients**: Purple-to-pink gradients for hero section
- **Typography**: Inter font family for body, Crimson Pro for headings
- **Shadows**: Predefined shadow scales (sm, md, lg)
- **Spacing**: Modular spacing scale (xs–xl)

### Fonts & Icons
- **Google Fonts**: Inter (sans-serif, weights 300–700), Crimson Pro (serif, weights 400–600)
- **Font Awesome 6.4.0**: Used for social icons and UI elements

## Development

Since this is a static site, there are **no build steps, no package manager, and no test suite**:

1. **Edit content**: Modify HTML structure in `index.html`, update text/links as needed
2. **Adjust styling**: Edit `style.css` directly; CSS variables at the top make theming and spacing adjustments easy
3. **Add interactivity**: Add or modify event listeners in `script.js`
4. **Testing**: Open `index.html` in a browser to verify changes locally

### Common Tasks

- **Update social links**: Edit `<a>` tags in the hero-links section in `index.html` (lines 22–25)
- **Add a new section**: Add a new `<section>` in the main container, include navigation link in navbar
- **Change color scheme**: Modify CSS custom properties in `style.css` `:root` block
- **Smooth scroll offset**: The offset for navbar height is set in `script.js` (line 14, currently 80px)

## Deployment

The site is automatically deployed to GitHub Pages when changes are pushed to the `main` branch. No additional build or deployment steps are needed.

## Known Quirks

- The HTML file may appear to have unusual spacing when viewed in a text editor; this is a display artifact of how the file is encoded
- The navbar scroll effect (shadow change at scroll position 100px) is a visual feedback mechanism—adjust threshold in `script.js` if needed
- Intersection Observer animations use a 0.1 threshold; elements fade in as they become 10% visible
