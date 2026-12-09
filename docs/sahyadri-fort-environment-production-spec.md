# Sahyadri Fort Environment Production Specification

Status: environment art direction and technical handoff. This is a fictionalized, research-informed world brief, not a claim that the current scene reconstructs Raigad or any other fort accurately.

## 1. Design intent

Build a coherent, explorable Sahyadri hill-fort environment that feels materially grounded: weathered Deccan basalt, laterite and dressed stone where justified by references, timber gate elements, exposed rock, monsoon-shaped terrain, sparse hardy vegetation and strong atmospheric depth.

The entrance should communicate a defensible hill-fort threshold without becoming a generic European castle. Avoid pointed Gothic arches, crenellations copied from unrelated regions, decorative fantasy turrets and ornamental details unsupported by the chosen reference set.

The scene remains an artistic composition. If a specific fort is named in public-facing copy, distinguish researched motifs from invented layout and clearly state that the scene is inspired by, not an exact reconstruction of, that site.

## 2. Reference research and evidence control

Before modeling a site-specific feature:
1. Select a primary reference location and record why it is relevant.
2. Gather multiple independent views: ground-level approach, gateway, wall profile, bastion, parapet, masonry close-up and terrain context.
3. Prefer archaeological, conservation, museum, government tourism or scholarly sources for factual architectural claims.
4. Record the source URL, publisher, access date, image rights and the feature supported by each reference.
5. Separate observed facts from artistic interpretation in the asset notes.
6. Do not infer a fort's original appearance from modern restoration, tourism decoration or a single photograph.
7. Do not reproduce protected contemporary photographs or scans as textures without permission.

Create `docs/research/fort-reference-register.md` when the selected fort and sources are confirmed. No unverified dimensions or historical construction claims should enter the scene.

## 3. Architectural kit

Build modular, reusable pieces with consistent pivots and texel density.

### Gateway
- Deep-set opening with a clear wall thickness and readable passage depth.
- Heavy timber door leaves with restrained iron straps, hinges, ring hardware and believable joinery.
- Stone jambs, lintel/arch treatment and threshold stones derived from selected references.
- Wear concentrated at touch points, edges, runoff channels and exposed corners.
- Avoid perfectly uniform blocks, excessive bevels or decorative metalwork without reference support.

### Ramparts and parapets
- Wall sections with straight, corner, return, end-cap and stair/ramp variants.
- Parapet profile and openings must be selected from references, not guessed from a generic castle kit.
- Use a believable wall thickness and visible top surface where the player can approach it.
- Break long silhouettes with terrain integration, changes in wall direction and occasional bastion massing.
- Keep collision geometry simpler than render geometry.

### Bastions
- Use a small set of modular curved and polygonal footprint options.
- Establish credible mass and wall thickness before adding surface detail.
- Include accessible top surfaces only where the level design supports them.
- Do not add cannon ports, weapons or historical fittings as decoration unless the specific reference justifies them.

### Stairs, paths and thresholds
- Use irregular stone steps with consistent walkable tread dimensions.
- Keep slope changes gradual enough for the horse controller.
- Build landings at turns and gateways.
- Provide a clear visual route with subtle material/lighting cues rather than invisible barriers.
- Ensure every visible path is either traversable or visibly blocked.

## 4. Material language

### Basalt and stone
- Use layered PBR materials: base color, normal and packed ambient-occlusion/roughness/metallic where useful.
- Basalt should read as dense, dark volcanic stone with broad value variation, not black plastic.
- Use vertex color or a small set of tileable materials to vary tone without creating one material per block.
- Break repetition with edge wear, subtle chips, runoff streaks, lichen and restrained moss in damp/shaded locations.
- Avoid noisy high-frequency normal maps that shimmer at distance.

### Timber and metal
- Timber grain should follow the structural direction of each beam or door plank.
- Iron should be dark and rough, with limited highlights; brass-like accents should be rare and intentional.
- Hardware must have plausible attachment points and scale.

### Ground and terrain
- Distinguish exposed rock, compacted earth, worn stone paving, leaf litter and damp patches.
- Use terrain blending or decals sparingly; avoid obvious texture tiling.
- Keep a stable walkable surface beneath the horse's capsule and ensure the collision surface matches the visible terrain closely.

## 5. Terrain and vegetation

The landscape should feel like a high, rocky Sahyadri ridge rather than a flat arena surrounded by repeated cones.

- Establish a readable ridge line, saddles, cliff faces and distant valley layers.
- Use large-scale terrain forms first; add medium rock clusters and only then small debris.
- Build cliff silhouettes from authored meshes or controlled procedural geometry with non-repeating profiles.
- Vegetation should be clustered by plausible micro-environments: exposed ridge, shallow soil, sheltered wall base and wetter crevice.
- Use a limited species palette and reference local flora before adding identifiable species.
- Trees and shrubs must not obscure navigation, collide unfairly with the horse or intersect fort masonry.
- Distant mountains can use low-cost silhouette meshes and atmospheric haze.

## 6. World layout and player readability

The entrance route should have:
- A visible starting area with room to orient the horse.
- A clear central approach to the gateway.
- Sufficient turning radius before and after the gate.
- Collision-free clearance for the horse, rider and camera.
- Landmark silhouettes visible from the starting position.
- A deliberate transition from entrance to the first project landmark.

Do not place collision footprints by visual guess alone. Maintain one source of truth for obstacle transforms and radii, or derive both visual placement and collider placement from shared scene data. Verify that collision proxies match the rendered asset footprints.

The current scene uses a mixture of visual prop positions and a manually maintained `WORLD_OBSTACLES` list. Before the world expands, consolidate those placements into typed world data so visual objects, Rapier colliders and camera-avoidance footprints cannot drift apart.

## 7. Geometry and performance budgets

Initial targets for the entrance scene:
- Gateway hero kit: 15k–35k triangles for the close LOD.
- Each bastion: 8k–18k triangles for the close LOD.
- Repeated wall segment: 1k–4k triangles depending on silhouette.
- Medium rock cluster: 1k–5k triangles.
- Distant ridge cluster: 500–2k triangles.
- Prefer instancing for repeated stones, vegetation and props.
- Use baked detail, trim sheets and vertex color instead of excessive unique meshes.
- Provide reduced LODs for major structures and vegetation.
- Avoid expensive transparent foliage and excessive real-time shadow casters.

These are budgets to measure in the live scene, not fixed requirements. Profile draw calls, triangles, texture count and frame time on representative desktop and mobile devices before final approval.

## 8. Collision and interaction contract

- Use simplified Rapier colliders independent of render mesh topology.
- Walls and large rock faces should use stable fixed colliders; avoid high-poly trimesh collision where a cuboid, capsule or convex shape is sufficient.
- Keep the horse route free of narrow snag points and abrupt invisible steps.
- Validate ramps and stairs against the controller's slope and autostep settings.
- Camera collision should use the same obstacle source of truth where practical.
- Add recovery points before difficult transitions and test reset behavior from every route segment.
- Project landmarks need a defined interaction radius and a visible prompt that works with keyboard, touch and gamepad.

## 9. Lighting, weather and atmosphere

- Use a coherent sun direction and one primary time-of-day mood for the entrance.
- Let stone roughness and large-scale form carry the scene; do not compensate for weak geometry with extreme bloom.
- Fog should separate foreground, middle distance and ridges without washing out the gateway.
- Use dust and airborne particles sparingly; disable or reduce them on low-performance profiles.
- Wind response should be subtle and consistent across flags and vegetation.
- Keep lighting readable on the horse and rider, especially beneath the gateway.

## 10. Production deliverables

For each environment kit, deliver:
1. Source Blender file and optimized GLB.
2. Front/side/top wireframe and shaded previews.
3. Texture maps with dimensions and color-space notes.
4. LODs and triangle counts.
5. Pivot/origin and modular snap dimensions.
6. Collision proxy dimensions and a simple collision preview.
7. Reference register, provenance and license.
8. In-scene performance and navigation test results.

## 11. Acceptance checklist

- Architecture is consistent with the documented reference set or clearly labeled as fictionalized.
- No unrelated regional architectural motifs have slipped into the design.
- Stone, timber and metal read correctly at both close and riding distances.
- Modules snap without visible gaps or z-fighting.
- Terrain, render meshes and collision proxies align.
- Horse and camera can traverse the intended route without snagging or clipping.
- Distant LODs preserve the recognizable silhouette.
- Performance is measured, not estimated from Blender viewport behavior.
- All asset provenance and licenses are recorded.
- No production asset is marked ready until the GLB is checked into the repository and passes the asset validator.
