# 3D model asset pipeline

This directory contains production GLB assets referenced by
`src/experience/assets/manifest.ts`.

## Delivery contract

- Format: glTF 2.0 binary (`.glb`), validated in Blender and a glTF viewer.
- Units: meters; apply transforms; consistent forward axis and ground-level pivots.
- Character: rigged skeleton, named animation clips, no baked camera/light objects.
- Architecture: modular pieces with sensible origins and collision proxies kept separate.
- Textures: PBR metallic-roughness workflow; pack ORM maps where appropriate.
- Texture limits: follow each manifest entry (normally 2K; 4K only for hero close-ups).
- Compression: use KTX2/Basis for textures and Meshopt or Draco for geometry where supported.
- LOD: author distinct LODs for large environment assets; do not rely on a single dense mesh.
- Licensing: record creator, source URL, license and modification notes before adding third-party assets.

## Status discipline

A manifest entry stays `planned` until the file exists, has been visually inspected,
and its scale, pivots, materials, texture sizes and animation clips have been checked.
Only then set it to `ready`. Never commit placeholder or fabricated binary assets.
