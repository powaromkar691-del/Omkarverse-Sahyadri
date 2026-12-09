# Texture library

Place optimized PBR texture sets here, grouped by material family (for example
`basalt/`, `weathered-wood/`, `laterite-soil/` and `foliage/`).

Prefer seamless, tileable source textures with documented provenance and licenses.
Use KTX2/Basis for runtime delivery, keep source masters outside the deployed
asset bundle, and provide appropriately sized mipmapped variants. Avoid baking
lighting or shadows into base-colour maps.
