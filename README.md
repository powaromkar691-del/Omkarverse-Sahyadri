# OMKARVERSE: RAIGAD — Interactive Digital Heritage Experience

OMKARVERSE is a tourist-first interactive 3D interpretation of Raigad Fort, Maharashtra. The personal portfolio, project destinations and unrelated Jyotiba/Sahyadri showcase content are being retired from the visitor experience.

## Current implementation

- Next.js, React, TypeScript, Three.js and React Three Fiber.
- Third-person exploration controls with keyboard, touch and gamepad input.
- Procedural Raigad Maha Darwaja gateway kit and interpretive rampart scene.
- Visitor-map destinations for Maha Darwaja, Raj Sabha/Simhasana, Nagarkhana Darwaja, Bazar Peth, Gangasagar Lake, Jagdishwar Temple, Chhatrapati Shivaji Maharaj Samadhi, Hirkani Buruj, Takmak Tok, Palkhi Darwaja, Meena Darwaja, Hatti Talav and Ashtapradhan Wada.
- Initial heritage guide cards and cliff-edge safety notes.
- Adaptive graphics profiles, instanced tree batches, simplified terrain collision and opt-in renderer telemetry at `?diagnostics=1`.
- Former portfolio routes redirect to the Raigad experience.

**Accuracy status:** this is an interpretive prototype, not a photogrammetric or surveyed reconstruction. The two user-supplied maps are layout references only. Current map coordinates, terrain and architecture require calibration against authoritative survey plans, elevation data, ASI documentation and on-site imagery. Do not describe the current 3D model as an exact replica.

## Performance strategy

1. Stream terrain and architecture as independent precinct/terrain tiles.
2. Use multiple LODs for terrain, walls, buildings, trees and props.
3. Instance repeated masonry, battlements, trees, paving and lamps.
4. Bake static lighting and reserve dynamic shadows for nearby hero objects.
5. Compress geometry with Meshopt/Draco and textures with KTX2/Basis.
6. Load the current area and nearby ring first; unload distant content.
7. Profile CPU/GPU frame time, draw calls, triangles, texture memory and load stalls on real devices.
8. Adapt render scale, shadows, foliage and effects using rolling frame-time measurements and hysteresis.

A database is not required for smooth rendering. Static GLB, KTX2, audio and guide JSON can be served from the app or a CDN. A CMS/database is useful only if editors need to update multilingual descriptions, visitor notices, events or analytics without redeploying. It will not increase FPS; never query a database per frame.

## Local development

Requirements: Node.js 20.9+ and npm.

```bash
npm install
npm run dev
```

Open http://localhost:3000. Run `npm run typecheck` for TypeScript validation.

## Research baseline

- [Raigad District Administration — Forts in Raigad District](https://raigad.gov.in/en/tourist-place/forts-in-raigad/)
- [Maharashtra Tourism — Raigad Fort leaflet](https://maharashtratourism.gov.in/wp-content/uploads/2024/08/MH-Leaflet-Forts-Slides.pdf)
- [Ministry of Culture / ASI conservation and excavation update (19 Dec 2024)](https://www.pib.gov.in/Pressreleaseshare.aspx?PRID=2086005&lang=2&reg=48)
- [Zilla Parishad Raigad — Fort photo gallery](https://zpraigad.gov.in/en/gallery/photos/)
- [Bruno Simon — Performance, Portfolio Devlog 13](https://www.youtube.com/watch?v=EhZwt9P4GP4)

## Release acceptance

- The visitor journey works on touch, keyboard and gamepad.
- The first playable area appears before optional high-resolution assets finish downloading.
- Low-tier devices retain a usable frame rate with reduced effects and geometry.
- Landmark names, routes and architecture are checked against authoritative records.
- Cliff-edge areas display safety guidance.
- External assets have recorded provenance and suitable licences.
- Documented facts are distinguished from interpretive reconstruction.
