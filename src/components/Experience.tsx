"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { CapsuleCollider, CylinderCollider, CuboidCollider, Physics, RigidBody, useRapier, type RapierCollider, type RapierRigidBody } from "@react-three/rapier";
import { Environment, Float, Sparkles, Text, useTexture } from "@react-three/drei";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { AssetModel } from "@/components/AssetModel";
import AssetDiagnostics, { RendererTelemetry, type RendererStats } from "@/components/AssetDiagnostics";

type Controls = { forward: boolean; back: boolean; left: boolean; right: boolean; gallop: boolean; stop: boolean; jump: boolean; moveX: number; moveY: number };

type GraphicsProfile = "high" | "balanced" | "performance";
type SoundZone = "village" | "fort" | "forest" | "mountain";

function getSoundZone(x: number, z: number): SoundZone {
  if (Math.hypot(x + 92, z - 76) < 31) return "forest";
  if (Math.hypot(x - 14, z + 35) < 27) return "village";
  if (z < -17) return "fort";
  if (z < 7) return "forest";
  return "mountain";
}

function AdaptiveQualityMonitor({ onProfile }: { onProfile: (profile: GraphicsProfile) => void }) {
  const elapsed = useRef(0);
  const frames = useRef(0);
  const cooldown = useRef(0);
  const current = useRef<GraphicsProfile>("balanced");
  useFrame((_, delta) => {
    elapsed.current += Math.min(delta, .1);
    frames.current += 1;
    cooldown.current = Math.max(0, cooldown.current - delta);
    if (elapsed.current < 3) return;
    const fps = frames.current / elapsed.current;
    elapsed.current = 0;
    frames.current = 0;
    if (cooldown.current > 0) return;
    let next = current.current;
    if (fps < 48 && current.current !== "performance") next = "performance";
    else if (fps > 57 && current.current === "performance") next = "balanced";
    if (next !== current.current) {
      current.current = next;
      cooldown.current = 12;
      onProfile(next);
    }
  });
  return null;
}

function RendererLookDevelopment({ profile }: { profile: GraphicsProfile }) {
  const { gl } = useThree();
  useEffect(() => {
    // Explicit filmic colour management gives future PBR assets a consistent
    // exposure and output colour-space contract across supported devices.
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = profile === "high" ? 1.08 : profile === "balanced" ? 1.02 : .96;
    gl.outputColorSpace = THREE.SRGBColorSpace;
    gl.shadowMap.type = THREE.PCFSoftShadowMap;
    gl.shadowMap.autoUpdate = profile === "high";
    gl.shadowMap.needsUpdate = profile === "high";
  }, [gl, profile]);
  return null;
}

function terrainHeight(x: number, z: number) {
  // Blend the rideable approach into the surrounding Sahyadri slopes instead
  // of switching abruptly from a flat corridor to rolling terrain.
  const slopeBlend = THREE.MathUtils.smoothstep(Math.abs(x), 2.45, 8.5);
  const broad = Math.sin(x * .19) * .22 + Math.cos(z * .13) * .2 + Math.sin((x + z) * .11) * .12;
  const ridgeVariation = Math.sin(x * .43 - z * .17) * .045 + Math.cos(z * .31 + x * .08) * .035;
  return -1.2 + (broad + ridgeVariation) * slopeBlend;
}

type WorldObstacle = { x: number; z: number; radius: number };
type WorldLandmark = { id: string; x: number; z: number; radius: number; title: string; accent: string };

// One placement contract drives the entrance props and their gameplay footprints.
// Keep render transforms and collision geometry derived from these records.
// Heights preserve the documented 75:65 proportion as scene units.
 // They are not literal feet-to-meter conversions or surveyed dimensions.
// Interpretive scene layout for the Maha Darwaja approach. The curved riding
// line is a gameplay composition, not a claim about the fort's surveyed route.
// Keep gateway, bastion, threshold, return-wall and paving placement together.
const RAMPART_CORRIDOR = {
  minZ: -27.4,
  maxZ: -10.7,
  minX: -4.45,
  maxX: 4.45,
  // Player boundary, physical collider and rendered masonry are separate
  // offsets because the collider sits inside the visible wall thickness.
  boundaryX: [-4.45, 4.45] as const,
  colliderX: [-4.7, 4.7] as const,
  colliderCenterZ: -19.05,
  colliderHalfLength: 8.35,
  visualWallOffset: 5.35,
  returnWallOffset: 4.55,
  wallRunCenters: [-11.2, -15.2, -19.2, -23.2] as const,
  wallBayLength: 4.12,
  wallBayHeight: 1.64,
  wallBayThickness: .72
} as const;

const MAHA_DARWAJA_APPROACH = {
  gatePosition: [0, -1.12, -7] as [number, number, number],
  bastionCenterZ: -7.1,
  returnWallZ: -8.38,
  returnWallHalfWidth: .59,
  returnWallHalfDepth: 1.34,
  returnWallCenterX: RAMPART_CORRIDOR.returnWallOffset,
  thresholdZ: -7.78,
  stepStartZ: -8.05,
  stepSpacing: .58,
  stepCount: 7,
  trailControlPoints: [
    [0, 0, 2.8],
    [-.45, 0, .9],
    [-1.45, 0, -.9],
    [-2.2, 0, -2.8],
    [-2.25, 0, -4.15],
    [-1.55, 0, -5.25],
    [-.55, 0, -6.35],
    [0, 0, -7.55]
  ] as const
} as const;

const ENTRANCE_BASTIONS = [
  { id: "west-bastion", x: -3.55, z: MAHA_DARWAJA_APPROACH.bastionCenterZ, radius: 2.18, height: 16.5 },
  { id: "east-bastion", x: 3.55, z: MAHA_DARWAJA_APPROACH.bastionCenterZ, radius: 2.05, height: 14.3 }
] as const;

const APPROACH_TREES = [
  { x: -5.2, z: -3, radius: .62, scale: .8 },
  { x: -6.8, z: -9, radius: .66, scale: .96 },
  { x: -5.3, z: -16, radius: .66, scale: 1.12 },
  { x: -7.5, z: -23, radius: .72, scale: .8 },
  { x: 5.8, z: -4, radius: .66, scale: .96 },
  { x: 7.2, z: -10, radius: .7, scale: 1.12 },
  { x: 5.8, z: -21, radius: .66, scale: .8 },
  { x: 8.1, z: -26, radius: .72, scale: .96 },
  { x: -10, z: -14, radius: .72, scale: 1.12 },
  { x: 11, z: -18, radius: .72, scale: .8 }
] as const;

const RAIGAD_LANDMARKS: readonly WorldLandmark[] = [
  { id: "maha-darwaja", x: 0, z: -7, radius: 3.9, title: "MAHA DARWAJA", accent: "#d6a46a" },
  { id: "raj-sabha", x: 0, z: -31, radius: 4.8, title: "RAJ SABHA · SIMHASANA", accent: "#d6a46a" },
  { id: "nagarkhana", x: 0, z: -26, radius: 3.8, title: "NAGARKHANA DARWAJA", accent: "#c7a15b" },
  { id: "bazar-peth", x: -8, z: -22, radius: 4.5, title: "BAZAR PETH", accent: "#b18d60" },
  { id: "gangasagar", x: -20, z: -16, radius: 5.5, title: "GANGASAGAR LAKE", accent: "#8aa8c1" },
  { id: "jagdishwar", x: 15, z: -22, radius: 4.8, title: "JAGDISHWAR TEMPLE", accent: "#d6a46a" },
  { id: "samadhi", x: 18, z: -15, radius: 3.8, title: "CHHATRAPATI SHIVAJI MAHARAJ SAMADHI", accent: "#d6a46a" },
  { id: "hirkani-buruj", x: -24, z: -6, radius: 5.2, title: "HIRKANI BURUJ", accent: "#9db18a" },
  { id: "takmak-tok", x: 25, z: -35, radius: 5.2, title: "TAKMAK TOK", accent: "#9fc5d3" },
  { id: "palkhi-darwaja", x: 9, z: -39, radius: 3.8, title: "PALKHI DARWAJA", accent: "#c7a15b" },
  { id: "meena-darwaja", x: -10, z: -39, radius: 3.8, title: "MEENA DARWAJA", accent: "#c7a15b" },
  { id: "hatti-talav", x: -15, z: -24, radius: 3.8, title: "HATTI TALAV", accent: "#8aa8c1" },
  { id: "ashtapradhan-wada", x: 9, z: -12, radius: 4.0, title: "ASHTAPRADHAN WADA", accent: "#b18d60" }
] as const;

const JOURNEY_MARKERS = [
  { id: "ridge-one", x: -4.1, z: 15, title: "LEARN", subtitle: "Curiosity becomes direction", accent: "#c7a15b" },
  { id: "ridge-two", x: 4.1, z: 26, title: "BUILD", subtitle: "Ideas become systems", accent: "#c48d68" },
  { id: "ridge-three", x: -4.1, z: 37, title: "SHARE", subtitle: "Knowledge moves forward", accent: "#9db18a" },
  { id: "final-horizon", x: -5.1, z: 50, title: "HORIZON", subtitle: "The next chapter begins here", accent: "#9fc5d3" }
] as const;

const JOURNEY_ROCKS = [
  { x: -6.7, z: 14.2, radius: .58, scale: [.86, .55, .72] as const },
  { x: 6.8, z: 18.1, radius: .54, scale: [.72, .48, .82] as const },
  { x: -7.4, z: 22.4, radius: .62, scale: [1.02, .64, .8] as const },
  { x: 7.6, z: 30.8, radius: .58, scale: [.88, .58, .76] as const },
  { x: -6.8, z: 34.5, radius: .56, scale: [.8, .52, .88] as const },
  { x: 7.2, z: 40.8, radius: .62, scale: [1.02, .62, .86] as const },
  { x: -7.8, z: 45.2, radius: .58, scale: [.9, .56, .78] as const },
  { x: 6.9, z: 47.4, radius: .54, scale: [.78, .5, .8] as const }
] as const;



const JOURNEY_TREES = [
  { x: -8.1, z: 19.6, radius: .48, height: 1.18 },
  { x: 8.2, z: 23.4, radius: .5, height: 1.32 },
  { x: -8.5, z: 29.7, radius: .5, height: 1.24 },
  { x: 8.6, z: 35.2, radius: .48, height: 1.38 },
  { x: -8.2, z: 41.6, radius: .52, height: 1.3 },
  { x: 8.1, z: 45.3, radius: .48, height: 1.16 }
] as const;

const WORLD_OBSTACLES: readonly WorldObstacle[] = [
  ...ENTRANCE_BASTIONS.map(({ x, z, radius }) => ({ x, z, radius })),
  ...APPROACH_TREES.map(({ x, z, radius }) => ({ x, z, radius })),
  ...RAIGAD_LANDMARKS.map(({ x, z, radius }) => ({ x, z, radius })),
  ...JOURNEY_MARKERS.map(({ x, z }) => ({ x, z, radius: .55 })),
  ...JOURNEY_ROCKS.map(({ x, z, radius }) => ({ x, z, radius })),
  ...JOURNEY_TREES.map(({ x, z, radius }) => ({ x, z, radius }))
];

function resolveWorldPosition(
  previousX: number,
  previousZ: number,
  nextX: number,
  nextZ: number
) {
  let x = nextX;
  let z = nextZ;
  let collided = false;

  // The long side ramparts are solid; keep a narrow riding corridor between them.
  if (z < RAMPART_CORRIDOR.maxZ && z > RAMPART_CORRIDOR.minZ) {
    const boundedX = THREE.MathUtils.clamp(x, RAMPART_CORRIDOR.minX, RAMPART_CORRIDOR.maxX);
    if (boundedX !== x) {
      x = boundedX;
      collided = true;
    }
  }

  // Multiple passes resolve overlaps when one obstacle pushes the rider
  // towards a neighbouring footprint.
  for (let pass = 0; pass < 4; pass++) {
    let correctedThisPass = false;
    for (const obstacle of WORLD_OBSTACLES) {
      const dx = x - obstacle.x;
      const dz = z - obstacle.z;
      const minimum = obstacle.radius + .48;
      const distanceSq = dx * dx + dz * dz;
      if (distanceSq >= minimum * minimum) continue;

      const distance = Math.sqrt(Math.max(distanceSq, .0001));
      let nx = dx / distance;
      let nz = dz / distance;
      if (distance < .015) {
        const fallbackX = previousX - obstacle.x;
        const fallbackZ = previousZ - obstacle.z;
        const fallbackLength = Math.hypot(fallbackX, fallbackZ) || 1;
        nx = fallbackX / fallbackLength;
        nz = fallbackZ / fallbackLength;
      }
      x = obstacle.x + nx * minimum;
      z = obstacle.z + nz * minimum;
      collided = true;
      correctedThisPass = true;
    }
    // Resolve the short gateway returns as rectangular masonry footprints.
    for (const side of [-1, 1]) {
      const wallX = side * MAHA_DARWAJA_APPROACH.returnWallCenterX;
      const closestX = THREE.MathUtils.clamp(x, wallX - MAHA_DARWAJA_APPROACH.returnWallHalfWidth, wallX + MAHA_DARWAJA_APPROACH.returnWallHalfWidth);
      const closestZ = THREE.MathUtils.clamp(z, MAHA_DARWAJA_APPROACH.returnWallZ - MAHA_DARWAJA_APPROACH.returnWallHalfDepth, MAHA_DARWAJA_APPROACH.returnWallZ + MAHA_DARWAJA_APPROACH.returnWallHalfDepth);
      const dx = x - closestX;
      const dz = z - closestZ;
      if (dx * dx + dz * dz >= .48 * .48) continue;
      if (Math.abs(dx) > Math.abs(dz)) x = closestX + Math.sign(dx || side) * .48;
      else z = closestZ + Math.sign(dz || 1) * .48;
      collided = true;
    }
    if (!correctedThisPass) break;
  }

  // A final corridor clamp prevents obstacle correction from pushing the
  // mount back through the inside face of a rampart.
  if (z < RAMPART_CORRIDOR.maxZ && z > RAMPART_CORRIDOR.minZ) {
    const boundedX = THREE.MathUtils.clamp(x, RAMPART_CORRIDOR.minX, RAMPART_CORRIDOR.maxX);
    if (boundedX !== x) {
      x = boundedX;
      collided = true;
    }
  }

  return { x, z, collided };
}

function StaticWorldColliders() {
  return <>
    {WORLD_OBSTACLES.map((obstacle, index) => (
      <RigidBody
        key={index}
        type="fixed"
        colliders={false}
        position={[obstacle.x, terrainHeight(obstacle.x, obstacle.z) + 2.6, obstacle.z]}
      >
        <CylinderCollider args={[2.6, obstacle.radius + .06]} />
      </RigidBody>
    ))}
    {/* Gateway return colliders share dimensions with rendered masonry and horse resolution. */}
    {[-1, 1].map((side) => (
      <RigidBody key={`gateway-return-${side}`} type="fixed" colliders={false}
        position={[side * MAHA_DARWAJA_APPROACH.returnWallCenterX, -.34, MAHA_DARWAJA_APPROACH.returnWallZ]}>
        <CuboidCollider args={[MAHA_DARWAJA_APPROACH.returnWallHalfWidth, .82, MAHA_DARWAJA_APPROACH.returnWallHalfDepth]} />
      </RigidBody>
    ))}
    {/* The rampart corridor uses long, low-profile static wall colliders. */}
    {RAMPART_CORRIDOR.colliderX.map((x) => (
      <RigidBody key={x} type="fixed" colliders={false} position={[x, 1.3, RAMPART_CORRIDOR.colliderCenterZ]}>
        <CuboidCollider args={[.25, 2.5, RAMPART_CORRIDOR.colliderHalfLength]} />
      </RigidBody>
    ))}
  </>;
}

function Ridge({ position, scale, color }: { position: [number, number, number]; scale: [number, number, number]; color: string }) {
  return <mesh position={position} scale={scale} castShadow receiveShadow>
    <coneGeometry args={[1, 1.8, 6]} />
    <meshStandardMaterial color={color} roughness={1} flatShading />
  </mesh>;
}

function Flag({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  const geometry = useMemo(() => new THREE.PlaneGeometry(2.4, 1.5, 36, 24), []);
  const base = useMemo(() => Float32Array.from(geometry.attributes.position.array as ArrayLike<number>), [geometry]);
  const phase = position[0] * .37 + position[2] * .11;
  useFrame(({ clock }) => {
    const attribute = geometry.attributes.position as THREE.BufferAttribute;
    const time = clock.elapsedTime;
    const gust = .72 + .28 * Math.sin(time * .31 + phase) + .16 * Math.sin(time * .83 + phase * 1.7);
    const windDirection = Math.sin(time * .17 + phase) * .24;
    for (let i = 0; i < attribute.count; i++) {
      const x = base[i * 3];
      const y = base[i * 3 + 1];
      const anchored = THREE.MathUtils.clamp((x + 1.2) / 2.4, 0, 1);
      const travellingWave = Math.sin(time * (2.15 + gust * .45) - x * 3.35 + y * 1.25 + phase);
      const secondaryWave = Math.sin(time * 1.37 - x * 6.1 + y * 2.4 + phase * .6);
      const flutter = Math.sin(time * 7.4 + x * 9.2 + y * 4.3) * .025;
      const billow = (travellingWave * .27 + secondaryWave * .075 + flutter) * anchored * gust;
      attribute.setZ(i, billow + windDirection * anchored * .16);
      attribute.setY(i, y - Math.pow(anchored, 1.7) * (.035 + Math.max(0, -travellingWave) * .025));
    }
    attribute.needsUpdate = true;
    geometry.computeVertexNormals();
  });
  return <group position={position} scale={scale}>
    <mesh position={[0, 2.7, 0]} castShadow><cylinderGeometry args={[.045, .075, 5.4, 10]} /><meshStandardMaterial color="#55402d" roughness={.88} metalness={.18} /></mesh>
    <mesh position={[0, 5.45, 0]} castShadow><sphereGeometry args={[.105, 12, 10]} /><meshStandardMaterial color="#c5a06a" metalness={.62} roughness={.38} /></mesh>
    <mesh geometry={geometry} position={[1.2, 4.62, 0]} castShadow>
      <meshStandardMaterial color="#d66b20" side={THREE.DoubleSide} roughness={.94} metalness={0} />
    </mesh>
    {/* Sewn gold-toned hems and a restrained woven border; no invented royal emblem. */}
    <mesh position={[1.2, 5.37, .018]}><boxGeometry args={[2.38, .035, .018]} /><meshStandardMaterial color="#d4ae72" roughness={.78} metalness={.22} /></mesh>
    <mesh position={[1.2, 3.87, .018]}><boxGeometry args={[2.38, .035, .018]} /><meshStandardMaterial color="#b78a55" roughness={.82} metalness={.16} /></mesh>
    <mesh position={[2.39, 4.62, .018]}><boxGeometry args={[.035, 1.48, .018]} /><meshStandardMaterial color="#d4ae72" roughness={.78} metalness={.22} /></mesh>
    {Array.from({ length: 19 }, (_, index) => <mesh key={index} position={[.12 + index * .12, 5.31, .025]}>
      <boxGeometry args={[.018, .045, .012]} /><meshStandardMaterial color="#f0d29a" roughness={.9} />
    </mesh>)}
  </group>;
}
function Gate({ position }: { position: [number, number, number] }) {
  const archStones = useMemo(() => {
    const count = 13;
    return Array.from({ length: count }, (_, index) => {
      const start = index * Math.PI / count + .012;
      const end = (index + 1) * Math.PI / count - .012;
      const outer = 1.72;
      const inner = 1.12;
      const shape = new THREE.Shape();
      shape.moveTo(Math.cos(start) * outer, Math.sin(start) * outer);
      for (let step = 1; step <= 4; step++) {
        const angle = start + (end - start) * step / 4;
        shape.lineTo(Math.cos(angle) * outer, Math.sin(angle) * outer);
      }
      for (let step = 4; step >= 0; step--) {
        const angle = start + (end - start) * step / 4;
        shape.lineTo(Math.cos(angle) * inner, Math.sin(angle) * inner);
      }
      shape.closePath();
      const geometry = new THREE.ExtrudeGeometry(shape, {
        depth: .92, bevelEnabled: true, bevelSegments: 1,
        steps: 1, bevelSize: .025, bevelThickness: .025, curveSegments: 3
      });
      geometry.translate(0, 0, -.46);
      return geometry;
    });
  }, []);
  const archTones = ["#927858", "#a08766", "#806b52", "#9a8060", "#887253", "#a38a69"];
  return <group position={position}>
    {/* Deep-set gateway and heavy timber doors */}
    <mesh position={[0, 1.34, -.12]}><boxGeometry args={[2.38, 2.55, .18]} /><meshStandardMaterial color="#211c17" roughness={1} /></mesh>
    {[-1, 1].map((side) => <group key={side} position={[side * 1.48, 1.28, .12]}>
      {/* Alternating two-stone ashlar courses; offset joints avoid a stacked-brick look. */}
      {Array.from({ length: 5 }, (_, row) => {
        const split = row % 2 === 0;
        const stones = split
          ? [{ x: -.15, width: .28, tone: "#927858" }, { x: .15, width: .28, tone: "#806b52" }]
          : [{ x: 0, width: .58, tone: "#a08766" }];
        return <group key={row} position={[0, row * .55 - 1.1, 0]}>
          {stones.map((stone, index) => <mesh key={index} position={[stone.x, 0, 0]} castShadow receiveShadow>
            <boxGeometry args={[stone.width, .515, .92]} />
            <meshStandardMaterial color={stone.tone} roughness={.97} />
          </mesh>)}
        </group>;
      })}
      {/* Recessed bed joints and a dressed outer arris catch the low sun. */}
      {[-.825, -.275, .275, .825].map((y) => <mesh key={y} position={[0, y, .586]}>
        <boxGeometry args={[.59, .018, .012]} />
        <meshStandardMaterial color="#493b2c" roughness={1} />
      </mesh>)}
      <mesh position={[side * .305, 0, .52]}><boxGeometry args={[.055, 2.65, .06]} /><meshStandardMaterial color="#b58a60" roughness={.94} /></mesh>
    </group>)}
    {archStones.map((geometry, index) => <mesh key={index} geometry={geometry} position={[0, 2.55, .12]} castShadow receiveShadow>
      <meshStandardMaterial color={archTones[(index * 5 + 2) % archTones.length]} roughness={.91} metalness={0} />
    </mesh>)}
    {/* Dressed impost stones make the transition from vertical jambs to the arch legible. */}
    {[-1, 1].map((side) => <group key={"impost-" + side} position={[side * 1.43, 2.48, .12]}>
      <mesh castShadow receiveShadow><boxGeometry args={[.76, .28, 1.08]} /><meshStandardMaterial color="#a08766" roughness={.97} /></mesh>
      <mesh position={[0, -.19, .04]} castShadow receiveShadow><boxGeometry args={[.68, .1, 1.02]} /><meshStandardMaterial color="#6f5b44" roughness={.99} /></mesh>
      <mesh position={[side * .34, -.02, .565]}><boxGeometry args={[.035, .19, .018]} /><meshStandardMaterial color="#4f4130" roughness={1} /></mesh>
    </group>)}
    {/* A worn multi-piece basalt sill bridges the gateway threshold; it is scene dressing, not a surveyed dimension. */}
    {[-1, 0, 1].map((index) => <mesh key={"sill-" + index} position={[index * .77, .035, .57]} castShadow receiveShadow>
      <boxGeometry args={[.75, .13, .38]} />
      <meshStandardMaterial color={index === 0 ? "#8d775b" : "#79664f"} roughness={1} />
    </mesh>)}
    {/* Paired lotus reliefs follow the published description; their exact carving is interpretive, not a measured replica. */}
    {[-1, 1].map((side) => <group key={"lotus-" + side} position={[side * 1.34, 2.22, .61]}>
      <mesh position={[0, 0, -.018]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[.23, .23, .035, 20]} /><meshStandardMaterial color="#594632" roughness={1} /></mesh>
      {Array.from({ length: 8 }, (_, index) => {
        const angle = (index / 8) * Math.PI * 2;
        return <mesh key={index} position={[Math.cos(angle) * .145, Math.sin(angle) * .145, .018]} rotation={[0, 0, angle]} scale={[.16, .09, .035]}>
          <sphereGeometry args={[1, 10, 8]} />
          <meshStandardMaterial color="#b49a73" roughness={.96} />
        </mesh>;
      })}
      <mesh position={[0, 0, .035]}><sphereGeometry args={[.085, 12, 10]} /><meshStandardMaterial color="#c2a77a" roughness={.92} /></mesh>
    </group>)}
    {/* Flanking cheek piers carry the gateway mass into the paired bastions. Their stepped courses are interpretive scene geometry. */}
    {[-1, 1].map((side) => <group key={"cheek-pier-" + side} position={[side * 2.12, 0, -.02]}>
      <mesh position={[0, 1.27, 0]} castShadow receiveShadow>
        <boxGeometry args={[.72, 2.62, 1.22]} />
        <meshStandardMaterial color="#665440" roughness={.99} />
      </mesh>
      {Array.from({ length: 5 }, (_, row) => <group key={row} position={[0, .25 + row * .5, .635]}>
        {(row % 2 ? [-1, 1] : [0]).map((half, index) => <mesh key={half} position={[half * .17, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[row % 2 ? .32 : .68, .46, .09]} />
          <meshStandardMaterial color={["#806b52", "#927858", "#a08766", "#78634d"][(row * 3 + index) % 4]} roughness={.98} />
        </mesh>)}
      </group>)}
      <mesh position={[0, .16, .68]} castShadow receiveShadow>
        <boxGeometry args={[.9, .24, 1.42]} />
        <meshStandardMaterial color="#927858" roughness={.99} />
      </mesh>
      <mesh position={[0, 2.62, .04]} castShadow receiveShadow>
        <boxGeometry args={[.9, .22, 1.42]} />
        <meshStandardMaterial color="#a08766" roughness={.98} />
      </mesh>
      {/* Narrow recessed defensive aperture; no claim is made about its surveyed placement. */}
      <mesh position={[side * .08, 1.55, .69]}>
        <boxGeometry args={[.11, .48, .025]} />
        <meshStandardMaterial color="#342c22" roughness={1} />
      </mesh>
    </group>)}
    {/* Slightly proud keystone makes the crown of the arch legible */}
    <mesh position={[0, 4.24, .12]} castShadow receiveShadow>
      <boxGeometry args={[.34, .42, 1.02]} />
      <meshStandardMaterial color="#aa906d" roughness={.98} />
    </mesh>
    <mesh position={[0, .98, .02]}><boxGeometry args={[2.48, 1.92, .12]} /><meshStandardMaterial color="#493326" roughness={.94} /></mesh>
    {Array.from({ length: 8 }, (_, i) => {
      const x = -1.05 + i * .3;
      const tone = i % 3 === 0 ? "#68482f" : i % 2 ? "#503522" : "#60432a";
      return <group key={i} position={[x, .98, .11]}>
        <mesh castShadow><boxGeometry args={[.27, 1.82, .08]} /><meshStandardMaterial color={tone} roughness={.91} /></mesh>
        <mesh position={[-.075, 0, .043]}><boxGeometry args={[.012, 1.72, .008]} /><meshStandardMaterial color="#9b7548" roughness={1} /></mesh>
        <mesh position={[.082, .08, .044]}><boxGeometry args={[.008, 1.55, .008]} /><meshStandardMaterial color="#302319" roughness={1} /></mesh>
        {/* Fine incised grain lines are restrained so the timber remains legible at riding distance. */}
        {[-.48, -.12, .31, .58].map((grain, grainIndex) => <mesh key={grainIndex}
          position={[grain * .72, .02 + Math.sin(i * 1.7 + grainIndex) * .12, .047]}>
          <boxGeometry args={[.012, .48 + (grainIndex % 2) * .22, .009]} />
          <meshStandardMaterial color={grainIndex % 2 ? "#2f2118" : "#9a7148"} roughness={1} />
        </mesh>)}
        {[-.54, .52].map((y) => <mesh key={y} position={[0, y, .049]}>
          <boxGeometry args={[.19, .012, .008]} />
          <meshStandardMaterial color="#34251a" roughness={1} />
        </mesh>)}
      </group>;
    })}
    {/* Forged iron cross-straps, split-leaf reinforcement and hand-worked rivets */}
    {[.34, 1.62].map((y) => [-.59, .59].map((x) => <group key={y + ":" + x} position={[x, y, .19]}>
      <mesh><boxGeometry args={[1.12, .105, .055]} /><meshStandardMaterial color="#34312b" metalness={.72} roughness={.48} /></mesh>
      {[-.48, -.24, 0, .24, .48].map((offset) => <mesh key={offset} position={[offset, 0, .034]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[.023, .023, .018, 8]} />
        <meshStandardMaterial color="#9b835e" metalness={.72} roughness={.38} />
      </mesh>)}
    </group>))}
    {[-1, 1].map((side) => <group key={side}>
      <mesh position={[side * .96, .98, .19]}><boxGeometry args={[.095, 1.84, .07]} /><meshStandardMaterial color="#302e29" metalness={.68} roughness={.55} /></mesh>
      {[.25, .55, 1.38, 1.7].map((y) => <mesh key={y} position={[side * .96, y, .235]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[.035, .035, .025, 8]} />
        <meshStandardMaterial color="#a58b62" metalness={.72} roughness={.4} />
      </mesh>)}
      <group position={[side * .13, 1.03, .27]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[.105, .022, 8, 20]} /><meshStandardMaterial color="#b49a6e" metalness={.78} roughness={.32} /></mesh>
        <mesh position={[0, .015, -.015]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[.055, .055, .035, 12]} /><meshStandardMaterial color="#4a4031" metalness={.7} roughness={.5} /></mesh>
      </group>
    </group>)}
    <mesh position={[0, 2.92, 0]} castShadow><boxGeometry args={[3.9, .34, 1.25]} /><meshStandardMaterial color="#a18461" roughness={.96} /></mesh>
    <mesh position={[0, 3.15, 0]} castShadow><boxGeometry args={[4.15, .14, 1.35]} /><meshStandardMaterial color="#b58a60" roughness={.9} /></mesh>
    {[-1.65, -1.1, -.55, 0, .55, 1.1, 1.65].map((x, i) => <mesh key={x} position={[x, 3.34, .05]} castShadow>
      <boxGeometry args={[.42, .28, 1.05]} /><meshStandardMaterial color={i % 2 ? "#8d7050" : "#a18461"} roughness={.96} />
    </mesh>)}
    {/* The principal fort flag is mounted above the taller west bastion in the world composition. */}
  </group>;
}

function JourneyMarker({ position, title, subtitle, accent }: { position: [number, number, number]; title: string; subtitle: string; accent: string }) {
  return <group position={position}>
    <mesh position={[0, .16, 0]} castShadow receiveShadow><boxGeometry args={[1.25, .28, .82]} /><meshStandardMaterial color="#76634c" roughness={1} /></mesh>
    {[-.48, .48].map((x) => <mesh key={x} position={[x, 1.08, 0]} castShadow><boxGeometry args={[.12, 1.8, .12]} /><meshStandardMaterial color="#563b29" roughness={.94} /></mesh>)}
    <mesh position={[0, 1.48, 0]} castShadow><boxGeometry args={[1.18, .72, .13]} /><meshStandardMaterial color="#69482f" roughness={.92} /></mesh>
    <mesh position={[0, 1.48, .078]}><boxGeometry args={[1.02, .56, .018]} /><meshStandardMaterial color="#b58a60" roughness={.9} /></mesh>
    <mesh position={[0, 1.48, .092]}><boxGeometry args={[.94, .48, .012]} /><meshStandardMaterial color="#26382d" roughness={.95} /></mesh>
    <Text position={[0, 1.57, .11]} fontSize={.19} color={accent} anchorX="center" outlineWidth={.008} outlineColor="#263747">{title}</Text>
    <mesh position={[0, 2.02, 0]}><boxGeometry args={[1.28, .09, .18]} /><meshStandardMaterial color="#a17a50" roughness={.9} /></mesh>
    <Text position={[0, 2.28, .02]} fontSize={.105} maxWidth={3.4} color="#e9ddc7" anchorX="center" outlineWidth={.006} outlineColor="#263747">{subtitle}</Text>
    <mesh position={[0, .34, .02]}><boxGeometry args={[.7, .035, .66]} /><meshStandardMaterial color={accent} roughness={.9} /></mesh>
  </group>;
}

function FinalHorizonViewpoint() {
  const position: [number, number, number] = [-5.1, terrainHeight(-5.1, 50), 50];
  return <group position={position}>
    {/* A modest basalt lookout platform, offset from the riding line. */}
    <mesh position={[0, .12, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[2.65, 2.85, .28, 12]} />
      <meshStandardMaterial color="#625a4b" roughness={1} flatShading />
    </mesh>
    <mesh position={[0, .275, 0]} receiveShadow>
      <cylinderGeometry args={[2.42, 2.55, .06, 12]} />
      <meshStandardMaterial color="#938064" roughness={.96} />
    </mesh>
    {Array.from({ length: 12 }, (_, index) => {
      const angle = index / 12 * Math.PI * 2;
      return <mesh key={index} position={[Math.cos(angle) * 2.08, .32, Math.sin(angle) * 2.08]} rotation={[0, -angle, 0]} castShadow receiveShadow>
        <boxGeometry args={[.96, .09, .34]} />
        <meshStandardMaterial color={index % 3 === 0 ? "#a18b6b" : "#81745e"} roughness={1} />
      </mesh>;
    })}
    {/* A low, open-ended seat faces the distant ridgeline. */}
    <group position={[0, .42, .95]}>
      {[-.72, .72].map((x) => <mesh key={x} position={[x, -.18, 0]} castShadow><boxGeometry args={[.12, .48, .12]} /><meshStandardMaterial color="#594330" roughness={.95} /></mesh>)}
      <mesh castShadow receiveShadow><boxGeometry args={[1.7, .13, .48]} /><meshStandardMaterial color="#765239" roughness={.93} /></mesh>
      <mesh position={[0, .38, .2]} castShadow><boxGeometry args={[1.7, .62, .12]} /><meshStandardMaterial color="#68482f" roughness={.94} /></mesh>
      {[-.52, 0, .52].map((x) => <mesh key={x} position={[x, .38, .275]}><boxGeometry args={[.035, .48, .018]} /><meshStandardMaterial color="#a17a50" roughness={.9} /></mesh>)}
    </group>
    {/* A restrained saffron pennant marks the viewpoint without implying a historic fort flag. */}
    <group position={[1.55, .34, -.8]}>
      <mesh position={[0, 1.48, 0]} castShadow><cylinderGeometry args={[.035, .045, 2.95, 8]} /><meshStandardMaterial color="#5d432e" roughness={.85} /></mesh>
      <mesh position={[.38, 2.55, 0]} rotation={[0, 0, -.08]} castShadow><boxGeometry args={[.76, .42, .025]} /><meshStandardMaterial color="#d97725" roughness={.9} side={THREE.DoubleSide} /></mesh>
      <mesh position={[.38, 2.55, .02]}><boxGeometry args={[.52, .035, .012]} /><meshStandardMaterial color="#e8b66f" roughness={.9} /></mesh>
    </group>
    {/* A brass-and-basalt compass rose makes the lookout a deliberate destination. */}
    <group position={[0, .34, -.12]} rotation={[-Math.PI / 2, 0, 0]}>
      <mesh position={[0, 0, -.012]}><ringGeometry args={[.56, .72, 48]} /><meshStandardMaterial color="#a98a5b" metalness={.58} roughness={.48} side={THREE.DoubleSide} /></mesh>
      <mesh position={[0, 0, -.008]}><circleGeometry args={[.54, 48]} /><meshStandardMaterial color="#514a3b" roughness={1} /></mesh>
      {Array.from({ length: 16 }, (_, index) => {
        const angle = index / 16 * Math.PI * 2;
        const major = index % 4 === 0;
        return <mesh key={index} position={[Math.sin(angle) * .42, Math.cos(angle) * .42, .006]} rotation={[0, 0, -angle]}>
          <boxGeometry args={[major ? .035 : .018, major ? .17 : .09, .012]} />
          <meshStandardMaterial color={major ? "#d2ad70" : "#9d8968"} metalness={.42} roughness={.58} />
        </mesh>;
      })}
      <mesh position={[0, 0, .018]}><coneGeometry args={[.105, .34, 4]} /><meshStandardMaterial color="#d97725" metalness={.25} roughness={.55} /></mesh>
      <mesh position={[0, 0, .035]}><sphereGeometry args={[.045, 12, 8]} /><meshStandardMaterial color="#e8c78f" metalness={.72} roughness={.3} /></mesh>
    </group>
    {/* Irregular basalt slabs create a natural transition from trail to lookout. */}
    {Array.from({ length: 10 }, (_, index) => {
      const angle = -.95 + index / 9 * 1.9;
      const radius = 3.12 + (index % 3) * .16;
      return <mesh key={index} position={[Math.sin(angle) * radius, .045, Math.cos(angle) * radius - .1]}
        rotation={[-Math.PI / 2, 0, angle * .18]} receiveShadow>
        <boxGeometry args={[.72 + (index % 2) * .18, .42 + (index % 3) * .08, .09]} />
        <meshStandardMaterial color={["#746b58", "#8a7b63", "#665d4d"][index % 3]} roughness={1} flatShading />
      </mesh>;
    })}
    {/* Two cut-stone view markers frame the ridgeline; they are contemporary wayfinding, not historic fabric. */}
    {[-1, 1].map((side) => <group key={side} position={[side * 1.88, .28, -1.92]} rotation={[0, side * -.12, side * -.035]}>
      <mesh position={[0, .76, 0]} castShadow receiveShadow><boxGeometry args={[.28, 1.52, .34]} /><meshStandardMaterial color="#756a55" roughness={1} flatShading /></mesh>
      <mesh position={[0, 1.56, 0]} castShadow><boxGeometry args={[.42, .12, .46]} /><meshStandardMaterial color="#9a8668" roughness={1} /></mesh>
      <mesh position={[0, .22, .18]}><boxGeometry args={[.16, .035, .018]} /><meshStandardMaterial color="#c7a15b" metalness={.45} roughness={.55} /></mesh>
    </group>)}
    <FinalHorizonObservatoryDetails />
    <FinalHorizonGateway />
    {/* Three shallow basalt treads make the arrival legible from the trail. */}
    {[0, 1, 2].map((step) => <mesh key={"horizon-step-" + step} position={[0, .08 + step * .025, 2.78 + step * .48]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <boxGeometry args={[1.85 - step * .18, .52, .12]} />
      <meshStandardMaterial color={step === 2 ? "#a18b6b" : "#746b58"} roughness={1} flatShading />
    </mesh>)}
    <FinalHorizonLandscapeFrame baseY={position[1]} />
    {/* Layered rock shoulders frame the lookout while leaving its approach open. */}
    {[-1, 1].map((side) => <group key={side} position={[side * 2.55, .12, -.25]}>
      {[0, 1, 2].map((level) => <mesh key={level} position={[side * .12, .12 + level * .2, level * -.24]} rotation={[0, side * .18, side * .04]} castShadow receiveShadow>
        <dodecahedronGeometry args={[.42 - level * .045, 0]} />
        <meshStandardMaterial color={level === 1 ? "#89765b" : "#6d604d"} roughness={1} flatShading />
      </mesh>)}
    </group>)}
  </group>;
}

function FinalHorizonLandscapeFrame({ baseY }: { baseY: number }) {
  const batches = useMemo(() => {
    const make = (
      geometry: THREE.BufferGeometry,
      material: THREE.Material,
      entries: { x: number; z: number; height: number; width: number; color: string; rotation: number }[]
    ) => {
      const mesh = new THREE.InstancedMesh(geometry, material, entries.length);
      const dummy = new THREE.Object3D();
      entries.forEach((entry, index) => {
        const worldX = -5.1 + entry.x;
        const worldZ = 50 + entry.z;
        const ground = terrainHeight(worldX, worldZ) - baseY;
        dummy.position.set(entry.x, ground + entry.height * .48, entry.z);
        dummy.rotation.set(.04 * Math.sin(index), entry.rotation, .035 * Math.cos(index * .7));
        dummy.scale.set(entry.width, entry.height, entry.width * (index % 2 ? .82 : 1.16));
        dummy.updateMatrix();
        mesh.setMatrixAt(index, dummy.matrix);
        mesh.setColorAt(index, new THREE.Color(entry.color));
      });
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      mesh.computeBoundingSphere();
      return mesh;
    };
    const shrubs = make(
      new THREE.IcosahedronGeometry(1, 1),
      new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 1, flatShading: true }),
      Array.from({ length: 36 }, (_, index) => {
        const side = index % 2 === 0 ? -1 : 1;
        const row = Math.floor(index / 2);
        const x = side * (3.15 + (row % 4) * .48 + Math.sin(row * .63) * .14);
        const z = -1.35 + (row % 9) * .52;
        const height = .24 + (row % 4) * .085;
        const width = .24 + (row % 3) * .075;
        return {
          x, z, height, width, rotation: row * .71,
          color: ["#405b3c", "#536b43", "#65794c", "#748253"][row % 4]
        };
      })
    );
    const basalt = make(
      new THREE.DodecahedronGeometry(1, 0),
      new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 1, flatShading: true }),
      Array.from({ length: 18 }, (_, index) => {
        const side = index % 2 === 0 ? -1 : 1;
        const row = Math.floor(index / 2);
        const x = side * (3.05 + (row % 3) * .58);
        const z = -.8 + row * .34;
        const height = .26 + (row % 3) * .13;
        const width = .42 + (row % 4) * .12;
        return {
          x, z, height, width, rotation: row * .47,
          color: ["#625b4d", "#756b58", "#897b63", "#514d42"][row % 4]
        };
      })
    );
    return { shrubs, basalt };
  }, [baseY]);

  useEffect(() => () => {
    Object.values(batches).forEach((mesh) => {
      mesh.geometry.dispose();
      const material = mesh.material;
      if (Array.isArray(material)) material.forEach((item) => item.dispose());
      else material.dispose();
    });
  }, [batches]);

  return <group>
    <primitive object={batches.basalt} castShadow receiveShadow />
    <primitive object={batches.shrubs} castShadow receiveShadow />
  </group>;
}

function FinalHorizonObservatoryDetails() {
  return <group>
    {/* Contemporary observatory instruments and wayfinding, not historic Raigad fabric. */}
    <group position={[-2.48, .28, .15]} rotation={[0, .28, 0]}>
      <mesh position={[0, .9, 0]} castShadow receiveShadow><cylinderGeometry args={[.16, .22, 1.8, 10]} /><meshStandardMaterial color="#665b49" roughness={.96} /></mesh>
      <mesh position={[0, 1.82, 0]} castShadow><cylinderGeometry args={[.25, .18, .18, 12]} /><meshStandardMaterial color="#a18b6b" roughness={.82} /></mesh>
      <group position={[0, 1.92, -.08]} rotation={[-.24, 0, -.12]}>
        <mesh castShadow><cylinderGeometry args={[.105, .14, 1.28, 12]} /><meshStandardMaterial color="#8d7049" metalness={.56} roughness={.4} /></mesh>
        {[-.66,.66].map((z)=><mesh key={z} position={[0,0,z]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[z<0?.14:.19,.025,8,20]}/><meshStandardMaterial color="#9fc5d3" metalness={.7} roughness={.32}/></mesh>)}
        <mesh position={[0,0,-.69]} rotation={[Math.PI/2,0,0]}><circleGeometry args={[.105,20]}/><meshStandardMaterial color="#314b43" emissive="#426b5b" emissiveIntensity={.18}/></mesh>
      </group>
      {[-.24,.24].map(x=><mesh key={x} position={[x,.16,0]} rotation={[0,0,x*1.8]} castShadow><boxGeometry args={[.1,.42,.1]}/><meshStandardMaterial color="#75634c" roughness={.95}/></mesh>)}
      <mesh position={[0,.035,0]} receiveShadow><cylinderGeometry args={[.52,.58,.12,12]}/><meshStandardMaterial color="#514b3e" roughness={1}/></mesh>
    </group>
    {[-1,1].map(side=><group key={side} position={[side*2.62,.28,.48]} rotation={[0,side*-.16,0]}>
      <mesh position={[0,.56,0]} castShadow receiveShadow><boxGeometry args={[.72,1.12,.22]}/><meshStandardMaterial color="#655b49" roughness={1} flatShading/></mesh>
      <mesh position={[0,1.15,0]} castShadow><boxGeometry args={[.84,.1,.3]}/><meshStandardMaterial color="#9b8667" roughness={.95}/></mesh>
      <mesh position={[0,.56,.116]}><boxGeometry args={[.48,.012,.012]}/><meshStandardMaterial color="#c7a15b" metalness={.42} roughness={.55}/></mesh>
      <Text position={[0,.82,.13]} fontSize={.085} color="#e9ddc7" anchorX="center" outlineWidth={.004} outlineColor="#263747">{side<0?"LEARN":"BUILD"}</Text>
      <Text position={[0,.56,.13]} fontSize={.055} color="#9fc5d3" anchorX="center" outlineWidth={.003} outlineColor="#263747">{side<0?"STAY CURIOUS":"MAKE IT USEFUL"}</Text>
      <Text position={[0,.32,.13]} fontSize={.055} color="#e9ddc7" anchorX="center" outlineWidth={.003} outlineColor="#263747">{side<0?"01":"02"}</Text>
    </group>)}
    <group position={[0,.37,1.92]} rotation={[-Math.PI/2,0,0]}>
      <mesh><ringGeometry args={[.34,.43,32]}/><meshStandardMaterial color="#b18d60" metalness={.55} roughness={.45} side={THREE.DoubleSide}/></mesh>
      <mesh position={[0,0,.008]}><circleGeometry args={[.31,32]}/><meshStandardMaterial color="#514b3e" roughness={1} side={THREE.DoubleSide}/></mesh>
      {Array.from({length:8},(_,i)=>{const a=i*Math.PI/4;return <mesh key={i} position={[Math.sin(a)*.23,Math.cos(a)*.23,.018]} rotation={[0,0,-a]}><boxGeometry args={[.018,.11,.012]}/><meshStandardMaterial color="#9fc5d3" metalness={.48} roughness={.48}/></mesh>;})}
      <mesh position={[0,0,.025]}><coneGeometry args={[.07,.2,4]}/><meshStandardMaterial color="#c48d68"/></mesh>
    </group>
  </group>;
}

function FinalHorizonGateway() {
  const halo = useRef<THREE.Mesh>(null);
  const lightBand = useRef<THREE.Mesh>(null);
  useFrame((state, delta) => {
    const time = state.clock.elapsedTime;
    if (halo.current) {
      halo.current.rotation.z = Math.sin(time * .16) * .035;
      const pulse = 1 + Math.sin(time * .8) * .018;
      halo.current.scale.setScalar(pulse);
    }
    if (lightBand.current) {
      const material = lightBand.current.material as THREE.MeshStandardMaterial;
      material.opacity = .16 + (Math.sin(time * .65) + 1) * .045;
    }
  });
  return <group position={[0, .34, -2.48]}>
    {/* Contemporary destination architecture: deliberately not presented as a Raigad monument. */}
    <mesh position={[0, 1.52, -.14]}>
      <planeGeometry args={[2.72, 3.04]} />
      <meshStandardMaterial color="#263747" emissive="#315443" emissiveIntensity={.24} transparent opacity={.38} side={THREE.DoubleSide} depthWrite={false} />
    </mesh>
    <mesh ref={halo} position={[0, 1.78, -.22]}>
      <torusGeometry args={[1.12, .045, 8, 56]} />
      <meshStandardMaterial color="#9fc5d3" emissive="#c78a42" emissiveIntensity={.72} metalness={.35} roughness={.38} />
    </mesh>
    <mesh ref={lightBand} position={[0, 1.78, -.25]}>
      <planeGeometry args={[1.9, 2.55]} />
      <meshBasicMaterial color="#9fc5d3" transparent opacity={.2} depthWrite={false} side={THREE.DoubleSide} />
    </mesh>
    {[-1, 1].map((side) => <group key={side} position={[side * 1.48, 0, 0]}>
      <mesh position={[0, 1.55, 0]} castShadow receiveShadow>
        <boxGeometry args={[.32, 3.1, .42]} />
        <meshStandardMaterial color="#756a55" roughness={.96} flatShading />
      </mesh>
      <mesh position={[0, 3.13, .015]} castShadow>
        <boxGeometry args={[.48, .13, .56]} />
        <meshStandardMaterial color="#b18d60" roughness={.9} />
      </mesh>
      <mesh position={[0, .24, .235]}>
        <boxGeometry args={[.13, .035, .018]} />
        <meshStandardMaterial color="#9fc5d3" metalness={.5} roughness={.45} />
      </mesh>
    </group>)}
    <mesh position={[0, 3.1, 0]} castShadow receiveShadow>
      <torusGeometry args={[1.48, .16, 10, 48, Math.PI]} />
      <meshStandardMaterial color="#8d795d" roughness={.94} flatShading />
    </mesh>
    <mesh position={[0, 3.1, -.04]}>
      <torusGeometry args={[1.26, .035, 8, 48, Math.PI]} />
      <meshStandardMaterial color="#c7a15b" metalness={.52} roughness={.42} emissive="#9c6d36" emissiveIntensity={.28} />
    </mesh>
    <mesh position={[0, .12, .04]} receiveShadow>
      <boxGeometry args={[3.65, .24, .78]} />
      <meshStandardMaterial color="#625a4b" roughness={1} flatShading />
    </mesh>
    <Text position={[0, 2.08, .035]} fontSize={.235} color="#f4f0e8" anchorX="center" outlineWidth={.012} outlineColor="#263747">THE NEXT HORIZON</Text>
    <Text position={[0, 1.72, .04]} fontSize={.105} color="#e9ddc7" anchorX="center" outlineWidth={.006} outlineColor="#263747">ROOTED IN HERITAGE · BUILT FOR THE FUTURE</Text>
    <Text position={[0, .52, .27]} fontSize={.1} color="#9fc5d3" anchorX="center" outlineWidth={.005} outlineColor="#263747">A CONTEMPORARY PORTFOLIO WAYFINDER</Text>
    {/* Concentric portal reveals, brass joints and threshold inlay add depth without new lights. */}
    {[1.02,.88].map((radius,index)=><mesh key={radius} position={[0,1.78,-.16+index*.012]}><torusGeometry args={[radius,index===0?.018:.009,6,56]}/><meshStandardMaterial color={index===0?"#b18d60":"#e3c18a"} metalness={.62} roughness={.4}/></mesh>)}
    {Array.from({length:12},(_,i)=>{const a=i/12*Math.PI*2;return <mesh key={i} position={[Math.sin(a)*1.12,1.78+Math.cos(a)*1.12,.018]}><sphereGeometry args={[.035,8,6]}/><meshStandardMaterial color="#9fc5d3" metalness={.72} roughness={.32}/></mesh>;})}
    {[-1,1].map(side=><group key={side} position={[side*1.48,.38,.224]}>{Array.from({length:5},(_,i)=><mesh key={i} position={[0,.34+i*.48,0]}><boxGeometry args={[.38,.018,.012]}/><meshStandardMaterial color="#b18d60" metalness={.36} roughness={.56}/></mesh>)}</group>)}
    <mesh position={[0,.255,.49]} rotation={[-Math.PI/2,0,0]} receiveShadow><ringGeometry args={[.34,.48,32]}/><meshStandardMaterial color="#c7a15b" metalness={.55} roughness={.5} side={THREE.DoubleSide}/></mesh>

  </group>;
}

function JourneyWindGrass() {
  const entries = useMemo(() => Array.from({ length: 96 }, (_, index) => {
    const side = index % 2 === 0 ? -1 : 1;
    const row = Math.floor(index / 2);
    const x = side * (4.65 + (row % 5) * .58 + Math.sin(row * .83) * .2);
    const z = 12.8 + row * .78;
    return {
      x,
      z,
      height: .34 + (row % 4) * .075,
      width: .72 + (row % 3) * .12,
      phase: row * .47 + (side > 0 ? 1.2 : 0)
    };
  }), []);

  const mesh = useMemo(() => {
    const geometry = new THREE.ConeGeometry(.065, 1, 4);
    geometry.translate(0, .5, 0);
    const material = new THREE.MeshStandardMaterial({
      color: "#ffffff",
      roughness: 1,
      vertexColors: true,
      flatShading: true
    });
    const instanced = new THREE.InstancedMesh(geometry, material, entries.length);
    instanced.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    instanced.frustumCulled = false;
    entries.forEach((entry, index) => instanced.setColorAt(index, new THREE.Color(["#66794a", "#788452", "#536d43", "#8a8b55"][index % 4])));
    if (instanced.instanceColor) instanced.instanceColor.needsUpdate = true;
    return instanced;
  }, [entries]);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame(({ clock }) => {
    const time = clock.elapsedTime;
    entries.forEach((entry, index) => {
      const gust = Math.sin(time * 1.12 + entry.phase) * .13 + Math.sin(time * .47 + entry.phase * 1.7) * .055;
      dummy.position.set(entry.x, terrainHeight(entry.x, entry.z) + .012, entry.z);
      dummy.rotation.set(gust * .24, entry.phase * .13, gust * entry.width);
      dummy.scale.set(entry.width, entry.height, entry.width);
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  });

  useEffect(() => () => {
    mesh.geometry.dispose();
    const material = mesh.material;
    if (Array.isArray(material)) material.forEach((item) => item.dispose());
    else material.dispose();
  }, [mesh]);

  return <primitive object={mesh} />;
}

function JourneyEcology() {
  const batches = useMemo(() => {
    const build = (
      geometry: THREE.BufferGeometry,
      material: THREE.Material,
      entries: { x: number; z: number; y?: number; scale: [number, number, number]; rotation?: [number, number, number]; color: string }[]
    ) => {
      const mesh = new THREE.InstancedMesh(geometry, material, entries.length);
      const dummy = new THREE.Object3D();
      entries.forEach((entry, index) => {
        const ground = terrainHeight(entry.x, entry.z);
        dummy.position.set(entry.x, ground + (entry.y ?? 0), entry.z);
        dummy.rotation.set(...(entry.rotation ?? [0, index * .37, 0]));
        dummy.scale.set(...entry.scale);
        dummy.updateMatrix();
        mesh.setMatrixAt(index, dummy.matrix);
        mesh.setColorAt(index, new THREE.Color(entry.color));
      });
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      mesh.computeBoundingSphere();
      return mesh;
    };

    const rocks = build(
      new THREE.DodecahedronGeometry(1, 0),
      new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 1, flatShading: true }),
      JOURNEY_ROCKS.map((rock, index) => ({
        x: rock.x, z: rock.z, y: rock.scale[1] * .38,
        scale: [...rock.scale] as [number, number, number],
        rotation: [index * .13, index * .71, index * .09] as [number, number, number],
        color: ["#756b58", "#8a7b63", "#665d4d", "#92836a"][index % 4]
      }))
    );

    const shrubs = build(
      new THREE.IcosahedronGeometry(1, 1),
      new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 1, flatShading: true }),
      Array.from({ length: 44 }, (_, index) => {
        const side = index % 2 === 0 ? -1 : 1;
        const row = Math.floor(index / 2);
        const x = side * (5.1 + (row % 4) * .68 + Math.sin(row * .73) * .22);
        const z = 12.5 + row * .82;
        const height = .22 + (row % 4) * .065;
        const width = .22 + (row % 3) * .07;
        return {
          x, z, y: height * .82,
          scale: [width, height, width * (row % 2 ? .82 : 1.18)] as [number, number, number],
          rotation: [0, row * .61, 0] as [number, number, number],
          color: ["#536b43", "#65794c", "#748253", "#465d3c"][row % 4]
        };
      })
    );

    const trunks = build(
      new THREE.CylinderGeometry(.09, .16, 1, 7),
      new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 1 }),
      JOURNEY_TREES.map((tree, index) => ({
        x: tree.x, z: tree.z, y: tree.height * .5,
        scale: [1, tree.height, 1] as [number, number, number],
        color: index % 2 ? "#594633" : "#6a5138"
      }))
    );

    const canopies = build(
      new THREE.DodecahedronGeometry(1, 1),
      new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 1, flatShading: true }),
      JOURNEY_TREES.flatMap((tree, index) => [-1, 1].map((side) => ({
        x: tree.x + side * .28,
        z: tree.z + (side * .12),
        y: tree.height + .28,
        scale: [.62 + (index % 2) * .1, .58 + (side > 0 ? .08 : 0), .62] as [number, number, number],
        rotation: [0, index * .8 + side * .4, 0] as [number, number, number],
        color: ["#4d6740", "#61784a", "#718052"][((index + (side > 0 ? 1 : 0)) % 3)]
      })))
    );

    return { rocks, shrubs, trunks, canopies };
  }, []);

  useEffect(() => () => {
    Object.values(batches).forEach((mesh) => {
      mesh.geometry.dispose();
      const material = mesh.material;
      if (Array.isArray(material)) material.forEach((item) => item.dispose());
      else material.dispose();
    });
  }, [batches]);

  const soilPatches = Array.from({ length: 16 }, (_, index) => {
    const side = index % 2 === 0 ? -1 : 1;
    const row = Math.floor(index / 2);
    const x = side * (3.3 + (row % 3) * .72);
    const z = 13.2 + row * 2.2;
    return { x, z, width: .75 + (row % 3) * .18, depth: .42 + (row % 2) * .16, rotation: row * .19 };
  });

  return <>
    <JourneyWindGrass />
    <primitive object={batches.rocks} castShadow receiveShadow />
    <primitive object={batches.shrubs} castShadow receiveShadow />
    <primitive object={batches.trunks} castShadow receiveShadow />
    <primitive object={batches.canopies} castShadow receiveShadow />
    {/* Thin earth-colour patches soften the edges between exposed rock and the trail. */}
    {soilPatches.map((patch, index) => <mesh key={index} position={[patch.x, terrainHeight(patch.x, patch.z) + .012, patch.z]} rotation={[-Math.PI / 2, 0, patch.rotation]} scale={[patch.width, patch.depth, 1]} receiveShadow>
      <circleGeometry args={[1, 12]} />
      <meshBasicMaterial color={index % 3 === 0 ? "#746044" : "#67583f"} transparent opacity={.34} depthWrite={false} />
    </mesh>)}
  </>;
}

function SahyadriJourneyTrail() {
  const stones = Array.from({ length: 58 }, (_, index) => {
    const z = 9 + index * .72;
    const x = Math.sin(index * .19) * 1.12;
    return { x, z, width: .72 + (index % 3) * .08, depth: .42 + (index % 2) * .07, rotation: Math.sin(index * .31) * .12 };
  });
  const branch = Array.from({ length: 9 }, (_, index) => ({
    x: -1.25 - index * .43,
    z: 43.2 + index * .76,
    width: .7 + (index % 2) * .08,
    depth: .43 + (index % 3) * .04,
    rotation: -.22 + Math.sin(index * .4) * .08
  }));
  return <group>
    <JourneyEcology />
    {stones.map((stone, index) => <mesh key={index} position={[stone.x, terrainHeight(stone.x, stone.z) + .045, stone.z]} rotation={[-Math.PI / 2, 0, stone.rotation]} receiveShadow>
      <boxGeometry args={[stone.width, stone.depth, .09]} />
      <meshStandardMaterial color={["#81745e", "#96866b", "#6e6654", "#a18d70"][index % 4]} roughness={1} />
    </mesh>)}
    {branch.map((stone, index) => <mesh key={"branch-" + index} position={[stone.x, terrainHeight(stone.x, stone.z) + .048, stone.z]} rotation={[-Math.PI / 2, 0, stone.rotation]} receiveShadow>
      <boxGeometry args={[stone.width, stone.depth, .085]} />
      <meshStandardMaterial color={["#81745e", "#96866b", "#6e6654"][index % 3]} roughness={1} />
    </mesh>)}
    {JOURNEY_MARKERS.map((marker) => <JourneyMarker key={marker.id} position={[marker.x, terrainHeight(marker.x, marker.z), marker.z]} title={marker.title} subtitle={marker.subtitle} accent={marker.accent} />)}
    <FinalHorizonViewpoint />
    {/* Small basalt cairns sit beside the route as quiet wayfinding cues. */}
    {[-1, 1].flatMap((side) => [19, 31, 42].map((z, index) => {
      const x = side * (3.15 + (index % 2) * .25);
      return <group key={side + ":" + z} position={[x, terrainHeight(x, z), z]}>
        {[0, 1, 2].map((level) => <mesh key={level} position={[0, .14 + level * .22, 0]} rotation={[0, level * .38, 0]} castShadow receiveShadow>
          <dodecahedronGeometry args={[.24 - level * .035, 0]} />
          <meshStandardMaterial color={level === 1 ? "#8c8068" : "#716854"} roughness={1} flatShading />
        </mesh>)}
      </group>;
    }))}
  </group>;
}

function MountedExplorer({ visible }: { visible: boolean }) {
  const mount = useRef<THREE.Group>(null);
  const shoulderCape = useRef<THREE.Mesh>(null);
  const sashTail = useRef<THREE.Mesh>(null);
  useFrame(({ clock }, delta) => {
    if (!mount.current || !visible) return;
    const t = clock.elapsedTime;
    mount.current.position.y = Math.sin(t * 4.2) * .012;
    mount.current.rotation.z = Math.sin(t * 2.1) * .008;
    if (shoulderCape.current) shoulderCape.current.rotation.x = .12 + Math.sin(t * 3.1) * .045;
    if (sashTail.current) sashTail.current.rotation.z = Math.sin(t * 3.8) * .08;
  });
  return <group ref={mount} visible={visible} position={[0, 0, .02]} scale={.82}>
    {/* Layered Deccan riding coat and seated silhouette */}
    <mesh position={[0, 1.54, .015]} castShadow><capsuleGeometry args={[.19, .22, 7, 12]} /><meshStandardMaterial color="#244436" roughness={.88} /></mesh>
    <mesh position={[0, 1.9, -.035]} rotation={[.12, 0, 0]} castShadow><capsuleGeometry args={[.205, .37, 8, 14]} /><meshStandardMaterial color="#1c3b30" roughness={.9} /></mesh>
    <mesh position={[0, 1.96, -.224]}><boxGeometry args={[.19, .12, .025]} /><meshStandardMaterial color="#9a7046" roughness={.78} /></mesh>
    <mesh position={[0, 1.99, -.235]}><boxGeometry args={[.025, .2, .012]} /><meshStandardMaterial color="#d0ad70" metalness={.25} roughness={.58} /></mesh>
    <mesh position={[0, 2.22, -.04]} castShadow><sphereGeometry args={[.145, 18, 14]} /><meshStandardMaterial color="#9b6e50" roughness={.9} /></mesh>
    {/* Pheta / turban: layered wrapped bands and a small front fold */}
    <mesh position={[0, 2.34, -.035]} rotation={[.04, 0, 0]} castShadow><sphereGeometry args={[.17, 16, 10]} /><meshStandardMaterial color="#a54c2f" roughness={.86} /></mesh>
    <mesh position={[0, 2.31, -.18]} rotation={[.08, 0, 0]}><boxGeometry args={[.22, .055, .07]} /><meshStandardMaterial color="#bd6740" roughness={.82} /></mesh>
    <mesh position={[.11, 2.38, -.02]} rotation={[0, 0, -.5]}><boxGeometry args={[.06, .18, .055]} /><meshStandardMaterial color="#8e3e2b" roughness={.86} /></mesh>
    {/* Seated legs and dark riding boots */}
    {[-1, 1].map((side) => <group key={side}>
      <mesh position={[side * .19, 1.38, .08]} rotation={[0, 0, side * -.46]} castShadow><capsuleGeometry args={[.085, .35, 6, 10]} /><meshStandardMaterial color="#3b3028" roughness={.94} /></mesh>
      <mesh position={[side * .32, 1.13, -.12]} rotation={[.18, 0, side * -.12]} castShadow><capsuleGeometry args={[.065, .28, 6, 10]} /><meshStandardMaterial color="#241e1a" roughness={.9} /></mesh>
      <mesh position={[side * .32, 1.02, -.22]} castShadow><boxGeometry args={[.12, .08, .25]} /><meshStandardMaterial color="#211b18" roughness={.9} /></mesh>
      <mesh position={[side * .22, 1.96, -.18]} rotation={[.38, 0, side * -.2]} castShadow><capsuleGeometry args={[.065, .24, 6, 10]} /><meshStandardMaterial color="#244436" roughness={.9} /></mesh>
      <mesh position={[side * .15, 1.81, -.37]} rotation={[.5, 0, side * -.08]} castShadow><capsuleGeometry args={[.045, .2, 6, 10]} /><meshStandardMaterial color="#9b6e50" roughness={.9} /></mesh>
      <mesh position={[side * .14, 1.72, -.46]}><sphereGeometry args={[.055, 10, 8]} /><meshStandardMaterial color="#80563e" roughness={.9} /></mesh>
    </group>)}
    {/* Leather saddle, blanket, brass stirrups and reins */}
    <group position={[0, 0, .12]}>
      <mesh position={[0, 1.28, 0]} castShadow><boxGeometry args={[.56, .12, .62]} /><meshStandardMaterial color="#5a3022" roughness={.82} /></mesh>
      <mesh position={[0, 1.2, -.01]}><boxGeometry args={[.68, .07, .74]} /><meshStandardMaterial color="#8a3f2d" roughness={.92} /></mesh>
      <mesh position={[0, 1.24, -.02]}><boxGeometry args={[.7, .025, .76]} /><meshStandardMaterial color="#c29a61" roughness={.72} /></mesh>
      {[-1, 1].map((side) => <group key={side}>
        <mesh position={[side * .35, .98, .04]} rotation={[0, 0, side * -.12]}><boxGeometry args={[.035, .42, .045]} /><meshStandardMaterial color="#3a261e" roughness={.8} /></mesh>
        <mesh position={[side * .37, .77, .02]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[.105, .018, 6, 16]} /><meshStandardMaterial color="#bd955c" metalness={.62} roughness={.35} /></mesh>
      </group>)}
    </group>
    {/* Hand-fitted leather bridle, brass cheek rings and reins */}
    <group position={[0, 0, 0]}>
      {[-1, 1].map((side) => <group key={"bridle-" + side}>
        <mesh position={[side * .19, 1.58, -.72]} rotation={[.16, 0, side * -.12]} castShadow><boxGeometry args={[.035, .42, .045]} /><meshStandardMaterial color="#38231a" roughness={.78} /></mesh>
        <mesh position={[side * .17, 1.39, -.91]} rotation={[.18, 0, side * -.08]} castShadow><boxGeometry args={[.035, .045, .28]} /><meshStandardMaterial color="#493023" roughness={.8} /></mesh>
        <mesh position={[side * .2, 1.61, -.78]}><sphereGeometry args={[.032, 10, 8]} /><meshStandardMaterial color="#c29a61" metalness={.68} roughness={.34} /></mesh>
      </group>)}
      <mesh position={[0, 1.82, -.76]}><boxGeometry args={[.39, .045, .04]} /><meshStandardMaterial color="#4b3022" roughness={.8} /></mesh>
      <mesh position={[0, 1.4, -.99]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[.13, .014, 6, 18]} /><meshStandardMaterial color="#c29a61" metalness={.68} roughness={.34} /></mesh>
      <mesh position={[-.09, 1.73, -.57]} rotation={[.16, 0, -.12]}><cylinderGeometry args={[.012, .012, .66, 6]} /><meshStandardMaterial color="#3c261b" roughness={.78} /></mesh>
      <mesh position={[.09, 1.73, -.57]} rotation={[.16, 0, .12]}><cylinderGeometry args={[.012, .012, .66, 6]} /><meshStandardMaterial color="#3c261b" roughness={.78} /></mesh>
    </group>
    {/* Layered riding sash, fitted waist belt and embroidered shoulder mantle */}
    <mesh position={[0,1.73,-.245]} rotation={[0,0,-.42]} castShadow><boxGeometry args={[.105,.72,.045]}/><meshStandardMaterial color="#b47742" roughness={.82}/></mesh>
    <mesh position={[0,1.47,-.12]} castShadow><boxGeometry args={[.43,.09,.33]}/><meshStandardMaterial color="#3a2920" roughness={.9}/></mesh>
    <mesh position={[0,1.47,-.302]}><boxGeometry args={[.13,.12,.025]}/><meshStandardMaterial color="#c6a06a" metalness={.58} roughness={.38}/></mesh>
    <mesh position={[0,1.47,-.32]}><circleGeometry args={[.035,12]}/><meshStandardMaterial color="#5c3824" roughness={.8}/></mesh>
    <mesh position={[0,1.93,.13]} rotation={[.18,0,0]} ref={shoulderCape} castShadow><boxGeometry args={[.53,.55,.055]}/><meshStandardMaterial color="#17392f" roughness={.94} side={THREE.DoubleSide}/></mesh>
    <mesh position={[0,1.71,.28]} rotation={[.18,0,0]} ref={sashTail} castShadow><boxGeometry args={[.2,.42,.045]}/><meshStandardMaterial color="#a44f32" roughness={.9}/></mesh>
    {[-1,1].map(side=><group key={"rider-shoulder-"+side}>
      <mesh position={[side*.2,2.02,-.015]} rotation={[0,0,side*.22]} castShadow><sphereGeometry args={[.105,12,10]}/><meshStandardMaterial color="#8d704c" metalness={.24} roughness={.62}/></mesh>
      <mesh position={[side*.2,2.02,-.085]}><torusGeometry args={[.072,.012,5,14]}/><meshStandardMaterial color="#c4a06a" metalness={.62} roughness={.36}/></mesh>
      <mesh position={[side*.058,2.24,-.163]}><sphereGeometry args={[.018,8,6]}/><meshStandardMaterial color="#211b17" roughness={.9}/></mesh>
    </group>)}
    {/* Wrapped turban bands, facial moustache and a small forehead ornament */}
    <mesh position={[0,2.37,-.035]} rotation={[.04,0,0]}><torusGeometry args={[.145,.027,6,18]}/><meshStandardMaterial color="#d18a55" roughness={.82}/></mesh>
    <mesh position={[0,2.39,-.16]}><boxGeometry args={[.075,.045,.025]}/><meshStandardMaterial color="#d0ad70" metalness={.45} roughness={.5}/></mesh>
    {[-1,1].map(side=><mesh key={"moustache-"+side} position={[side*.043,2.17,-.17]} rotation={[0,0,side*.2]}><capsuleGeometry args={[.018,.07,4,7]}/><meshStandardMaterial color="#30221c" roughness={1}/></mesh>)}
    <mesh position={[0,2.12,-.178]}><sphereGeometry args={[.018,8,6]}/><meshStandardMaterial color="#704a35" roughness={.95}/></mesh>
    {/* Saddle tooling, stitched blanket piping and side saddlebags */}
    <mesh position={[0,1.245,-.02]}><boxGeometry args={[.73,.018,.79]}/><meshStandardMaterial color="#d5b77d" roughness={.78}/></mesh>
    {[-1,1].map(side=><group key={"saddle-detail-"+side}>
      <mesh position={[side*.365,1.24,-.02]}><boxGeometry args={[.022,.045,.76]}/><meshStandardMaterial color="#d2b47c" roughness={.8}/></mesh>
      <mesh position={[side*.39,1.16,.2]} castShadow><boxGeometry args={[.19,.25,.22]}/><meshStandardMaterial color="#633a28" roughness={.9}/></mesh>
      <mesh position={[side*.39,1.03,.2]}><boxGeometry args={[.2,.025,.23]}/><meshStandardMaterial color="#b58b58" metalness={.45} roughness={.48}/></mesh>
      <mesh position={[side*.24,1.31,-.31]}><torusGeometry args={[.065,.012,5,16]}/><meshStandardMaterial color="#c8a16a" metalness={.6} roughness={.38}/></mesh>
    </group>)}
    {/* Bridle browband and noseband with brass rosettes */}
    <mesh position={[0,1.98,-.79]}><boxGeometry args={[.39,.055,.045]}/><meshStandardMaterial color="#3a2419" roughness={.8}/></mesh>
    <mesh position={[0,1.98,-.82]}><boxGeometry args={[.31,.018,.012]}/><meshStandardMaterial color="#c6a064" metalness={.62} roughness={.36}/></mesh>
    <mesh position={[0,1.57,-.98]}><boxGeometry args={[.29,.045,.045]}/><meshStandardMaterial color="#4b3022" roughness={.82}/></mesh>
    {[-1,1].map(side=><mesh key={"bridle-rosette-"+side} position={[side*.2,1.73,-.8]}><torusGeometry args={[.052,.012,5,14]}/><meshStandardMaterial color="#c6a064" metalness={.65} roughness={.34}/></mesh>)}
    {/* Scabbard at the rider's left hip */}
    <mesh position={[-.27, 1.57, .13]} rotation={[.18, 0, -.18]} castShadow><cylinderGeometry args={[.035, .045, .7, 8]} /><meshStandardMaterial color="#3b2119" roughness={.72} /></mesh>
    <mesh position={[-.28, 1.94, .13]} rotation={[0, 0, -.18]}><boxGeometry args={[.12, .07, .07]} /><meshStandardMaterial color="#b9935a" metalness={.62} roughness={.34} /></mesh>
  </group>;
}

function Horse({ controls, onNear, onZone, onCollect, autoTarget, onArrive, onCancelAuto, root }: { controls: Controls; onNear: (slug: string | null) => void; onZone: (zone: SoundZone) => void; onCollect: (id: string) => void; autoTarget: NavigationTarget | null; onArrive: (id: string) => void; onCancelAuto: () => void; root: React.RefObject<THREE.Group | null> }) {
  const legs = useRef<THREE.Group[]>([]);
  const knees = useRef<THREE.Group[]>([]);
  const head = useRef<THREE.Group>(null);
  const ears = useRef<Array<THREE.Group | null>>([]);
  const tail = useRef<THREE.Group>(null);
  const riderRoot = useRef<THREE.Group>(null);
  const riderTorso = useRef<THREE.Mesh>(null);
  const riderHead = useRef<THREE.Mesh>(null);
  const riderThighs = useRef<Array<THREE.Mesh | null>>([]);
  const riderForearms = useRef<Array<THREE.Mesh | null>>([]);
  const barrel = useRef<THREE.Group>(null);
  const speed = useRef(0);
  const autoPath = useRef<{ id: string; points: Array<{ x: number; z: number }>; index: number } | null>(null);
  const autoArrivedId = useRef<string | null>(null);
  const verticalVelocity = useRef(-1.2);
  const grounded = useRef(false);
  const jumpHeld = useRef(false);
  const stuckDuration = useRef(0);
  const heading = useRef(0);
  const lastSafe = useRef({ x: 0, z: 2, heading: 0 });
  const physicsBody = useRef<RapierRigidBody>(null);
  const physicsCollider = useRef<RapierCollider>(null);
  const { world } = useRapier();
  const characterController = useRef<ReturnType<typeof world.createCharacterController> | null>(null);
  const [near, setNear] = useState<string | null>(null);
  const soundZone = useRef<SoundZone>("forest");
  const [horseAnimation, setHorseAnimation] = useState("Idle");
  const [horseModelLoaded, setHorseModelLoaded] = useState(false);
  const markHorseModelLoaded = useCallback(() => setHorseModelLoaded(true), []);
  
  useEffect(() => {
    const controller = world.createCharacterController(.04);
    controller.setApplyImpulsesToDynamicBodies(false);
    controller.setMaxSlopeClimbAngle(THREE.MathUtils.degToRad(42));
    controller.setMinSlopeSlideAngle(THREE.MathUtils.degToRad(50));
    controller.enableSnapToGround(.32);
    controller.enableAutostep(.22, .18, false);
    characterController.current = controller;
    return () => {
      world.removeCharacterController(controller);
      characterController.current = null;
    };
  }, [world]);

  useEffect(() => {
    const reset = (event?: Event) => {
      if (!root.current) return;
      const detail = (event as CustomEvent<{ x?: number; z?: number; heading?: number }> | undefined)?.detail;
      const x = Number.isFinite(detail?.x) ? THREE.MathUtils.clamp(detail!.x!, -137, 137) : lastSafe.current.x;
      const z = Number.isFinite(detail?.z) ? THREE.MathUtils.clamp(detail!.z!, -137, 137) : lastSafe.current.z;
      const safeHeading = Number.isFinite(detail?.heading) ? detail!.heading! : lastSafe.current.heading;
      const y = terrainHeight(x, z) + .18;
      root.current.position.set(x, y, z);
      root.current.rotation.set(0, 0, 0);
      physicsBody.current?.setTranslation({ x, y, z }, true);
      heading.current = safeHeading;
      speed.current = 0;
      verticalVelocity.current = -1.2;
      grounded.current = false;
    };
    window.addEventListener("horse-reset", reset);
    window.addEventListener("horse-teleport", reset as EventListener);
    return () => {
      window.removeEventListener("horse-reset", reset);
      window.removeEventListener("horse-teleport", reset as EventListener);
    };
  }, [root]);
  const gaitPhase = useRef(0);
  useFrame((state, delta) => {
    if (!root.current) return;
    const dt = Math.min(delta, .033);
    const manualInput = controls.forward || controls.back || controls.left || controls.right || controls.gallop || controls.stop || controls.jump || Math.abs(controls.moveX) > .12 || Math.abs(controls.moveY) > .12;
    if (!autoTarget) {
      autoPath.current = null;
      autoArrivedId.current = null;
    } else if (autoArrivedId.current !== autoTarget.id && autoPath.current?.id !== autoTarget.id) {
      const start = root.current.position;
      autoPath.current = { id: autoTarget.id, points: findRidingPath(start.x, start.z, autoTarget.x, autoTarget.z), index: 0 };
    }
    if (manualInput && autoPath.current) {
      autoPath.current = null;
      onCancelAuto();
    }
    let autoSteering: number | null = null;
    let autoThrottle = false;
    if (autoTarget && !manualInput && autoPath.current?.id === autoTarget.id) {
      const route = autoPath.current;
      let waypoint = route.points[Math.min(route.index, route.points.length - 1)] ?? { x: autoTarget.x, z: autoTarget.z };
      let distance = Math.hypot(waypoint.x - root.current.position.x, waypoint.z - root.current.position.z);
      while (distance < .9 && route.index < route.points.length - 1) {
        route.index += 1;
        waypoint = route.points[route.index];
        distance = Math.hypot(waypoint.x - root.current.position.x, waypoint.z - root.current.position.z);
      }
      const destination = route.points[route.points.length - 1] ?? { x: autoTarget.x, z: autoTarget.z };
      const finalDistance = Math.hypot(destination.x - root.current.position.x, destination.z - root.current.position.z);
      if (finalDistance < 1.2) {
        autoPath.current = null;
        autoArrivedId.current = autoTarget.id;
        onArrive(autoTarget.id);
      } else {
        const desiredHeading = Math.atan2(waypoint.x - root.current.position.x, -(waypoint.z - root.current.position.z));
        const headingError = Math.atan2(Math.sin(desiredHeading - heading.current), Math.cos(desiredHeading - heading.current));
        autoSteering = THREE.MathUtils.clamp(headingError * 1.6, -1, 1);
        autoThrottle = distance > .65;
      }
    }
    const jumpPressed = controls.jump && !jumpHeld.current;
    jumpHeld.current = controls.jump;
    if (jumpPressed && grounded.current) {
      verticalVelocity.current = 6.4;
      grounded.current = false;
    }
    const probeX = Math.sin(heading.current);
    const probeZ = -Math.cos(heading.current);
    const gradeAhead = (terrainHeight(root.current.position.x + probeX * 1.25, root.current.position.z + probeZ * 1.25) - terrainHeight(root.current.position.x, root.current.position.z)) / 1.25;
    const slopeSpeedFactor = THREE.MathUtils.clamp(1 - Math.max(0, gradeAhead) * 1.35 - Math.max(0, -gradeAhead) * .3, .58, 1);
    const analogThrottle = THREE.MathUtils.clamp(controls.moveY, -1, 1);
    const throttle = autoSteering !== null ? (autoThrottle ? 1 : 0) : Math.abs(analogThrottle) > .08 ? analogThrottle : controls.forward ? 1 : controls.back ? -.45 : 0;
    const desiredSpeed = controls.stop ? 0 : throttle > 0 ? throttle * (autoSteering !== null ? 3.8 : controls.gallop ? 6.2 : 2.8) * slopeSpeedFactor : throttle < 0 ? throttle * 2.5 * slopeSpeedFactor : 0;
    const acceleration = controls.stop ? 8 : desiredSpeed === 0 ? 4.8 : controls.gallop ? 1.9 : 3.2;
    speed.current = THREE.MathUtils.damp(speed.current, desiredSpeed, acceleration, dt);

    // Steering follows the horse's travel direction: reverse steering is inverted.
    const analogSteering = THREE.MathUtils.clamp(controls.moveX, -1, 1);
    const steering = autoSteering !== null ? autoSteering : Math.abs(analogSteering) > .08 ? analogSteering : Number(controls.right) - Number(controls.left);
    const travelFactor = Math.abs(speed.current) > .15 ? Math.sign(speed.current) : 1;
    const turnRate = THREE.MathUtils.lerp(.95, 1.42, THREE.MathUtils.clamp(Math.abs(speed.current) / 5, 0, 1));
    heading.current += steering * turnRate * travelFactor * dt;
    root.current.rotation.y = THREE.MathUtils.damp(root.current.rotation.y, heading.current, 11, dt);

    const previousX = root.current.position.x;
    const previousZ = root.current.position.z;
    const nextX = previousX + Math.sin(heading.current) * speed.current * dt;
    const nextZ = previousZ - Math.cos(heading.current) * speed.current * dt;
    // Rapier's kinematic character controller sweeps the horse capsule
    // through real static colliders and returns a wall-sliding translation.
    // The playable route spans the entrance, village, ridge markers and final lookout.
    // Keep the controller inside the expanded terrain rather than trapping it at the gate.
    const boundedX = THREE.MathUtils.clamp(nextX, -138, 138);
    const boundedZ = THREE.MathUtils.clamp(nextZ, -138, 138);
    const desiredX = boundedX - previousX;
    const desiredZ = boundedZ - previousZ;
    let resolvedX = boundedX;
    let resolvedZ = boundedZ;
    let collided = boundedX !== nextX || boundedZ !== nextZ;
    const controller = characterController.current;
    const body = physicsBody.current;
    const capsule = physicsCollider.current;

    if (controller && body && capsule) {
      // Apply gravity while airborne and a small downward probe while grounded.
      // Rapier snap-to-ground keeps the capsule attached over downhill changes.
      const desiredY = grounded.current ? -.06 : Math.max(-.24, verticalVelocity.current * dt);
      controller.computeColliderMovement(
        capsule,
        { x: desiredX, y: desiredY, z: desiredZ },
        undefined,
        undefined,
        (candidate) => candidate.handle !== capsule.handle
      );
      const corrected = controller.computedMovement();
      resolvedX = previousX + corrected.x;
      resolvedZ = previousZ + corrected.z;
      grounded.current = controller.computedGrounded();
      if (grounded.current) verticalVelocity.current = 0;
      else verticalVelocity.current = Math.max(-9, verticalVelocity.current - 18 * dt);
      const horizontalError = Math.hypot(corrected.x - desiredX, corrected.z - desiredZ);
      collided = collided || horizontalError > .015;
    } else {
      // Keep a deterministic fallback during physics-world initialization.
      const fallback = resolveWorldPosition(previousX, previousZ, boundedX, boundedZ);
      resolvedX = fallback.x;
      resolvedZ = fallback.z;
      collided = collided || fallback.collided;
    }

    const resolvedY = controller && body && capsule
      ? body.translation().y + controller.computedMovement().y
      : terrainHeight(resolvedX, resolvedZ) + .18;
    root.current.position.set(resolvedX, resolvedY, resolvedZ);
    body?.setNextKinematicTranslation({ x: resolvedX, y: resolvedY, z: resolvedZ });
    if (collided) {
      speed.current = 0;
    } else if (grounded.current) {
      // Recovery checkpoints must represent stable ground contact, never an airborne frame.
      lastSafe.current = { x: resolvedX, z: resolvedZ, heading: heading.current };
    }

    const travelDistance = Math.hypot(root.current.position.x - previousX, root.current.position.z - previousZ);
    const attemptedMovement = Math.hypot(desiredX, desiredZ) > .025;
    if (attemptedMovement && travelDistance < .012 && collided) {
      stuckDuration.current += dt;
      if (stuckDuration.current > 1.6) {
        const safe = lastSafe.current;
        const safeY = terrainHeight(safe.x, safe.z) + .18;
        root.current.position.set(safe.x, safeY, safe.z);
        root.current.rotation.set(0, safe.heading, 0);
        body?.setNextKinematicTranslation({ x: safe.x, y: safeY, z: safe.z });
        heading.current = safe.heading;
        speed.current = 0;
        verticalVelocity.current = 0;
        grounded.current = true;
        stuckDuration.current = 0;
      }
    } else {
      stuckDuration.current = 0;
    }
    const absoluteSpeed = Math.abs(speed.current);
    if (barrel.current) {
      // Subtle ribcage expansion remains independent of the physics capsule.
      const breath = Math.sin(state.clock.elapsedTime * (absoluteSpeed > .22 ? 3.1 : 1.65)) * .006;
      barrel.current.scale.set(.36, .34 * (1 + breath), .72);
    }
    const gaitMode = absoluteSpeed < .22 ? "idle" : absoluteSpeed < 2.15 ? "walk" : absoluteSpeed < 4.8 ? "trot" : "gallop";
    // The mounted figure absorbs the horse's gait instead of remaining rigid.
    // Keep the motion subtle so the rider stays seated and the reins remain readable.
    const gaitIntensity = THREE.MathUtils.clamp(absoluteSpeed / 7.2, 0, 1);
    const riderPhase = gaitPhase.current;
    const suspension = gaitMode === "gallop" ? Math.abs(Math.sin(riderPhase * 1.35)) : Math.abs(Math.sin(riderPhase));
    if (riderRoot.current) {
      riderRoot.current.position.y = THREE.MathUtils.damp(
        riderRoot.current.position.y,
        suspension * (gaitMode === "gallop" ? .035 : .014) * gaitIntensity,
        8, dt
      );
      riderRoot.current.rotation.z = THREE.MathUtils.damp(
        riderRoot.current.rotation.z,
        -steering * .035 * gaitIntensity,
        6, dt
      );
    }
    if (riderTorso.current) {
      riderTorso.current.rotation.x = THREE.MathUtils.damp(
        riderTorso.current.rotation.x,
        -.035 * gaitIntensity + Math.sin(riderPhase * .5) * .012 * gaitIntensity,
        6, dt
      );
      riderTorso.current.rotation.z = THREE.MathUtils.damp(
        riderTorso.current.rotation.z,
        -steering * .045 * gaitIntensity,
        6, dt
      );
    }
    if (riderHead.current) {
      riderHead.current.rotation.x = THREE.MathUtils.damp(
        riderHead.current.rotation.x,
        Math.sin(riderPhase * .5) * .012 * gaitIntensity,
        5, dt
      );
    }
    riderThighs.current.forEach((limb, index) => {
      if (!limb) return;
      limb.rotation.x = THREE.MathUtils.damp(
        limb.rotation.x,
        Math.sin(riderPhase + index * Math.PI) * .018 * gaitIntensity,
        7, dt
      );
    });
    riderForearms.current.forEach((limb, index) => {
      if (!limb) return;
      limb.rotation.x = THREE.MathUtils.damp(
        limb.rotation.x,
        .025 + Math.sin(riderPhase * .7 + index * .22) * .012 * gaitIntensity,
        6, dt
      );
    });
    const animationName = controls.stop && absoluteSpeed > .3
      ? "Stop"
      : Math.abs(steering) > .38 && absoluteSpeed > .45
        ? "Turn"
        : gaitMode === "idle" ? "Idle" : gaitMode === "walk" ? "Walk" : gaitMode === "trot" ? "Trot" : "Gallop";
    if (animationName !== horseAnimation) setHorseAnimation(animationName);
    const gaitFrequency = gaitMode === "gallop" ? 7.1 : gaitMode === "trot" ? 5.5 : 3.8;
    gaitPhase.current += travelDistance * gaitFrequency * (speed.current < 0 ? -1 : 1);
    const moving = gaitMode !== "idle";
    const stride = moving ? Math.sin(gaitPhase.current) : 0;
    const bodyBob = moving
      ? Math.abs(Math.sin(gaitPhase.current * (gaitMode === "gallop" ? 1.35 : gaitMode === "trot" ? 1.0 : .72))) * (gaitMode === "gallop" ? .095 : gaitMode === "trot" ? .052 : .022)
      : Math.sin(state.clock.elapsedTime * 2.1) * .012;

    // Sample the terrain around the mount to adapt its body pitch and bank to
    // the actual local slope rather than only following a single height value.
    const x = root.current.position.x;
    const z = root.current.position.z;
    const nextZone = getSoundZone(x, z);
    if (nextZone !== soundZone.current) {
      soundZone.current = nextZone;
      onZone(nextZone);
    }
    const yaw = heading.current;
    const forwardX = Math.sin(yaw);
    const forwardZ = -Math.cos(yaw);
    const sideX = Math.cos(yaw);
    const sideZ = Math.sin(yaw);
    const sampleDistance = .72;
    const frontHeight = terrainHeight(x + forwardX * sampleDistance, z + forwardZ * sampleDistance);
    const rearHeight = terrainHeight(x - forwardX * sampleDistance, z - forwardZ * sampleDistance);
    const leftHeight = terrainHeight(x - sideX * sampleDistance, z - sideZ * sampleDistance);
    const rightHeight = terrainHeight(x + sideX * sampleDistance, z + sideZ * sampleDistance);
    const slopePitch = THREE.MathUtils.clamp(Math.atan2(frontHeight - rearHeight, sampleDistance * 2), -.16, .16);
    const slopeRoll = THREE.MathUtils.clamp(Math.atan2(rightHeight - leftHeight, sampleDistance * 2), -.14, .14);
    // Physics owns vertical placement; gait bob is a visual-only offset.
    root.current.position.y += bodyBob;
    root.current.rotation.x = THREE.MathUtils.damp(root.current.rotation.x, slopePitch + (moving ? (controls.gallop ? -.025 : -.01) : 0), 5, dt);
    root.current.rotation.z = THREE.MathUtils.damp(
      root.current.rotation.z,
      slopeRoll + (controls.left ? -.035 : controls.right ? .035 : 0),
      5,
      dt
    );

    // Leg order: front-left, front-right, hind-left, hind-right.
    // Each gait uses a distinct footfall sequence; blend phase offsets at
    // speed thresholds so transitions do not snap when the rider accelerates.
    const walkOffsets = [0, Math.PI, Math.PI * 1.5, Math.PI * .5];
    const trotOffsets = [0, Math.PI, Math.PI, 0];
    const gallopOffsets = [Math.PI * .18, Math.PI * .18, 0, 0];
    const walkBlend = THREE.MathUtils.smoothstep(absoluteSpeed, 1.35, 2.45);
    const gallopBlend = THREE.MathUtils.smoothstep(absoluteSpeed, 4.05, 5.25);
    legs.current.forEach((leg, index) => {
      const walkPhase = gaitPhase.current + walkOffsets[index];
      const trotPhase = gaitPhase.current + trotOffsets[index];
      const gallopPhase = gaitPhase.current + gallopOffsets[index];
      const phase = THREE.MathUtils.lerp(walkPhase, trotPhase, walkBlend);
      const blendedPhase = THREE.MathUtils.lerp(phase, gallopPhase, gallopBlend);
      if (leg) {
        const amplitude = THREE.MathUtils.lerp(.27, .76, THREE.MathUtils.clamp(absoluteSpeed / 7.5, 0, 1));
        const target = moving ? Math.sin(blendedPhase) * amplitude : Math.sin(state.clock.elapsedTime * 1.5 + index) * .012;
        leg.rotation.x = THREE.MathUtils.damp(leg.rotation.x, target, 10, dt);
      }
      if (knees.current[index]) {
        const flexWave = Math.max(0, Math.sin(blendedPhase + (gaitMode === "gallop" ? .9 : .58)));
        const flex = moving ? flexWave * THREE.MathUtils.lerp(.28, 1.02, gallopBlend) : 0;
        knees.current[index].rotation.x = THREE.MathUtils.damp(knees.current[index].rotation.x, flex, 9, dt);
      }
    });

    if (head.current) {
      const headMotion = moving
        ? Math.sin(gaitPhase.current * (gaitMode === "gallop" ? .72 : .5)) * (gaitMode === "gallop" ? .085 : .055)
        : Math.sin(state.clock.elapsedTime * 1.25) * .025;
      head.current.rotation.x = THREE.MathUtils.damp(head.current.rotation.x, headMotion, 4.5, dt);
      head.current.rotation.z = THREE.MathUtils.damp(head.current.rotation.z, steering * (moving ? -.045 : -.018), 3.5, dt);
    }
    ears.current.forEach((ear, index) => {
      if (!ear) return;
      const alertFlick = Math.sin(state.clock.elapsedTime * (moving ? 2.8 : 1.7) + index * 1.8) * .035;
      ear.rotation.z = THREE.MathUtils.damp(ear.rotation.z, (index === 0 ? -.12 : .12) + alertFlick, 3.2, dt);
    });
    if (tail.current) {
      tail.current.rotation.x = .18 + Math.sin(state.clock.elapsedTime * (moving ? 5.5 : 1.8)) * (moving ? .19 : .12);
      tail.current.rotation.z = THREE.MathUtils.damp(tail.current.rotation.z, Math.sin(state.clock.elapsedTime * 1.2) * .08, 3, dt);
    }

    const landmarks = [
      ...RAIGAD_LANDMARKS.map(({ id: slug, x, z, radius }) => ({ slug, x, z, range: radius }))
    ];
    const closest = landmarks
      .map((landmark) => ({ slug: landmark.slug, range: landmark.range, distance: Math.hypot(x - landmark.x, z - landmark.z) }))
      .sort((a, b) => a.distance - b.distance)[0];
    const active = closest.distance < closest.range ? closest.slug : null;
    if (active !== near) { setNear(active); onNear(active); }
  });
  return <>
    <RigidBody
      ref={physicsBody}
      type="kinematicPosition"
      colliders={false}
      position={[0, -1.02, 2]}
      gravityScale={0}
      enabledRotations={[false, false, false]}
    >
      {/* Align the capsule bottom with the visible hoof line. */}
      <CapsuleCollider ref={physicsCollider} args={[.58, .42]} position={[0, .83, 0]} />
    </RigidBody>
    <group ref={root} position={[0, -1.02, 2]} rotation={[0, 0, 0]} scale={.9}>
    <AssetModel assetId="horse-companion" animation={horseAnimation} animationFadeDuration={.24} scale={.45} onLoaded={markHorseModelLoaded}>
    {/* A horizontal barrel and distinct shoulder/haunch masses give the
        silhouette an equine profile instead of a vertical capsule shape. */}
    <group ref={barrel} position={[0, .99, 0]} scale={[.36, .34, .72]}>
      <mesh castShadow scale={[1, 1, 1.12]}><sphereGeometry args={[1, 24, 18]} /><meshStandardMaterial color="#493326" roughness={.84} /></mesh>
      <mesh position={[0, -.035, -.48]} scale={[.91, .94, .62]} castShadow><sphereGeometry args={[.43, 18, 14]} /><meshStandardMaterial color="#523a2a" roughness={.84} /></mesh>
      <mesh position={[0, -.025, .49]} scale={[1.02, 1.02, .65]} castShadow><sphereGeometry args={[.42, 18, 14]} /><meshStandardMaterial color="#493326" roughness={.86} /></mesh>
      <mesh position={[0, .055, -.2]} scale={[.9, .9, .68]} castShadow><sphereGeometry args={[.39, 18, 14]} /><meshStandardMaterial color="#523a2a" roughness={.86} /></mesh>
    </group>
    <mesh position={[0, 1.47, -.48]} rotation={[-.48, 0, 0]} scale={[1, 1.05, 1]} castShadow><capsuleGeometry args={[.19, .72, 7, 14]} /><meshStandardMaterial color="#523a2a" roughness={.82} /></mesh>
    <mesh position={[0, 1.19, -.67]} rotation={[-.25, 0, 0]} scale={[1.1, .82, .72]} castShadow><sphereGeometry args={[.24, 18, 14]} /><meshStandardMaterial color="#523a2a" roughness={.84} /></mesh>
    <group ref={head} position={[0, 1.82, -.72]}>
      <mesh position={[0, .13, -.05]} rotation={[-.28, 0, 0]} castShadow><sphereGeometry args={[.235, 18, 14]} /><meshStandardMaterial color="#523a2a" roughness={.82} /></mesh>
      <mesh position={[0, -.02, -.27]} rotation={[-.18, 0, 0]} castShadow><capsuleGeometry args={[.13, .22, 5, 10]} /><meshStandardMaterial color="#493326" roughness={.85} /></mesh>
      <mesh position={[0, -.055, -.405]} scale={[1, .78, .88]} castShadow><sphereGeometry args={[.12, 16, 12]} /><meshStandardMaterial color="#35231b" roughness={.88} /></mesh>
      {[-1, 1].map((side) => <mesh key={side} position={[side * .088, -.025, -.48]} scale={[.025, .014, .009]} rotation={[0, 0, side * -.18]}><sphereGeometry args={[1, 10, 8]} /><meshStandardMaterial color="#120e0c" roughness={.8} /></mesh>)}
      {[-1, 1].map((side) => <group key={side}>
        <group ref={(node) => { ears.current[side === -1 ? 0 : 1] = node; }} position={[side * .14, .36, -.04]} rotation={[0, 0, -side * .22]}>
          <mesh castShadow><coneGeometry args={[.065, .25, 7]} /><meshStandardMaterial color="#3c2920" roughness={.9} /></mesh>
        </group>
        <mesh position={[side * .205, .15, -.12]}><sphereGeometry args={[.035, 10, 8]} /><meshStandardMaterial color="#17120f" roughness={.35} /></mesh>
        <mesh position={[side * .13, -.035, -.37]}><sphereGeometry args={[.022, 8, 6]} /><meshStandardMaterial color="#211612" /></mesh>
      </group>)}
      <mesh position={[0, .31, .04]} rotation={[0, 0, Math.PI]}><coneGeometry args={[.12, .3, 7]} /><meshStandardMaterial color="#2b1d17" /></mesh>
      <mesh position={[0, .02, -.1]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[.2, .018, 6, 20]} /><meshStandardMaterial color="#c7a15b" metalness={.55} /></mesh>
    </group>
    {Array.from({ length: 5 }, (_, i) => <mesh key={i} position={[0, 1.91 - i * .105, -.48 + i * .075]} rotation={[0, 0, .12]} castShadow>
      <sphereGeometry args={[.105 - i * .008, 10, 8]} /><meshStandardMaterial color="#211712" roughness={1} />
    </mesh>)}
    {/* Layered Deccan-inspired riding tack: quilted saddle cloth, leather seat,
        reinforced girth, stirrup leathers and restrained antique-brass hardware. */}
    <group>
      <mesh position={[0, 1.245, .055]} castShadow><boxGeometry args={[.82, .105, .72]} /><meshStandardMaterial color="#8f3929" roughness={.9} /></mesh>
      <mesh position={[0, 1.302, .055]}><boxGeometry args={[.72, .018, .62]} /><meshStandardMaterial color="#c7a15b" roughness={.72} metalness={.18} /></mesh>
      {[-1, 1].map((side) => <group key={side}>
        <mesh position={[side * .365, 1.31, .055]}><boxGeometry args={[.018, .022, .61]} /><meshStandardMaterial color="#e0bd78" metalness={.25} roughness={.65} /></mesh>
        {[-.19, -.06, .07, .2].map((z) => <mesh key={z} position={[side * .37, 1.32, z]}><sphereGeometry args={[.018, 8, 6]} /><meshStandardMaterial color="#d8b66f" metalness={.55} roughness={.45} /></mesh>)}
      </group>)}
      <mesh position={[0, 1.385, .045]} castShadow><capsuleGeometry args={[.245, .34, 5, 12]} /><meshStandardMaterial color="#38251c" roughness={.72} /></mesh>
      <mesh position={[0, 1.405, -.205]} rotation={[.18, 0, 0]}><boxGeometry args={[.43, .12, .11]} /><meshStandardMaterial color="#493326" roughness={.78} /></mesh>
      <mesh position={[0, 1.4, .29]} rotation={[-.16, 0, 0]}><boxGeometry args={[.48, .15, .12]} /><meshStandardMaterial color="#493326" roughness={.78} /></mesh>
      <mesh position={[0, 1.19, .08]}><boxGeometry args={[.86, .09, .68]} /><meshStandardMaterial color="#7b3828" roughness={.88} /></mesh>
      <mesh position={[0, 1.18, .37]}><boxGeometry args={[.12, .22, .08]} /><meshStandardMaterial color="#c7a15b" metalness={.5} /></mesh>
      {[-1, 1].map((side) => <group key={side}>
        <mesh position={[side * .34, 1.03, .12]} rotation={[0, 0, side * -.12]}><boxGeometry args={[.055, .38, .045]} /><meshStandardMaterial color="#30231b" roughness={.8} /></mesh>
        <mesh position={[side * .39, .72, .1]} rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[.13, .027, 8, 20]} /><meshStandardMaterial color="#b58a60" metalness={.72} roughness={.3} /></mesh>
        <mesh position={[side * .37, .91, .1]}><boxGeometry args={[.018, .045, .07]} /><meshStandardMaterial color="#c7a15b" metalness={.7} /></mesh>
      </group>)}
    </group>
    {/* Mounted explorer silhouette: restrained Deccan riding layers and a wrapped turban.
        The rider is parented to the horse root, so slope response and gait bob remain coherent. */}
    <group ref={riderRoot} position={[0, 0, .015]}>
      {/* Seated pelvis and riding coat */}
      <mesh position={[0, 1.49, .045]} rotation={[.08, 0, 0]} castShadow>
        <capsuleGeometry args={[.205, .22, 6, 12]} />
        <meshStandardMaterial color="#294737" roughness={.9} />
      </mesh>
      <mesh ref={riderTorso} position={[0, 1.83, -.015]} rotation={[.13, 0, 0]} castShadow>
        <capsuleGeometry args={[.205, .36, 7, 14]} />
        <meshStandardMaterial color="#294737" roughness={.88} />
      </mesh>
      <mesh position={[0, 1.99, -.035]} rotation={[.13, 0, 0]}>
        <boxGeometry args={[.31, .035, .025]} />
        <meshStandardMaterial color="#c7a15b" metalness={.28} roughness={.62} />
      </mesh>
      {/* Tailored riding coat: raised collar, front facings, waist belt and hem panels. */}
      <mesh position={[0, 2.015, -.19]} rotation={[.12, 0, 0]} castShadow>
        <boxGeometry args={[.19, .105, .035]} />
        <meshStandardMaterial color="#1d382c" roughness={.88} />
      </mesh>
      {[-1, 1].map((side) => <group key={side}>
        <mesh position={[side * .082, 1.86, -.205]} rotation={[0, 0, side * -.16]} castShadow>
          <boxGeometry args={[.075, .27, .022]} />
          <meshStandardMaterial color="#203c2e" roughness={.9} />
        </mesh>
        <mesh position={[side * .09, 1.91, -.22]} rotation={[0, 0, side * -.28]}>
          <boxGeometry args={[.012, .19, .009]} />
          <meshStandardMaterial color="#c7a15b" metalness={.35} roughness={.58} />
        </mesh>
        <mesh position={[side * .13, 1.55, .13]} rotation={[0, 0, side * -.16]} castShadow>
          <boxGeometry args={[.12, .34, .075]} />
          <meshStandardMaterial color="#20382c" roughness={.94} />
        </mesh>
        <mesh position={[side * .245, 1.29, -.015]} rotation={[0, 0, side * -.38]}>
          <torusGeometry args={[.087, .012, 6, 14]} />
          <meshStandardMaterial color="#8e6847" roughness={.9} />
        </mesh>
      </group>)}
      {/* Layered coat skirts and restrained tailoring seams add readable cloth structure. */}
      {[-1, 1].map((side) => <group key={side}>
        <mesh position={[side * .115, 1.43, -.105]} rotation={[.08, 0, side * -.12]} castShadow>
          <boxGeometry args={[.16, .31, .045]} />
          <meshStandardMaterial color="#20382c" roughness={.96} />
        </mesh>
        <mesh position={[side * .115, 1.43, -.132]} rotation={[.08, 0, side * -.12]}>
          <boxGeometry args={[.012, .27, .009]} />
          <meshStandardMaterial color="#a98450" metalness={.22} roughness={.72} />
        </mesh>
        <mesh position={[side * .205, 1.91, -.12]} rotation={[.12, 0, side * -.42]}>
          <capsuleGeometry args={[.012, .17, 4, 8]} />
          <meshStandardMaterial color="#a98450" roughness={.78} />
        </mesh>
        <mesh position={[side * .245, 1.86, -.29]} rotation={[.48, 0, side * -.12]}>
          <torusGeometry args={[.061, .012, 6, 14]} />
          <meshStandardMaterial color="#b58a60" roughness={.82} />
        </mesh>
      </group>)}
      {/* Small brass fasteners follow the coat's front closure. */}
      {[1.78, 1.86, 1.94].map((y) => <mesh key={y} position={[0, y, -.224]}>
        <sphereGeometry args={[.012, 8, 6]} />
        <meshStandardMaterial color="#c7a15b" metalness={.72} roughness={.3} />
      </mesh>)}
      <mesh position={[0, 1.645, -.018]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[.178, .014, 7, 24]} />
        <meshStandardMaterial color="#493326" roughness={.72} />
      </mesh>
      <mesh position={[0, 1.645, -.205]}>
        <boxGeometry args={[.075, .065, .018]} />
        <meshStandardMaterial color="#c7a15b" metalness={.68} roughness={.32} />
      </mesh>
      <mesh position={[.035, 1.72, -.213]} rotation={[0, 0, -.32]}>
        <boxGeometry args={[.035, .22, .012]} />
        <meshStandardMaterial color="#8f3929" roughness={.88} />
      </mesh>
      {/* Neck and head */}
      <mesh position={[0, 2.13, -.065]} rotation={[.12, 0, 0]} castShadow>
        <cylinderGeometry args={[.105, .13, .22, 12]} />
        <meshStandardMaterial color="#9a6849" roughness={.92} />
      </mesh>
      <mesh ref={riderHead} position={[0, 2.36, -.075]} castShadow>
        <sphereGeometry args={[.145, 16, 12]} />
        <meshStandardMaterial color="#a97855" roughness={.92} />
      </mesh>
      {/* Facial profile: restrained sculptural features sized for the riding camera distance. */}
      <mesh position={[0, 2.345, -.205]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <coneGeometry args={[.047, .105, 8]} />
        <meshStandardMaterial color="#a97855" roughness={.9} />
      </mesh>
      {[-1, 1].map((side) => <group key={side}>
        <mesh position={[side * .139, 2.385, -.065]} rotation={[0, 0, side * -.12]}>
          <sphereGeometry args={[.043, 10, 8]} />
          <meshStandardMaterial color="#9a6849" roughness={.94} />
        </mesh>
        <mesh position={[side * .071, 2.382, -.204]}>
          <sphereGeometry args={[.014, 8, 6]} />
          <meshStandardMaterial color="#30231b" roughness={.72} />
        </mesh>
        <mesh position={[side * .071, 2.407, -.198]} rotation={[0, 0, side * -.08]}>
          <capsuleGeometry args={[.009, .035, 3, 6]} />
          <meshStandardMaterial color="#493326" roughness={.9} />
        </mesh>
      </group>)}
      {/* Wrapped saffron pagdi: layered cloth bands, no emblem or invented insignia. */}
      <mesh position={[0, 2.47, -.075]} rotation={[.05, 0, 0]} castShadow>
        <sphereGeometry args={[.158, 16, 10, 0, Math.PI * 2, 0, Math.PI * .58]} />
        <meshStandardMaterial color="#b85d27" roughness={.96} />
      </mesh>
      <mesh position={[0, 2.43, -.075]} rotation={[0, 0, 0]}>
        <torusGeometry args={[.145, .035, 7, 18]} />
        <meshStandardMaterial color="#d28a43" roughness={.9} />
      </mesh>
      {/* Overlapping cloth ridges give the pagdi a wrapped, textile profile. */}
      <mesh position={[0, 2.505, -.075]} rotation={[.08, 0, .12]}>
        <torusGeometry args={[.112, .026, 6, 20]} />
        <meshStandardMaterial color="#d17a32" roughness={.97} />
      </mesh>
      <mesh position={[0, 2.455, -.145]} rotation={[.18, 0, -.12]}>
        <torusGeometry args={[.13, .018, 6, 20]} />
        <meshStandardMaterial color="#9e4a24" roughness={.98} />
      </mesh>
      <mesh position={[.105, 2.49, -.085]} rotation={[.1, 0, -.3]}>
        <capsuleGeometry args={[.018, .11, 4, 8]} />
        <meshStandardMaterial color="#e19a4c" roughness={.95} />
      </mesh>
      {/* Bent legs sit beside the saddle and finish at the existing stirrups. */}
      {[-1, 1].map((side) => <group key={side}>
        <mesh ref={(node) => { riderThighs.current[side === -1 ? 0 : 1] = node; }} position={[side * .245, 1.28, -.015]} rotation={[0, 0, side * -.38]} castShadow>
          <capsuleGeometry args={[.09, .36, 6, 10]} />
          <meshStandardMaterial color="#51382a" roughness={.9} />
        </mesh>
        <mesh position={[side * .345, .99, -.19]} rotation={[.22, 0, side * -.08]} castShadow>
          <capsuleGeometry args={[.065, .31, 6, 10]} />
          <meshStandardMaterial color="#51382a" roughness={.92} />
        </mesh>
        <mesh position={[side * .385, .79, .035]} rotation={[0, 0, side * .08]} castShadow>
          <boxGeometry args={[.105, .075, .22]} />
          <meshStandardMaterial color="#30231b" roughness={.84} />
        </mesh>
        <mesh position={[side * .385, .79, -.075]} rotation={[0, 0, side * .08]} castShadow>
          <sphereGeometry args={[.056, 12, 8]} />
          <meshStandardMaterial color="#241b16" roughness={.76} />
        </mesh>
        <mesh position={[side * .385, .835, .015]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[.049, .009, 5, 12]} />
          <meshStandardMaterial color="#8f6a43" roughness={.72} />
        </mesh>
        {/* Sleeves and forearms reach forward toward the reins. */}
        <mesh position={[side * .235, 1.91, -.25]} rotation={[.38, 0, side * -.22]} castShadow>
          <capsuleGeometry args={[.075, .28, 6, 10]} />
          <meshStandardMaterial color="#294737" roughness={.9} />
        </mesh>
        <mesh ref={(node) => { riderForearms.current[side === -1 ? 0 : 1] = node; }} position={[side * .17, 1.83, -.47]} rotation={[.58, 0, side * .08]} castShadow>
          <capsuleGeometry args={[.052, .22, 6, 10]} />
          <meshStandardMaterial color="#a97855" roughness={.92} />
        </mesh>
        <mesh position={[side * .16, 1.76, -.57]} castShadow>
          <sphereGeometry args={[.065, 10, 8]} />
          <meshStandardMaterial color="#493326" roughness={.82} />
        </mesh>
        {/* Small articulated finger forms wrap around the rein line. */}
        {[-1, 0, 1].map((finger) => <mesh key={finger} position={[side * .16 + finger * .018, 1.735, -.615]} rotation={[.2, 0, finger * .12]}>
          <capsuleGeometry args={[.012, .045, 3, 6]} />
          <meshStandardMaterial color="#493326" roughness={.84} />
        </mesh>)}
      </group>)}
      {/* A narrow shoulder mantle catches warm light without overpowering the tack. */}
      <mesh position={[0, 1.94, .02]} rotation={[0, 0, 0]} castShadow>
        <boxGeometry args={[.43, .075, .24]} />
        <meshStandardMaterial color="#7b3828" roughness={.94} />
      </mesh>
    </group>
    {/* Bridle cheekpieces, browband, noseband and reins. */}
    <group>
      {[-1, 1].map((side) => <group key={side}>
        <mesh position={[side * .205, 1.91, -.79]} rotation={[.2, 0, side * .08]}><boxGeometry args={[.035, .36, .045]} /><meshStandardMaterial color="#302018" roughness={.7} /></mesh>
        <mesh position={[side * .16, 1.79, -.99]} rotation={[.25, 0, side * .12]}><boxGeometry args={[.035, .045, .34]} /><meshStandardMaterial color="#493326" roughness={.72} /></mesh>
        <mesh position={[side * .17, 1.84, -.88]}><sphereGeometry args={[.028, 8, 6]} /><meshStandardMaterial color="#c7a15b" metalness={.7} roughness={.3} /></mesh>
        <mesh position={[side * .13, 1.96, -.7]} rotation={[0, 0, side * .16]}><boxGeometry args={[.035, .045, .27]} /><meshStandardMaterial color="#493326" roughness={.72} /></mesh>
        <mesh position={[side * .17, 1.79, -1.13]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[.055, .012, 6, 12]} /><meshStandardMaterial color="#c7a15b" metalness={.72} roughness={.28} /></mesh>
        <mesh position={[side * .13, 1.32, -.35]} rotation={[.22, 0, side * .12]}><cylinderGeometry args={[.012, .012, .82, 6]} /><meshStandardMaterial color="#302018" roughness={.72} /></mesh>
      </group>)}
      <mesh position={[0, 1.98, -.73]}><boxGeometry args={[.34, .045, .045]} /><meshStandardMaterial color="#b58a60" metalness={.42} roughness={.48} /></mesh>
      <mesh position={[0, 1.78, -1.12]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[.16, .018, 6, 20]} /><meshStandardMaterial color="#c7a15b" metalness={.68} roughness={.32} /></mesh>
    </group>
    {[
      { x: -.28, z: -.38, index: 0 },
      { x: .28, z: -.38, index: 1 },
      { x: -.28, z: .4, index: 2 },
      { x: .28, z: .4, index: 3 }
    ].map(({ x, z, index }) => <group key={index} ref={(node) => { if (node) legs.current[index] = node; }} position={[x, .65, z]}>
      {/* Upper limb tapers into a defined knee; the lower cannon stays slim. */}
      <mesh position={[0, -.205, 0]} scale={[1, 1, 1]} castShadow><capsuleGeometry args={[index < 2 ? .078 : .092, .39, 7, 12]} /><meshStandardMaterial color="#3b291f" roughness={.9} /></mesh>
      <mesh position={[0, -.405, -.012]} castShadow><sphereGeometry args={[.072, 12, 10]} /><meshStandardMaterial color="#493326" roughness={.88} /></mesh>
      <group ref={(node) => { if (node) knees.current[index] = node; }} position={[0, -.43, 0]}>
        <mesh position={[0, -.15, 0]} castShadow><capsuleGeometry args={[.052, .31, 7, 12]} /><meshStandardMaterial color="#30231d" roughness={.92} /></mesh>
        <mesh position={[0, -.305, -.012]} castShadow><sphereGeometry args={[.055, 10, 8]} /><meshStandardMaterial color="#493326" roughness={.9} /></mesh>
        <mesh position={[0, -.345, -.025]} rotation={[0, .12, 0]} castShadow><cylinderGeometry args={[.082, .112, .12, 5]} /><meshStandardMaterial color="#211a16" roughness={.96} /></mesh>
        <mesh position={[0, -.286, -.018]}><torusGeometry args={[.054, .012, 6, 12]} /><meshStandardMaterial color="#6b4934" roughness={.86} /></mesh>
      </group>
    </group>)}
    <group ref={tail} position={[0, 1.02, .62]}>
      <mesh position={[0, .28, .16]} rotation={[.42, 0, 0]}><capsuleGeometry args={[.075, .58, 5, 8]} /><meshStandardMaterial color="#211712" roughness={1} /></mesh>
      {[-.045, 0, .045].map((x) => <mesh key={x} position={[x, -.04, .35]} rotation={[.3, 0, x * 2]}><capsuleGeometry args={[.025, .42, 4, 6]} /><meshStandardMaterial color="#211712" roughness={1} /></mesh>)}
    </group>
    <mesh position={[0, 2.03, -.83]}><torusGeometry args={[.21, .025, 6, 20]} /><meshStandardMaterial color="#c7a15b" metalness={.5} /></mesh>
    </AssetModel>
    <MountedExplorer visible={horseModelLoaded} />
    </group>
  </>;
}

function FollowCamera({ target, galloping, orbit, zoom }: { target: React.RefObject<THREE.Group | null>; galloping: boolean; orbit: { x: number; y: number }; zoom: number }) {
  const desiredPosition = useMemo(() => new THREE.Vector3(), []);
  const lookTarget = useMemo(() => new THREE.Vector3(), []);
  const smoothedLook = useMemo(() => new THREE.Vector3(), []);
  const cameraDistance = useRef(7.2);
  const cameraHeight = useRef(3.5);
  const initialized = useRef(false);

  useFrame(({ camera }, delta) => {
    const mount = target.current;
    if (!mount) return;
    const dt = Math.min(delta, .05);
    const p = mount.position;
    const yaw = mount.rotation.y;

    // Widen the composition as the rider reaches Maha Darwaja, allowing
    // the paired bastions and gateway crown to enter the frame together.
    const gateDistance = Math.hypot(p.x - MAHA_DARWAJA_APPROACH.gatePosition[0], p.z - MAHA_DARWAJA_APPROACH.gatePosition[2]);
    const revealBlend = 1 - THREE.MathUtils.smoothstep(gateDistance, 5.5, 15.5);
    // The final lookout has its own gentle arrival composition. The camera
    // eases wider and slightly higher as the rider approaches the horizon.
    const horizonDistance = Math.hypot(p.x + 5.1, p.z - 50);
    const horizonBlend = 1 - THREE.MathUtils.smoothstep(horizonDistance, 4.5, 17);
    const baseDistance = (galloping ? 9.1 : 7.35) * zoom;
    const desiredDistance = THREE.MathUtils.clamp(
      baseDistance + revealBlend * 1.8 * zoom + horizonBlend * 2.35 * zoom,
      4.4,
      15.2
    );
    cameraDistance.current = THREE.MathUtils.damp(cameraDistance.current, desiredDistance, 2.25, dt);
    const desiredHeight = (galloping ? 4.35 : 3.85) + revealBlend * .58 + horizonBlend * .72;
    cameraHeight.current = THREE.MathUtils.damp(cameraHeight.current, desiredHeight, 1.9, dt);

    const cameraYaw = yaw + orbit.x;
    const behindX = -Math.sin(cameraYaw) * cameraDistance.current;
    const behindZ = Math.cos(cameraYaw) * cameraDistance.current;
    const orbitHeight = Math.sin(orbit.y) * cameraDistance.current;
    const cameraX = p.x + behindX;
    const cameraZ = p.z + behindZ;
    const groundAtCamera = terrainHeight(cameraX, cameraZ);
    const safeHeight = Math.max(p.y + cameraHeight.current + orbitHeight, groundAtCamera + 1.9);

    desiredPosition.set(cameraX, safeHeight, cameraZ);

    // Sweep the camera boom through the same authored obstacle map as the
    // horse. Shorten the boom before it crosses a wall, tree trunk or shrine.
    const boomX = desiredPosition.x - p.x;
    const boomZ = desiredPosition.z - p.z;
    const boomLengthSq = boomX * boomX + boomZ * boomZ;
    let allowedBoomFraction = 1;

    // The long rampart faces are not circular props, so test their actual
    // corridor boundaries separately. This prevents the follow camera from
    // slipping through a wall when the horse rides close to either side.
    if (Math.abs(boomX) > .0001) {
      for (const wallX of RAMPART_CORRIDOR.boundaryX) {
        const fraction = (wallX - p.x) / boomX;
        if (fraction < .12 || fraction >= allowedBoomFraction || fraction > 1) continue;
        const crossingZ = p.z + boomZ * fraction;
        if (crossingZ > RAMPART_CORRIDOR.minZ && crossingZ < RAMPART_CORRIDOR.maxZ) {
          allowedBoomFraction = Math.max(.18, fraction - .075);
        }
      }
    }

    // Treat the gateway returns as finite wall segments for camera boom clearance.
    if (Math.abs(boomX) > .0001) {
      for (const side of [-1, 1]) {
        const wallX = side * MAHA_DARWAJA_APPROACH.returnWallCenterX;
        const fraction = (wallX - p.x) / boomX;
        if (fraction < .12 || fraction >= allowedBoomFraction || fraction > 1) continue;
        const crossingZ = p.z + boomZ * fraction;
        if (crossingZ >= MAHA_DARWAJA_APPROACH.returnWallZ - MAHA_DARWAJA_APPROACH.returnWallHalfDepth && crossingZ <= MAHA_DARWAJA_APPROACH.returnWallZ + MAHA_DARWAJA_APPROACH.returnWallHalfDepth) {
          allowedBoomFraction = Math.max(.18, fraction - .075);
        }
      }
    }

    for (const obstacle of WORLD_OBSTACLES) {
      const toObstacleX = obstacle.x - p.x;
      const toObstacleZ = obstacle.z - p.z;
      const fraction = THREE.MathUtils.clamp(
        (toObstacleX * boomX + toObstacleZ * boomZ) / Math.max(boomLengthSq, .001),
        0,
        1
      );
      if (fraction < .12 || fraction >= allowedBoomFraction) continue;
      const closestX = p.x + boomX * fraction;
      const closestZ = p.z + boomZ * fraction;
      const clearance = obstacle.radius + .42;
      if (Math.hypot(obstacle.x - closestX, obstacle.z - closestZ) < clearance) {
        allowedBoomFraction = Math.max(.18, fraction - .1);
      }
    }
    if (allowedBoomFraction < 1) {
      desiredPosition.x = THREE.MathUtils.lerp(p.x, desiredPosition.x, allowedBoomFraction);
      desiredPosition.z = THREE.MathUtils.lerp(p.z, desiredPosition.z, allowedBoomFraction);
      const shortenedGround = terrainHeight(desiredPosition.x, desiredPosition.z);
      desiredPosition.y = Math.max(
        THREE.MathUtils.lerp(p.y + 1.15, safeHeight, allowedBoomFraction),
        shortenedGround + 1.9
      );
    }

    lookTarget.set(
      p.x + Math.sin(yaw) * (galloping ? 2.15 : 1.45),
      p.y + 1.82,
      p.z - Math.cos(yaw) * (galloping ? 2.15 : 1.45)
    );
    if (revealBlend > .001) {
      const gateLook = new THREE.Vector3(
        MAHA_DARWAJA_APPROACH.gatePosition[0],
        MAHA_DARWAJA_APPROACH.gatePosition[1] + 2.55,
        MAHA_DARWAJA_APPROACH.gatePosition[2]
      );
      lookTarget.lerp(gateLook, revealBlend * .34);
    }
    if (horizonBlend > .001) {
      const horizonLook = new THREE.Vector3(-5.1, terrainHeight(-5.1, 50) + 2.05, 47.35);
      lookTarget.lerp(horizonLook, horizonBlend * .52);
    }

    if (!initialized.current) {
      camera.position.copy(desiredPosition);
      smoothedLook.copy(lookTarget);
      initialized.current = true;
    } else {
      camera.position.lerp(desiredPosition, 1 - Math.exp(-3.6 * dt));
      smoothedLook.lerp(lookTarget, 1 - Math.exp(-5.2 * dt));
    }
    camera.lookAt(smoothedLook);
  });
  return null;
}

function Terrain({ segments = 140 }: { segments?: number }) {
  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(280, 280, segments, segments);
    geo.rotateX(-Math.PI / 2);
    const positions = geo.attributes.position as THREE.BufferAttribute;
    const colors = new Float32Array(positions.count * 3);
    const forest = new THREE.Color("#294737");
    const moss = new THREE.Color("#526044");
    const exposed = new THREE.Color("#75634d");
    const color = new THREE.Color();
    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i);
      const z = positions.getZ(i);
      const height = terrainHeight(x, z);
      positions.setY(i, height);
      const broad = Math.sin(x * .17 + z * .08) * .5 + Math.cos(z * .21 - x * .06) * .35;
      const fine = Math.sin(x * 1.7 + z * .9) * Math.cos(z * 1.35 - x * .7) * .15;
      const variation = THREE.MathUtils.clamp(.48 + broad * .24 + fine, 0, 1);
      color.copy(forest).lerp(moss, variation * .58);
      const slopeExposure = THREE.MathUtils.clamp((Math.abs(height + 1.2) - .08) * .8, 0, .34);
      color.lerp(exposed, slopeExposure);
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
    }
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    positions.needsUpdate = true;
    geo.computeVertexNormals();
    return geo;
  }, [segments]);
  return <mesh geometry={geometry} receiveShadow><meshStandardMaterial vertexColors roughness={1} /></mesh>;
}

function GroundCover() {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const count = 640;
  const placements = useMemo(() => Array.from({ length: count }, (_, i) => {
    const side = i % 2 ? 1 : -1;
    const x = side * (3.7 + ((i * 37) % 103) / 10);
    const z = -1 - ((i * 61) % 330) / 10;
    const scale = .12 + ((i * 19) % 10) / 90;
    return { x, z, scale, rotation: (i * 2.399) % (Math.PI * 2), shade: i % 3 };
  }), []);
  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    const palette = ["#526044", "#68704a", "#7b7650"];
    placements.forEach((item, index) => {
      dummy.position.set(item.x, terrainHeight(item.x, item.z) + item.scale * .42, item.z);
      dummy.rotation.set(0, item.rotation, .08 * Math.sin(index));
      dummy.scale.set(item.scale * .55, item.scale, item.scale * .55);
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
      mesh.setColorAt(index, new THREE.Color(palette[item.shade]));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [placements]);
  return <instancedMesh ref={meshRef} args={[undefined, undefined, count]} castShadow>
    <coneGeometry args={[.7, 1, 5]} />
    <meshStandardMaterial roughness={1} />
  </instancedMesh>;
}


type TreePlacement = { x: number; z: number; scale: number };

function SahyadriTreeField({ trees }: { trees: readonly TreePlacement[] }) {
  const trunks = useRef<THREE.InstancedMesh>(null);
  const crowns = useRef<THREE.InstancedMesh>(null);
  useEffect(() => {
    const trunk = trunks.current;
    const crown = crowns.current;
    if (!trunk || !crown) return;
    const dummy = new THREE.Object3D();
    const palette = ["#294737", "#35563e", "#213d30", "#3c6043", "#2e4e38"];
    trees.forEach((tree, index) => {
      const ground = terrainHeight(tree.x, tree.z);
      dummy.position.set(tree.x, ground + .88 * tree.scale, tree.z);
      dummy.rotation.set(0, (index * 2.399) % (Math.PI * 2), 0);
      dummy.scale.setScalar(tree.scale);
      dummy.updateMatrix();
      trunk.setMatrixAt(index, dummy.matrix);
      dummy.position.set(tree.x, ground + 1.55 * tree.scale, tree.z);
      dummy.scale.set(1.25 * tree.scale, 1.12 * tree.scale, 1.25 * tree.scale);
      dummy.updateMatrix();
      crown.setMatrixAt(index, dummy.matrix);
      crown.setColorAt(index, new THREE.Color(palette[index % palette.length]));
    });
    trunk.instanceMatrix.needsUpdate = true;
    crown.instanceMatrix.needsUpdate = true;
    if (crown.instanceColor) crown.instanceColor.needsUpdate = true;
  }, [trees]);
  useFrame(({clock}) => {
    const crown=crowns.current;
    if(!crown || trees.length>120) return;
    const t=clock.elapsedTime, dummy=new THREE.Object3D();
    trees.forEach((tree,index)=>{
      const phase=index*1.73, ground=terrainHeight(tree.x,tree.z);
      dummy.position.set(tree.x+Math.sin(t*.62+phase)*.025,ground+1.55*tree.scale,tree.z+Math.cos(t*.48+phase)*.018);
      dummy.rotation.set(Math.sin(t*.72+phase)*.018,(index*2.399)%(Math.PI*2),Math.cos(t*.58+phase)*.026);
      dummy.scale.set(1.25*tree.scale,1.12*tree.scale,1.25*tree.scale);dummy.updateMatrix();crown.setMatrixAt(index,dummy.matrix);
    });
    crown.instanceMatrix.needsUpdate=true;
  });
  return <group>
    <instancedMesh ref={trunks} args={[undefined, undefined, trees.length]} castShadow receiveShadow>
      <cylinderGeometry args={[.105, .23, 1.76, 6]} />
      <meshStandardMaterial color="#59432f" roughness={1} />
    </instancedMesh>
    <instancedMesh ref={crowns} args={[undefined, undefined, trees.length]} castShadow receiveShadow>
      <icosahedronGeometry args={[1, 1]} />
      <meshStandardMaterial roughness={1} flatShading />
    </instancedMesh>
  </group>;
}

function ForestEdge() {
  const trees = useMemo(() => Array.from({ length: 42 }, (_, i) => {
    const side = i % 2 === 0 ? -1 : 1;
    const row = Math.floor(i / 14);
    const slot = i % 14;
    const x = side * (8.4 + row * 2.35 + ((slot * 19) % 61) / 10);
    const z = -2.8 - ((slot * 31 + row * 17) % 270) / 10;
    return { x, z, scale: .48 + ((i * 7) % 11) / 15 };
  }), []);
  return <SahyadriTreeField trees={trees} />;
}



function ForestUnderstory() {
  const shrubRef = useRef<THREE.InstancedMesh>(null);
  const groundRef = useRef<THREE.InstancedMesh>(null);
  const placements = useMemo(() => Array.from({ length: 280 }, (_, index) => {
    const side = index % 2 === 0 ? -1 : 1;
    const band = Math.floor(index / 2) % 3;
    const slot = Math.floor(index / 6);
    const x = side * (5.9 + band * 1.18 + ((index * 29) % 37) / 10);
    const z = -2.4 - ((slot * 47 + index * 13) % 315) / 10;
    const scale = .22 + ((index * 17) % 10) / 28;
    return { x, z, scale, yaw: (index * 2.399) % (Math.PI * 2), tone: index % 5 };
  }), []);
  useEffect(() => {
    const shrubs = shrubRef.current;
    const ground = groundRef.current;
    if (!shrubs || !ground) return;
    const dummy = new THREE.Object3D();
    const shrubPalette = ["#294737", "#35533b", "#3e5c40", "#263f31", "#486346"];
    const groundPalette = ["#536044", "#626a46", "#766f4b", "#45583c", "#807653"];
    placements.forEach((item, index) => {
      const y = terrainHeight(item.x, item.z);
      dummy.position.set(item.x, y + item.scale * .36, item.z);
      dummy.rotation.set(.04 * Math.sin(index), item.yaw, .035 * Math.cos(index * .7));
      dummy.scale.set(item.scale * 1.05, item.scale * .72, item.scale * .9);
      dummy.updateMatrix();
      shrubs.setMatrixAt(index, dummy.matrix);
      shrubs.setColorAt(index, new THREE.Color(shrubPalette[item.tone]));
      dummy.position.set(item.x - Math.sin(item.yaw) * .12, y + .025, item.z - Math.cos(item.yaw) * .12);
      dummy.rotation.set(-Math.PI / 2, 0, item.yaw);
      dummy.scale.set(item.scale * 1.5, item.scale * .72, .035 + (index % 3) * .012);
      dummy.updateMatrix();
      ground.setMatrixAt(index, dummy.matrix);
      ground.setColorAt(index, new THREE.Color(groundPalette[item.tone]));
    });
    [shrubs, ground].forEach((mesh) => {
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    });
  }, [placements]);
  return <group>
    <instancedMesh ref={shrubRef} args={[undefined, undefined, placements.length]} castShadow receiveShadow>
      <icosahedronGeometry args={[1, 1]} />
      <meshStandardMaterial roughness={1} flatShading />
    </instancedMesh>
    <instancedMesh ref={groundRef} args={[undefined, undefined, placements.length]} receiveShadow>
      <circleGeometry args={[1, 7]} />
      <meshStandardMaterial roughness={1} />
    </instancedMesh>
  </group>;
}

function CinematicAtmosphere() {
  const cloudRefs = useRef<Array<THREE.Group | null>>([]);
  const sunCore = useRef<THREE.Mesh>(null);
  const sunHalo = useRef<THREE.Mesh>(null);
  useFrame(({ clock }, delta) => {
    cloudRefs.current.forEach((cloud, index) => {
      if (!cloud) return;
      cloud.position.x += delta * (.12 + index * .035);
      if (cloud.position.x > 34) cloud.position.x = -34;
      cloud.position.y += Math.sin(clock.elapsedTime * .12 + index) * delta * .018;
    });
    const phase = (clock.elapsedTime / 240) % 1;
    const daylightProgress = THREE.MathUtils.clamp(phase / .68, 0, 1);
    const sunHeight = phase <= .68 ? 1 + 15 * Math.sin(Math.PI * daylightProgress) : -3;
    const sunX = -18 + daylightProgress * 36;
    if (sunCore.current) {
      sunCore.current.position.set(sunX, sunHeight, -34);
      sunCore.current.visible = phase < .74;
    }
    if (sunHalo.current) {
      sunHalo.current.position.set(sunX, sunHeight, -34);
      sunHalo.current.visible = phase < .74;
    }
  });
  return <group>
    {/* Sun disc and halo follow the same slow arc as the directional key light. */}
    <mesh ref={sunCore} position={[-18, 1, -34]}>
      <sphereGeometry args={[2.25, 24, 16]} />
      <meshBasicMaterial color="#e8b77c" />
    </mesh>
    <mesh ref={sunHalo} position={[-18, 1, -34]} scale={[1.9, 1.9, 1.9]}>
      <sphereGeometry args={[2.25, 20, 14]} />
      <meshBasicMaterial color="#d99a62" transparent opacity={.075} depthWrite={false} />
    </mesh>
    {/* High, soft cloud banks; deliberately simple for mobile performance */}
    {[
      { x: -22, y: 10.5, z: -25, scale: 1.0 },
      { x: 4, y: 12.5, z: -31, scale: 1.35 },
      { x: 23, y: 9.5, z: -27, scale: .9 }
    ].map((cloud, index) => <group key={index} ref={(node) => { cloudRefs.current[index] = node; }} position={[cloud.x, cloud.y, cloud.z]} scale={cloud.scale}>
      <mesh><sphereGeometry args={[2.2, 12, 8]} /><meshBasicMaterial color="#b6a18a" transparent opacity={.095} depthWrite={false} /></mesh>
      <mesh position={[1.65, -.2, -.25]} scale={[.85, .7, .8]}><sphereGeometry args={[1.8, 12, 8]} /><meshBasicMaterial color="#c6ad91" transparent opacity={.075} depthWrite={false} /></mesh>
      <mesh position={[-1.5, -.15, .18]} scale={[.9, .65, .8]}><sphereGeometry args={[1.65, 12, 8]} /><meshBasicMaterial color="#a99179" transparent opacity={.07} depthWrite={false} /></mesh>
    </group>)}
    {/* Distant valley haze layers soften the ridge silhouettes */}
    {[-31, -36, -41, -47, -53, -59, -65].map((z, index) => <mesh key={z} position={[0, 2.2 + index * .42, z]} rotation={[0, 0, 0]} scale={[24 + index * 3.2, 2.8 + index * .34, .18]}>
      <sphereGeometry args={[1, 20, 10]} />
      <meshBasicMaterial color={index === 1 ? "#9d9a82" : "#b69b7b"} transparent opacity={.055 - index * .006} depthWrite={false} />
    </mesh>)}
  </group>;
}

function WadaPhysicsBoundary() {
  const position: [number, number, number] = [14, terrainHeight(14, -35) - .12, -35];
  return <RigidBody type="fixed" colliders={false} position={position}>
    {/* Split front wall leaves a central passage; the remaining footprints match the wada perimeter. */}
    <CuboidCollider args={[1.45, .86, .17]} position={[-2.65, .88, 3.97]} />
    <CuboidCollider args={[1.45, .86, .17]} position={[2.65, .88, 3.97]} />
    <CuboidCollider args={[4.08, .86, .17]} position={[0, .88, -4.93]} />
    <CuboidCollider args={[.17, .86, 4.08]} position={[-4.93, .88, 0]} />
    <CuboidCollider args={[.17, .86, 4.08]} position={[4.93, .88, 0]} />
    <CylinderCollider args={[.48, .72]} position={[-2.65, .56, -2.15]} />
    <CuboidCollider args={[1.08, .34, .26]} position={[2.55, .45, 1.45]} />
    <CylinderCollider args={[.43, .42]} position={[-2.85, .42, 2.55]} />
    <CylinderCollider args={[.43, .48]} position={[3.05, .48, -2.55]} />
    <CuboidCollider args={[.62, .22, .4]} position={[-2.85, .28, 12.15]} />
    <CuboidCollider args={[2.38, 1.08, 1.98]} position={[-6.35, 1.28, 16.2]} />
    <CuboidCollider args={[2.58, .28, .58]} position={[-6.35, .55, 18.85]} />
    <CuboidCollider args={[.88, .38, .2]} position={[-10.15, .48, 16.5]} />
    <CylinderCollider args={[.82, .5]} position={[-9.35, .58, 19.25]} />
    <CylinderCollider args={[.29, .48]} position={[-8.4, .48, 19.55]} />
    <CylinderCollider args={[.29, .48]} position={[-7.5, .48, 19.55]} />
    <CuboidCollider args={[2.42, .18, 1.84]} position={[8.1, .28, 16.05]} />
    {[-2.05, 2.05].flatMap((x) => [-1.35, 1.35].map((z) =>
      <CuboidCollider key={x + ":" + z} args={[.11, 1.48, .11]} position={[8.1 + x, 1.72, 16.05 + z]} />
    ))}
  </RigidBody>;
}

type NavigationTarget = { id: string; label: string; x: number; z: number };
// A schematic visitor map of the Raigad plateau. Coordinates are scene-layout
// anchors, not georeferenced survey coordinates; map placement will be calibrated
// against ASI/site-plan data in the survey phase.
const MAP_DESTINATIONS = [
  { id: "maha-darwaja", label: "Maha Darwaja", x: 50, y: 51, worldX: 0, worldZ: -7 },
  { id: "raj-sabha", label: "Raj Sabha & Simhasana", x: 51, y: 39, worldX: 0, worldZ: -31 },
  { id: "nagarkhana", label: "Nagarkhana Darwaja", x: 51, y: 43, worldX: 0, worldZ: -26 },
  { id: "bazar-peth", label: "Bazar Peth", x: 38, y: 47, worldX: -8, worldZ: -22 },
  { id: "gangasagar", label: "Gangasagar Lake", x: 24, y: 55, worldX: -20, worldZ: -16 },
  { id: "jagdishwar", label: "Jagdishwar Temple", x: 70, y: 47, worldX: 15, worldZ: -22 },
  { id: "samadhi", label: "Shivaji Maharaj Samadhi", x: 75, y: 55, worldX: 18, worldZ: -15 },
  { id: "hirkani-buruj", label: "Hirkani Buruj", x: 16, y: 72, worldX: -24, worldZ: -6 },
  { id: "takmak-tok", label: "Takmak Tok", x: 86, y: 22, worldX: 25, worldZ: -35 },
  { id: "palkhi-darwaja", label: "Palkhi Darwaja", x: 65, y: 31, worldX: 9, worldZ: -39 },
  { id: "meena-darwaja", label: "Meena Darwaja", x: 35, y: 30, worldX: -10, worldZ: -39 },
  { id: "hatti-talav", label: "Hatti Talav", x: 29, y: 43, worldX: -15, worldZ: -24 },
  { id: "ashtapradhan-wada", label: "Ashtapradhan Wada", x: 62, y: 61, worldX: 9, worldZ: -12 }
] as const;

const RAIGAD_HERITAGE_STORY = [
{period:"Before 1656",date:"Rairi",title:"A naturally commanding hill",body:"Raigad was earlier known as Rairi. Its elevated plateau, steep escarpments and limited practical approaches gave the hill strategic value. Government of India historical material records that Shivaji Maharaj recognised its suitability as a capital site."},
{period:"1656",date:"Maratha control",title:"The transformation begins",body:"Government historical summaries state that Shivaji Maharaj captured the fort in 1656. The hill was developed into a capital stronghold, adapting the natural terrain for royal, administrative, residential, religious and logistical functions."},
{period:"Capital works",date:"Hiroji Indulkar",title:"Building a functioning capital",body:"Official historical accounts associate Raigad's reconstruction with Hiroji Indulkar. A capital required more than defensive walls: gateways, ramparts, audience spaces, royal residences, markets, temples, water storage and connected routes."},
{period:"6 June 1674",date:"Shivrajyabhishek",title:"The coronation of Chhatrapati Shivaji Maharaj",body:"Raigad became the capital of the Maratha state and the site of Shivaji Maharaj's coronation on 6 June 1674. The ceremony marked the formal assertion of sovereign kingship. The throne, Raj Sabha and Nagarkhana axis should be read in this political context."},
{period:"1674–1680",date:"A working capital",title:"Government, ceremony and daily life",body:"Raigad was a centre of rule, not merely a military outpost. Its royal complex, administrative Wadas, Bazar Peth, sacred precincts and water systems supported political, residential, commercial and ceremonial life."},
{period:"1680",date:"The passing of Shivaji Maharaj",title:"A place of remembrance",body:"Government of India historical material records that Shivaji Maharaj died at Raigad in 1680. The Samadhi makes the fort a place of remembrance as well as a major architectural and military heritage site."},
{period:"1909–today",date:"Protection and conservation",title:"Preserving the evidence",body:"Raigad has been a centrally protected monument under ASI jurisdiction since 1909. ASI excavations since 1980 have revealed residential and administrative Wadas. Conservation records include Maha Darwaza, Simhasana, Nagarkhana, Jagdishwar Temple, Bazarpet, Hathi tank walls, Palkhi Darwaja, Meena Darwaja, the Samadhi area and Ashtapradhan Wada."}
] as const;

const RAIGAD_GUIDE_DETAIL: Record<string,{architecture:string; significance:string; details:string[]}> = {
"maha-darwaja":{architecture:"A fortified gateway is a sequence of approach, threshold, passage and protected ground beyond. Its position, defensive turns, masonry and relationship to the ridge matter as much as the arch. This 3D asset is interpretive, not a measured reconstruction.",significance:"The Raigad District Administration identifies Maha Darwaja as the main pathway into the fort. It is the starting point for understanding access control and defensive planning.",details:["Read the gateway together with the approach slope, ramparts and bastions.","Notice the massive stonework and controlled passage width.","The mountain terrain is part of the defensive system, not just a backdrop."]},
"raj-sabha":{architecture:"The royal audience court is organised around the throne position and its alignment toward Nagarkhana Darwaja. The spatial axis is better supported than speculative ornament or lost elevations.",significance:"The coronation at Raigad in 1674 made the royal court a symbol of sovereign authority and state ceremony.",details:["The throne-facing axis links the royal seat with Nagarkhana Darwaja.","The court served public audience, ceremony and state representation.","The district tourism description notes an acoustic arrangement; this experience does not simulate its exact performance."]},
"nagarkhana":{architecture:"The gateway is interpreted as part of the royal court composition. The original instrument chamber, timber fittings and lost elevations require documentary or measured evidence.",significance:"The Ministry of Culture lists Nagarkhana among the structures conserved by ASI. Its alignment with the throne is a defining feature of the royal court.",details:["Study the direct visual relationship with the throne position.","The name connects the gateway with ceremonial music or announcement.","Read it together with Raj Sabha, not as a detached monument."]},
"bazar-peth":{architecture:"The current scene uses a schematic linear street and repeated building plots. Archaeological evidence supports the market precinct, but not the exact shopfronts, upper floors or dimensions shown here.",significance:"ASI conservation records specifically include Bazarpet. It demonstrates the commercial and everyday life required to sustain a capital.",details:["A functioning capital required markets, crafts, supplies and storage.","Street organisation connected civic life with royal and residential precincts.","Surviving foundations are stronger evidence than invented facade detail."]},
"gangasagar":{architecture:"The current model uses a stylised masonry-edged water body. A rigorous reconstruction needs measured tank sections, catchment mapping, drainage paths and archaeological documentation.",significance:"The Raigad District Administration identifies Gangasagar as an artificial lake associated with the fort. Water security was essential to a hilltop settlement.",details:["Water storage was strategic infrastructure, not merely scenery.","Catchment, storage capacity, access and maintenance all mattered.","Read Gangasagar with Hatti Talav and other tanks."]},
"jagdishwar":{architecture:"A measured reconstruction should separately document plinth, mandapa, sanctum, roof form, carved elements and later repairs. The current model is contextual, not sculpturally complete.",significance:"Jagdishwar Temple, dedicated to Lord Shiva, is one of the major surviving sacred structures and is named in ASI conservation records.",details:["The temple forms part of Raigad's sacred landscape.","Surviving fabric and conservation records should guide detail.","Visitors should respect worship and conservation rules."]},
"samadhi":{architecture:"The memorial is represented with restraint. This digital marker indicates the precinct; it does not claim a complete measured reconstruction of the memorial landscape.",significance:"Shivaji Maharaj's Samadhi is a major place of remembrance. Raigad was his capital and the place where he died in 1680.",details:["Treat this precinct as a place of remembrance, not a game objective.","The site has deep cultural and devotional importance.","Keep movement respectful and follow local instructions."]},
"hirkani-buruj":{architecture:"A bastion projects from a defensive wall to extend observation and defence. Here the escarpment itself is part of the fortification. The digital cliff is schematic, not survey-derived.",significance:"The district administration identifies Hirkani Buruj as a famous bastion constructed over a huge steep cliff. The Hirkani account is remembered in local tradition and should be labelled as legend where retold.",details:["Terrain and masonry work together as one defensive system.","Distinguish local legend from archaeological evidence.","The real cliff edge is hazardous; stay behind official barriers."]},
"takmak-tok":{architecture:"This is primarily a landform and viewpoint. A faithful model requires a surveyed digital elevation model and verified cliff-edge line, not procedural terrain.",significance:"Takmak Tok is listed among Raigad's visitor attractions and illustrates the fort's dramatic escarpments and valley outlook.",details:["The steep escarpments limited practical approaches.","The view reveals the relationship between fort, valleys and Sahyadri ridgelines.","Never cross barriers or approach the real cliff edge."]},
"palkhi-darwaja":{architecture:"The model is a schematic orientation aid. A full reconstruction needs verified plan geometry, surviving fabric records, elevations and evidence for original gate fittings.",significance:"The Ministry of Culture lists Palkhi Darwaja among ASI-conserved structures and identifies it as one of the entrances to the fortified royal complex.",details:["The royal complex was fortified and had controlled entrances.","Read this gateway in relation to the citadel and its circulation.","Exact dimensions require ASI drawings or measured survey."]},
"meena-darwaja":{architecture:"The current placement is schematic. A complete model needs verified plans, elevations, surviving masonry records and evidence for gate leaves and fittings.",significance:"Meena Darwaja is named in the Ministry of Culture's conservation summary and description of the royal complex.",details:["The official account identifies it as one of the royal complex entrances.","Multiple entrances enabled controlled movement through the citadel.","Do not infer room functions without archaeological or documentary evidence."]},
"hatti-talav":{architecture:"A rigorous tank model needs basin dimensions, steps, retaining-wall construction, inlet and overflow details, waterproofing evidence and catchment relationships.",significance:"The Ministry of Culture's 2024 conservation record specifically mentions Hathi tank walls. Water systems underpinned the resilience of the capital.",details:["Water infrastructure sustained people, animals and daily activity.","Compare tank location with buildings, routes and catchment terrain.","The animated ripples are an atmospheric effect, not a hydrological reconstruction."]},
"ashtapradhan-wada":{architecture:"A wada complex may include courtyards, rooms, service spaces and circulation passages. Model each element only where excavation plans, conservation drawings or measured remains support it.",significance:"ASI excavations have revealed residential and administrative Wadas; Ashtapradhan Wada is named in the conservation record.",details:["The precinct points to the institutions needed to govern a kingdom.","ASI lists Ashtapradhanwada among structures conserved at Raigad.","Avoid assigning specific occupants or room functions without evidence."]}
};

const RAIGAD_GUIDE: Record<string, { era: string; description: string; visitorNote: string }> = {
"maha-darwaja":{era:"Main fortified entrance",description:"The principal gateway and historic approach into the hilltop fort. Its defensive setting controlled access to the plateau.",visitorNote:"Notice the massive stone gateway and its relationship to the ridge."},
"raj-sabha":{era:"Royal precinct · 17th century",description:"The royal audience hall contains the place of the throne. The durbar was arranged in relation to the Nagarkhana gateway, with acoustics designed to carry sound toward the throne.",visitorNote:"Observe the alignment between the throne position and Nagarkhana Darwaja."},
"nagarkhana":{era:"Royal ceremonial gateway",description:"The Nagarkhana Darwaja faces the throne within the royal durbar. Government tourism material describes the acoustic arrangement between doorway and throne.",visitorNote:"Stand in the royal court and notice the visual and acoustic axis."},
"bazar-peth":{era:"Historic market street",description:"The remains of the fort's market street form part of its excavated and conserved settlement, showing the civic and commercial life of the capital.",visitorNote:"Explore the long street alignment and repeated building plots."},
"gangasagar":{era:"Water infrastructure",description:"Gangasagar is the artificial lake associated with the fort. Water storage was essential to sustaining a hilltop capital.",visitorNote:"Read the lake alongside the fort's other tanks and water-management features."},
"jagdishwar":{era:"Sacred precinct",description:"Jagdishwar Temple is one of the major heritage structures on the plateau and part of the fort's religious landscape.",visitorNote:"Approach respectfully. This model is interpretive, not a measured reconstruction."},
"samadhi":{era:"Memorial precinct",description:"The samadhi of Chhatrapati Shivaji Maharaj is one of Raigad's most significant places of remembrance.",visitorNote:"Treat this as a place of respect and remembrance."},
"hirkani-buruj":{era:"Cliff-edge bastion",description:"Hirkani Buruj is a celebrated bastion built over a steep cliff and is among the fort's best-known defensive landmarks.",visitorNote:"The real cliff edge is hazardous. Follow site barriers and safety instructions."},
"takmak-tok":{era:"Cliff-edge viewpoint",description:"Takmak Tok is a dramatic cliff-edge point associated with Raigad's steep natural defenses and expansive views.",visitorNote:"The real viewpoint has serious fall hazards. Follow local safety instructions."},
"palkhi-darwaja":{era:"Historic royal gateway",description:"Palkhi Darwaja is among the historic structures identified in the ASI conservation programme at Raigad.",visitorNote:"Explore its relationship to the royal precinct and movement routes."},
"meena-darwaja":{era:"Historic gateway",description:"Meena Darwaja is one of the historic structures identified in the fort's conservation record.",visitorNote:"Its exact dimensions and alignment in this prototype are not survey-verified."},
"hatti-talav":{era:"Water infrastructure",description:"Hatti Talav is a named water feature in the fort precinct. Tanks and cisterns were vital to the resilience of a hilltop settlement.",visitorNote:"Compare water features with the terrain and settlement areas."},
"ashtapradhan-wada":{era:"Administrative precinct",description:"ASI excavations at Raigad have revealed residential and administrative structures known as Wadas, including the Ashtapradhan Wada area.",visitorNote:"This marker identifies the precinct; detailed measured reconstruction remains future work."}
};
function findRidingPath(startX: number, startZ: number, endX: number, endZ: number): Array<{ x: number; z: number }> {
  const step = 2.0, minX = -138, minZ = -138, width = 139, height = 139;
  const toCell = (x: number, z: number) => ({
    x: THREE.MathUtils.clamp(Math.round((x - minX) / step), 0, width - 1),
    z: THREE.MathUtils.clamp(Math.round((z - minZ) / step), 0, height - 1)
  });
  const toIndex = (x: number, z: number) => z * width + x;
  const start = toCell(startX, startZ), goal = toCell(endX, endZ);
  const blocked = (gx: number, gz: number, allowStart = false) => {
    if (gx < 0 || gx >= width || gz < 0 || gz >= height) return true;
    const x = minX + gx * step, z = minZ + gz * step;
    if (z > RAMPART_CORRIDOR.minZ && z < RAMPART_CORRIDOR.maxZ && (x < RAMPART_CORRIDOR.minX + .3 || x > RAMPART_CORRIDOR.maxX - .3)) return true;
    if (allowStart) return false;
    return WORLD_OBSTACLES.some((obstacle) => Math.hypot(x - obstacle.x, z - obstacle.z) < obstacle.radius + .72);
  };
  const queue = [toIndex(start.x, start.z)];
  const previous = new Int32Array(width * height).fill(-1);
  const seen = new Uint8Array(width * height);
  const startIndex = queue[0];
  seen[startIndex] = 1;
  const goalIndex = toIndex(goal.x, goal.z);
  const directions = [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]] as const;
  let found = -1;
  let nearest = startIndex;
  let nearestDistance = Math.hypot(start.x - goal.x, start.z - goal.z);
  for (let cursor = 0; cursor < queue.length; cursor++) {
    const current = queue[cursor];
    const gx = current % width, gz = Math.floor(current / width);
    const distanceToGoal = Math.hypot(gx - goal.x, gz - goal.z);
    if (distanceToGoal < nearestDistance) { nearest = current; nearestDistance = distanceToGoal; }
    if (current === goalIndex) { found = current; break; }
    for (const [dx, dz] of directions) {
      const nx = gx + dx, nz = gz + dz;
      if (nx < 0 || nx >= width || nz < 0 || nz >= height) continue;
      const next = toIndex(nx, nz);
      if (seen[next] || blocked(nx, nz)) continue;
      if (dx !== 0 && dz !== 0 && (blocked(gx + dx, gz) || blocked(gx, gz + dz))) continue;
      seen[next] = 1;
      previous[next] = current;
      queue.push(next);
    }
  }
  if (found < 0) found = nearest;
  const cells: number[] = [];
  for (let at = found; at !== startIndex && at >= 0; at = previous[at]) cells.push(at);
  cells.reverse();
  return cells.map((index) => ({ x: minX + (index % width) * step, z: minZ + Math.floor(index / width) * step }));
}

function SeasonalWeather({ season, profile }: { season: "monsoon" | "winter" | "spring" | "summer"; profile: GraphicsProfile }) {
  const particles = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const count = profile === "high" ? 112 : profile === "balanced" ? 64 : 32;
  const palette = {
    monsoon: { color: "#a9c7d0", sky: "#9bb8c2", ground: "#34483c", speed: 8.2, opacity: .42 },
    winter: { color: "#e2e8df", sky: "#c4d4d8", ground: "#59645a", speed: 1.65, opacity: .8 },
    spring: { color: "#e7a6a0", sky: "#e4c6a9", ground: "#526e48", speed: 1.15, opacity: .78 },
    summer: { color: "#d9b46d", sky: "#e8c18b", ground: "#806343", speed: .72, opacity: .5 }
  }[season];
  useFrame(({ clock }) => {
    const mesh = particles.current;
    if (!mesh) return;
    for (let i = 0; i < count; i++) {
      const seed = i * 12.9898;
      const x = Math.sin(seed) * 19;
      const z = ((i * 7.31) % 58) - 29;
      const drift = Math.sin(clock.elapsedTime * .42 + seed) * (season === "monsoon" ? .12 : .65);
      let y = ((i * 3.77 - clock.elapsedTime * palette.speed) % 18 + 18) % 18 - 2;
      if (season === "winter") y = ((i * 3.77 - clock.elapsedTime * palette.speed) % 16 + 16) % 16 - 1;
      if (season === "spring") y = ((i * 3.77 - clock.elapsedTime * palette.speed) % 13 + 13) % 13 - 1;
      if (season === "summer") y = ((i * 3.77 + clock.elapsedTime * palette.speed) % 15 + 15) % 15 - 1;
      dummy.position.set(x + drift, y, z);
      dummy.rotation.set(clock.elapsedTime * .2 + seed, clock.elapsedTime * .13, clock.elapsedTime * .3 + seed);
      const size = season === "monsoon" ? .018 : season === "winter" ? .045 : season === "spring" ? .065 : .025;
      dummy.scale.set(season === "monsoon" ? size : size * 1.3, season === "monsoon" ? .42 : size, size);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });
  return <group>
    <hemisphereLight args={[palette.sky, palette.ground, season === "monsoon" ? .42 : .3]} />
    <instancedMesh ref={particles} args={[undefined, undefined, count]} frustumCulled={false}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color={palette.color} transparent opacity={palette.opacity} roughness={1} />
    </instancedMesh>
  </group>;
}

function RaigadPond({ position, size = [4.2, 2.8] }: { position: [number, number, number]; size?: [number, number] }) {
  const ripples = useRef<Array<THREE.Mesh | null>>([]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    ripples.current.forEach((ring, index) => {
      if (!ring) return;
      const phase = (t * .12 + index / 3) % 1;
      const scale = .25 + phase * .9;
      ring.scale.set(scale, scale, 1);
      const material = ring.material as THREE.MeshBasicMaterial;
      material.opacity = (1 - phase) * .2;
    });
  });
  return <group position={position}>
    <mesh position={[0,-.04,0]} receiveShadow>
      <boxGeometry args={[size[0] + .72,.3,size[1] + .72]} />
      <meshStandardMaterial color="#71614d" roughness={1} />
    </mesh>
    <mesh position={[0,.12,0]}>
      <boxGeometry args={[size[0],.055,size[1]]} />
      <meshStandardMaterial color="#193b43" roughness={.16} metalness={.18} />
    </mesh>
    {[-1,1].map((side) => <mesh key={"x"+side} position={[side*(size[0]/2+.13),.22,0]} castShadow>
      <boxGeometry args={[.24,.25,size[1]+.45]} />
      <meshStandardMaterial color="#a18a6a" roughness={.96} />
    </mesh>)}
    {[-1,1].map((side) => <mesh key={"z"+side} position={[0,.22,side*(size[1]/2+.13)]} castShadow>
      <boxGeometry args={[size[0]+.45,.25,.24]} />
      <meshStandardMaterial color="#927b5d" roughness={.96} />
    </mesh>)}
    {[0,1,2].map((index) => <mesh key={"ripple"+index} ref={(node) => { ripples.current[index] = node; }} position={[0,.16+index*.002,0]} rotation={[-Math.PI/2,0,0]}>
      <torusGeometry args={[.7,.012,5,32]} />
      <meshBasicMaterial color="#b4d8d2" transparent opacity={.16} depthWrite={false} />
    </mesh>)}
    <mesh position={[-size[0]*.18,.17,-size[1]*.12]} rotation={[-Math.PI/2,0,-.28]}>
      <planeGeometry args={[.72,.035]} />
      <meshBasicMaterial color="#d2e4d7" transparent opacity={.3} depthWrite={false} />
    </mesh>
  </group>;
}

function RaigadCitadel() {
  const wallPath: [number, number][] = [[-18,-6],[-15,-15],[-6,-18],[7,-17],[17,-10],[19,1],[15,11],[6,17],[-7,16],[-18,8]];
  const wallSegments = wallPath.map((point, index) => {
    const next = wallPath[(index + 1) % wallPath.length];
    const dx = next[0] - point[0], dz = next[1] - point[1];
    return { x: (point[0] + next[0]) / 2, z: (point[1] + next[1]) / 2, length: Math.hypot(dx, dz), angle: Math.atan2(-dz, dx) };
  });
  return <group position={[0, -1.16, -38]}>
    {/* Irregular plateau enclosure, battered basalt curtain walls and crenellated walkways. */}
    {wallSegments.map((wall, index) => <group key={index} position={[wall.x, 0, wall.z]} rotation={[0, wall.angle, 0]}>
      <mesh position={[0, 1.18, 0]} castShadow receiveShadow><boxGeometry args={[wall.length, 2.36, .86]} /><meshStandardMaterial color="#5d5141" roughness={.99} /></mesh>
      {Array.from({ length: Math.max(2, Math.floor(wall.length / 1.05)) }, (_, block) => <mesh key={block} position={[-wall.length / 2 + .55 + block * 1.05, .34 + (block % 2) * .025, .45]} castShadow receiveShadow>
        <boxGeometry args={[.98, .62, .16]} /><meshStandardMaterial color={["#78664f","#927b5d","#6c5b48","#9a8465"][(block + index) % 4]} roughness={.98} />
      </mesh>)}
      {Array.from({ length: Math.max(2, Math.floor(wall.length / 1.55)) }, (_, merlon) => <mesh key={"m"+merlon} position={[-wall.length / 2 + .8 + merlon * 1.55, 2.52, 0]} castShadow>
        <boxGeometry args={[.72, .55, 1.02]} /><meshStandardMaterial color="#8e795d" roughness={.98} />
      </mesh>)}
    </group>)}
    {wallPath.filter((_, index) => index % 2 === 0).map(([x,z], index) => <group key={index} position={[x,0,z]}>
      <mesh position={[0,2.15,0]} castShadow receiveShadow><cylinderGeometry args={[1.12,1.48,4.3,12]} /><meshStandardMaterial color="#625440" roughness={.98} /></mesh>
      <mesh position={[0,4.35,0]} castShadow><cylinderGeometry args={[1.35,1.35,.28,12]} /><meshStandardMaterial color="#9b8260" roughness={.96} /></mesh>
      {Array.from({length:8},(_,i)=>{const a=i*Math.PI/4;return <mesh key={i} position={[Math.cos(a)*1.28,4.7,Math.sin(a)*1.28]}><boxGeometry args={[.35,.48,.42]}/><meshStandardMaterial color="#8b7557" roughness={.98}/></mesh>;})}
    </group>)}
    {/* Rajsabha plinth and column rhythm, intentionally represented as surviving stonework. */}
    <mesh position={[0,.28,0]} castShadow receiveShadow><boxGeometry args={[11,.55,8.2]}/><meshStandardMaterial color="#7c6b54" roughness={1}/></mesh>
    <mesh position={[0,.59,0]} castShadow receiveShadow><boxGeometry args={[10.5,.14,7.8]}/><meshStandardMaterial color="#a18a6b" roughness={.97}/></mesh>
    {[-4.2,-2.5,-.85,.85,2.5,4.2].flatMap((x)=>[-2.65,2.65].map((z)=> <group key={x+":"+z} position={[x,0,z]}>
      <mesh position={[0,1.5,0]} castShadow><cylinderGeometry args={[.22,.28,3,8]}/><meshStandardMaterial color="#927b5d" roughness={.96}/></mesh>
      <mesh position={[0,3.06,0]} castShadow><boxGeometry args={[.58,.18,.58]}/><meshStandardMaterial color="#aa916e" roughness={.94}/></mesh>
    </group>))}
    <mesh position={[0,3.28,0]} castShadow><boxGeometry args={[10.2,.28,7.6]}/><meshStandardMaterial color="#756149" roughness={.98}/></mesh>
    {/* Nagarkhana-like entrance block facing the royal court. */}
    <group position={[0,0,-8.8]}>
      <mesh position={[0,2.05,0]} castShadow receiveShadow><boxGeometry args={[5.8,4.1,1.3]}/><meshStandardMaterial color="#675741" roughness={.98}/></mesh>
      <mesh position={[0,1.6,.68]}><boxGeometry args={[1.65,2.75,.08]}/><meshStandardMaterial color="#251f18" roughness={1}/></mesh>
      <mesh position={[0,4.18,0]} castShadow><boxGeometry args={[6.2,.32,1.65]}/><meshStandardMaterial color="#a18a68" roughness={.95}/></mesh>
      {[-2.35,-1.55,-.78,0,.78,1.55,2.35].map((x)=> <mesh key={x} position={[x,4.48,0]} castShadow><boxGeometry args={[.5,.5,1.45]}/><meshStandardMaterial color="#927b5d" roughness={.98}/></mesh>)}
    </group>
    {/* Gangasagar and Hatti Talav: separate masonry tanks with restrained animated water. */}
    <RaigadPond position={[-10.5,.05,-5.8]} size={[4.2,2.8]} />
    <RaigadPond position={[-15.1,.05,3.8]} size={[2.55,1.8]} />
    {/* Jagadishwar-inspired stone shrine silhouette on the citadel's eastern court. */}
    <group position={[11,0,-5.2]}>
      <mesh position={[0,.25,0]} castShadow><boxGeometry args={[4,.5,4]}/><meshStandardMaterial color="#75634c" roughness={1}/></mesh>
      <mesh position={[0,1.2,0]} castShadow><boxGeometry args={[2.7,1.5,2.7]}/><meshStandardMaterial color="#897457" roughness={.97}/></mesh>
      <mesh position={[0,2.5,0]} castShadow><coneGeometry args={[1.55,1.5,8]}/><meshStandardMaterial color="#6d5b45" roughness={.96}/></mesh>
      <mesh position={[0,3.35,0]}><sphereGeometry args={[.16,12,8]}/><meshStandardMaterial color="#b69a70" metalness={.25} roughness={.6}/></mesh>
    </group>
    {/* Bazaar peth: two disciplined rows of stone shop plinths facing a central lane. */}
    {[-1,1].flatMap((side)=>Array.from({length:5},(_,i)=> <group key={side+":"+i} position={[side*7.2,.05,7+i*2.15]}>
      <mesh position={[0,.45,0]} castShadow><boxGeometry args={[2.2,.9,1.05]}/><meshStandardMaterial color="#746149" roughness={.98}/></mesh>
      <mesh position={[0,.96,0]} castShadow><boxGeometry args={[2.45,.14,1.25]}/><meshStandardMaterial color="#a18a68" roughness={.95}/></mesh>
      <mesh position={[0,1.62,0]} castShadow><boxGeometry args={[.14,1.25,.14]}/><meshStandardMaterial color="#927b5d" roughness={.98}/></mesh>
    </group>))}
  </group>;
}


function FlowingRiverMaterial({ tint }: { tint: string }) {
  const material = useMemo(() => {
    const mat = new THREE.MeshStandardMaterial({
      color: tint,
      roughness: .19,
      metalness: .12,
      transparent: true,
      opacity: .92
    });
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uRiverTime = { value: 0 };
      shader.vertexShader = shader.vertexShader.replace(
        "#include <common>",
        "#include <common>\nuniform float uRiverTime;"
      );
      shader.vertexShader = shader.vertexShader.replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
          float riverWaveA = sin(position.x * 3.2 + position.z * 1.8 - uRiverTime * 1.7);
          float riverWaveB = sin(position.x * 6.4 - position.z * 2.7 - uRiverTime * 2.35);
          transformed.y += (riverWaveA * 0.012 + riverWaveB * 0.006);`
      );
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <common>",
        "#include <common>\nuniform float uRiverTime;"
      );
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <color_fragment>",
        `#include <color_fragment>
          float flowBands = sin(gl_FragCoord.x * 0.035 + gl_FragCoord.y * 0.012 - uRiverTime * 3.4);
          float fineGlints = smoothstep(0.91, 0.99, sin(gl_FragCoord.x * 0.071 - gl_FragCoord.y * 0.023 - uRiverTime * 4.8));
          diffuseColor.rgb += vec3(0.045, 0.105, 0.12) * max(0.0, flowBands) * 0.22;
          diffuseColor.rgb += vec3(0.32, 0.42, 0.39) * fineGlints * 0.16;`
      );
      mat.userData.shader = shader;
    };
    mat.customProgramCacheKey = () => "sahyadri-river-flow-v1";
    return mat;
  }, [tint]);
  useFrame(({ clock }) => {
    const shader = material.userData.shader as { uniforms?: { uRiverTime?: { value: number } } } | undefined;
    if (shader?.uniforms?.uRiverTime) shader.uniforms.uRiverTime.value = clock.elapsedTime;
  });
  useEffect(() => () => material.dispose(), [material]);
  return <primitive object={material} attach="material" />;
}

function VillageWell({ position, variant = 0 }: { position: [number, number, number]; variant?: number }) {
  const pulley = useRef<THREE.Group>(null);
  const bucket = useRef<THREE.Group>(null);
  const water = useRef<THREE.Mesh>(null);
  const canopy = useRef<THREE.Group>(null);
  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime;
    if (pulley.current) pulley.current.rotation.x = t * .38;
    if (bucket.current) {
      bucket.current.position.y = 1.28 + Math.sin(t * .72 + variant) * .035;
      bucket.current.rotation.z = Math.sin(t * .72 + variant) * .035;
    }
    if (water.current) {
      const material = water.current.material as THREE.MeshStandardMaterial;
      material.opacity = .72 + Math.sin(t * 1.6 + variant) * .07;
    }
    if (canopy.current) canopy.current.rotation.y = Math.sin(t * .22 + variant) * .012;
  });
  const stones = useMemo(() => Array.from({ length: 18 }, (_, i) => ({
    angle: (i / 18) * Math.PI * 2,
    shade: ["#89775e", "#9b896e", "#76664f", "#a18e71"][i % 4],
    y: .22 + (i % 2) * .28
  })), []);
  return <group position={position} scale={1.48}>
    {/* Broad dressed-stone plinth and concentric masonry courses */}
    <mesh position={[0,.08,0]} castShadow receiveShadow><cylinderGeometry args={[1.48,1.58,.18,24]}/><meshStandardMaterial color="#5f5749" roughness={1}/></mesh>
    <mesh position={[0,.26,0]} castShadow receiveShadow><cylinderGeometry args={[1.28,1.38,.24,24]}/><meshStandardMaterial color="#88765e" roughness={.96}/></mesh>
    <mesh position={[0,.55,0]} castShadow receiveShadow><cylinderGeometry args={[1.04,1.12,.56,24,1,true]}/><meshStandardMaterial color="#8c7a61" roughness={.98} side={THREE.DoubleSide}/></mesh>
    {stones.map((stone,i)=><mesh key={"well-stone-"+i} position={[Math.cos(stone.angle)*1.08,stone.y,Math.sin(stone.angle)*1.08]} rotation={[0,-stone.angle,0]} castShadow receiveShadow>
      <boxGeometry args={[.39,.22,.2]}/><meshStandardMaterial color={stone.shade} roughness={.98}/>
    </mesh>)}
    <mesh position={[0,.88,0]} castShadow><torusGeometry args={[1.1,.14,8,28]}/><meshStandardMaterial color="#b3a083" roughness={.9}/></mesh>
    <mesh position={[0,.92,0]}><torusGeometry args={[.86,.035,6,28]}/><meshStandardMaterial color="#6e604d" roughness={1}/></mesh>
    {/* Deep water shaft with moving highlights */}
    <mesh position={[0,.48,0]}><cylinderGeometry args={[.88,.88,.035,32]}/><meshStandardMaterial color="#162f38" roughness={.2} metalness={.16}/></mesh>
    <mesh ref={water} position={[0,.505,0]}><circleGeometry args={[.78,40]}/><meshStandardMaterial color="#438c98" roughness={.16} metalness={.18} transparent opacity={.78}/></mesh>
    {[.28,.49,.68].map((r,i)=><mesh key={"well-ripple-"+i} position={[0,.515+i*.001,0]} rotation={[-Math.PI/2,0,0]}><torusGeometry args={[r,.009,5,40]}/><meshStandardMaterial color="#9ac6c1" transparent opacity={.22-i*.045} roughness={.22}/></mesh>)}
    {/* Four carved timber uprights and a tiled pitched canopy */}
    {[-1,1].flatMap(x=>[-1,1].map(z=><group key={x+":"+z} position={[x*.92,0,z*.72]}>
      <mesh position={[0,1.48,0]} castShadow><boxGeometry args={[.17,1.42,.17]}/><meshStandardMaterial color="#493326" roughness={.9}/></mesh>
      <mesh position={[0,.83,0]}><boxGeometry args={[.25,.12,.25]}/><meshStandardMaterial color="#98774f" roughness={.85}/></mesh>
      <mesh position={[0,2.17,0]}><boxGeometry args={[.28,.12,.28]}/><meshStandardMaterial color="#a08056" roughness={.82}/></mesh>
    </group>))}
    <group ref={canopy} position={[0,2.36,0]}>
      <mesh position={[0,.08,0]} castShadow><coneGeometry args={[1.55,.58,4,1]}/><meshStandardMaterial color="#65513b" roughness={.98} flatShading/></mesh>
      <mesh position={[0,.29,0]}><coneGeometry args={[.42,.24,4,1]}/><meshStandardMaterial color="#9b7b52" roughness={.94}/></mesh>
      <mesh position={[0,.47,0]}><sphereGeometry args={[.09,10,8]}/><meshStandardMaterial color="#c0a16d" metalness={.35} roughness={.5}/></mesh>
      {[-1,1].map(side=><mesh key={side} position={[side*.68,-.16,0]} rotation={[0,0,side*.5]}><boxGeometry args={[.8,.08,.1]}/><meshStandardMaterial color="#8a6b48" roughness={.9}/></mesh>)}
    </group>
    {/* Working crossbar, crank, rope and hanging wooden bucket */}
    <mesh position={[0,2.02,0]}><boxGeometry args={[2.15,.14,.14]}/><meshStandardMaterial color="#4b3425" roughness={.9}/></mesh>
    <group ref={pulley} position={[0,1.98,-.02]} rotation={[Math.PI/2,0,0]}>
      <mesh><cylinderGeometry args={[.24,.24,.16,16]}/><meshStandardMaterial color="#78583b" roughness={.88}/></mesh>
      <mesh><torusGeometry args={[.2,.035,6,20]}/><meshStandardMaterial color="#b18b59" metalness={.3} roughness={.65}/></mesh>
      {Array.from({length:8},(_,i)=><mesh key={i} rotation={[0,0,i*Math.PI/4]}><boxGeometry args={[.42,.035,.07]}/><meshStandardMaterial color="#65472e" roughness={.9}/></mesh>)}
    </group>
    <mesh position={[0,1.45,.02]}><cylinderGeometry args={[.018,.018,.95,7]}/><meshStandardMaterial color="#a58a63" roughness={.9}/></mesh>
    <mesh position={[0,1.02,.02]}><torusGeometry args={[.17,.014,5,16]}/><meshStandardMaterial color="#a58a63" roughness={.9}/></mesh>
    <group ref={bucket} position={[0,1.28,.02]}>
      <mesh castShadow><cylinderGeometry args={[.17,.125,.27,12,1,true]}/><meshStandardMaterial color="#69482f" roughness={.9} side={THREE.DoubleSide}/></mesh>
      <mesh position={[0,-.14,0]}><cylinderGeometry args={[.13,.13,.035,12]}/><meshStandardMaterial color="#523824" roughness={.9}/></mesh>
      <mesh position={[0,.13,0]}><torusGeometry args={[.17,.018,5,16]}/><meshStandardMaterial color="#b08a55" metalness={.5} roughness={.45}/></mesh>
      <mesh position={[0,.1,0]}><torusGeometry args={[.14,.012,5,16]}/><meshStandardMaterial color="#9b774d" roughness={.8}/></mesh>
    </group>
    {/* Stone drinking trough and worn stepping slabs */}
    <mesh position={[1.72,.18,.22]} castShadow><boxGeometry args={[.72,.32,.54]}/><meshStandardMaterial color="#82745e" roughness={.98}/></mesh>
    <mesh position={[1.72,.36,.22]}><boxGeometry args={[.58,.035,.39]}/><meshStandardMaterial color="#43818a" roughness={.22} metalness={.1}/></mesh>
    {[-.9,-.3,.3,.9].map((x,i)=><mesh key={"well-paver-"+i} position={[x,.055,1.55]} rotation={[0,(i%2)*.12,0]} receiveShadow><boxGeometry args={[.48,.11,.42]}/><meshStandardMaterial color="#8b7b63" roughness={1}/></mesh>)}
    {/* Carved corner blocks and brass maker's mark */}
    {[-1,1].map(side=><mesh key={"well-cap-"+side} position={[side*1.02,.94,0]}><boxGeometry args={[.2,.12,.2]}/><meshStandardMaterial color="#c0a77e" roughness={.9}/></mesh>)}
    <mesh position={[0,.68,1.105]}><boxGeometry args={[.2,.12,.025]}/><meshStandardMaterial color="#b18d58" metalness={.55} roughness={.42}/></mesh>
  </group>;
}

function RegionalLandscape() {
  const forestTrees = useMemo(() => Array.from({ length: 128 }, (_, i) => {
    const x = Math.sin(i * 127.1) * 61;
    const z = Math.cos(i * 311.7) * 61;
    const nearFort = Math.hypot(x, z + 30) < 20;
    const nearRiver = Math.abs(x - Math.sin(z * .055) * 19) < 7;
    return { x, z, scale: .65 + ((i * 17) % 11) / 14, visible: !nearFort && !nearRiver };
  }).filter((tree) => tree.visible), []);
  const grass = useMemo(() => Array.from({ length: 1800 }, (_, i) => ({
    x: Math.sin(i * 78.233) * 66,
    z: Math.cos(i * 19.193) * 66,
    h: .12 + ((i * 13) % 10) * .025,
    yaw: (i * 2.399) % (Math.PI * 2),
    tint: i % 5
  })), []);
  const grassRef = useRef<THREE.InstancedMesh>(null);
  useEffect(() => {
    const mesh = grassRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    const colors = ["#b2a17c", "#9caa83", "#c0b18c", "#7f927b", "#d0bd91"];
    grass.forEach((g, i) => {
      dummy.position.set(g.x, terrainHeight(g.x, g.z) + g.h * .42, g.z);
      dummy.rotation.set(0, g.yaw, .08 * Math.sin(i));
      dummy.scale.set(.055, g.h, .055);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      mesh.setColorAt(i, new THREE.Color(colors[g.tint]));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [grass]);
  const river = useMemo(() => {
    const points = Array.from({ length: 38 }, (_, i) => {
      const z = -68 + i * 3.65;
      const x = Math.sin(z * .055) * 19 + 13;
      return new THREE.Vector3(x, terrainHeight(x, z) + .055, z);
    });
    return new THREE.CatmullRomCurve3(points);
  }, []);
  const tributary = useMemo(() => new THREE.CatmullRomCurve3([
    new THREE.Vector3(-64, terrainHeight(-64, 38) + .06, 38),
    new THREE.Vector3(-43, terrainHeight(-43, 22) + .06, 22),
    new THREE.Vector3(-25, terrainHeight(-25, 13) + .06, 13),
    new THREE.Vector3(-7, terrainHeight(-7, 8) + .06, 8),
    new THREE.Vector3(4, terrainHeight(4, 2) + .06, 2)
  ]), []);
  const wells = useMemo(() => [
    { x: -29, z: 34 }, { x: 31, z: 24 }, { x: 45, z: -36 },
    { x: -49, z: -23 }, { x: 8, z: 48 }, { x: -14, z: -51 }
  ], []);
  return <group>
    <SahyadriTreeField trees={forestTrees} />
    <instancedMesh ref={grassRef} args={[undefined, undefined, grass.length]}>
      <coneGeometry args={[.42, 1, 4]} />
      <meshStandardMaterial roughness={1} vertexColors />
    </instancedMesh>
    {[river, tributary].map((curve, i) => <mesh key={"river-"+i} geometry={new THREE.TubeGeometry(curve, 180, i === 0 ? .52 : .34, 8, false)} receiveShadow>
      <FlowingRiverMaterial tint={i === 0 ? "#5c9ba8" : "#78aeb5"} />
    </mesh>)}
    {wells.map((well, i) => <VillageWell key={"well-"+i} position={[well.x, terrainHeight(well.x, well.z), well.z]} variant={i} />)}
  </group>;
}

function ForestWildlife() {
  const { camera } = useThree();
  const animals = useMemo(() => Array.from({ length: 12 }, (_, i) => ({
    id: i, x: -92 + Math.sin(i * 41.7) * 24, z: 76 + Math.cos(i * 17.3) * 24,
    phase: i * 1.71, speed: .12 + (i % 4) * .035, species: i % 3
  })), []);
  const refs = useRef<Array<THREE.Group | null>>([]);
  useFrame(({ clock }) => {
    animals.forEach((animal, i) => {
      const group = refs.current[i];
      if (!group) return;
      const dx = camera.position.x - animal.x;
      const dz = camera.position.z - animal.z;
      if (dx * dx + dz * dz > 115 * 115) { group.visible = false; return; }
      group.visible = true;
      const t = clock.elapsedTime * animal.speed + animal.phase;
      const wandering = Math.sin(t * .31) * 4.2;
      const grazing = Math.sin(t * 1.7) * .08;
      group.position.set(animal.x + wandering, terrainHeight(animal.x + wandering, animal.z + Math.cos(t * .24) * 3.2), animal.z + Math.cos(t * .24) * 3.2);
      group.rotation.y = Math.atan2(Math.cos(t * .31), -Math.sin(t * .24));
      group.rotation.z = grazing;
    });
  });
  return <group>
    {animals.map((animal, i) => <group key={animal.id} ref={(node) => { refs.current[i] = node; }}>
      <mesh position={[0,.72,0]} castShadow><capsuleGeometry args={[animal.species === 1 ? .27 : .34,.78,4,8]}/><meshStandardMaterial color={animal.species === 1 ? "#76634c" : animal.species === 2 ? "#9b8b70" : "#9c7955"} roughness={.96}/></mesh>
      <mesh position={[.05,1.22,.28]} rotation={[.25,0,0]} castShadow><sphereGeometry args={[.22,10,8]}/><meshStandardMaterial color="#8e765c" roughness={.95}/></mesh>
      {[-.2,.2].map((x) => <mesh key={x} position={[x,.3,.02]}><cylinderGeometry args={[.055,.07,.55,6]}/><meshStandardMaterial color="#5a4637"/></mesh>)}
      {animal.species === 0 && [-1,1].map((side) => <mesh key={side} position={[side*.16,1.55,.24]} rotation={[0,0,side*.25]}><cylinderGeometry args={[.025,.045,.48,5]}/><meshStandardMaterial color="#d4c5a7"/></mesh>)}
    </group>)}
  </group>;
}

function RaigadMashal({ position, rotation = 0 }: { position: [number, number, number]; rotation?: number }) {
  const flame = useRef<THREE.Group>(null);
  const glow = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (flame.current) {
      flame.current.rotation.z = Math.sin(t * 7.2 + position[0]) * .075;
      flame.current.scale.set(1 + Math.sin(t * 8.1 + position[2]) * .07, 1 + Math.sin(t * 6.4) * .12, 1);
    }
    if (glow.current) {
      const material = glow.current.material as THREE.MeshBasicMaterial;
      material.opacity = .2 + (Math.sin(t * 9.5 + position[0]) + 1) * .055;
    }
  });
  return <group position={position} rotation={[0, rotation, 0]}>
    <mesh position={[0, -.38, 0]} castShadow={false}>
      <cylinderGeometry args={[.055, .075, .82, 7]} />
      <meshStandardMaterial color="#443022" roughness={1} />
    </mesh>
    <mesh position={[0, .02, 0]}>
      <cylinderGeometry args={[.14, .11, .12, 8]} />
      <meshStandardMaterial color="#72502f" metalness={.42} roughness={.55} />
    </mesh>
    <group ref={flame} position={[0, .34, 0]}>
      <mesh>
        <coneGeometry args={[.105, .42, 7]} />
        <meshBasicMaterial color="#ff7a1b" />
      </mesh>
      <mesh position={[0, -.045, .012]} scale={[.55, .72, .55]}>
        <coneGeometry args={[.085, .3, 7]} />
        <meshBasicMaterial color="#ffe0a0" />
      </mesh>
    </group>
    <mesh ref={glow} position={[0, .3, -.025]}>
      <sphereGeometry args={[.32, 8, 6]} />
      <meshBasicMaterial color="#ff9a36" transparent opacity={.25} depthWrite={false} />
    </mesh>
    <pointLight position={[0, .36, .12]} color="#ff9b45" intensity={1.05} distance={5.2} decay={2} />
  </group>;
}

function StoneTrail() {
  const stones = useMemo(() => {
    // Interpretive riding line: a pair of blind bends keeps the gate out of
    // the direct approach sightline before the final reveal. Not a surveyed track.
    const route = new THREE.CatmullRomCurve3(
      MAHA_DARWAJA_APPROACH.trailControlPoints.map(([x, y, z]) => new THREE.Vector3(x, y, z)),
      false,
      "centripetal",
      .35
    );
    return Array.from({ length: 34 }, (_, row) => {
      const t = row / 33;
      const point = route.getPointAt(t);
      const tangent = route.getTangentAt(t);
      const heading = Math.atan2(tangent.x, tangent.z);
      const across = new THREE.Vector3(tangent.z, 0, -tangent.x).normalize();
      return Array.from({ length: 3 }, (_, col) => {
        const lateral = (col - 1) * .92 + Math.sin(row * 1.9 + col) * .09;
        const position = point.clone().addScaledVector(across, lateral);
        const width = .78 + Math.sin(row * 1.3 + col) * .1;
        const depth = .64 + Math.cos(row * .8 + col) * .08;
        return {
          x: position.x,
          z: position.z,
          y: terrainHeight(position.x, position.z) + .055,
          width,
          depth,
          turn: heading + Math.sin(row * 1.7 + col) * .035,
          tone: (row + col * 2) % 4
        };
      });
    }).flat();
  }, []);
  const paving = useMemo(() => {
    const geometry = new THREE.BoxGeometry(.78, .64, .12);
    const material = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 1 });
    const mesh = new THREE.InstancedMesh(geometry, material, stones.length);
    const dummy = new THREE.Object3D();
    const tones = ["#9b8467", "#806f59", "#927b60", "#88765e"];
    stones.forEach((stone, index) => {
      dummy.position.set(stone.x, stone.y, stone.z);
      dummy.rotation.set(-Math.PI / 2, 0, stone.turn);
      dummy.scale.set(stone.width / .78, stone.depth / .64, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
      mesh.setColorAt(index, new THREE.Color(tones[stone.tone]));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }, [stones]);
  return <primitive object={paving} />;
}

function TrailShoulders() {
  const shoulderStones = useMemo(() => {
    const route = new THREE.CatmullRomCurve3(
      MAHA_DARWAJA_APPROACH.trailControlPoints.map(([x, y, z]) => new THREE.Vector3(x, y, z)),
      false,
      "centripetal",
      .35
    );
    const geometry = new THREE.BoxGeometry(1, 1, 1);
    const material = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 1 });
    const count = 168;
    const mesh = new THREE.InstancedMesh(geometry, material, count);
    const dummy = new THREE.Object3D();
    const tones = ["#625744", "#78664e", "#8a785d", "#554c3e", "#9a8567"];
    for (let index = 0; index < count; index++) {
      const row = Math.floor(index / 2);
      const side = index % 2 === 0 ? -1 : 1;
      const t = .035 + (row / 83) * .93;
      const point = route.getPointAt(t);
      const tangent = route.getTangentAt(t);
      const across = new THREE.Vector3(tangent.z, 0, -tangent.x).normalize();
      const offset = 1.62 + ((index * 17) % 11) * .075;
      point.addScaledVector(across, side * offset);
      const width = .16 + ((index * 7) % 9) * .025;
      const height = .07 + ((index * 11) % 6) * .018;
      const depth = .2 + ((index * 13) % 8) * .035;
      dummy.position.set(point.x, terrainHeight(point.x, point.z) + height * .28, point.z);
      dummy.rotation.set(((index % 5) - 2) * .035, (index * 2.399) % (Math.PI * 2), ((index % 7) - 3) * .025);
      dummy.scale.set(width, height, depth);
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
      mesh.setColorAt(index, new THREE.Color(tones[(index * 3 + row) % tones.length]));
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }, []);
  return <primitive object={shoulderStones} />;
}

function EntranceBastions() {
  const courseTones = ["#806348", "#927858", "#78634d", "#9a8060", "#887253"];
  return <PBRStoneSurface><group>
    {ENTRANCE_BASTIONS.map((bastion) => {
      const height = bastion.height;
      const topRadius = 1.66;
      const baseRadius = 2.12;
      const parapetY = height - .18;
      const courseHeights = [height * .16, height * .43, height * .7];
      return <group key={bastion.id} position={[bastion.x, -1.2, bastion.z]}>
        {/* The paired bastions deliberately retain the documented unequal height relationship. */}
        <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[topRadius, baseRadius, height, 24]} />
          <meshStandardMaterial color="#705c45" roughness={.94} metalness={0} />
        </mesh>
        {/* Offset masonry courses articulate the battered outer face. */}
        {courseHeights.map((courseHeight, course) => Array.from({ length: 12 }, (_, index) => {
          const angle = (index / 12) * Math.PI * 2 + (course % 2) * Math.PI / 12;
          const radius = baseRadius - (courseHeight / height) * .23;
          return <mesh key={course + ":" + index}
            position={[Math.cos(angle) * radius, courseHeight, Math.sin(angle) * radius]}
            rotation={[0, -angle, 0]} castShadow receiveShadow>
            <boxGeometry args={[.82, .52, .34]} />
            <meshStandardMaterial color={courseTones[(index * 3 + course) % courseTones.length]} roughness={.98} />
          </mesh>;
        }))}
        <mesh position={[0, .2, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[2.04, 2.22, .46, 20]} />
          <meshStandardMaterial color="#8a7358" roughness={.98} />
        </mesh>
        <mesh position={[0, height - .52, 0]} castShadow>
          <cylinderGeometry args={[1.72, 1.82, .2, 20]} />
          <meshStandardMaterial color="#78634d" roughness={.96} />
        </mesh>
        <mesh position={[0, parapetY, 0]} castShadow>
          <cylinderGeometry args={[1.9, 1.9, .34, 20]} />
          <meshStandardMaterial color="#b58a60" roughness={.94} />
        </mesh>
        {Array.from({ length: 10 }, (_, i) => {
          const angle = (i / 10) * Math.PI * 2;
          return <mesh key={i} position={[Math.cos(angle) * 1.78, height + .2, Math.sin(angle) * 1.78]} rotation={[0, -angle, 0]} castShadow>
            <boxGeometry args={[.52, .62, .58]} />
            <meshStandardMaterial color={i % 2 ? "#927958" : "#9b7955"} roughness={.97} />
          </mesh>;
        })}
        <mesh position={[0, height * .34, 1.015]}>
          <boxGeometry args={[.34, .54, .045]} />
          <meshStandardMaterial color="#342b21" roughness={1} />
        </mesh>
        <mesh position={[0, height * .34, 1.043]}>
          <boxGeometry args={[.045, .48, .012]} />
          <meshStandardMaterial color="#493a2a" roughness={1} />
        </mesh>
      </group>;
    })}
  </group></PBRStoneSurface>;
}

function BasaltBlockwork({ side, run, face }: { side: number; run: number; face: "outer" | "inner" }) {
  const blocks = useMemo(() => {
    const geometry = new THREE.BoxGeometry(.18, .285, .535);
    const material = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: .96, metalness: 0 });
    const rows = 5;
    const columns = 8;
    const mesh = new THREE.InstancedMesh(geometry, material, rows * columns);
    const dummy = new THREE.Object3D();
    const palette = ["#76634f", "#88735a", "#927b60", "#806b55", "#9a8265", "#6f604f", "#715d49", "#a08a6d", "#85715a", "#695947"];
    let index = 0;
    for (let row = 0; row < rows; row++) {
      for (let column = 0; column < columns; column++) {
        const seed = row * 17 + column * 13 + run * 7 + side * 11;
        const stagger = row % 2 ? .27 : 0;
        const z = -1.91 + column * .54 + stagger + Math.sin(seed * .7) * .025;
        const y = .17 + row * .305 + Math.cos(seed * .43) * .018;
        const faceDirection = face === "outer" ? side : -side;
        const x = faceDirection * (.385 + Math.sin(seed * .31) * .012);
        dummy.position.set(x, y, z);
        dummy.rotation.set(0, Math.sin(seed * .21) * .018, Math.cos(seed * .37) * .012);
        dummy.scale.set(1 + Math.sin(seed) * .035, .94 + Math.cos(seed * .8) * .07, .96 + Math.sin(seed * .4) * .06);
        dummy.updateMatrix();
        mesh.setMatrixAt(index, dummy.matrix);
        mesh.setColorAt(index, new THREE.Color(palette[Math.abs(seed) % palette.length]));
        index++;
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    // Small, deterministic spall marks add edge wear without per-block draw calls.
    const chipGeometry = new THREE.BoxGeometry(.075, .032, .045);
    const chipMaterial = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 1 });
    const chips = new THREE.InstancedMesh(chipGeometry, chipMaterial, 18);
    for (let chip = 0; chip < 18; chip++) {
      const seed = chip * 29 + run * 13 + side * 7 + (face === "outer" ? 3 : 19);
      const column = (chip * 5 + run * 3) % columns;
      const row = (chip * 3 + side + run) % rows;
      const faceDirection = face === "outer" ? side : -side;
      dummy.position.set(
        faceDirection * (.486 + Math.sin(seed * .41) * .006),
        .17 + row * .305 + Math.cos(seed * .43) * .018 + Math.sin(seed) * .105,
        -1.91 + column * .54 + (row % 2 ? .27 : 0) + Math.sin(seed * .7) * .025
      );
      dummy.rotation.set(Math.sin(seed) * .18, Math.cos(seed * .23) * .24, Math.sin(seed * .37) * .2);
      dummy.scale.set(.55 + (chip % 4) * .16, .65 + (chip % 3) * .2, .6 + (chip % 5) * .12);
      dummy.updateMatrix();
      chips.setMatrixAt(chip, dummy.matrix);
      chips.setColorAt(chip, new THREE.Color(chip % 3 === 0 ? "#4f4335" : chip % 3 === 1 ? "#b09a79" : "#5d4d3b"));
    }
    chips.instanceMatrix.needsUpdate = true;
    if (chips.instanceColor) chips.instanceColor.needsUpdate = true;
    chips.castShadow = true;
    chips.receiveShadow = true;

    const masonry = new THREE.Group();
    masonry.add(mesh, chips);
    return masonry;
  }, [side, run, face]);
  return <primitive object={blocks} />;
}

function RampartWalls() {
  const wallRuns = RAMPART_CORRIDOR.wallRunCenters;
  return <PBRStoneSurface><group>
    {[-1, 1].map((side) => <group key={side}>
      {wallRuns.map((z, run) => <group key={z} position={[side * RAMPART_CORRIDOR.visualWallOffset, -1.16 + run * .035, z]}>
        <mesh position={[0, .82, 0]} castShadow receiveShadow>
          <boxGeometry args={[RAMPART_CORRIDOR.wallBayThickness, RAMPART_CORRIDOR.wallBayHeight, RAMPART_CORRIDOR.wallBayLength]} />
          <meshStandardMaterial color="#554938" roughness={1} />
        </mesh>
        {/* Both faces receive staggered basalt courses; the core remains a solid wall. */}
        <BasaltBlockwork side={side} run={run} face="outer" />
        <BasaltBlockwork side={side} run={run} face="inner" />
        {/* Larger end stones bind adjacent bays and visually soften their joints. */}
        {[-1, 1].map((end) => <mesh key={end} position={[0, .84, end * 2.01]} castShadow receiveShadow>
          <boxGeometry args={[.86, 1.7, .34]} />
          <meshStandardMaterial color={end * side > 0 ? "#806b52" : "#927858"} roughness={.99} />
        </mesh>)}
        <mesh position={[0, 1.68, 0]} castShadow>
          <boxGeometry args={[.98, .17, 4.3]} />
          <meshStandardMaterial color="#a18a6c" roughness={.98} />
        </mesh>
        {[-1.72, -.58, .58, 1.72].map((zOffset, i) => <mesh key={zOffset} position={[0, 1.94, zOffset]} castShadow>
          <boxGeometry args={[.9, .42, .58]} />
          <meshStandardMaterial color={i % 2 ? "#927958" : "#a18461"} roughness={.98} />
        </mesh>)}
        {[-1, 1].map((zOffset) => <mesh key={zOffset} position={[side * .39, .68, zOffset * 1.55]}>
          <boxGeometry args={[.06, .9, .08]} />
          <meshStandardMaterial color="#5d4935" roughness={1} />
        </mesh>)}
      </group>)}
    </group>)}
  </group></PBRStoneSurface>;
}

function BastionRampartReturns() {
  const tones = ["#806b52", "#927858", "#78634d", "#9a8060", "#887253"];
  return <PBRStoneSurface><group>
    {[-1, 1].map((side) => <group key={side} position={[side * RAMPART_CORRIDOR.returnWallOffset, -1.16, MAHA_DARWAJA_APPROACH.returnWallZ]}>
      {/* A short battered return overlaps both the tower flank and first curtain-wall bay. */}
      <mesh position={[0, .82, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.18, 1.64, 2.52]} />
        <meshStandardMaterial color="#5f4e3a" roughness={1} />
      </mesh>
      {Array.from({ length: 4 }, (_, course) => Array.from({ length: 5 }, (_, index) => {
        const z = -1.02 + index * .51 + (course % 2) * .12;
        return <mesh key={course + ":" + index}
          position={[side * .59, .24 + course * .39, z]} castShadow receiveShadow>
          <boxGeometry args={[.13, .37, .49]} />
          <meshStandardMaterial color={tones[(course * 2 + index) % tones.length]} roughness={.99} />
        </mesh>;
      }))}
      <mesh position={[side * .61, 1.68, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.32, .17, 2.68]} />
        <meshStandardMaterial color="#a18a6c" roughness={.98} />
      </mesh>
      {[-.86, 0, .86].map((z, index) => <mesh key={z}
        position={[0, 1.96, z]} castShadow receiveShadow>
        <boxGeometry args={[1.12, .42, .52]} />
        <meshStandardMaterial color={index % 2 ? "#927958" : "#a18461"} roughness={.98} />
      </mesh>)}
    </group>)}
  </group></PBRStoneSurface>;
}

function StoneSteps() {
  const courses = useMemo(() => Array.from({ length: MAHA_DARWAJA_APPROACH.stepCount }, (_, i) => ({
    z: MAHA_DARWAJA_APPROACH.stepStartZ - i * MAHA_DARWAJA_APPROACH.stepSpacing,
    y: -1.035 - i * .025,
    width: 4.35 - i * .035,
    tone: ["#968064", "#88745b", "#a18a6b", "#806d55"][i % 4],
    phase: i % 2 ? .12 : -.08
  })), []);
  return <PBRStoneSurface><group>
    {/* Broad dressed treads with separate nosings and dark riser reveals. */}
    {courses.map((step, i) => <group key={i} position={[0, step.y, step.z]}>
      <mesh position={[0, -.075, 0]} castShadow receiveShadow>
        <boxGeometry args={[step.width, .16, .62]} />
        <meshStandardMaterial color={step.tone} roughness={.98} />
      </mesh>
      <mesh position={[0, .012, .245]} castShadow receiveShadow>
        <boxGeometry args={[step.width + .045, .045, .13]} />
        <meshStandardMaterial color={i % 2 ? "#aa9473" : "#b09a79"} roughness={.96} />
      </mesh>
      <mesh position={[0, -.018, -.292]}>
        <boxGeometry args={[step.width - .12, .018, .012]} />
        <meshStandardMaterial color="#514333" roughness={1} />
      </mesh>
      {/* Small offset paving joints break the staircase into believable stone slabs. */}
      {[-1, 1].map((side) => <mesh key={side} position={[side * (step.width * .24), .009, -.015 + step.phase]}>
        <boxGeometry args={[.014, .012, .48]} />
        <meshStandardMaterial color="#514333" roughness={1} />
      </mesh>)}
    </group>)}
    {/* Low retaining cheeks tie the stair run into the fort approach. */}
    {[-1, 1].map((side) => <group key={side} position={[side * 2.38, -1.13, -9.95]}>
      <mesh position={[0, .31, 0]} castShadow receiveShadow>
        <boxGeometry args={[.42, .62, 4.35]} />
        <meshStandardMaterial color="#665440" roughness={1} />
      </mesh>
      {Array.from({ length: 7 }, (_, i) => <mesh key={i} position={[0, .13 + i * .085, -1.78 + i * .58]} castShadow receiveShadow>
        <boxGeometry args={[.5, .16, .54]} />
        <meshStandardMaterial color={i % 2 ? "#927958" : "#806b52"} roughness={.98} />
      </mesh>)}
      <mesh position={[0, .66, 0]} castShadow>
        <boxGeometry args={[.56, .12, 4.5]} />
        <meshStandardMaterial color="#a18a6b" roughness={.97} />
      </mesh>
    </group>)}
    {/* A shallow threshold stone visually joins the last tread to the gate. */}
    <mesh position={[0, -1.025, MAHA_DARWAJA_APPROACH.thresholdZ]} castShadow receiveShadow>
      <boxGeometry args={[2.7, .16, .42]} />
      <meshStandardMaterial color="#b09a79" roughness={.97} />
    </mesh>
  </group></PBRStoneSurface>;
}



function MountainMass({ position, width, height, depth, color, peaks }: {
  position: [number, number, number]; width: number; height: number; depth: number;
  color: string; peaks: readonly number[];
}) {
  const geometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-width / 2, -height * .08);
    peaks.forEach((peak, index) => {
      const x = -width / 2 + (index / (peaks.length - 1)) * width;
      shape.lineTo(x, peak * height);
    });
    shape.lineTo(width / 2, -height * .08);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth, bevelEnabled: true, bevelSegments: 2, steps: 1,
      bevelSize: .18, bevelThickness: .18, curveSegments: 2
    });
    geo.computeVertexNormals();
    return geo;
  }, [width, height, depth, peaks]);
  return <mesh geometry={geometry} position={position} castShadow receiveShadow>
    <meshStandardMaterial color={color} roughness={1} flatShading />
  </mesh>;
}

const MOUNTAIN_RANGES = [
  // Near ridges: darker, sharper profiles frame the playable valley.
  { x: -20, z: -30, width: 24, height: 10.8, depth: 4.1, color: "#1d342a", peaks: [.06,.2,.14,.63,.35,.91,.42,.68,.18,.48,.05] },
  { x: 1, z: -33, width: 29, height: 12.2, depth: 4.4, color: "#1b3028", peaks: [.04,.18,.1,.52,.3,.82,.28,.97,.44,.72,.2,.48,.04] },
  { x: 22, z: -30, width: 25, height: 10.1, depth: 3.8, color: "#223b2e", peaks: [.05,.38,.18,.7,.3,.88,.36,.65,.14,.47,.04] },
  { x: -31, z: -25, width: 19, height: 8.1, depth: 3.2, color: "#2b4536", peaks: [.04,.27,.13,.59,.25,.78,.3,.56,.06] },
  { x: 31, z: -25, width: 20, height: 8.4, depth: 3.2, color: "#2b4536", peaks: [.05,.34,.14,.69,.28,.67,.2,.55,.04] },
  // Middle ranges have softer contrast and wider shoulders.
  { x: -18, z: -44, width: 38, height: 9.2, depth: 3.1, color: "#354b40", peaks: [.1,.28,.18,.55,.35,.76,.43,.85,.3,.63,.16,.4,.07] },
  { x: 19, z: -45, width: 40, height: 8.8, depth: 3, color: "#3a5146", peaks: [.08,.22,.13,.5,.29,.7,.37,.78,.27,.57,.18,.36,.05] },
  { x: -43, z: -42, width: 24, height: 7.3, depth: 2.8, color: "#40564a", peaks: [.06,.31,.18,.61,.28,.72,.24,.49,.04] },
  { x: 43, z: -43, width: 25, height: 7.5, depth: 2.8, color: "#43594c", peaks: [.05,.27,.14,.58,.3,.76,.32,.52,.05] },
  // Distant blue-green ridgelines flatten toward the atmospheric horizon.
  { x: -18, z: -58, width: 52, height: 7.4, depth: 2.4, color: "#52675b", peaks: [.12,.27,.19,.45,.31,.62,.39,.73,.3,.54,.2,.4,.08] },
  { x: 19, z: -60, width: 54, height: 7.1, depth: 2.3, color: "#586b60", peaks: [.09,.22,.14,.43,.28,.58,.35,.69,.27,.5,.17,.35,.06] },
  { x: -48, z: -62, width: 34, height: 6.1, depth: 2.1, color: "#607369", peaks: [.08,.26,.17,.48,.3,.59,.34,.51,.07] },
  { x: 48, z: -64, width: 35, height: 6.2, depth: 2.1, color: "#62756b", peaks: [.07,.24,.15,.45,.28,.61,.32,.5,.06] },
  { x: 0, z: -70, width: 68, height: 5.8, depth: 1.9, color: "#6b7b70", peaks: [.1,.24,.16,.39,.27,.54,.34,.62,.28,.48,.18,.34,.07] }
] as const;

function MountainErosion() {
  const rockRef = useRef<THREE.InstancedMesh>(null);
  const ledgeRef = useRef<THREE.InstancedMesh>(null);
  const details = useMemo(() => MOUNTAIN_RANGES.flatMap((ridge, ridgeIndex) =>
    Array.from({ length: 9 }, (_, index) => {
      const t = .08 + index * .105 + ((ridgeIndex % 3) * .009);
      const sample = t * (ridge.peaks.length - 1);
      const lower = Math.floor(sample);
      const upper = Math.min(ridge.peaks.length - 1, lower + 1);
      const peak = THREE.MathUtils.lerp(ridge.peaks[lower], ridge.peaks[upper], sample - lower);
      const x = ridge.x - ridge.width / 2 + t * ridge.width;
      const y = -1.25 + peak * ridge.height * (.22 + ((index + ridgeIndex) % 4) * .115);
      const z = ridge.z + ridge.depth + .16;
      const scale = .22 + ((ridgeIndex * 7 + index * 3) % 6) * .075;
      return { x, y, z, scale, tone: (ridgeIndex + index) % 5, angle: (index * 1.71 + ridgeIndex) % Math.PI };
    })
  ), []);
  const ledges = useMemo(() => details.filter((_, index) => index % 2 === 0).map((item, index) => ({
    ...item, length: .7 + (index % 4) * .22, lift: .12 + (index % 3) * .045
  })), [details]);

  useEffect(() => {
    const rocks = rockRef.current;
    const strata = ledgeRef.current;
    if (!rocks || !strata) return;
    const dummy = new THREE.Object3D();
    const tones = ["#514b3e", "#655a48", "#76664f", "#8b785c", "#a08a68"];
    details.forEach((item, index) => {
      dummy.position.set(item.x, item.y, item.z);
      dummy.rotation.set(.12 + index % 3 * .06, item.angle, .08 * Math.sin(index));
      dummy.scale.set(item.scale * 1.45, item.scale * .68, item.scale);
      dummy.updateMatrix();
      rocks.setMatrixAt(index, dummy.matrix);
      rocks.setColorAt(index, new THREE.Color(tones[item.tone]));
    });
    ledges.forEach((item, index) => {
      dummy.position.set(item.x, item.y - item.lift, item.z + .025);
      dummy.rotation.set(.025, item.angle, .04);
      dummy.scale.set(item.length, .09 + (index % 3) * .025, .12 + (index % 2) * .04);
      dummy.updateMatrix();
      strata.setMatrixAt(index, dummy.matrix);
      strata.setColorAt(index, new THREE.Color(tones[(item.tone + 2) % tones.length]));
    });
    [rocks, strata].forEach((mesh) => {
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    });
  }, [details, ledges]);

  return <>
    <instancedMesh ref={rockRef} args={[undefined, undefined, details.length]} castShadow receiveShadow>
      <dodecahedronGeometry args={[1, 0]} />
      <meshStandardMaterial roughness={1} flatShading />
    </instancedMesh>
    <instancedMesh ref={ledgeRef} args={[undefined, undefined, ledges.length]} castShadow receiveShadow>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial roughness={1} flatShading />
    </instancedMesh>
  </>;
}

function MountainBackdrop() {
  return <group>
    {MOUNTAIN_RANGES.map((ridge, index) => <MountainMass key={index}
      position={[ridge.x, -1.25, ridge.z]} width={ridge.width} height={ridge.height}
      depth={ridge.depth} color={ridge.color} peaks={ridge.peaks} />)}
    <MountainErosion />
  </group>;
}

function MountainVegetation() {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const placements = useMemo(() => Array.from({ length: 88 }, (_, index) => {
    const side = index % 2 === 0 ? -1 : 1;
    const row = Math.floor(index / 2);
    const x = side * (8.2 + (row % 6) * 1.12 + Math.sin(row * .71) * .34);
    const z = -5.5 - row * .58;
    const height = .2 + (row % 4) * .075;
    const width = .22 + (row % 3) * .075;
    return { x, z, height, width, angle: row * 1.37, shade: row % 5 };
  }), []);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    const palette = ["#435d3c", "#536b43", "#68784a", "#788253", "#3e583b"];
    placements.forEach((item, index) => {
      dummy.position.set(item.x, terrainHeight(item.x, item.z) + item.height * .78, item.z);
      dummy.rotation.set(.05 * Math.sin(index), item.angle, .035 * Math.cos(index));
      dummy.scale.set(item.width, item.height, item.width * (index % 2 ? .8 : 1.2));
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
      mesh.setColorAt(index, new THREE.Color(palette[item.shade]));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [placements]);

  return <instancedMesh ref={meshRef} args={[undefined, undefined, placements.length]} castShadow receiveShadow>
    <icosahedronGeometry args={[1, 1]} />
    <meshStandardMaterial roughness={1} flatShading />
  </instancedMesh>;
}

function MeadowHorizon() {
  const sunRef = useRef<THREE.Mesh>(null);
  const haloRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const phase = (clock.elapsedTime / 240) % 1;
    const daylight = THREE.MathUtils.clamp(phase / .68, 0, 1);
    const x = -38 + daylight * 76;
    const y = 10 + Math.sin(Math.PI * daylight) * 24;
    if (sunRef.current) {
      sunRef.current.position.set(x, y, -72);
      (sunRef.current.material as THREE.MeshBasicMaterial).opacity = phase < .72 ? .96 : .08;
    }
    if (haloRef.current) {
      haloRef.current.position.set(x, y, -72.2);
      (haloRef.current.material as THREE.MeshBasicMaterial).opacity = phase < .72 ? .12 : .015;
    }
  });
  return <group>
    <mesh ref={sunRef}><sphereGeometry args={[3.1, 20, 14]}/><meshBasicMaterial color="#ffd89a" toneMapped={false} transparent opacity={.96}/></mesh>
    <mesh ref={haloRef}><sphereGeometry args={[5.6, 16, 12]}/><meshBasicMaterial color="#f5c98e" transparent opacity={.12} depthWrite={false}/></mesh>
  </group>;
}

function TimeOfDayLighting({ profile }: { profile: GraphicsProfile }) {
  const background = useRef<THREE.Color>(null);
  const fog = useRef<THREE.Fog>(null);
  const sun = useRef<THREE.DirectionalLight>(null);
  const sky = useRef<THREE.HemisphereLight>(null);
  const ambient = useRef<THREE.AmbientLight>(null);
  const palette = useMemo(() => [
    { at: 0, sky: new THREE.Color("#788779"), fog: new THREE.Color("#778274"), sun: new THREE.Color("#e4a56f"), intensity: .95, ambient: .46, hemisphere: .7, far: 72 },
    { at: .22, sky: new THREE.Color("#a7b29a"), fog: new THREE.Color("#9ca891"), sun: new THREE.Color("#fff0d4"), intensity: 2.05, ambient: .76, hemisphere: 1.12, far: 92 },
    { at: .48, sky: new THREE.Color("#a0a38a"), fog: new THREE.Color("#969b83"), sun: new THREE.Color("#f7d6a8"), intensity: 1.65, ambient: .68, hemisphere: 1.0, far: 88 },
    { at: .68, sky: new THREE.Color("#a16f55"), fog: new THREE.Color("#9b745c"), sun: new THREE.Color("#e18b5d"), intensity: 1.15, ambient: .52, hemisphere: .82, far: 76 },
    { at: .84, sky: new THREE.Color("#35443f"), fog: new THREE.Color("#35443f"), sun: new THREE.Color("#9eafbd"), intensity: .48, ambient: .34, hemisphere: .55, far: 62 },
    { at: 1, sky: new THREE.Color("#788779"), fog: new THREE.Color("#778274"), sun: new THREE.Color("#e4a56f"), intensity: .95, ambient: .46, hemisphere: .7, far: 72 }
  ], []);
  const colorScratch = useMemo(() => new THREE.Color(), []);
  const skyScratch = useMemo(() => new THREE.Color(), []);
  const sunScratch = useMemo(() => new THREE.Color(), []);
  useFrame(({ clock }) => {
    const phase = (clock.elapsedTime / 240) % 1;
    let segment = 0;
    while (segment < palette.length - 2 && phase > palette[segment + 1].at) segment += 1;
    const a = palette[segment];
    const b = palette[segment + 1];
    const t = THREE.MathUtils.smoothstep((phase - a.at) / (b.at - a.at), 0, 1);
    colorScratch.copy(a.fog).lerp(b.fog, t);
    skyScratch.copy(a.sky).lerp(b.sky, t);
    sunScratch.copy(a.sun).lerp(b.sun, t);
    background.current?.copy(skyScratch);
    if (fog.current) {
      fog.current.color.copy(colorScratch);
      fog.current.near = 12 + t * 2;
      fog.current.far = THREE.MathUtils.lerp(a.far, b.far, t);
    }
    if (sun.current) {
      sun.current.color.copy(sunScratch);
      sun.current.intensity = THREE.MathUtils.lerp(a.intensity, b.intensity, t);
      const daylightProgress = THREE.MathUtils.clamp(phase / .68, 0, 1);
      const sunHeight = phase <= .68 ? 1 + 15 * Math.sin(Math.PI * daylightProgress) : -3;
      sun.current.position.set(-18 + daylightProgress * 36, sunHeight, -26);
    }
    if (sky.current) {
      sky.current.color.copy(skyScratch);
      sky.current.groundColor.set(phase > .78 || phase < .05 ? "#1c2a24" : "#4b4938");
      sky.current.intensity = THREE.MathUtils.lerp(a.hemisphere, b.hemisphere, t);
    }
    if (ambient.current) ambient.current.intensity = THREE.MathUtils.lerp(a.ambient, b.ambient, t);
  });

  return <>
    <color ref={background} attach="background" args={["#182b24"]} />
    <fog ref={fog} attach="fog" args={["#182b24", 13, 72]} />
    <ambientLight ref={ambient} intensity={.46} />
    <directionalLight ref={sun} position={[-18, 12, -26]} color="#e4a56f" intensity={.95}
      castShadow={profile === "high"} shadow-mapSize={[1024, 1024]} shadow-bias={-0.00015} shadow-normalBias={0.035} shadow-camera-far={100} />
    <hemisphereLight ref={sky} args={["#788779", "#4b4938", .7]} />
  </>;
}

function CinematicPostProcessing({ profile }: { profile: GraphicsProfile }) {
  const { gl, scene, camera, size } = useThree();
  const composer = useRef<EffectComposer | null>(null);

  useEffect(() => {
    if (profile !== "high") {
      composer.current = null;
      return;
    }
    const pipeline = new EffectComposer(gl);
    pipeline.setPixelRatio(gl.getPixelRatio());
    pipeline.setSize(size.width, size.height);
    pipeline.addPass(new RenderPass(scene, camera));
    const bloom = new UnrealBloomPass(
      new THREE.Vector2(size.width, size.height),
      .14,
      .34,
      .9
    );
    pipeline.addPass(bloom);
    pipeline.addPass(new OutputPass());
    composer.current = pipeline;
    return () => {
      pipeline.dispose();
      composer.current = null;
    };
  }, [gl, scene, camera, size.width, size.height, profile]);

  useFrame((_, delta) => {
    if (composer.current) composer.current.render(delta);
    else gl.render(scene, camera);
  }, 1);
  return null;
}

function PBRStoneSurface({ children, filterDarkMaterials = false }: { children: ReactNode; filterDarkMaterials?: boolean }) {
  const root = useRef<THREE.Group>(null);
  const [albedo, normal, roughness] = useTexture([
    "/textures/basalt/rock_01_diff_1k.jpg",
    "/textures/basalt/rock_01_nor_gl_1k.jpg",
    "/textures/basalt/rock_01_rough_1k.jpg"
  ]);
  useEffect(() => {
    [albedo, normal, roughness].forEach((texture) => {
      texture.wrapS = THREE.RepeatWrapping;
      texture.wrapT = THREE.RepeatWrapping;
      texture.repeat.set(2.4, 2.4);
      texture.anisotropy = 8;
      texture.needsUpdate = true;
    });
    albedo.colorSpace = THREE.SRGBColorSpace;
    normal.colorSpace = THREE.NoColorSpace;
    roughness.colorSpace = THREE.NoColorSpace;
    root.current?.traverse((object) => {
      const mesh = object as THREE.Mesh;
      if (!mesh.isMesh || !mesh.material) return;
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      materials.forEach((material) => {
        if (!(material instanceof THREE.MeshStandardMaterial)) return;
        const nonStonePart = /wood|timber|iron|brass|shadow|door/i.test(mesh.name);
        if (filterDarkMaterials && (nonStonePart || material.color.getHSL({ h: 0, s: 0, l: 0 }).l < .29)) return;
        material.map = albedo;
        material.normalMap = normal;
        material.roughnessMap = roughness;
        material.normalScale.set(.38, .38);
        material.needsUpdate = true;
      });
    });
  }, [albedo, normal, roughness, filterDarkMaterials]);
  return <group ref={root}>{children}</group>;
}

function RockOutcrops() {
  const coreRef = useRef<THREE.InstancedMesh>(null);
  const strataRef = useRef<THREE.InstancedMesh>(null);
  const fractureRef = useRef<THREE.InstancedMesh>(null);
  const formations = useMemo(() => Array.from({ length: 18 }, (_, cluster) => {
    const side = cluster % 2 ? 1 : -1;
    const centerX = side * (7.1 + ((cluster * 17) % 54) / 10);
    const centerZ = -2.8 - ((cluster * 23) % 255) / 10;
    const yaw = (cluster * 1.91) % (Math.PI * 2);
    return { side, centerX, centerZ, yaw, spread: .45 + (cluster % 4) * .16 };
  }), []);
  const cores = useMemo(() => formations.flatMap((formation, cluster) =>
    Array.from({ length: 4 + cluster % 3 }, (_, index) => {
      const angle = index * 2.399 + formation.yaw;
      const radius = formation.spread * (.35 + (index % 3) * .42);
      const size = .34 + ((cluster * 7 + index * 3) % 8) / 18;
      const x = formation.centerX + Math.cos(angle) * radius;
      const z = formation.centerZ + Math.sin(angle) * radius * 1.25;
      return {
        x, z, size, yaw: angle + .3,
        tilt: ((cluster + index) % 5 - 2) * .055,
        color: ["#675b49", "#796a54", "#88745b", "#594f42", "#927d60"][(cluster + index * 2) % 5]
      };
    })
  ), [formations]);
  const ledges = useMemo(() => formations.flatMap((formation, cluster) =>
    Array.from({ length: 3 }, (_, index) => {
      const angle = formation.yaw + (index - 1) * .24;
      const x = formation.centerX + Math.cos(angle) * formation.spread * .48;
      const z = formation.centerZ + Math.sin(angle) * formation.spread * .6;
      const size = .58 + ((cluster + index) % 4) * .13;
      return { x, z, size, yaw: formation.yaw, color: ["#8c765b", "#76644e", "#9a8262"][(cluster + index) % 3] };
    })
  ), [formations]);
  const fractures = useMemo(() => formations.flatMap((formation, cluster) =>
    Array.from({ length: 2 }, (_, index) => {
      const side = index === 0 ? -1 : 1;
      const length = 1.05 + ((cluster * 5 + index * 3) % 7) * .13;
      const offset = side * formation.spread * .42;
      const x = formation.centerX + Math.cos(formation.yaw + Math.PI / 2) * offset;
      const z = formation.centerZ + Math.sin(formation.yaw + Math.PI / 2) * offset;
      return {
        x, z, length, yaw: formation.yaw + ((cluster % 3) - 1) * .08,
        lift: .035 + ((cluster + index) % 3) * .018,
        color: ["#51483b", "#6b5b46", "#79674f", "#88765c"][(cluster + index * 2) % 4]
      };
    })
  ), [formations]);
  useEffect(() => {
    const core = coreRef.current;
    const strata = strataRef.current;
    const fracture = fractureRef.current;
    if (!core || !strata || !fracture) return;
    const dummy = new THREE.Object3D();
    cores.forEach((rock, index) => {
      dummy.position.set(rock.x, terrainHeight(rock.x, rock.z) + rock.size * .28, rock.z);
      dummy.rotation.set(rock.tilt, rock.yaw, rock.tilt * .7);
      dummy.scale.set(rock.size * 1.5, rock.size * .78, rock.size);
      dummy.updateMatrix();
      core.setMatrixAt(index, dummy.matrix);
      core.setColorAt(index, new THREE.Color(rock.color));
    });
    ledges.forEach((rock, index) => {
      dummy.position.set(rock.x, terrainHeight(rock.x, rock.z) + .09, rock.z);
      dummy.rotation.set(.04, rock.yaw, .025);
      dummy.scale.set(rock.size * 1.8, .12 + (index % 3) * .025, rock.size * .92);
      dummy.updateMatrix();
      strata.setMatrixAt(index, dummy.matrix);
      strata.setColorAt(index, new THREE.Color(rock.color));
    });
    fractures.forEach((rock, index) => {
      dummy.position.set(rock.x, terrainHeight(rock.x, rock.z) + rock.lift, rock.z);
      dummy.rotation.set(.025, rock.yaw, -.018);
      dummy.scale.set(rock.length, .045, .14 + (index % 3) * .035);
      dummy.updateMatrix();
      fracture.setMatrixAt(index, dummy.matrix);
      fracture.setColorAt(index, new THREE.Color(rock.color));
    });
    [core, strata, fracture].forEach((mesh) => {
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    });
  }, [cores, ledges, fractures]);
  return <group>
    <instancedMesh ref={coreRef} args={[undefined, undefined, cores.length]} castShadow receiveShadow>
      <dodecahedronGeometry args={[1, 0]} />
      <meshStandardMaterial roughness={1} flatShading />
    </instancedMesh>
    <instancedMesh ref={strataRef} args={[undefined, undefined, ledges.length]} castShadow receiveShadow>
      <dodecahedronGeometry args={[1, 0]} />
      <meshStandardMaterial roughness={1} flatShading />
    </instancedMesh>
    <instancedMesh ref={fractureRef} args={[undefined, undefined, fractures.length]} castShadow receiveShadow>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial roughness={1} flatShading />
    </instancedMesh>
  </group>;
}

function RaigadSkyLife() {
  const flock=useRef<Array<THREE.Group|null>>([]);
  const wings=useRef<Array<[THREE.Mesh|null,THREE.Mesh|null]>>([]);
  useFrame(({clock})=>{
    const t=clock.elapsedTime;
    flock.current.forEach((bird,index)=>{
      if(!bird)return;const phase=index*1.71;
      bird.position.set(Math.sin(t*(.045+index*.002)+phase)*(13+index*1.4),8+Math.sin(t*.34+phase)*.42+index*.12,-18-index*3.1+Math.cos(t*.06+phase)*2.2);
      bird.rotation.y=Math.sin(t*.08+phase)*.28;
      const flap=Math.sin(t*5.4+phase)*.32;
      if(wings.current[index]?.[0]) wings.current[index][0]!.rotation.z=flap;
      if(wings.current[index]?.[1]) wings.current[index][1]!.rotation.z=-flap;
    });
  });
  return <group>{Array.from({length:7},(_,index)=><group key={index} ref={node=>{flock.current[index]=node;}} position={[0,8,-20-index*3]}>
    <mesh><sphereGeometry args={[.055,6,5]}/><meshBasicMaterial color="#202c2b"/></mesh>
    <mesh ref={node=>{if(!wings.current[index])wings.current[index]=[null,null];wings.current[index][0]=node;}} position={[-.09,.015,0]}><boxGeometry args={[.22,.018,.055]}/><meshBasicMaterial color="#202c2b"/></mesh>
    <mesh ref={node=>{if(!wings.current[index])wings.current[index]=[null,null];wings.current[index][1]=node;}} position={[.09,.015,0]}><boxGeometry args={[.22,.018,.055]}/><meshBasicMaterial color="#202c2b"/></mesh>
  </group>)}</group>;
}

function World({ controls, onNear, onZone, onCollect, autoTarget, onArrive, onCancelAuto, cameraOrbit, cameraZoom, profile }: { controls: Controls; onNear: (slug: string | null) => void; onZone: (zone: SoundZone) => void; onCollect: (id: string) => void; autoTarget: NavigationTarget | null; onArrive: (id: string) => void; onCancelAuto: () => void; cameraOrbit: { x: number; y: number }; cameraZoom: number; profile: GraphicsProfile }) {
  const horseRef = useRef<THREE.Group>(null);
  const [season, setSeason] = useState<"monsoon" | "winter" | "spring" | "summer">("monsoon");
  const [gatewayLoaded, setGatewayLoaded] = useState(false);
  const markGatewayLoaded = useCallback(() => setGatewayLoaded(true), []);
  useEffect(() => {
    const seasons = ["monsoon", "winter", "spring", "summer"] as const;
    let index = 0;
    const timer = window.setInterval(() => { index = (index + 1) % seasons.length; setSeason(seasons[index]); }, 42000);
    return () => window.clearInterval(timer);
  }, []);
  return <>
    <RendererLookDevelopment profile={profile} />
    <Suspense fallback={null}><Environment files="/hdri/kloppenheim_06_puresky_1k.hdr" background={false} environmentIntensity={0.42} /></Suspense>
    <CinematicPostProcessing profile={profile} />
    <TimeOfDayLighting profile={profile} />
    <MeadowHorizon />
    {/* Warm mashals illuminate the gateways; flames are animated emissive geometry, not costly shadow lights. */}
    <RaigadMashal position={[-2.55, 2.35, -6.65]} rotation={Math.PI / 2} />
    <RaigadMashal position={[2.55, 2.35, -6.65]} rotation={-Math.PI / 2} />
    <RaigadMashal position={[-8.9, 1.15, -43.8]} />
    <RaigadMashal position={[8.9, 1.15, -43.8]} />
    <CinematicAtmosphere />
    <RaigadSkyLife />
    <SeasonalWeather season={season} profile={profile} />
    {/* The rendered heightfield is also the physical ground surface for the horse controller. */}
    <RigidBody type="fixed" colliders="trimesh">
      <Terrain segments={112} />
    </RigidBody>
    <GroundCover />
    <ForestUnderstory />
    <RegionalLandscape />
    <ForestWildlife />
    <RockOutcrops />
    <ForestEdge />
    <StoneTrail />
    <TrailShoulders />
    <EntranceBastions />
    <RampartWalls />
    <BastionRampartReturns />
    <StoneSteps />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[MAHA_DARWAJA_APPROACH.gatePosition[0], -1.17, MAHA_DARWAJA_APPROACH.gatePosition[2]]}><planeGeometry args={[4.8, 45]} /><meshStandardMaterial color="#8b7458" roughness={1} /></mesh>
    <PBRStoneSurface key={gatewayLoaded ? "gateway-model" : "gateway-fallback"} filterDarkMaterials><AssetModel assetId="raigad-gateway" position={MAHA_DARWAJA_APPROACH.gatePosition} scale={2.8} onLoaded={markGatewayLoaded}><Gate position={[0, 0, 0]} /></AssetModel></PBRStoneSurface>
    <Flag position={[-3.55, 23.5, MAHA_DARWAJA_APPROACH.bastionCenterZ]} scale={1.72} />
    <group scale={2.35}><RaigadCitadel /></group>
    <SahyadriTreeField trees={APPROACH_TREES} />
    <WadaPhysicsBoundary />
    <StaticWorldColliders />
    <Horse root={horseRef} controls={controls} onNear={onNear} onZone={onZone} onCollect={onCollect} autoTarget={autoTarget} onArrive={onArrive} onCancelAuto={onCancelAuto} />
    <FollowCamera target={horseRef} galloping={controls.gallop} orbit={cameraOrbit} zoom={cameraZoom} />
    <Float speed={.35} rotationIntensity={.04} floatIntensity={.1}><mesh position={[-6, 3.5, -12]}><sphereGeometry args={[.8, 20, 16]} /><meshBasicMaterial color="#9fc5d3" transparent opacity={.1} /></mesh></Float>
    {profile === "high" && <Sparkles count={28} scale={[22, 7, 32]} size={1.1} speed={.14} color="#e8c38a" opacity={.42} />}
  </>;
}

function VillageSoundscape({ zone }: { zone: SoundZone }) {
  const [enabled, setEnabled] = useState(false);
  const [volume, setVolume] = useState(35);
  const contextRef = useRef<AudioContext | null>(null);
  const masterRef = useRef<GainNode | null>(null);
  const windRef = useRef<GainNode | null>(null);
  const birdsRef = useRef<GainNode | null>(null);
  const filterRef = useRef<BiquadFilterNode | null>(null);
  const intervalRef = useRef<number | null>(null);
  const animalIntervalRef = useRef<number | null>(null);

  const start = useCallback(async () => {
    if (typeof window === "undefined" || !("AudioContext" in window)) return;
    let context = contextRef.current;
    if (!context) {
      context = new AudioContext();
      contextRef.current = context;
      const master = context.createGain();
      master.gain.value = 0;
      master.connect(context.destination);
      masterRef.current = master;

      const buffer = context.createBuffer(1, context.sampleRate * 3, context.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i += 1) data[i] = (Math.random() * 2 - 1) * .32;
      const noise = context.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;
      const lowpass = context.createBiquadFilter();
      lowpass.type = "lowpass";
      lowpass.frequency.value = 520;
      lowpass.Q.value = .45;
      const windGain = context.createGain();
      windGain.gain.value = 0;
      noise.connect(lowpass);
      lowpass.connect(windGain);
      windGain.connect(master);
      noise.start();
      filterRef.current = lowpass;
      windRef.current = windGain;

      const birdsGain = context.createGain();
      birdsGain.gain.value = 0;
      birdsGain.connect(master);
      birdsRef.current = birdsGain;
      intervalRef.current = window.setInterval(() => {
        if (context!.state !== "running" || !birdsRef.current) return;
        const now = context!.currentTime;
        const tone = context!.createOscillator();
        const envelope = context!.createGain();
        tone.type = "sine";
        tone.frequency.setValueAtTime(2050 + Math.random() * 500, now);
        tone.frequency.exponentialRampToValueAtTime(1450 + Math.random() * 250, now + .19);
        envelope.gain.setValueAtTime(.0001, now);
        envelope.gain.exponentialRampToValueAtTime(.035, now + .035);
        envelope.gain.exponentialRampToValueAtTime(.0001, now + .23);
        tone.connect(envelope);
        envelope.connect(birdsRef.current);
        tone.start(now);
        tone.stop(now + .25);
      }, 11500);
      animalIntervalRef.current = window.setInterval(() => {
        if (context!.state !== "running" || !birdsRef.current) return;
        const now = context!.currentTime;
        const call = context!.createOscillator();
        const overtone = context!.createOscillator();
        const envelope = context!.createGain();
        const tone = 420 + Math.random() * 260;
        call.type = "triangle";
        overtone.type = "sine";
        call.frequency.setValueAtTime(tone, now);
        call.frequency.exponentialRampToValueAtTime(tone * (zone === "forest" ? .72 : .88), now + .42);
        overtone.frequency.setValueAtTime(tone * 2.04, now);
        overtone.frequency.exponentialRampToValueAtTime(tone * 1.52, now + .38);
        envelope.gain.setValueAtTime(.0001, now);
        envelope.gain.exponentialRampToValueAtTime(.012, now + .07);
        envelope.gain.exponentialRampToValueAtTime(.0001, now + .46);
        call.connect(envelope);
        overtone.connect(envelope);
        envelope.connect(birdsRef.current);
        call.start(now); overtone.start(now);
        call.stop(now + .48); overtone.stop(now + .48);
      }, 17300);
    }
    await context.resume();
    setEnabled(true);
  }, []);

  const stop = useCallback(async () => {
    const context = contextRef.current;
    if (!context) return;
    masterRef.current?.gain.setTargetAtTime(0, context.currentTime, .08);
    await context.suspend();
    setEnabled(false);
  }, []);

  useEffect(() => {
    const context = contextRef.current;
    if (!enabled || !context || !masterRef.current) return;
    const profiles: Record<SoundZone, { wind: number; birds: number; cutoff: number }> = {
      village: { wind: .17, birds: .052, cutoff: 620 },
      fort: { wind: .22, birds: .012, cutoff: 430 },
      forest: { wind: .24, birds: .068, cutoff: 760 },
      mountain: { wind: .31, birds: .022, cutoff: 360 }
    };
    const profile = profiles[zone];
    const now = context.currentTime;
    masterRef.current.gain.setTargetAtTime((volume / 100) * .075, now, .35);
    windRef.current?.gain.setTargetAtTime(profile.wind, now, 1.4);
    birdsRef.current?.gain.setTargetAtTime(profile.birds, now, 1.8);
    filterRef.current?.frequency.setTargetAtTime(profile.cutoff, now, 1.5);
  }, [enabled, volume, zone]);

  useEffect(() => () => {
    if (intervalRef.current !== null) window.clearInterval(intervalRef.current);
    if (animalIntervalRef.current !== null) window.clearInterval(animalIntervalRef.current);
    void contextRef.current?.close();
  }, []);

  const labels: Record<SoundZone, string> = {
    village: "Village",
    fort: "Fort",
    forest: "Forest",
    mountain: "Highlands"
  };

  return <div className="pointer-events-auto absolute right-4 top-4 z-40 flex items-center gap-2 rounded-full border border-[#e9ddc7]/20 bg-[#dce8ed]/[.12] backdrop-blur-2xl px-3 py-2 text-[#eef5f7] shadow-xl backdrop-blur-xl md:right-5 md:top-16">
    <span aria-live="polite" className="hidden text-[8px] uppercase tracking-wider text-[#e9ddc7]/55 sm:inline">{labels[zone]}</span>
    <button type="button" aria-pressed={enabled} onClick={() => { if (enabled) void stop(); else void start(); }} className="text-[9px] uppercase tracking-[.14em] transition hover:text-[#c48d68]">
      {enabled ? "Sound · On" : "Sound · Off"}
    </button>
    <label className="flex items-center gap-2" title="Ambient sound volume">
      <span className="text-[8px] uppercase tracking-wider text-[#e9ddc7]/55">Vol</span>
      <input aria-label="Ambient sound volume" type="range" min="0" max="100" step="5" value={volume} onChange={(event) => setVolume(Number(event.target.value))} className="w-16 accent-[#c48d68]" />
    </label>
  </div>;
}

export default function Experience() {
  const [diagnosticsEnabled, setDiagnosticsEnabled] = useState(false);
  const [rendererStats, setRendererStats] = useState<RendererStats | null>(null);
  const [qualityMode, setQualityMode] = useState<"auto" | GraphicsProfile>("auto");
  const [autoProfile, setAutoProfile] = useState<GraphicsProfile>("balanced");
  useEffect(() => {
    const mobile = window.matchMedia("(max-width: 768px), (pointer: coarse)").matches;
    const lowCore = (navigator.hardwareConcurrency || 8) <= 4;
    const lowMemory = ("deviceMemory" in navigator ? Number((navigator as Navigator & { deviceMemory?: number }).deviceMemory) : 8) <= 4;
    if ((mobile && lowCore) || lowMemory) setAutoProfile("performance");
  }, []);
  const profile: GraphicsProfile = qualityMode === "auto" ? autoProfile : qualityMode;
  const handleRendererSample = useCallback((stats: RendererStats) => setRendererStats(stats), []);
  useEffect(() => { setDiagnosticsEnabled(new URLSearchParams(window.location.search).get("diagnostics") === "1"); }, []);
  const [cameraOrbit, setCameraOrbit] = useState({ x: 0, y: .12 });
  const [cameraZoom, setCameraZoom] = useState(1);
  const cameraPointer = useRef<number | null>(null);
  const cameraLast = useRef({ x: 0, y: 0 });
  const [keys, setKeys] = useState<Controls>({ forward: false, back: false, left: false, right: false, gallop: false, stop: false, jump: false, moveX: 0, moveY: 0 });
  const [near, setNear] = useState<string | null>(null);
  const [mapOpen, setMapOpen] = useState(false);
  const [selectedLandmark, setSelectedLandmark] = useState<string | null>(null);
  const [autoTarget, setAutoTarget] = useState<NavigationTarget | null>(null);
  const [transitionTarget, setTransitionTarget] = useState<NavigationTarget | null>(null);
  const [helpOpen, setHelpOpen] = useState(false);\n  const [aboutOpen, setAboutOpen] = useState(false);
  const [visited, setVisited] = useState<string[]>([]);
  const [collectedSigils, setCollectedSigils] = useState<string[]>([]);
  const [discoveryToast, setDiscoveryToast] = useState<string | null>(null);
  const [trialStartedAt, setTrialStartedAt] = useState<number | null>(null);
  const [trialElapsed, setTrialElapsed] = useState(0);
  const [trialComplete, setTrialComplete] = useState(false);
  const [soundZone, setSoundZone] = useState<SoundZone>("forest");
  const [joystickPoint, setJoystickPoint] = useState({ x: 0, y: 0 });
  const joystickRef = useRef<HTMLDivElement>(null);
  const joystickPointer = useRef<number | null>(null);
  const joystickAxes = useRef({ x: 0, y: 0 });
  const [gamepadConnected, setGamepadConnected] = useState(false);
  const handleNavigate = useCallback((target: NavigationTarget) => {
    setTransitionTarget(target);
    setSelectedLandmark(target.id);
    setMapOpen(false);
    setHelpOpen(false);
    setDiscoveryToast(null);
  }, []);
  useEffect(() => {
    if (!transitionTarget) return;
    const timer = window.setTimeout(() => {
      setAutoTarget(null);
      window.dispatchEvent(new CustomEvent("horse-teleport", { detail: { x: transitionTarget.x, z: transitionTarget.z, heading: 0 } }));
      setVisited((current) => current.includes(transitionTarget.id) ? current : [...current, transitionTarget.id]);
      setDiscoveryToast("Arrived at " + transitionTarget.label);
      setTransitionTarget(null);
    }, 780);
    return () => window.clearTimeout(timer);
  }, [transitionTarget]);
  const handleArrive = useCallback((id: string) => {
    const target = MAP_DESTINATIONS.find((point) => point.id === id);
    setAutoTarget(null);
    setVisited((current) => current.includes(id) ? current : [...current, id]);
    setDiscoveryToast("Arrived at " + (target?.label ?? "destination"));
  }, []);
  const handleCancelAuto = useCallback(() => setAutoTarget(null), []);
  const handleCollect = useCallback((id: string) => {
    setCollectedSigils((current) => current.includes(id) ? current : [...current, id]);
    setDiscoveryToast("Landmark recorded");
  }, []);
  const toggleTrial = useCallback(() => {
    if (trialStartedAt !== null) {
      setTrialStartedAt(null);
    } else {
      setTrialElapsed(0);
      setTrialComplete(false);
      setTrialStartedAt(Date.now());
    }
  }, [trialStartedAt]);
  useEffect(() => {
    if (!near || visited.includes(near)) return;
    setVisited((current) => current.includes(near) ? current : [...current, near]);
    const label = MAP_DESTINATIONS.find((point) => point.id === near)?.label ?? "Raigad landmark";
    setDiscoveryToast("Discovered · " + label);
  }, [near, visited]);
  useEffect(() => {
    if (!discoveryToast) return;
    const timeout = window.setTimeout(() => setDiscoveryToast(null), 3200);
    return () => window.clearTimeout(timeout);
  }, [discoveryToast]);
  useEffect(() => {
    if (trialStartedAt === null) return;
    const timer = window.setInterval(() => setTrialElapsed(Date.now() - trialStartedAt), 100);
    return () => window.clearInterval(timer);
  }, [trialStartedAt]);
  useEffect(() => {
    if (near !== "final-horizon" || trialStartedAt === null) return;
    setTrialElapsed(Date.now() - trialStartedAt);
    setTrialStartedAt(null);
    setTrialComplete(true);
  }, [near, trialStartedAt]);
  useEffect(() => {
    const mobile = window.matchMedia("(max-width: 767px)").matches;
    const cores = navigator.hardwareConcurrency || 4;
    const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory || 4;
    setAutoProfile(cores <= 4 || memory <= 4 ? (mobile ? "performance" : "balanced") : mobile ? "balanced" : "high");
  }, []);
  const gamepadButtons = useRef({ interact: false, reset: false, trial: false });
  const updateJoystick = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    const radius = Math.min(bounds.width, bounds.height) * .34;
    const dx = event.clientX - (bounds.left + bounds.width / 2);
    const dy = event.clientY - (bounds.top + bounds.height / 2);
    const length = Math.hypot(dx, dy);
    const scale = length > radius ? radius / length : 1;
    const x = dx * scale / radius;
    const y = -dy * scale / radius;
    setJoystickPoint({ x, y: -y });
    joystickAxes.current = { x, y };
    setKeys((current) => ({ ...current, moveX: x, moveY: y }));
  }, []);
  const releaseJoystick = useCallback(() => {
    joystickPointer.current = null;
    joystickAxes.current = { x: 0, y: 0 };
    setJoystickPoint({ x: 0, y: 0 });
    setKeys((current) => ({ ...current, moveX: 0, moveY: 0 }));
  }, []);
  const setKey = useCallback((key: string, down: boolean) => {
    const map: Record<string, keyof Controls> = { w: "forward", arrowup: "forward", s: "back", arrowdown: "back", a: "left", arrowleft: "left", d: "right", arrowright: "right", shift: "gallop", " ": "stop", j: "jump" };
    const control = map[key.toLowerCase()];
    if (control) setKeys((current) => ({ ...current, [control]: down }));
    if (key.toLowerCase() === "r" && down) window.dispatchEvent(new CustomEvent("horse-reset"));
    if (key.toLowerCase() === "e" && down && near) setSelectedLandmark(near);
    if (down && key.toLowerCase() === "m") setMapOpen((open) => !open);
    if (down && key.toLowerCase() === "t") toggleTrial();
    if (down && key === "?") setHelpOpen((open) => !open);\n    if (down && key.toLowerCase() === "h") setAboutOpen((open) => !open);
    if (down && key === "Escape") { setMapOpen(false); setHelpOpen(false); setAboutOpen(false); setSelectedLandmark(null); }
  }, [near, toggleTrial]);
  useEffect(() => {
    let frame = 0;
    let previousTime = 0;
    let wasConnected = false;
    const deadzone = (value: number) => Math.abs(value) < .16 ? 0 : Math.sign(value) * ((Math.abs(value) - .16) / .84);
    const poll = (time: number) => {
      const pad = Array.from(navigator.getGamepads?.() ?? []).find((candidate) => candidate?.connected) ?? null;
      if (Boolean(pad) !== wasConnected) {
        wasConnected = Boolean(pad);
        setGamepadConnected(wasConnected);
        if (!pad) {
          setKeys((current) => ({ ...current, moveX: joystickAxes.current.x, moveY: joystickAxes.current.y, gallop: false, stop: false, jump: false }));
          gamepadButtons.current = { interact: false, reset: false, trial: false };
        }
      }
      if (pad && time - previousTime >= 1000 / 30) {
        const dt = previousTime ? Math.min((time - previousTime) / 1000, .05) : 0;
        const padX = deadzone(pad.axes[0] ?? 0);
        const padY = -deadzone(pad.axes[1] ?? 0);
        // A neutral controller must not erase active touchscreen joystick input.
        const gamepadActive = Math.abs(padX) > 0 || Math.abs(padY) > 0;
        const moveX = gamepadActive ? padX : joystickAxes.current.x;
        const moveY = gamepadActive ? padY : joystickAxes.current.y;
        const rightX = deadzone(pad.axes[2] ?? 0);
        const rightY = deadzone(pad.axes[3] ?? 0);
        setKeys((current) => {
          const next = { ...current, moveX, moveY, gallop: Boolean(pad.buttons[2]?.pressed), stop: Boolean(pad.buttons[1]?.pressed), jump: Boolean(pad.buttons[4]?.pressed) };
          return current.moveX === next.moveX && current.moveY === next.moveY && current.gallop === next.gallop && current.stop === next.stop && current.jump === next.jump ? current : next;
        });
        if (dt > 0 && (Math.abs(rightX) > 0 || Math.abs(rightY) > 0)) {
          setCameraOrbit((value) => ({ x: THREE.MathUtils.clamp(value.x - rightX * dt * 1.7, -1.15, 1.15), y: THREE.MathUtils.clamp(value.y + rightY * dt * 1.1, -.18, .72) }));
        }
        const interact = Boolean(pad.buttons[0]?.pressed);
        const reset = Boolean(pad.buttons[3]?.pressed);
        const trial = Boolean(pad.buttons[9]?.pressed);
        if (interact && !gamepadButtons.current.interact && near) setSelectedLandmark(near);
        if (reset && !gamepadButtons.current.reset) window.dispatchEvent(new CustomEvent("horse-reset"));
        if (trial && !gamepadButtons.current.trial) toggleTrial();
        gamepadButtons.current = { interact, reset, trial };
      }
      previousTime = time;
      frame = window.requestAnimationFrame(poll);
    };
    frame = window.requestAnimationFrame(poll);
    return () => window.cancelAnimationFrame(frame);
  }, [near, toggleTrial]);

  useEffect(() => {
    const down = (event: KeyboardEvent) => {
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(event.key)) event.preventDefault();
      if (event.repeat && ["m", "M", "?", "Escape", "e", "E", "t", "T", "h", "H"].includes(event.key)) return;
      setKey(event.key, true);
    };
    const up = (event: KeyboardEvent) => setKey(event.key, false);
    const clearControls = () => { setKeys({ forward: false, back: false, left: false, right: false, gallop: false, stop: false, jump: false, moveX: 0, moveY: 0 }); releaseJoystick(); };
    const handleVisibility = () => { if (document.visibilityState !== "visible") clearControls(); };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", clearControls);
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", clearControls);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [setKey, releaseJoystick]);
  const trialSeconds = Math.floor(trialElapsed / 1000);
  const trialClock = `${String(Math.floor(trialSeconds / 60)).padStart(2, "0")}:${String(trialSeconds % 60).padStart(2, "0")}`;
  return <div className="absolute inset-0">
    <VillageSoundscape zone={soundZone} />
    <Canvas fallback={<div className="grid h-full place-items-center bg-[#263747] p-8 text-center text-sm text-[#e9ddc7]/75">This interactive scene needs WebGL. Use the project and journey pages from the navigation instead.</div>} shadows={profile === "high"} camera={{ position: [0, 2.5, 10], fov: 48 }} dpr={profile === "high" ? 0.95 : profile === "balanced" ? 0.78 : 0.62} gl={{ antialias: profile === "high", powerPreference: "high-performance", alpha: false, stencil: false, preserveDrawingBuffer: false }}>
      <Suspense fallback={null}>
        {diagnosticsEnabled && <RendererTelemetry enabled={diagnosticsEnabled} onSample={handleRendererSample} />}
        <Physics gravity={[0, -9.81, 0]} colliders={false}>
          {qualityMode === "auto" && <AdaptiveQualityMonitor onProfile={setAutoProfile} />}
          <World controls={keys} onNear={setNear} onZone={setSoundZone} onCollect={handleCollect} autoTarget={autoTarget} onArrive={handleArrive} onCancelAuto={handleCancelAuto} cameraOrbit={cameraOrbit} cameraZoom={cameraZoom} profile={profile} />
        </Physics>
      </Suspense>
    </Canvas>
    <AssetDiagnostics enabled={diagnosticsEnabled} stats={rendererStats} />
    <div
      className="pointer-events-auto absolute right-0 top-0 z-10 hidden h-[82%] w-[58%] touch-none md:block"
      aria-label="Drag to orbit camera; scroll to zoom"
      onPointerDown={(event) => {
        if ((event.target as HTMLElement).closest("button, a, input")) return;
        cameraPointer.current = event.pointerId;
        cameraLast.current = { x: event.clientX, y: event.clientY };
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => {
        if (cameraPointer.current !== event.pointerId) return;
        const dx = event.clientX - cameraLast.current.x;
        const dy = event.clientY - cameraLast.current.y;
        cameraLast.current = { x: event.clientX, y: event.clientY };
        setCameraOrbit((value) => ({ x: THREE.MathUtils.clamp(value.x - dx * .0045, -1.15, 1.15), y: THREE.MathUtils.clamp(value.y + dy * .0032, -.18, .72) }));
      }}
      onPointerUp={() => { cameraPointer.current = null; }}
      onPointerCancel={() => { cameraPointer.current = null; }}
      onLostPointerCapture={() => { cameraPointer.current = null; }}
      onWheel={(event) => setCameraZoom((value) => THREE.MathUtils.clamp(value + Math.sign(event.deltaY) * .045, .72, 1.55))}
    />
    {(trialStartedAt !== null || trialComplete || trialElapsed > 0) && <div className="pointer-events-none absolute left-1/2 top-16 z-30 -translate-x-1/2 rounded-full border border-white/25 bg-[#111b2b]/80 px-4 py-2 text-center text-[9px] uppercase tracking-[.15em] text-[#e9ddc7] shadow-xl backdrop-blur-xl">
      <span className="text-[#9fc5d3]">{trialComplete ? "Horizon reached" : trialStartedAt !== null ? "Horizon time trial" : "Trial paused"}</span>
      <span className="mx-2 text-[#c48d68]">{trialClock}</span>
      <span className="text-[#e9ddc7]/45">T {trialStartedAt !== null ? "stop" : "restart"}</span>
    </div>}
    {selectedLandmark && RAIGAD_GUIDE[selectedLandmark] && <div className="pointer-events-auto absolute inset-0 z-[110] flex items-end justify-center bg-[#071018]/55 p-3 backdrop-blur-sm md:items-center md:p-6">
      <section role="dialog" aria-modal="true" aria-labelledby="raigad-landmark-title" className="max-h-[82svh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#d6a46a]/35 bg-[#15231f]/95 p-6 text-[#f4f0e8] shadow-2xl">
        <div className="flex items-start justify-between gap-4"><div><p className="text-[9px] uppercase tracking-[.24em] text-[#d6a46a]">Raigad heritage guide</p><h2 id="raigad-landmark-title" className="mt-2 font-display text-2xl md:text-3xl">{MAP_DESTINATIONS.find((point) => point.id === selectedLandmark)?.label}</h2><p className="mt-2 text-[10px] uppercase tracking-[.14em] text-[#9fc5d3]">{RAIGAD_GUIDE[selectedLandmark].era}</p></div><button type="button" onClick={() => setSelectedLandmark(null)} aria-label="Close landmark details" className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/20 text-xl">×</button></div>
        <p className="mt-5 text-sm leading-7 text-[#e9ddc7]/85">{RAIGAD_GUIDE[selectedLandmark].description}</p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2"><div className="rounded-xl border border-white/10 bg-white/[.035] p-4"><p className="text-[9px] uppercase tracking-[.2em] text-[#d6a46a]">Architecture & spatial reading</p><p className="mt-2 text-xs leading-6 text-[#e9ddc7]/75">{RAIGAD_GUIDE_DETAIL[selectedLandmark].architecture}</p></div><div className="rounded-xl border border-white/10 bg-white/[.035] p-4"><p className="text-[9px] uppercase tracking-[.2em] text-[#d6a46a]">Historical significance</p><p className="mt-2 text-xs leading-6 text-[#e9ddc7]/75">{RAIGAD_GUIDE_DETAIL[selectedLandmark].significance}</p></div></div>
        <div className="mt-5"><p className="text-[9px] uppercase tracking-[.2em] text-[#d6a46a]">Field notes</p><ul className="mt-2 space-y-2">{RAIGAD_GUIDE_DETAIL[selectedLandmark].details.map((detail,index)=><li key={index} className="flex gap-3 text-xs leading-6 text-[#e9ddc7]/75"><span className="text-[#d6a46a]">0{index+1}</span><span>{detail}</span></li>)}</ul></div>
        <div className="mt-5 border-l-2 border-[#d6a46a]/65 pl-4"><p className="text-[9px] uppercase tracking-[.2em] text-[#d6a46a]">Visitor note</p><p className="mt-2 text-xs leading-6 text-[#e9ddc7]/65">{RAIGAD_GUIDE[selectedLandmark].visitorNote}</p></div>
        <p className="mt-5 text-[9px] leading-5 text-[#e9ddc7]/35">Historical notes draw on government and ASI conservation summaries. The current 3D placement is an interpretive prototype, not a measured archaeological reconstruction.</p>
      </section>
    </div>}
    {aboutOpen && <div className="pointer-events-auto fixed inset-0 z-[120] overflow-y-auto bg-[#08120f]/90 p-3 backdrop-blur-xl md:p-8"><section role="dialog" aria-modal="true" aria-labelledby="raigad-story-title" className="mx-auto max-w-6xl overflow-hidden rounded-2xl border border-[#d6a46a]/30 bg-[#15231f] text-[#f4f0e8] shadow-2xl animate-[mapEnter_.35s_ease-out]">
<header className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-white/10 bg-[#15231f]/95 px-5 py-4 backdrop-blur-xl md:px-8"><div><p className="text-[9px] uppercase tracking-[.28em] text-[#d6a46a]">Durgaraj Raigad · Heritage dossier</p><h2 id="raigad-story-title" className="mt-1 font-display text-2xl md:text-4xl">The hill capital of Swarajya</h2><p className="mt-1 text-[10px] text-[#e9ddc7]/55">History · architecture · defence · water · living heritage</p></div><button type="button" onClick={() => setAboutOpen(false)} aria-label="Close Raigad guide" className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/20 text-xl">×</button></header>
<div className="grid gap-6 p-5 md:grid-cols-[minmax(0,1.4fr)_minmax(250px,.6fr)] md:p-8"><div><p className="text-sm leading-7 text-[#e9ddc7]/85">Raigad rises from Maharashtra's Sahyadri landscape. Known earlier as Rairi, the hill was selected and developed by Chhatrapati Shivaji Maharaj as the capital of the Maratha state. Its importance lies in the relationship between topography, fortification, royal ceremony, administration, settlement, sacred places and water security.</p>
<div className="mt-7"><p className="text-[9px] uppercase tracking-[.24em] text-[#d6a46a]">Historical timeline</p><div className="mt-4 space-y-5 border-l border-[#d6a46a]/35 pl-5">{RAIGAD_HERITAGE_STORY.map((item,index)=><article key={item.period} className="relative"><span className="absolute -left-[25px] top-1.5 h-2 w-2 rounded-full border border-[#f1d5a7] bg-[#b9854e] shadow-[0_0_12px_rgba(214,164,106,.45)]"/><p className="text-[9px] uppercase tracking-[.2em] text-[#d6a46a]">{item.period} · {item.date}</p><h3 className="mt-1 font-display text-lg">{item.title}</h3><p className="mt-2 text-xs leading-6 text-[#e9ddc7]/70">{item.body}</p></article>)}</div></div>
<div className="mt-8 grid gap-3 sm:grid-cols-2"><article className="rounded-xl border border-white/10 bg-white/[.035] p-4"><p className="text-[9px] uppercase tracking-[.2em] text-[#d6a46a]">Defence & terrain</p><p className="mt-2 text-xs leading-6 text-[#e9ddc7]/75">Escarpments, steep approaches, gateways, ramparts and bastions form one defensive landscape. The mountain is part of the design. The current terrain remains schematic, not a surveyed elevation model.</p></article><article className="rounded-xl border border-white/10 bg-white/[.035] p-4"><p className="text-[9px] uppercase tracking-[.2em] text-[#d6a46a]">Capital & civic life</p><p className="mt-2 text-xs leading-6 text-[#e9ddc7]/75">Raj Sabha, Nagarkhana, Ranivasa, Bazar Peth and administrative Wadas represent political, residential, commercial and ceremonial functions—not simply a garrison.</p></article><article className="rounded-xl border border-white/10 bg-white/[.035] p-4"><p className="text-[9px] uppercase tracking-[.2em] text-[#d6a46a]">Water engineering</p><p className="mt-2 text-xs leading-6 text-[#e9ddc7]/75">Gangasagar, Hatti Talav and other tanks point to the importance of storing and managing water on an elevated plateau. A rigorous digital reconstruction would map catchments, channels, tank sections and seasonal storage.</p></article><article className="rounded-xl border border-white/10 bg-white/[.035] p-4"><p className="text-[9px] uppercase tracking-[.2em] text-[#d6a46a]">Sacred & memorial places</p><p className="mt-2 text-xs leading-6 text-[#e9ddc7]/75">Jagdishwar Temple and Shivaji Maharaj's Samadhi give Raigad a sacred and memorial dimension. These spaces are presented respectfully, never as game challenges.</p></article></div></div>
<aside className="space-y-3"><div className="rounded-xl border border-[#d6a46a]/25 bg-[#0e1915] p-4"><p className="text-[9px] uppercase tracking-[.2em] text-[#d6a46a]">Landmark field guides</p><p className="mt-2 text-xs leading-6 text-[#e9ddc7]/65">Open any documented landmark for its architecture notes and visitor context.</p><div className="mt-3 space-y-1">{MAP_DESTINATIONS.map(point=><button key={point.id} type="button" onClick={()=>{setAboutOpen(false);setSelectedLandmark(point.id);}} className="flex w-full items-center justify-between rounded-lg px-2 py-2 text-left text-xs text-[#e9ddc7]/80 transition hover:bg-white/[.06]"><span>{point.label}</span><span className="text-[#d6a46a]">↗</span></button>)}</div></div>
<div className="rounded-xl border border-white/10 bg-white/[.035] p-4"><p className="text-[9px] uppercase tracking-[.2em] text-[#d6a46a]">Primary references</p><a className="mt-3 block text-[10px] text-[#9fc5d3] underline underline-offset-4" href="https://www.pib.gov.in/Pressreleaseshare.aspx?PRID=2086005&lang=2&reg=48" target="_blank" rel="noreferrer">Ministry of Culture · ASI conservation record ↗</a><a className="mt-2 block text-[10px] text-[#9fc5d3] underline underline-offset-4" href="https://raigad.gov.in/en/tourist-place/forts-in-raigad/" target="_blank" rel="noreferrer">Raigad District Administration · Forts ↗</a><a className="mt-2 block text-[10px] text-[#9fc5d3] underline underline-offset-4" href="https://www.pib.gov.in/PressNoteDetails.aspx?ModuleId=2&NoteId=153371&lang=2&reg=3" target="_blank" rel="noreferrer">Government of India · Durgraj Raigad ↗</a></div>
<p className="px-1 text-[9px] leading-5 text-[#e9ddc7]/35">Documented history is separated from oral tradition; surviving fabric from inferred form; and this schematic world from a survey-accurate digital twin.</p></aside></div></section></div>}
    {discoveryToast && <div role="status" aria-live="polite" className="pointer-events-none absolute left-1/2 top-1/2 z-50 -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-white/35 bg-[#dce8ed]/[.16] backdrop-blur-2xl px-6 py-4 text-center text-[#f4f0e8] shadow-2xl backdrop-blur-xl">
      <span className="block text-[8px] uppercase tracking-[.25em] text-[#9fc5d3]">Landmark discovered</span>
      <span className="mt-1 block font-display text-xl">{discoveryToast}</span>
      <span className="mt-1 block text-[9px] uppercase tracking-[.16em] text-[#e9ddc7]/50">{visited.length} of {MAP_DESTINATIONS.length} discoveries</span>
    </div>}
    <div className="pointer-events-auto absolute right-4 top-4 z-40 flex items-center gap-2 md:right-5 md:top-16">
      <button type="button" onClick={() => { setAboutOpen((open) => !open); setMapOpen(false); setHelpOpen(false); }} aria-expanded={aboutOpen} className="rounded-full border border-[#d6a46a]/45 bg-[#111b2b]/85 px-4 py-2 text-[9px] uppercase tracking-[.14em] text-[#e9ddc7] backdrop-blur-xl transition hover:border-[#d6a46a]">About Raigad · H</button>
      <button type="button" onClick={() => { setMapOpen((open) => !open); setHelpOpen(false); setAboutOpen(false); }} aria-expanded={mapOpen} className="rounded-full border border-[#e9ddc7]/25 bg-[#111b2b]/80 px-4 py-2 text-[9px] uppercase tracking-[.14em] text-[#e9ddc7] backdrop-blur-xl transition hover:border-[#c48d68]/70">Map · M</button>
      <button type="button" onClick={() => { setHelpOpen((open) => !open); setMapOpen(false); }} aria-expanded={helpOpen} className="rounded-full border border-[#e9ddc7]/25 bg-[#111b2b]/80 px-4 py-2 text-[9px] uppercase tracking-[.14em] text-[#e9ddc7] backdrop-blur-xl transition hover:border-[#c48d68]/70">Controls · ?</button>
    </div>
    {mapOpen && <div className="pointer-events-auto fixed inset-2 z-[100] flex items-center justify-center bg-[#101a25]/45 p-2 backdrop-blur-2xl md:inset-4 md:p-4">
      <aside aria-label="World map and exploration progress" className="flex h-full max-h-[940px] w-full max-w-[1500px] flex-col overflow-hidden rounded-2xl border border-white/25 bg-[#dce8ed]/[.13] text-[#eef5f7] shadow-[0_30px_100px_rgba(0,0,0,.48)] backdrop-blur-2xl animate-[mapEnter_.35s_ease-out]">
        <header className="flex shrink-0 items-center justify-between gap-4 border-b border-white/10 px-5 py-4 md:px-7">
          <div><p className="text-[9px] uppercase tracking-[.28em] text-[#9fc5d3]">OMKARVERSE · SAHYADRI</p><h2 className="mt-1 font-display text-xl text-[#f4f0e8] md:text-2xl">Raigad Fort · Visitor Map</h2><p className="mt-1 text-[10px] text-white/65">Schematic landmark layout based on the supplied site-plan references; not a georeferenced survey.</p></div>
          <button type="button" aria-label="Close map" onClick={() => setMapOpen(false)} className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/15 text-xl transition hover:border-[#c48d68] hover:bg-white/5">×</button>
        </header>
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 overflow-y-auto p-3 md:grid-cols-[minmax(0,1fr)_300px] md:overflow-hidden md:p-5">
          <section className="flex min-h-[390px] flex-col rounded-xl border border-[#9c8058]/50 bg-[#d9e4e8]/[.13] p-3 text-[#eef5f7] shadow-inner backdrop-blur-xl md:min-h-0 md:p-5">
            <div className="mb-3 flex items-center justify-between gap-3"><span className="text-[9px] font-semibold uppercase tracking-[.2em] text-[#d8e8ee]">Raigad · Fort plateau plan</span><span className="text-[9px] text-white/65">Illustrative site layout · North ↑</span></div>
            <div className="relative min-h-0 flex-1 overflow-hidden rounded-lg border border-white/25 bg-[#7f9aa2]/[.24] shadow-[inset_0_0_45px_rgba(210,230,238,.12)]">
              <div className="absolute inset-0 opacity-35" style={{ backgroundImage: "radial-gradient(#d9e9ed 0.7px,transparent 0.7px)", backgroundSize: "8px 8px" }} />
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
                <defs>
                  <pattern id="atlas-grid" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M5 0H0V5" fill="none" stroke="#dce9ee" strokeOpacity=".16" strokeWidth=".18"/></pattern>
                </defs>
                <rect width="100" height="100" fill="#8ba6ad" fillOpacity=".22"/>
                <rect width="100" height="100" fill="url(#atlas-grid)"/>
                <circle cx="13" cy="24" r="10" fill="#2d573c" fillOpacity=".28" stroke="#b9d0a2" strokeOpacity=".9" strokeWidth=".55" strokeDasharray="1.5 1"/>
                <text x="13" y="24" textAnchor="middle" dominantBaseline="middle" fill="#eff6e9" fontSize="2.2" fontWeight="bold">2 KM FOREST</text>
                <g fill="none" stroke="#d8e2d9" strokeOpacity=".44" strokeWidth=".42">
                  <path d="M-5 9 Q12 1 26 10 T55 8 T82 12 T108 6"/><path d="M-5 14 Q12 6 26 15 T55 13 T82 17 T108 11"/>
                  <path d="M-5 20 Q12 12 26 21 T55 19 T82 23 T108 17"/><path d="M-5 80 Q12 72 26 81 T55 79 T82 83 T108 77"/>
                  <path d="M-5 86 Q12 78 26 87 T55 85 T82 89 T108 83"/><path d="M-5 92 Q12 84 26 93 T55 91 T82 95 T108 89"/>
                  <path d="M8 -5 Q17 14 11 32 T18 67 T8 105"/><path d="M14 -5 Q23 14 17 32 T24 67 T14 105"/>
                  <path d="M84 -5 Q75 14 81 32 T74 67 T86 105"/><path d="M91 -5 Q82 14 88 32 T81 67 T93 105"/>
                </g>
                <g fill="none" stroke="#4e8c9b" strokeWidth="2.2" strokeLinecap="round" opacity=".95">
                  <path d="M65 -4 C52 12 77 23 61 37 S45 54 59 67 S68 85 49 104"/>
                  <path d="M-4 35 C14 30 21 44 32 52 S42 63 52 68"/>
                </g>
                <g fill="none" stroke="#a8d0d4" strokeWidth=".65" opacity=".9"><path d="M65 -4 C52 12 77 23 61 37 S45 54 59 67 S68 85 49 104"/><path d="M-4 35 C14 30 21 44 32 52 S42 63 52 68"/></g>
                <g fill="#354e43" fillOpacity=".7" stroke="#d1ded4" strokeOpacity=".45" strokeWidth=".35">
                  <path d="M3 18l10-8 13 4 4 12-8 11-15-2z"/><path d="M4 57l13-9 12 4 4 15-11 13-14-6z"/>
                  <path d="M72 10l13-5 11 10-5 13-14 2-9-9z"/><path d="M75 59l14-7 10 9-4 17-15 5-9-12z"/>
                  <path d="M31 82l10-7 13 5 2 13-13 8-12-7z"/>
                </g>
                <g fill="none" stroke="#b8c8bd" strokeWidth=".45" strokeDasharray="1.1 1.2" opacity=".8">
                  <path d="M0 44 Q22 34 36 42 T70 42 T100 36"/><path d="M0 50 Q22 40 36 48 T70 48 T100 42"/>
                  <path d="M0 56 Q22 46 36 54 T70 54 T100 48"/><path d="M26 0 Q35 18 29 35 T36 70 T28 100"/>
                </g>
                <g fill="#e7eef0" fillOpacity=".92" fontSize="2.8" fontWeight="600" letterSpacing=".2">
                  <text x="7" y="26">WESTERN FOREST</text><text x="73" y="39">RIVERLAND</text>
                  <text x="6" y="88">CULTURAL VALLEY</text><text x="61" y="91">SOUTHERN GRASSLANDS</text>
                  <text x="39" y="7">NORTH RIDGE</text><text x="42" y="57">RAIGAD FORT</text>
                </g>
                <g transform="translate(50 49)">
                  <path d="M-10 -8 L-5 -13 L4 -13 L11 -7 L13 3 L8 11 L-3 13 L-12 7 L-14 -2 Z" fill="#75634d" fillOpacity=".9" stroke="#e7c99a" strokeWidth="1.1"/>
                  <path d="M-7 -5 L-3 -9 L4 -9 L8 -4 L9 3 L4 7 L-4 7 L-9 2 Z" fill="none" stroke="#d8c39b" strokeWidth=".7"/>
                  <path d="M-3 -2h6v5h-6z" fill="#d5bd91"/>
                </g>
                <g stroke="#edf5f4" fill="none" strokeWidth=".7"><path d="M92 7V18 M89 11L92 7L95 11"/><circle cx="92" cy="7" r="3.1"/></g>
                <text x="90.8" y="22" fill="#eef5f7" fontSize="3">N</text>
                <path d="M5 92H25 M5 90V94 M25 90V94" stroke="#eef5f7" strokeWidth=".6"/><text x="5" y="97" fill="#eef5f7" fontSize="2.5">ILLUSTRATIVE SITE PLAN</text>
              </svg>
              <div className="absolute left-[45%] top-[5%] rounded-sm border border-[#806746]/50 bg-[#d8c49b]/90 px-2 py-1 text-[7px] font-bold uppercase tracking-[.12em] text-[#6e5838]">Royal precinct</div>
              {MAP_DESTINATIONS.map((point, index) => <button key={point.id} type="button" title={"Teleport to " + point.label} aria-label={"Teleport to " + point.label} onClick={() => handleNavigate({ id: point.id, label: point.label, x: point.worldX, z: point.worldZ })} className="group absolute z-10 -translate-x-1/2 -translate-y-1/2 outline-none" style={{ left: point.x + "%", top: point.y + "%" }}>
                <span className={"mx-auto grid h-7 w-7 place-items-center rounded-full border-2 text-[9px] font-bold shadow-md transition duration-200 group-hover:scale-125 md:h-9 md:w-9 " + (autoTarget?.id === point.id ? "border-white bg-[#3c6573] text-white ring-2 ring-white/30" : visited.includes(point.id) ? "border-white/70 bg-[#678a91] text-white" : "border-white/60 bg-[#e6eef0]/90 text-[#263e48] group-hover:bg-[#91b7c0] group-hover:text-[#17303a]")}>{String(index + 1).padStart(2,"0")}</span>
                <span className="mt-1 block whitespace-nowrap rounded-sm border border-white/35 bg-[#243b46]/80 px-1.5 py-1 text-[7px] font-semibold text-white shadow-sm md:text-[8px]">{point.label}</span>
              </button>)}
              <div className="absolute bottom-2 left-2 rounded-sm border border-white/25 bg-[#243b46]/70 px-2 py-1 text-[7px] uppercase tracking-[.13em] text-white">OMKARVERSE · Raigad visitor map</div>
              <div className="absolute bottom-2 right-2 rounded-sm border border-[#806746]/40 bg-[#eadbb8]/90 px-2 py-1 text-[7px] uppercase tracking-[.13em] text-[#755b36]">Scale · Illustrative</div>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-[8px] text-[#755b36]"><span>● Undiscovered</span><span className="text-[#8a6035]">● Discovered</span><span className="text-[#b64b22]">● Current destination</span><span className="ml-auto uppercase tracking-[.14em]">Select a marker to teleport</span></div>
          </section>
          <section className="flex min-h-0 flex-col gap-3 md:overflow-y-auto md:pr-1">
            <div className="flex items-center justify-between"><h3 className="text-[10px] uppercase tracking-[.2em] text-[#9fc5d3]">Destinations</h3><span className="text-[10px] tabular-nums text-[#c48d68]">{visited.length} / {MAP_DESTINATIONS.length} discovered</span></div>
            <div className="h-1 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-gradient-to-r from-[#c7a15b] to-[#c48d68] transition-all" style={{ width: (visited.length / 7 * 100) + "%" }} /></div>
            {MAP_DESTINATIONS.map((point, index) => <button key={point.id} type="button" onClick={() => handleNavigate({ id: point.id, label: point.label, x: point.worldX, z: point.worldZ })} className={"flex w-full items-center gap-3 rounded-lg border p-3 text-left transition duration-200 hover:translate-x-0.5 hover:border-[#c48d68]/60 " + (autoTarget?.id === point.id ? "border-[#c48d68]/70 bg-[#c48d68]/10" : "border-white/10 bg-white/[.025] hover:bg-white/[.05]")}>
              <span className={"grid h-8 w-8 shrink-0 place-items-center rounded-md border text-[10px] " + (visited.includes(point.id) ? "border-[#9fc5d3]/50 bg-[#a45c2b]/20 text-[#e8c38a]" : "border-white/15 bg-white/5 text-[#e9ddc7]/65")}>{String(index + 1).padStart(2,"0")}</span>
              <span className="min-w-0 flex-1"><span className="block truncate text-[11px] font-medium text-[#f4f0e8]">{point.label}</span><span className="mt-1 block text-[8px] uppercase tracking-[.12em] text-[#e9ddc7]/40">{visited.includes(point.id) ? "Discovered" : "Undiscovered"}</span></span>
              <span className="text-sm text-[#9fc5d3]">↗</span>
            </button>)}
            {autoTarget ? <div className="mt-auto rounded-lg border border-[#c48d68]/30 bg-[#c48d68]/[.07] p-3"><p className="text-[8px] uppercase tracking-[.18em] text-[#9fc5d3]">Active journey</p><p className="mt-1 text-sm text-[#f4f0e8]">{autoTarget.label}</p><p className="mt-1 text-[9px] leading-4 text-[#e9ddc7]/55">The horse has arrived at this landmark.</p><button type="button" onClick={handleCancelAuto} className="mt-3 w-full rounded-md border border-[#c48d68]/40 px-3 py-2 text-[9px] uppercase tracking-[.15em] hover:bg-[#c48d68]/10">Cancel journey</button></div> : <p className="mt-auto rounded-lg border border-white/10 bg-white/[.025] p-3 text-[9px] leading-4 text-[#e9ddc7]/50">Select a destination to teleport instantly. Discover each region and explore its local landscape.</p>}
          </section>
        </div>
      </aside>
    </div>}
    <div aria-live="polite" className={"pointer-events-none fixed inset-0 z-[110] flex items-center justify-center bg-[#080e0b] transition-opacity duration-500 " + (transitionTarget ? "opacity-100" : "opacity-0")}>
      {transitionTarget && <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[#111b16]">
        <div className="absolute inset-0 grid grid-cols-9 grid-rows-9">
          {Array.from({ length: 81 }, (_, index) => <span key={index} className="voxel-transition-cell" style={{ animationDelay: ((index * 17) % 29) * 12 + "ms" }} />)}
        </div>
        <div className="relative z-10 flex flex-col items-center border border-[#9fc5d3]/25 bg-[#dce8ed]/[.12] backdrop-blur-xl px-10 py-8 text-center backdrop-blur-sm">
          <p className="text-[9px] uppercase tracking-[.42em] text-[#9fc5d3]">OMKARVERSE · SAHYADRI</p>
          <h2 className="mt-4 font-display text-3xl text-[#f4f0e8] md:text-5xl">{transitionTarget.label}</h2>
          <p className="mt-3 text-[9px] uppercase tracking-[.24em] text-[#e9ddc7]/55">Rebuilding the path · Loading region</p>
          <div className="mt-7 flex gap-1.5">{Array.from({ length: 7 }, (_, i) => <span key={i} className="h-2 w-2 bg-[#9fc5d3] animate-pulse" style={{ animationDelay: i * 90 + "ms" }} />)}</div>
        </div>
      </div>}
    </div>
    {autoTarget && <div className="pointer-events-auto absolute bottom-24 left-1/2 z-40 flex -translate-x-1/2 items-center gap-3 rounded-full border border-[#9fc5d3]/40 bg-[#111b2b]/90 px-4 py-2 text-[9px] uppercase tracking-[.13em] text-[#e9ddc7] shadow-xl backdrop-blur-xl"><span className="h-2 w-2 animate-pulse rounded-full bg-[#c48d68]"/><span>At {autoTarget.label}</span><button type="button" onClick={handleCancelAuto} className="ml-1 rounded-full border border-white/20 px-2 py-1 text-[8px] hover:border-[#c48d68]">Cancel</button></div>}
    {helpOpen && <aside aria-label="Keyboard and controller controls" className="pointer-events-auto absolute right-4 top-16 z-50 w-[min(22rem,calc(100vw-2rem))] rounded-2xl border border-[#9fc5d3]/35 bg-[#111b2b]/95 p-5 text-[#e9ddc7] shadow-2xl backdrop-blur-2xl md:right-5 md:top-28">
      <div className="flex items-start justify-between"><div><p className="text-[9px] uppercase tracking-[.22em] text-[#9fc5d3]">Field guide</p><h2 className="mt-1 font-display text-xl text-[#f4f0e8]">How to ride</h2></div><button type="button" aria-label="Close controls" onClick={() => setHelpOpen(false)} className="rounded-full border border-white/15 px-3 py-1 text-xs hover:border-[#c48d68]">×</button></div>
      <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-[10px]">
        {[["W / ↑","Ride forward"],["S / ↓","Reverse"],["A / D","Steer"],["SHIFT","Gallop"],["SPACE","Brake"],["J / Pad LB","Jump"],["E","Explore nearby"],["R","Reset to trail"],["M","World map"],["T","Horizon time trial"],["?","This guide"],["Mouse drag","Orbit camera"],["Scroll","Camera zoom"],["Gamepad","Left stick ride"]].map(([key, action]) => <div key={key} className="flex flex-col gap-1"><span className="font-bold tracking-wider text-[#c48d68]">{key}</span><span className="text-[#e9ddc7]/65">{action}</span></div>)}
      </div>
      <p className="mt-4 border-t border-white/10 pt-3 text-[9px] leading-4 text-[#e9ddc7]/45">On touchscreens, use the on-screen joystick, Gallop and Stop controls. Drag the upper-right area to orbit the camera.</p>
    </aside>}

    <button
      type="button"
      aria-label={`Graphics quality: ${qualityMode === "auto" ? `Auto, currently ${profile}` : qualityMode}. Change graphics quality`}
      title="Change graphics quality"
      onClick={() => setQualityMode((mode) => mode === "auto" ? "high" : mode === "high" ? "balanced" : mode === "balanced" ? "performance" : "auto")}
      className="pointer-events-auto absolute left-4 top-4 z-40 rounded-full border border-[#e9ddc7]/25 bg-[#111b2b]/75 px-3 py-2 text-[9px] uppercase tracking-[.14em] text-[#e9ddc7]/85 backdrop-blur-xl transition hover:border-[#c48d68]/70"
    >Graphics · {qualityMode === "auto" ? `Auto / ${profile}` : qualityMode}</button>
    <div
      className="pointer-events-auto absolute right-0 top-0 z-20 h-[58%] w-[42%] touch-none md:hidden"
      aria-label="Drag to orbit camera"
      onPointerDown={(event) => {
        cameraPointer.current = event.pointerId;
        cameraLast.current = { x: event.clientX, y: event.clientY };
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => {
        if (cameraPointer.current !== event.pointerId) return;
        const dx = event.clientX - cameraLast.current.x;
        const dy = event.clientY - cameraLast.current.y;
        cameraLast.current = { x: event.clientX, y: event.clientY };
        setCameraOrbit((value) => ({ x: THREE.MathUtils.clamp(value.x - dx * .006, -1.15, 1.15), y: THREE.MathUtils.clamp(value.y + dy * .004, -.18, .72) }));
      }}
      onPointerUp={() => { cameraPointer.current = null; }}
      onPointerCancel={() => { cameraPointer.current = null; }}
      onLostPointerCapture={() => { cameraPointer.current = null; }}
    />
    {gamepadConnected && <div className="pointer-events-none absolute left-1/2 top-16 z-30 -translate-x-1/2 rounded-full border border-[#c7a15b]/40 bg-[#111b2b]/75 px-4 py-2 text-center text-[9px] uppercase tracking-[.12em] text-[#e9ddc7]/80 backdrop-blur-xl">Controller connected · Left stick ride · Right stick camera · A explore · LB jump · X gallop · B stop · Y reset · Start trial</div>}
    <div className="pointer-events-none absolute bottom-7 left-1/2 hidden -translate-x-1/2 items-center gap-5 rounded-full border border-[#e9ddc7]/20 bg-[#dce8ed]/[.12] backdrop-blur-xl px-6 py-3 text-[9px] uppercase tracking-[.16em] text-[#e9ddc7]/75 backdrop-blur-xl md:flex">
      <span><b className="text-[#c48d68]">W A S D</b> Ride</span><span><b className="text-[#c48d68]">SHIFT</b> Gallop</span><span><b className="text-[#c48d68]">SPACE</b> Stop</span><span><b className="text-[#c48d68]">J</b> Jump</span><span><b className="text-[#c48d68]">R</b> Reset</span><span><b className="text-[#c48d68]">E</b> Interact</span><span><b className="text-[#c48d68]">T</b> Time trial</span>
    </div>
    <div className="pointer-events-auto absolute bottom-6 right-6 z-30 hidden select-none flex-col items-center gap-2 rounded-2xl border border-[#e9ddc7]/20 bg-[#101915]/80 p-3 text-[#f4f0e8] shadow-2xl backdrop-blur-xl md:flex">
      <span className="text-[8px] uppercase tracking-[.18em] text-[#e9ddc7]/65">Ride controls</span>
      <button type="button" aria-label="Ride forward" onPointerDown={() => setKeys((v) => ({ ...v, forward: true }))} onPointerUp={() => setKeys((v) => ({ ...v, forward: false }))} onPointerLeave={() => setKeys((v) => ({ ...v, forward: false }))} onPointerCancel={() => setKeys((v) => ({ ...v, forward: false }))} className="mobile-control h-11 w-12">▲</button>
      <div className="flex gap-2">
        <button type="button" aria-label="Turn left" onPointerDown={() => setKeys((v) => ({ ...v, left: true }))} onPointerUp={() => setKeys((v) => ({ ...v, left: false }))} onPointerLeave={() => setKeys((v) => ({ ...v, left: false }))} onPointerCancel={() => setKeys((v) => ({ ...v, left: false }))} className="mobile-control h-11 w-12">◀</button>
        <button type="button" aria-label="Ride backward" onPointerDown={() => setKeys((v) => ({ ...v, back: true }))} onPointerUp={() => setKeys((v) => ({ ...v, back: false }))} onPointerLeave={() => setKeys((v) => ({ ...v, back: false }))} onPointerCancel={() => setKeys((v) => ({ ...v, back: false }))} className="mobile-control h-11 w-12">▼</button>
        <button type="button" aria-label="Turn right" onPointerDown={() => setKeys((v) => ({ ...v, right: true }))} onPointerUp={() => setKeys((v) => ({ ...v, right: false }))} onPointerLeave={() => setKeys((v) => ({ ...v, right: false }))} onPointerCancel={() => setKeys((v) => ({ ...v, right: false }))} className="mobile-control h-11 w-12">▶</button>
      </div>
      <div className="flex gap-2">
        <button type="button" aria-label="Hold to gallop" onPointerDown={() => setKeys((v) => ({ ...v, gallop: true }))} onPointerUp={() => setKeys((v) => ({ ...v, gallop: false }))} onPointerLeave={() => setKeys((v) => ({ ...v, gallop: false }))} onPointerCancel={() => setKeys((v) => ({ ...v, gallop: false }))} className="mobile-control mobile-control-wide">Gallop</button>
        <button type="button" aria-label="Stop horse" onPointerDown={() => setKeys((v) => ({ ...v, stop: true }))} onPointerUp={() => setKeys((v) => ({ ...v, stop: false }))} onPointerLeave={() => setKeys((v) => ({ ...v, stop: false }))} onPointerCancel={() => setKeys((v) => ({ ...v, stop: false }))} className="mobile-control mobile-control-wide">Stop</button>
      </div>
    </div>
    <div className="pointer-events-auto absolute left-1/2 top-4 z-30 flex -translate-x-1/2 items-center gap-2 md:hidden">
      <button aria-label="Zoom camera out" onClick={() => setCameraZoom((value) => THREE.MathUtils.clamp(value + .12, .72, 1.55))} className="mobile-control">−</button>
      <button aria-label="Reset camera view" onClick={() => { setCameraOrbit({ x: 0, y: .12 }); setCameraZoom(1); }} className="mobile-control mobile-control-wide">Camera</button>
      <button aria-label="Zoom camera in" onClick={() => setCameraZoom((value) => THREE.MathUtils.clamp(value - .12, .72, 1.55))} className="mobile-control">+</button>
    </div>
    <div className="pointer-events-none absolute inset-x-0 bottom-4 z-30 flex items-end justify-between px-4 md:hidden">
      <div
        ref={joystickRef}
        role="group"
        aria-label="Virtual movement joystick"
        className="pointer-events-auto relative h-36 w-36 touch-none rounded-full border border-[#e9ddc7]/35 bg-[#111b2b]/35 shadow-2xl backdrop-blur-sm"
        onPointerDown={(event) => {
          joystickPointer.current = event.pointerId;
          event.currentTarget.setPointerCapture(event.pointerId);
          updateJoystick(event);
        }}
        onPointerMove={(event) => {
          if (joystickPointer.current === event.pointerId) updateJoystick(event);
        }}
        onPointerUp={(event) => {
          if (joystickPointer.current === event.pointerId) releaseJoystick();
        }}
        onPointerCancel={releaseJoystick}
        onLostPointerCapture={releaseJoystick}
      >
        <div className="absolute inset-[27%] rounded-full border border-[#e9ddc7]/15" />
        <div className="absolute left-1/2 top-1/2 h-12 w-12 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#c48d68]/70 bg-[#c48d68]/30 shadow-lg"
          style={{ transform: `translate(calc(-50% + ${joystickPoint.x * 38}px), calc(-50% + ${joystickPoint.y * 38}px))` }} />
        <span className="absolute bottom-2 left-1/2 -translate-x-1/2 text-[8px] uppercase tracking-widest text-[#e9ddc7]/65">Ride</span>
      </div>
      <div className="pointer-events-auto flex flex-col items-end gap-2">
        <div className="flex gap-2">
          <button aria-label="Hold to jump" onPointerDown={() => setKeys((v) => ({ ...v, jump: true }))} onPointerUp={() => setKeys((v) => ({ ...v, jump: false }))} onPointerLeave={() => setKeys((v) => ({ ...v, jump: false }))} onPointerCancel={() => setKeys((v) => ({ ...v, jump: false }))} className="mobile-control mobile-control-wide">Jump</button>
          <button aria-label="Hold to gallop" onPointerDown={() => setKeys((v) => ({ ...v, gallop: true }))} onPointerUp={() => setKeys((v) => ({ ...v, gallop: false }))} onPointerLeave={() => setKeys((v) => ({ ...v, gallop: false }))} onPointerCancel={() => setKeys((v) => ({ ...v, gallop: false }))} className="mobile-control mobile-control-wide">Gallop</button>
          <button aria-label="Hold to stop" onPointerDown={() => setKeys((v) => ({ ...v, stop: true }))} onPointerUp={() => setKeys((v) => ({ ...v, stop: false }))} onPointerLeave={() => setKeys((v) => ({ ...v, stop: false }))} onPointerCancel={() => setKeys((v) => ({ ...v, stop: false }))} className="mobile-control mobile-control-wide">Stop</button>
        </div>
        <button aria-label="Start or stop horizon time trial" onClick={toggleTrial} className="mobile-control mobile-control-wide">Trial</button>
        <button aria-label="Reset horse position" onClick={() => window.dispatchEvent(new CustomEvent("horse-reset"))} className="mobile-control mobile-control-wide">Reset</button>
      </div>
    </div>
    {near && <button onClick={() => setSelectedLandmark(near)} className="absolute bottom-24 left-1/2 z-30 -translate-x-1/2 rounded-full border border-[#c48d68]/60 bg-[#263747]/90 px-5 py-3 text-xs uppercase tracking-[.15em] text-[#f4f0e8] shadow-xl backdrop-blur-xl">
      {near === "maha-darwaja" ? "Press E · Discover Maha Darwaja" : `Press E · Discover ${MAP_DESTINATIONS.find((point) => point.id === near)?.label ?? "Raigad landmark"}`}
    </button>}
  </div>;
}
