/**
 * Central asset contract for the Sahyadri experience.
 *
 * Keep optional production models absent until their GLB files have been
 * authored, licensed, optimized and checked in. The scene must retain its
 * procedural fallback until a model is explicitly marked ready.
 */
export type ExperienceAsset = {
  id: string;
  label: string;
  src: `/models/${string}.glb`;
  status: "planned" | "ready";
  category: "character" | "architecture" | "environment" | "prop";
  maxTextureSize: 1024 | 2048 | 4096;
  notes: string;
};

export const EXPERIENCE_ASSETS: readonly ExperienceAsset[] = [
  {
    id: "horse-companion",
    label: "Sahyadri horse companion",
    src: "/models/horse/horse-companion.glb",
    status: "ready",
    category: "character",
    maxTextureSize: 2048,
    notes: "Rigged animated Quaternius horse GLB (CC0 1.0), imported into public/models/horse. Authored clips include Idle, Walk, Gallop, Eating and reactions. Trot/Turn map to Walk; Stop maps to Idle. Rapier owns mount translation and rotation; this model is an interim stylized hero asset, not a photoreal final horse. Saddle, bridle and rider are layered at runtime."
  },
  {
    id: "raigad-gateway",
    label: "Raigad Maha Darwaja gateway kit",
    src: "/models/forts/raigad-gateway-kit.glb",
    status: "ready",
    category: "architecture",
    maxTextureSize: 2048,
    notes: "Original procedural GLB authored by scripts/build-raigad-gateway-glb.py. Includes a recessed double-leaf timber gate, individually segmented voussoir arch, ashlar pier courses, paired lotus reliefs, parapet merlons and brass/iron details. Generic CC0 rock PBR maps are applied at runtime. Geometry is interpretive scene scale, not a measured historic reconstruction; keep the fictionalized reconstruction label until measured plans are obtained."
  },
  {
    id: "wada-architectural-shell",
    label: "Courtyard Wada architectural shell",
    src: "/models/culture/wada-architectural-shell.glb",
    status: "ready",
    category: "architecture",
    maxTextureSize: 1024,
    notes: "Offline-authored GLB generated from scripts/build-wada-glb.py. Four-wing courtyard shell with a clear entry passage, lime-plaster wall masses, shuttered timber windows, double-leaf doors, raised veranda decks, posts, capitals, brackets, roof planes, terracotta tile courses, ridge caps, verge boards and corner tie joinery. Merged into ten material batches; no external textures. Contemporary regional interpretation, not a measured reconstruction of a named historic wada."
  },
  {
    id: "sahyadri-rocks",
    label: "Basalt rock formation kit",
    src: "/models/terrain/basalt-rock-kit.glb",
    status: "planned",
    category: "environment",
    maxTextureSize: 2048,
    notes: "Reusable low/mid/high LOD rock clusters with consistent scale and pivot conventions."
  },
  {
    id: "fort-flags",
    label: "Saffron fort flags",
    src: "/models/props/fort-flags.glb",
    status: "planned",
    category: "prop",
    maxTextureSize: 1024,
    notes: "Separate cloth mesh and pole; wind deformation remains runtime-controlled."
  }
] as const;

export const READY_EXPERIENCE_ASSETS = EXPERIENCE_ASSETS.filter(
  (asset) => asset.status === "ready"
);
