# OMKARVERSE: RAIGAD — Research and production blueprint

## Product definition

A tourist-first interactive digital interpretation of Raigad Fort. It is not a personal portfolio, generic Sahyadri world or unrelated temple experience.

Visitors should orient themselves with a site map, explore in third-person or first-person, travel between documented precincts, open sourced landmark information, understand the relationship between gateways, royal/civic areas, water systems, temples, memorials, bastions and cliff edges, and use desktop, mobile touch or gamepad controls.

## Supplied map references

The first user image is a black-and-white topographic/site-plan drawing with contour lines, fort perimeter, internal paths and building clusters. The second is a coloured visitor map with named edges/points, paths, buildings, water features and surrounding landscape.

Neither image provides a known scale, projection, coordinate grid, elevation model, survey provenance or verified landmark coordinates. They can guide a schematic blockout, but cannot establish exact distances, elevations, building footprints or historic appearance. Keep the map labelled illustrative until registered against survey control points.

## Research-backed landmarks

Raigad District Administration states that Raigad became Chhatrapati Shivaji Maharaj's capital in 1674; identifies Maha Darwaja as the main pathway; describes the throne in the royal durbar facing Nagarkhana Darwaja and the acoustic design; and identifies Gangasagar Lake and Hirkani Buruj.

The Ministry of Culture / ASI parliamentary response dated 19 December 2024 identifies conservation/excavation work involving Maha Darwaza, Simhasana, Nagarkhana, Jagdishwar Temple, Bazarpet, Hathi tank walls, Palki Darwaza, Meena Darwaza, Chhatrapati Shivaji Maharaj Samadhi area and Ashtapradhanwada. It states that excavations since 1980 revealed residential and administrative structures called Wadas.

Treat these as documented names and precincts. Do not infer exact geometry from names alone. Every model needs a provenance and accuracy status: measured, photo-referenced, interpretive or placeholder.

## Model production

### Survey gate
Before calling the model accurate, obtain legally usable georeferenced site plans or total-station/GNSS survey, a DEM with stated resolution and vertical datum, orthophotos or documented drone imagery where permissions allow, ASI conservation drawings, dated location-tagged photographs and a landmark coordinate register. Register the supplied maps against survey control points and record residual error.

### Terrain
Build the plateau, ridge edges, cliff faces, saddle routes and surrounding slopes from elevation data, not procedural sine-wave noise. Use tiled heightfields with 3–4 LODs and geomorph transitions. Add basalt strata, escarpments, erosion channels, soil/grass patches and monsoon drainage based on imagery. Keep collision meshes separate from render meshes and add hard visitor safety boundaries at cliff edges.

### Architecture inventory
- Maha Darwaja: approach, defensive turns, gate passage, arch, stonework, timber leaves and hardware.
- Ramparts and bastions: wall runs, crenellations, parapets, corner geometry and cliff interfaces.
- Raj Sabha / Simhasana: court footprint, throne platform, audience arrangement and acoustic relationship to Nagarkhana.
- Nagarkhana Darwaja: gateway massing and court-facing elevation.
- Bazar Peth: repeated shop/building plots, street surface and surviving foundations.
- Gangasagar and other tanks: retaining walls, steps, water surface and drainage.
- Jagdishwar Temple: exterior massing, mandapa, sanctum and ornament only to the level supported by measured references.
- Samadhi precinct: respectful site arrangement and surface treatment.
- Hirkani Buruj and Takmak Tok: cliff-edge landform, bastion/viewpoint and safety barriers.
- Palkhi Darwaja, Meena Darwaja, Hatti Talav and Ashtapradhan Wada as separate assets with collision/navigation footprints.

Use modular stone courses and trim sheets. Keep a high-detail hero asset near the camera and progressively simpler versions at distance.

## Bruno Simon performance reference

Bruno Simon's Performance devlog (Portfolio Devlog 13, February 2026) explicitly covers inspector tooling, instancing, lazy loading, cheap blur, terrain texture, floor geometry, area culling, physics, sorting, models, textures, shadows and quality selection.

Transfer those engineering concepts—not his artwork or code:
1. Inspector/profiling: capture CPU/GPU frame time, draw calls, triangles, texture memory and asset-load stalls.
2. Instancing/batching: batch repeated stones, tiles, crenellations, trees, lamps and vegetation.
3. Lazy loading: load current region and nearby ring; preload the next precinct along the visitor route.
4. Area culling: divide the fort into precinct cells; hide/unload distant interiors and non-visible geometry.
5. Cheap effects: prefer baked AO, vertex colour, trim sheets and inexpensive fog over full-screen SSAO and multiple bloom passes.
6. Terrain/floor: screen-appropriate visible tessellation and a cheaper collision mesh.
7. Physics: simulate only the visitor and nearby interactables; static masonry must not be thousands of rigid bodies.
8. Assets: glTF/GLB, Meshopt/Draco geometry compression, KTX2/Basis textures, mipmaps and strict texture budgets.
9. Shadows: bake static shadows; keep only a small nearby dynamic shadow region.
10. Quality: adapt render scale, LOD, foliage, shadows and post effects using rolling frame-time measurements with hysteresis.

## Cross-device performance targets

Targets to validate, not guarantees:
- Low-tier mobile / integrated graphics: 30 FPS at reduced resolution and low LOD.
- Mainstream mobile / laptop: 45–60 FPS.
- Mid-range discrete GPU: 60 FPS at medium/high detail.
- High-end systems: 60+ FPS with higher LOD and shadows.

Use a visible quality override. Do not rely only on device-memory APIs; they are often unavailable and do not identify the actual GPU.

## Asset delivery: no database required

Serve terrain tiles, GLB modules, KTX2 texture atlases, audio, map tiles and guide JSON from the app host or object storage/CDN. Use HTTP caching, immutable content hashes, compression and progressive loading. Consider a CMS/database only for frequently edited guide text, translations, event notices, visitor services, review workflow or analytics. Never query a database per frame.

## Current implementation and remaining gates

Implemented:
- Raigad-first landing page.
- Portfolio pages redirect to the Raigad experience.
- Project destinations and unrelated Jyotiba temple content removed from the visitor scene.
- Schematic Raigad visitor map and initial guide cards for 13 landmarks.
- Existing renderer optimisation work retained.

Still required:
1. Verify map and landmark positions against authoritative survey material.
2. Replace generic terrain with a survey-derived plateau and cliff model.
3. Build the full architectural inventory, not just the gateway.
4. Add a dedicated walking visitor controller and guided routes.
5. Add evidence-backed Marathi/English guide content and source links.
6. Implement area-based streaming, LODs, KTX2 and geometry compression.
7. Test representative low-end Android phones, integrated-GPU laptops and desktop RTX hardware.

## Primary references
- Raigad District Administration: https://raigad.gov.in/en/tourist-place/forts-in-raigad/
- Ministry of Culture / PIB, 19 Dec 2024: https://www.pib.gov.in/Pressreleaseshare.aspx?PRID=2086005&lang=2&reg=48
- Maharashtra Tourism fort leaflet: https://maharashtratourism.gov.in/wp-content/uploads/2024/08/MH-Leaflet-Forts-Slides.pdf
- Zilla Parishad Raigad photo gallery: https://zpraigad.gov.in/en/gallery/photos/
- Bruno Simon, Performance — Portfolio Devlog 13: https://www.youtube.com/watch?v=EhZwt9P4GP4
