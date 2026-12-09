# Sahyadri Horse Companion — Production GLB Specification

This document is the handoff contract for the authored horse asset. The current procedural horse remains the fallback until a model has been delivered, validated, optimized, and explicitly marked ready in `src/experience/assets/manifest.ts`.

## 1. Delivery and file contract

- Runtime path: `public/models/horse/horse-companion.glb`.
- Format: glTF 2.0 binary (.glb), embedded materials and textures.
- One scene root; one primary skinned horse mesh (multiple material primitives are acceptable).
- Separate tack meshes/materials are preferred so saddle, cloth, bridle, reins, and metal hardware can be tuned independently.
- No external texture, audio, or animation dependencies.
- Apply transforms before export. No negative object scales, unapplied rotation, or non-uniform scale on the armature.
- Include authored animation clips in the same GLB.
- Do not include root-motion translation. The Rapier character controller owns world translation and yaw.

## 2. Coordinate system and scale

- Blender authoring units: metres; glTF metres.
- Horse faces local negative Z, matching the procedural horse and controller heading convention.
- Local +Y is up; local +X is the horse's left/right axis.
- Ground plane is Y=0 at the hoof contact line in the neutral standing pose.
- Armature origin is at the ground projection beneath the centre of the torso, not at the world origin of a distant scene.
- Target standing height at the withers: approximately 1.5–1.65 m; target nose-to-tail length approximately 2.2–2.6 m. These are visual scale targets, not claims about a specific historical breed.
- Export a neutral standing pose with straight, weight-bearing legs and a level ground contact plane.
- Keep the model's bounding box centred around the root so camera and collision tuning remain predictable.

## 3. Skeleton

Use a deforming armature with consistent, descriptive names. Minimum recommended hierarchy:

- `root` — stationary character origin; never animated for locomotion.
- `pelvis`, `spine_01`, `spine_02`, `chest`.
- `neck_01`, `neck_02`, `head`, `jaw`.
- `ear_L`, `ear_R`.
- `front_upper_L/R`, `front_knee_L/R`, `front_cannon_L/R`, `front_fetlock_L/R`, `front_hoof_L/R`.
- `hind_thigh_L/R`, `hind_hock_L/R`, `hind_cannon_L/R`, `hind_fetlock_L/R`, `hind_hoof_L/R`.
- `tail_01` through at least `tail_03); optional mane joints if deformation is needed.

Use clean deformation weights around shoulders, elbows/knees, hocks, fetlocks, neck base, jaw and tail. Avoid candy-wrapper twisting, collapsing joints, detached hooves, or visible mesh pinching at full stride. Hooves must remain rigid-looking and must not stretch.

## 4. Required animation clips

Use these clip names exactly so runtime matching is deterministic:

| Clip | Duration target | Loop | Requirements |
|---|---:|---|---|
| `Idle` | 4–8 s | Yes | Subtle breathing, occasional head/ear motion, relaxed weight shift; feet planted. |
| `Walk` | 1.0–1.5 s | Yes | Four-beat walk with believable weight transfer and clear hoof contact. |
| `Trot` | 0.7–1.0 s | Yes | Diagonal two-beat rhythm, controlled suspension and impact. |
| `Gallop` | 0.55–0.85 s | Yes | Asymmetric gallop sequence, clear suspension, neck/head counter-motion. |
| `Turn` | 0.8–1.3 s | Yes | Restrained turning gait/lean; no translation baked into root. |
| `Stop` | 0.45–0.8 s | No | Decelerating stride into a stable planted stance. |

Animation clips should be authored in-place. The runtime selects clips from measured controller speed and steering. Do not bake travel distance, world yaw, or root displacement into the animation. Keep the neutral pose and limb lengths consistent across clips. Loop seams must be checked for foot pops and sudden torso motion.

## 5. Materials and surface treatment

Use physically based metallic-roughness materials.

- Coat: dark bay / deep warm brown, with restrained roughness variation; avoid plastic gloss.
- Mane and tail: near-black brown with layered strand cards or groom converted to efficient geometry.
- Muzzle: subtle natural darkening and nostril recesses.
- Eyes: anatomically placed, glossy but not oversized; add small catchlights through material/lighting rather than large white spheres.
- Hooves: dark keratin with subtle roughness variation and a clear coronet transition.
- Saddle: dark leather, separate seat and flap material regions.
- Saddle cloth: deep muted saffron / oxblood textile with restrained antique-gold border. Avoid excessive ornament that competes with the horse silhouette.
- Bridle/reins: dark leather with low-gloss antique brass fittings. Keep reins separate and avoid intersections with neck, chest, and rider space.
- No baked directional lighting in albedo textures. Supply normal/roughness maps only where they materially improve close-up quality.

## 6. Geometry and optimization budgets

Targets are ceilings, not goals to maximize:

- Desktop LOD0: 45k–75k triangles for horse and tack combined.
- Mid LOD: 20k–35k triangles.
- Mobile LOD: 10k–18k triangles.
- Keep skinned mesh draw calls low; merge compatible body material sections.
- Texture sets: 2K maximum for the horse; 1K preferred for mobile. Use ORM packing where practical.
- Avoid excessive transparent hair cards, high-cost layered materials, and unnecessary subdivision at runtime.
- Preserve silhouette quality at the expected third-person camera distance.
- Provide at least two LODs if authoring workflow permits; otherwise document why LOD is unnecessary at target screen sizes.

## 7. Export and validation checklist

Before delivery:

1. Apply mesh transforms and verify local negative-Z forward orientation.
2. Verify hoof contact at Y=0 in the neutral pose.
3. Verify armature hierarchy and skin weights.
4. Play every clip in isolation and inspect loop seams.
5. Confirm `Idle`, `Walk`, `Trot`, `Gallop`, `Turn`, and `Stop` exist in the exported GLB.
6. Confirm root translation is constant in every clip.
7. Check for inverted normals, non-manifold artifacts, missing materials, texture color-space errors, and detached geometry.
8. Reopen the exported GLB in a clean viewer; do not validate only the Blender source scene.
9. Measure file size, triangle count, texture dimensions, and animation count.
10. Test at the actual third-person camera distance and on a mid-range mobile GPU.

## 8. Runtime integration contract

- `AssetModel` clones the scene with `SkeletonUtils.clone` and uses Drei's animation mixer hook.
- Runtime clip matching accepts exact names and distinctive substrings; if a requested clip is missing it falls back to `Idle` or the first available clip.
- The controller remains authoritative for position, yaw, slope response, collision and recovery.
- Animation must not move the character root through the world.
- Do not change the asset manifest status to `ready` until the GLB exists at the exact public path and has passed the checklist above.
- Keep the procedural horse as the fallback until the production model has been visually and technically accepted.

## 9. Acceptance gate

The asset is accepted only when it has correct orientation and scale, a credible equine silhouette, stable skin deformation, clean hoof contacts, all six clips, no root-motion conflict, correct tack materials, no missing resources, and acceptable performance at desktop and mobile quality profiles.
