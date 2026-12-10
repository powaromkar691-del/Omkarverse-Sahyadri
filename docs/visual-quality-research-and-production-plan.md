# OMKARVERSE: SAHYADRI — visual-quality research and production plan

**Research date:** 10 December 2026  
**Implementation branch:** `feature/omkarverse-interactive-world`  
**Rendering stack:** Three.js 0.180, React Three Fiber 9, Drei, Rapier

## Executive assessment

The current experience is a playable prototype, not a finished real-time 3D portfolio. Its primary quality ceiling is the absence of production hero assets: the horse, Raigad gateway, basalt environment kit and flags are still marked planned in the asset manifest. More procedural primitives cannot substitute for authored topology, coherent UVs, high-quality PBR maps, rigging, animation and art direction.

The target is an original Sahyadri experience with the same *class* of finish as Bruno Simon's portfolio: playful and immediate controls, a world that communicates through interaction, responsive camera choreography, clear discovery affordances, polished transitions, reliable mobile input and strong rendering. Do not copy Bruno Simon's source, models, branding, exact scene composition or signature visual expression.

## Research findings

### Interaction benchmark

Bruno Simon's live portfolio describes itself as a world visitors drive around to discover his work. Its published controls include keyboard, mouse, touch and gamepad input, boost, brake, jump, interact, map, audio and respawn. This is the useful benchmark: the portfolio itself is the interface, and its controls are discoverable rather than hidden.

Reference: https://bruno-simon.com/

### Three.js rendering and performance

The official Three.js manual documents a composer-based post-processing pipeline, with the scene rendered to an intermediate target before effects such as bloom, depth of field, film grain and antialiasing are applied. The official examples gallery includes glTF skinning/blending, LOD, KTX2, GTAO, SSAO, SSR, bloom, depth of field and transition examples.

References:
- https://threejs.org/manual/pages/post-processing.html
- https://threejs.org/manual/pages/how-to-use-post-processing.html
- https://threejs.org/examples/

React Three Fiber's performance guide describes temporary quality regression while the user is moving, then restoring quality after interaction settles. That is preferable to permanently lowering the visual target: reduce expensive effects during motion, not world content.

Reference: https://r3f.docs.pmnd.rs/advanced/scaling-performance

### Raigad reference imagery and factual baseline

Use official and institutional imagery as *visual research*, not as automatically reusable production textures:
- Zilla Parishad Raigad photo gallery includes a labelled Maha Darwaja photograph, throne location, bazaar peth, Jagdishwar temple, Takmak Tok and Nagarkhana Darwaja: https://zpraigad.gov.in/en/gallery/photos/
- District Raigad, Government of Maharashtra documents the fort's 1674 capital context, Maha Darwaja, Gangasagar Lake and Nagarkhana Darwaja: https://raigad.gov.in/en/tourist-place/forts-in-raigad/
- Maharashtra Government publication describes the Maha Darwaja's unequal 75 ft / 65 ft bastions and lotus carvings: https://dgipr.maharashtra.gov.in/sites/default/files/2020-07/MAhead-Mar2020.pdf
- UNESCO's Maratha Military Landscapes gallery provides institutional context for how fortifications integrate with escarpments and terrain: https://whc.unesco.org/en/list/1739/gallery/

The current gateway geometry must remain labelled interpretive until measured drawings and reliable dimensions are available. A photograph is not a measured plan.

### Materials, HDRIs and model sourcing

Poly Haven publishes HDRIs, PBR textures and 3D models under CC0, including commercial use and redistribution. It is a suitable source for basalt/rock surface studies, foliage-adjacent environment materials, leather/wood/metal material references and neutral studio/outdoor lighting probes. Select each asset individually, record its source page and verify its current licence before packaging it.

References:
- https://polyhaven.com/
- https://polyhaven.com/license
- https://docs.polyhaven.com/en/faq

Do not scrape image search results or ship random images as textures. Do not use a model unless its licence, redistribution terms, texture dependencies, rig, animation clips, scale and topology have been checked. Government photo galleries are reference sources; their presence does not itself grant reuse rights.

## Required art pipeline

| Workstream | Required deliverable | Acceptance gate |
|---|---|---|
| Horse hero | Authored, rigged horse GLB; saddle/bridle materials; Idle, Walk, Trot, Gallop, Turn, Stop clips | Clean skinning, no root-motion conflict with Rapier, smooth clip blending, mobile LOD |
| Maha Darwaja | Blender source + detailed gateway GLB; paired unequal bastions; lotus reliefs; threshold, masonry variation | Reference register, provenance, pivots, collision proxy, LODs, shaded/wireframe review |
| Terrain | Sculpted basalt outcrops, cliffs, soil, path and grass transition meshes | No tiled repetition at hero distance; coherent terrain normals and scale |
| Foliage | Authored tree/grass/understory kit with wind-ready pivots | Instanced far field, hero-quality near field, density and silhouette review |
| Flags | Cloth mesh, pole, stitching/material detail, wind response | No clipping, stable deformation and readable silhouette |
| Lighting | Art-directed sun/sky, shadow cascade, contact grounding, fog, exposure and colour grade | Daylight and dusk look-dev frames; no washed-out highlights |
| Post-processing | restrained bloom, ambient occlusion, anti-aliasing, optional depth of field | Effects are subtle, mobile-adaptive and do not obscure controls |
| Camera | Horse follow camera with collision avoidance, look-ahead, arrival framing and cinematic easing | Stable horizon, no clipping through walls/terrain, legible riding view |
| Transitions | Original gate aperture reveal, discovery arrival, map/region transitions and reduced-motion fallback | No black flash, no layout jump, input lock only while required |
| Audio | Licensed field ambience and authored UI/interaction sounds | Per-zone mix, mute/volume control, no autoplay before user gesture |

## Asset delivery contract

Every hero asset must include:
1. Editable Blender source and exported GLB.
2. Source URL/creator, licence, date acquired and any attribution.
3. Texture inventory (base colour, normal, roughness, metallic, AO, emissive as applicable).
4. Triangle count, material count, texture resolution and compression format.
5. LOD0/LOD1/LOD2 or a justified alternative.
6. Scale, forward-axis and pivot notes.
7. Collision proxy separate from render geometry.
8. Animation clip names, durations and root-motion policy where applicable.
9. Desktop and mobile render captures, shaded and wireframe review.
10. Successful `npm run assets:check` before manifest status changes to `ready`.

## Implementation order

1. **Hero vertical slice:** production horse + Maha Darwaja + 30–50 m of surrounding approach. Do not expand the whole map until this slice passes the visual review.
2. **Look development:** calibrated PBR materials, HDR environment lighting, directional shadows, fog, colour management and restrained post-processing.
3. **Motion design:** camera follow/reveal choreography, gate transition, discovery arrivals and map transitions.
4. **World dressing:** rocks, grass, forest, flags, wildlife and audio, with LOD/instancing.
5. **Regional expansion:** only after the hero slice is approved.
6. **Performance and accessibility:** test desktop and mid-range Android; adaptive rendering, reduced motion, input parity, loading/failure states.

## Current code changes

The entrance now uses an original circular gate-aperture reveal with a horizon flash and reduced-motion fallback. The horse hero now loads the locally bundled CC0 Quaternius GLB, maps available clips to the existing Rapier-driven gait states, and layers a runtime rider/saddle/bridle treatment over it. The gateway is a separately generated GLB with an explicit procedural authoring script and remains replaceable by a measured, artist-authored model later. The gateway, bastions, ramparts and steps receive Poly Haven CC0 rock PBR maps, while a separate Poly Haven sky HDRI supplies image-based lighting without replacing the time-of-day background. The new post-processing pipeline adds WebGL2-gated SSAO and restrained bloom with a direct-render performance fallback. This is a first asset integration, not a claim that the final 3D art direction or fort reconstruction is complete.

## Honest status

The repository now contains an imported Quaternius horse GLB under CC0 1.0 (`public/models/horse/ATTRIBUTION.md`) and a generated Raigad Maha Darwaja GLB (`public/models/forts/raigad-gateway-kit.glb`) authored by `scripts/build-raigad-gateway-glb.py`. The gateway has 11 material batches and approximately 7,960 triangles, with an interpretive arch, ashlar courses, timber doors, metal fittings, lotus reliefs and parapet details. It is not a measured historic reconstruction. The horse remains a stylized low-poly rig, so it is an interim animated hero asset rather than the final high-detail horse requested. The scene also ships a CC0 Poly Haven 1K sky HDRI and the CC0 Rock 01 1K albedo/normal/roughness set for the gateway and fort stonework. Adaptive Three.js post-processing adds high-tier SSAO where WebGL2 is available and restrained bloom on high/balanced profiles, while performance mode keeps direct rendering. These generic maps improve surface response but are not a historically verified Raigad stone sample. The paired bastions, ramparts, terrain and production flag asset still need a reference-checked art pass. The overall experience is not yet at Bruno Simon's asset and art-direction quality; this plan defines the remaining acceptance gates.
