# Raigad 3D experience — visual fidelity and performance production plan

## Product and visual direction

This is a Raigad Fort heritage-tourism experience, not a portfolio. Do not reintroduce personal projects, project cards, or unrelated portfolio destinations.

Visual direction: historically grounded Sahyadri basalt fort architecture, natural eroded rock, irregular terrain, weathered masonry, vegetation, water systems, warm mashal fire, atmospheric distance and readable visitor routes. Avoid voxel, Minecraft, toy-block or generic low-poly castle styling. The existing procedural scene is only a prototype and must not be represented as a surveyed digital twin.

Bruno Simon is a performance/interaction reference, not an asset or brand to copy. Reproduce the engineering principles and interaction quality, while retaining original Raigad-specific art direction and code.

## Reference assets supplied by the user

- Sketchfab: https://sketchfab.com/3d-models/raigad-free-model-992c2beb1952418f90ec70285c829b57
  - The public page reports 84.5k triangles and 54.1k vertices.
  - The page content inspected did not expose a verified reuse licence or downloadable file. "Free" does not itself grant redistribution rights. Do not scrape, rip, or bundle it unless the owner licence and download permission are confirmed.
- Tripo Studio: https://studio.tripo3d.ai/3d-model/raigad-fort-on-rocky-hill-with-gate-bastions-stairway-flag-stone-w-bdbb5e79-80a5-4e17-b836-a219a476a0e4
  - The studio page was not publicly inspectable in this environment. Treat it as a user-supplied reference until the owner exports the model.
- User-provided historic/site maps: use as spatial references, not as surveyed CAD. Georeference and reconcile with authoritative survey / ASI records before claiming positional accuracy.

## Asset intake gate

Before importing either model:
1. Obtain an owner-authorized GLB/GLTF export and its licence/attribution terms.
2. Inspect scale, axes, transforms, normals, UVs, material count, texture dimensions, triangle count, duplicate meshes, and bounding box.
3. Create a clean source asset plus a separate web-optimised derivative; never overwrite the original.
4. Generate LOD0/LOD1/LOD2 and collision proxy. Keep collision meshes separate from render meshes.
5. Compress geometry with Meshopt or Draco; convert textures to KTX2/Basis Universal with mipmaps.
6. Split the fort into streamed precincts. Do not ship one monolithic high-resolution mesh if it can be partitioned.
7. Record source, creator, licence, attribution, optimisation settings, and hashes in an attribution manifest.

Target budgets are starting budgets, not guarantees:
- Initial playable payload: <= 8 MB compressed before optional high-detail precincts.
- Common visible area: <= 150 draw calls on desktop, <= 100 on mobile.
- Mobile render resolution: 0.65–0.85 device pixel ratio; desktop adaptive 0.8–1.0.
- Texture memory: <= 256 MB on mobile, <= 512 MB on desktop where supported.
- Main view: aim for < 16.7 ms frame time on target 60 Hz devices; low-tier fallback target is stable 30 FPS.
- Keep physics colliders simple and independent of visual meshes.

## Bruno Simon-inspired implementation principles

The Bruno Simon performance devlog discusses inspector tooling, instancing, palette/material strategy, lazy loading, cheap blur, terrain geometry, area culling, physics, sorting, models, textures, shadows and quality selection. Apply these ideas to this project rather than copying his artwork or source assets.

1. Instrument every build with FPS/frame-time, draw calls, triangles, geometries, textures, GPU tier and memory telemetry. Debug UI must be absent from production unless explicitly enabled.
2. Use instancing/batching for repeated stone, foliage, railings, torches and props. Keep spatial batches small enough to frustum-cull.
3. Use a baked/matcap-style material path for static architecture and terrain; reserve dynamic lights for a small number of nearby mashals and moving objects. Static shadows should be baked into textures/lightmaps.
4. Use chunked terrain and spatial precincts with frustum/area culling. Load the current area first, then nearby areas; unload distant interiors and optional detail.
5. Use LOD with hysteresis to avoid popping. Distant fort silhouettes should not retain near-field mesh density.
6. Use compressed KTX2 textures and Meshopt/Draco GLB geometry. Deduplicate materials and atlases where appropriate.
7. Keep post-processing optional and off by default on mobile/low GPU tiers. Avoid full-resolution SSAO and multiple full-screen passes on low-tier hardware.
8. Physics must use simplified static colliders, fixed time-step, and only active nearby dynamic bodies.
9. Avoid per-frame React state updates. Animate with refs, shared uniforms, or vertex shaders.
10. Respect reduced-motion, touch input, context loss, battery and thermal constraints.

## Quality profiles and acceptance

- Auto: select from device capability and live frame-time samples; lower render scale/effects before disabling essential scene content.
- Performance: no postprocessing, no dynamic shadow maps, low particle count, aggressive LOD/culling.
- Balanced: baked/static shading, limited local effects, medium LOD distances.
- High: optional bloom and selected dynamic effects, still no expensive full-scene shadowing.
- Never force a 60 FPS claim. A 60 FPS target means 16.7 ms per frame; 30 FPS means 33.3 ms. Verify on real low-end Android, integrated-GPU laptop, and RTX-class desktop hardware.

## Raigad precinct production order

1. Georeferenced plateau outline, elevation model, ridges, escarpments and contours.
2. Maha Darwaja and approach, defensive walls, bastions and gateways.
3. Raj Sabha, Simhasana, Nagarkhana and Ashtapradhan Wada precinct.
4. Bazar Peth and excavated residential/administrative foundations.
5. Gangasagar, Hatti Talav, cisterns, steps, coping stones and drainage.
6. Jagdishwar Temple and Chhatrapati Shivaji Maharaj Samadhi.
7. Hirkani Buruj, Takmak Tok, cliffs, lookout routes and visitor safety boundaries.
8. Forest, native vegetation, wind, birds, ambient sound and restrained firelight from mashals.

Each precinct must have a source-backed layout, a low-cost collision representation, multiple render LODs, and independently loadable assets. Use explicit confidence labels for measured, documented, inferred and interpretive geometry.

## Current implementation status

- Removed the blocky VoxelOutcrops field from the active world. Existing instanced natural rock formations remain.
- Added four animated mashals with emissive flame geometry and small local lights; flames do not cast real-time shadows.
- Replaced the initial Gangasagar tank surface with a stepped water feature and added a second Hatti Talav-style tank with subtle animated ripples.
- These are visual prototype elements; their locations and dimensions are not survey-verified.
- The imported Sketchfab and Tripo models are not yet bundled. A licence-verified, owner-exported asset is required for integration.
- The scene is not yet a complete photogrammetric or survey-accurate Raigad digital twin.

## Verification checklist

- Typecheck and production build.
- Inspect GLB assets in a model viewer and validate all LODs/colliders.
- Test WebGL2 fallback and browser GPU tier selection.
- Measure median and 1% low frame-time in a repeatable route, not only average FPS.
- Test on representative Android phones, integrated graphics, and the user's RTX 3050 4 GB system.
- Confirm no memory growth after repeated precinct transitions.
- Do not report Bruno-equivalent FPS until the same device, browser, viewport, route and thermal conditions have been benchmarked.
