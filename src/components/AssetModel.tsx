"use client";

import { Component, Suspense, useEffect, useMemo, useRef, type ReactNode } from "react";
import { useAnimations, useGLTF } from "@react-three/drei";
import { clone as cloneSkeleton } from "three/examples/jsm/utils/SkeletonUtils.js";
import type * as THREE from "three";
import { EXPERIENCE_ASSETS } from "@/experience/assets/manifest";

type AssetModelProps = {
  assetId: string;
  children: ReactNode;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number | [number, number, number];
  /** Clip name (or distinctive substring) to play with a short cross-fade. */
  animation?: string;
  animationFadeDuration?: number;
};

type BoundaryProps = { children: ReactNode; fallback: ReactNode };
type BoundaryState = { failed: boolean };

class ModelErrorBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { failed: false };

  static getDerivedStateFromError(): BoundaryState {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function LoadedGLB({ src, animation, fadeDuration }: { src: string; animation?: string; fadeDuration: number }) {
  const gltf = useGLTF(src);
  // SkeletonUtils.clone preserves SkinnedMesh bone bindings; Drei Clone is
  // intended for static scene reuse and is not sufficient for animated rigs.
  const scene = useMemo(() => cloneSkeleton(gltf.scene) as THREE.Group, [gltf.scene]);
  const group = useRef<THREE.Group>(null);
  const { actions, names } = useAnimations(gltf.animations, group);

  useEffect(() => {
    if (!animation) return;
    const requested = animation.trim().toLowerCase();
    const clipName = names.find((name) => name.toLowerCase() === requested)
      ?? names.find((name) => name.toLowerCase().includes(requested))
      ?? names.find((name) => name.toLowerCase().includes("idle"))
      ?? names[0];
    if (!clipName) return;
    const action = actions[clipName];
    if (!action) return;
    action.reset().fadeIn(fadeDuration).play();
    return () => { action.fadeOut(fadeDuration); };
  }, [actions, animation, fadeDuration, names]);

  return <group ref={group}><primitive object={scene} /></group>;
}

/**
 * Loads only explicitly approved assets. Until a model is marked ready,
 * the existing procedural scene remains the visible fallback. Suspense and
 * the error boundary also preserve that fallback during loading or failure.
 */
export function AssetModel({
  assetId,
  children,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  animation,
  animationFadeDuration = .2
}: AssetModelProps) {
  const asset = EXPERIENCE_ASSETS.find((entry) => entry.id === assetId);
  if (!asset || asset.status !== "ready") return <>{children}</>;

  const fallback = <group>{children}</group>;
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <ModelErrorBoundary key={asset.src} fallback={fallback}>
        <Suspense fallback={fallback}>
          <LoadedGLB src={asset.src} animation={animation} fadeDuration={animationFadeDuration} />
        </Suspense>
      </ModelErrorBoundary>
    </group>
  );
}
