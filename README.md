# Çöl Yolcusu

An animated desert that follows the time of day, drawn entirely with SVG, CSS and vanilla JavaScript. It is a redraw of `desert.jpeg`; the daytime colours are sampled from that picture.

**Live demo: https://fmcoskun.github.io/desert-illustration/**

![A full day passing over the desert: dawn, noon, sunset and night](docs/preview.gif)

## What you can do

- **Drag the time slider** to move through dawn, day, dusk and night. "Şimdi" (Now) goes back to following your computer's clock.
- **Click the camel** to make it stop and look back before walking on.
- **Click the tent** to switch its light on or off. It comes on by itself in the evening.
- **Click the pond** to send out ripples.
- **Click a cactus** to make it bloom.
- **Click the sky** to release a flock of birds by day or a shooting star by night.
- **Use the corner buttons** to pause the scene or go fullscreen.

The interface is in Turkish.

## How it works

- Colours are CSS variables, blended in JavaScript between four palettes: night, dawn, day and dusk.
- Shadows are each object's own silhouette laid on the sand, and they follow the sun and the moon.
- The camel and the traveller walk along an SVG path. Their steps are derived from the distance covered.
- Stars and shooting stars are drawn on a canvas; everything else is inline SVG.
- If your system asks for reduced motion, the scene starts paused.

## Run it locally

There is nothing to install or build. Open `index.html` in a browser. It works offline.

| File | What it holds |
| --- | --- |
| `index.html` | The SVG drawing and the controls |
| `style.css` | Layout, layers and looping animations |
| `script.js` | Day cycle, sky, caravan and interactions |
| `desert.jpeg` | The original picture (not loaded by the page) |
