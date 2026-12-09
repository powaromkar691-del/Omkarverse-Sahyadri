# Raigad Fort Environment Production Specification

Status: research-led art and engineering brief. The current 3D scene is a fictionalized gameplay prototype, not a surveyed reconstruction or historically accurate site plan.

## 1. Creative and historical scope

Raigad Fort is the defining historical setting of OMKARVERSE. The world should communicate the specific topography, defensive approach, royal precinct and surviving landmarks of Raigad—not a generic hill fort with interchangeable towers.

Chhatrapati Shivaji Maharaj renovated Raigad and made it the Maratha capital in 1674. The fort is associated with the Maha Darwaja, Raj Darbar and Nagarkhana Darwaja, Gangasagar Lake, Hirkani Buruj, Jagadishwar Temple, Bazarpet, Palki Darwaja, Meena Darwaja and other documented structures. The Government of India has recorded ASI conservation work at several of these structures. See the source register at `docs/research/raigad-reference-register.md`.

**Accuracy rule:** do not invent a precise historical map, dimensions, construction phases, material specification, decorative program or sightline. Use primary/official documentation and measured visual references where available. Clearly label composite, reconstructed or invented areas as artistic interpretation.

## 2. Raigad-specific environment priorities

### A. Maha Darwaja approach — first hero environment

The approach should be the first recognizable Raigad landmark, not two generic fantasy towers framing an arbitrary gate.

Research and model:
- The approach route, stair/terrain relationship and gateway massing from multiple independent visual references.
- The two unequal flanking bastions. A Maharashtra government publication describes them as approximately 75 feet and 65 feet high; preserve the unequal relationship in the art direction, but do not convert those figures into runtime dimensions without a documented scale basis.
- Lotus carvings on both sides of the entrance, and defensive openings described in the same government publication. The current procedural relief is an interpretive placeholder, not a measured carving reproduction.
- The deep-set defensive threshold and the relationship between the gate and adjoining fortification.
- Stone surface variation, weathering, water runoff and vegetation based on observed site conditions.
- The transition from exposed approach to the interior plateau.

Do not assume a particular arch profile, door leaf arrangement, tower count, dimensions or ornament until verified by references. Keep the current procedural gateway explicitly marked as a greybox until this work is done.

### B. Raj Darbar and Nagarkhana Darwaja

Treat the court, throne platform and Nagarkhana entrance as a distinct spatial composition. The official Raigad district description states that the throne faces the Nagarkhana Darwaja and describes the court's acoustic arrangement.

For the interactive scene:
- Preserve the court-to-doorway axis only when a reliable plan or visual reference supports the chosen layout.
- Distinguish surviving remains, modern replicas and interpretive reconstruction in asset notes.
- Do not fabricate throne dimensions, hall roof form, column count or acoustic measurements.
- Any sound-propagation effect is a stylized experience unless acoustically measured.

### C. Gangasagar Lake

Represent the documented artificial lake as a meaningful water landmark within the fort environment.
- Verify its outline, embankment, nearby paths and relationship to surrounding structures from references.
- Do not infer historic water levels, exact depth or original engineering details without evidence.
- Use restrained water reflections and shoreline detail; keep collision and horse navigation separate from visual water.

### D. Hirkani Buruj and cliff edge

Hirkani Buruj is documented as a bastion built over a steep cliff. Its defining visual relationship is the defensive structure and dramatic escarpment—not a generic round tower placed on flat ground.
- Research the cliff profile, bastion footprint and surrounding terrain from multiple views.
- Establish robust edge barriers and safe gameplay boundaries without falsifying the real site's geometry.
- Do not add unverified cannon ports, parapet details or defensive equipment.

### E. Additional documented precincts

Use the following as later research and environment milestones:
- Palki Darwaja
- Meena Darwaja
- Bazarpet
- Jagadishwar Temple
- Chhatrapati Shivaji Maharaj Samadhi area
- Ashtapradhanwada
- Raj Bhawan / royal residential precinct
- Hathi tank walls
- Takmak Tok

The ASI conservation list is evidence that these structures/areas are recognized conservation subjects; it is not by itself a complete architectural drawing or proof of their original appearance.

## 3. Reference and evidence workflow

For each modeled feature:
1. Record the feature name and its location/context at Raigad.
2. Collect at least three useful views where possible: approach, oblique, side/profile and detail.
3. Prefer ASI, Ministry of Culture, Government of Maharashtra, district administration, conservation reports, archaeological publications and scholarly documentation.
4. Record source URL, publisher, publication/access date, exact claim supported and image-use rights.
5. Separate observed evidence, modern conservation/restoration, replica elements and artistic interpretation.
6. Do not use tourism photographs as texture sources unless the license explicitly permits it.
7. If sources disagree, preserve the disagreement in the register rather than silently choosing one.
8. Do not publish invented dimensions or a precise site map.

## 4. Material direction

Use references from the actual site to establish stone color, block size, jointing, weathering and vegetation. Do not assign all fort masonry one generic dark-basalt shader.

- Build a small PBR material family with base color, normal and packed AO/roughness/metallic where useful.
- Use vertex color and controlled variation to avoid obvious tiling.
- Concentrate wear at exposed edges, thresholds, drainage paths and contact areas only where supported by reference.
- Keep timber, metal fittings and decorative elements evidence-led; do not add ornamental hardware merely to make the gate look richer.
- Avoid excessive moss, saturated green staining, black plastic-like stone or noisy normal maps.

## 5. Terrain, pathways and traversal

Raigad's defining terrain context must be modeled as a coherent plateau, escarpment and approach system—not a flat arena ringed by cone-shaped mountains.

- Build large landforms and cliff silhouettes before adding rocks and vegetation.
- Establish the fort plateau and major drops using references; do not approximate the real site's topography from memory.
- Distinguish exposed rock, compacted earth, worn stone paths, damp areas and vegetation pockets.
- Keep visible paths consistent with walkable geometry.
- Keep horse traversal as a clearly marked fictional route where it diverges from real visitor paths or documented access.
- Avoid implying that the horse can traverse stairs, narrow passages or cliff-edge paths that are not safe or plausible.

## 6. World data and physics

Maintain one typed source of truth for world placements. Each landmark record should carry:
- Stable ID and display name.
- Position and rotation in the fictional runtime coordinate frame.
- Render asset reference and scale.
- Simplified Rapier collider definition.
- Camera-avoidance footprint.
- Interaction radius and route/visibility metadata.
- Evidence status: `verified-reference`, `interpretive` or `fictional-portfolio`.

Do not derive a real-world geographic coordinate or historical dimension from the current prototype's arbitrary coordinates. Keep fictional portfolio buildings (ProxyAI, Digital Gram and Interview Coach) clearly separated from real fort structures and label them as contemporary interpretive installations.

## 7. Performance targets

Initial targets only; validate in the actual runtime:
- Maha Darwaja hero asset: 15k–35k triangles for close LOD.
- Major bastion/cliff landmark: 8k–18k triangles close LOD.
- Repeated wall module: 1k–4k triangles.
- Medium rock cluster: 1k–5k triangles.
- Distant terrain/ridge cluster: 500–2k triangles.
- Provide at least one lower LOD for hero architecture and distant vegetation.
- Instance repeated rocks/vegetation where material and geometry allow.
- Keep Rapier collision meshes simpler than render meshes.
- Profile draw calls, triangles, texture counts and frame time on representative desktop and mobile devices.

## 8. Delivery and acceptance

Each production environment asset must include:
1. Blender source and optimized GLB.
2. Shaded and wireframe views from multiple angles.
3. Texture dimensions, color-space notes and material inventory.
4. LOD and triangle-count report.
5. Pivot, scale and coordinate convention.
6. Collision proxy and traversal test.
7. Reference register entries, provenance and license.
8. Explicit distinction between surviving fabric, modern restoration, replica and fictional reconstruction.

Acceptance requires reference-backed silhouette and placement, correct scale in the mounted camera, no visible/collider mismatch, safe horse/camera traversal, mobile performance validation and documented asset rights. Do not mark an asset `ready` until its GLB exists in the repository and passes the asset validator.


### Maha Darwaja approach route — current greybox

The runtime path now uses a curved Catmull–Rom riding line with two bends before the gateway reveal. This is an interpretive navigation prototype informed by published descriptions of blind/semicircular approaches; it is not a surveyed reconstruction of the historic track. Do not label the runtime spline as the original historic alignment. Future replacement requires a georeferenced site plan, measured survey or conservation documentation. Keep the horse route, camera sightline, path paving and obstacle clearance aligned when that evidence becomes available.
