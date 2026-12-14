# aframe-area-light-component

Area lights for [A-Frame](https://aframe.io). A `THREE.RectAreaLight` emits from a
rectangle, so it behaves like a softbox or a light panel rather than a point or a
spot. Use a few of them for product shots, screens and room lighting.

- A-Frame 1.7+ (tested on 1.8)
- WebGL renderer (area lights are not supported by the WebGPU renderer)
- Desktop and immersive WebXR

**Live demo:** https://mokargas.github.io/aframe-area-light-component/

[Basic example](https://mokargas.github.io/aframe-area-light-component/examples/basic/) · [Animation example](https://mokargas.github.io/aframe-area-light-component/examples/animation/)

## Install

### Script tag

```html
<script src="https://aframe.io/releases/1.8.0/aframe.min.js"></script>
<script src="https://unpkg.com/aframe-area-light-component/dist/aframe-area-light-component.min.js"></script>
```

### npm

```bash
npm install aframe aframe-area-light-component
```

```js
import 'aframe'
import 'aframe-area-light-component'
```

## Usage

```html
<a-scene renderer="toneMapping: ACESFilmic">
  <a-entity
    area-light="width: 1; height: 2; intensity: 8; color: #0094ff"
    position="-1.8 1.11 -8.66"
    rotation="0 53.342 0">
  </a-entity>
</a-scene>
```

The light panel begins at the entity origin and extends along local +X by its
width. Move the entity to place the panel; the helper shows exactly where it is
and which way it faces.

## API

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `intensity` | number | `1` | Light intensity. Area lights are not cheap; values from tens to a few hundred are typical with tone mapping enabled; the examples use 60-225. |
| `color` | color | `#FFFFFF` | Light colour. |
| `width` | number | `2` | Width of the emitting rectangle, in metres. |
| `height` | number | `2` | Height of the emitting rectangle, in metres. |
| `showHelper` | boolean | `true` | Draw the outline/fill helper. Turn it off for production scenes. |
| `helperColor` | color | `''` | Helper colour. Empty means "follow the light colour". |

All properties are reactive. `showHelper` toggles visibility without rebuilding the
light, and the helper tracks width, height and intensity.

## Notes

- Three's LTC lookup tables for rectangular lights ship inside `AFRAME.THREE` from
  r165 onward, so no `RectAreaLightUniformsLib` import is needed. The component
  builds its helper against `AFRAME.THREE` as well, so a script-tag page never
  loads a second copy of three.
- Intensity is physical. Three removed the legacy lights mode in r155, so values
  from A-Frame 0.x scenes are roughly ten times too small. An old `intensity: 20`
  panel is now around `intensity: 200`; the examples show working values.
- Area lights are more expensive than point or directional lights. Keep the count
  low and disable helpers on production builds.
- Materials need enough roughness or a normal map to show the rectangular falloff;
  a perfect mirror shows only the reflection.

## Development

```bash
npm install
npm run dev       # examples at http://localhost:5173
npm test          # unit tests
npm run lint
npm run build     # dist/aframe-area-light-component{,.min}.js
```

The demo pages import A-Frame and the component as ES modules, so `npm run dev`
works without a CDN.

## Licence

MIT. Original component by Mo Kargas (DEVLAD).
