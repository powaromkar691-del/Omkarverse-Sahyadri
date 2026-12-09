# Character Asset Production Specification

Status: production brief — assets are not yet authored or approved.

This document defines the interchange contract for replacing the procedural horse and mounted explorer in the Raigad Fort scene. A model is not considered production-ready because it merely opens in Blender or renders in isolation: it must satisfy the runtime, animation, scale, material, performance and licensing checks below.

## 1. Coordinate system and scale

- Export glTF 2.0 binary (.glb), using meters and a consistent real-world scale.
- Use glTF's Y-up convention at export. Apply object transforms before export.
- Character forward axis: local -Z. Character up axis: +Y.
- Keep the horse root at ground level, centered between the front and rear hoof contact points.
- Place the horse origin at the ground-plane center of the hoof footprint; keep the rider's root aligned to the saddle seat.
- Apply rotation and scale; avoid negative scale and unapplied transforms.
- Do not bake locomotion root translation into animation. Rapier owns world translation, heading, slope response and collision.

## 2. Horse companion

### Required silhouette and anatomy

Create a believable, athletic Indian riding horse suitable for a fort-trail exploration experience. Avoid fantasy proportions, oversized head, toy-like legs or exaggerated musculature. Validate the silhouette from front, side, rear and three-quarter views.

Required anatomical regions:
- Head with jaw, muzzle, nostrils, cheek and brow definition.
- Neck with a continuous transition into the chest and withers.
- Shoulder, barrel, back, loin, croup and hindquarters.
- Four articulated legs with anatomically credible joints and hoof shapes.
- Mane and tail with restrained secondary motion.

The horse must read clearly at the normal third-person camera distance. Keep small details subordinate to the silhouette.

### Rig contract

Use a deforming armature with clean, named bones. Suggested names:
- `root`, `pelvis`, `spine_01`, `spine_02`, `neck_01`, `neck_02`, `head`, `jaw`
- `front_L_upper`, `front_L_lower`, `front_L_hoof` and mirrored right side
- `hind_L_upper`, `hind_L_lower`, `hind_L_hoof` and mirrored right side
- Optional `ear_L/R`, `mane_*`, `tail_*`

Bone names may vary only if a mapping is documented in the asset handoff. Use sensible joint placement, normalized weights and no visible candy-wrapper deformation at shoulders, hocks or knees.

### Animation clips

Export separate, in-place clips with no root translation:
- `Horse_Idle`: breathing, occasional ear flick, subtle tail motion.
- `Horse_Walk`: four-beat walk, stable hoof contacts.
- `Horse_Trot`: diagonal two-beat gait.
- `Horse_Gallop`: clear gallop cycle with suspension phase.
- `Horse_Turn`: subtle body/neck anticipation; steering direction may be driven procedurally.
- `Horse_Stop`: controlled deceleration and settling.

All clips must loop cleanly where applicable. Hooves must not visibly skate on a flat reference plane. Include a neutral rest pose and ensure every clip starts from a compatible pose. Runtime movement remains controlled by Rapier; animation must not translate the root.

## 3. Mounted explorer

Create a distinct, historically respectful fictional Deccan/Raigad Fort explorer. Do not portray a named historical figure or add fabricated insignia, medals or claims of historical uniform accuracy.

### Clothing and silhouette

- Layered forest-green riding coat with readable hem, collar, seams and restrained antique-gold trim.
- Practical riding trousers and boots, with legs positioned to meet the stirrups.
- Saffron pagdi with a believable wrapped-cloth silhouette; avoid a generic fantasy crown or oversized ornament.
- Restrained leather saddle interface, reins and tack.
- Cloth should have authored folds at elbows, waist, knees and coat hem; avoid excessive micro-fold geometry.

### Rig contract

The rider needs a separate armature, parented to the horse's saddle attachment at runtime. Suggested groups:
- `rider_root`, `pelvis`, `spine_01`, `spine_02`, `neck`, `head`
- Left/right clavicle, upper arm, forearm, hand and finger groups.
- Left/right thigh, shin and foot.
- Optional cloth bones for coat tails and pagdi folds.

Hands must be authored around the rein grip. Boots must align with the stirrups in the neutral riding pose. Avoid arm or leg intersections with the horse body and saddle.

### Animation clips

- `Rider_Idle`: subtle breathing and stable rein hold.
- `Rider_Walk`, `Rider_Trot`, `Rider_Gallop`: distinct, restrained pelvis and torso response synchronized to horse cadence.
- `Rider_Turn_Left`, `Rider_Turn_Right`: modest anticipatory lean and rein/arm adjustment.
- `Rider_Stop`: controlled return to neutral.

The horse and rider clips must share a documented frame rate, duration or synchronization markers. If separate clips are used, document phase alignment. Do not animate the rider's feet away from the stirrups.

## 4. Saddle, bridle and reins

Tack should be separate mesh/material groups so it can be adjusted independently:
- Saddle tree/seat, saddle cloth, girth, stirrup leathers, stirrups and buckles.
- Bridle headpiece, cheekpieces, browband, noseband, bit and reins.
- Reins should have enough subdivisions for gentle curvature and should connect continuously from bit to the rider's hands.

Avoid excessive metallic shine. Use physically plausible roughness and modest metalness for brass hardware.

## 5. Materials and texture budgets

Use PBR metallic-roughness materials. Prefer a small number of material slots and texture atlases over many unique materials.

| Asset | Maximum texture edge | Target texture set |
|---|---:|---|
| Horse body | 2048 px | Base color, normal, ORM |
| Horse mane/tail | 1024 px | Base color, alpha only if required |
| Rider clothing | 2048 px | Base color, normal, ORM |
| Skin | 1024 px | Base color, normal, ORM |
| Leather/tack | 1024 px | Base color, normal, ORM |
| Brass details | 512 px | Base color, ORM |

- Pack ambient occlusion, roughness and metallic into ORM channels.
- Use normal maps only where they materially improve the silhouette or close-up detail.
- Avoid unnecessary transparency and alpha-blended materials.
- Keep texture color spaces correct: color maps sRGB; data maps linear.
- Provide a lower-cost material variant for mobile if the full set exceeds device budgets.

## 6. Geometry and runtime budgets

These are targets, not permission to sacrifice silhouette quality:
- Horse: 25k–45k triangles at the primary LOD.
- Rider: 15k–30k triangles at the primary LOD.
- Tack combined: 5k–12k triangles.
- Prefer one skinned mesh per character where practical, with a small number of material slots.
- Provide at least one reduced LOD for distant views; simplify silhouette-preserving geometry first.
- Keep armature bone count disciplined and remove unused vertex groups.
- No hidden duplicate meshes, unapplied modifiers or unused datablocks in the export.

The final budgets must be validated against measured draw calls, triangle count, texture count and frame time in the actual scene. Do not claim VRAM usage from texture-count diagnostics.

## 7. GLB export and validation

- Export glTF 2.0 GLB with mesh, armature, animations and PBR materials.
- Include only required objects; exclude cameras, lights, reference images and hidden modeling helpers.
- Apply transforms and triangulate only where required by the target runtime.
- Preserve animation names exactly as listed or include an explicit mapping.
- Ensure no unsupported shader nodes, external texture dependencies or missing images.
- Reopen the exported GLB in a clean Blender file and in the web runtime.
- Test every clip at normal speed and at slow speed; inspect joints, hoof contacts, rein connections and rider/stirrup alignment.
- Run the repository asset validator and verify the file is present before changing its manifest status from `planned` to `ready`.

## 8. Delivery package

For each character delivery include:
1. Final GLB and source Blender project.
2. Four-view neutral-pose renders and one three-quarter beauty render.
3. Animation contact sheet or short preview for every clip.
4. Bone hierarchy and animation-name mapping.
5. Triangle count, bone count, material count and texture dimensions.
6. Asset provenance, license and creator attribution.
7. Known limitations and a signed-off runtime test checklist.

## 9. Acceptance gate

Do not replace the procedural fallback until:
- GLB loads without console errors.
- All expected clips are discoverable by `AssetModel`.
- Idle/walk/trot/gallop transitions crossfade correctly.
- Rapier remains the sole owner of world movement.
- Horse and rider remain aligned on slopes and during turns.
- No obvious foot sliding, mesh intersections, broken reins or clipping.
- Asset passes desktop and mobile performance checks.
- Asset provenance and license are documented.

Until every gate is met, keep the manifest status as `planned` and retain the procedural fallback.
