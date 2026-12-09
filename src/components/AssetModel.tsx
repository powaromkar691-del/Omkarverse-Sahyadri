"use client";

import { Component, Suspense, type ReactNode } from "react";
import { Clone, useGLTF } from "@react-three/drei";
import type { Euler, Vector3 } from "three";
import { EXPERIENCE_ASSETS } from "@/experience/assets/manifest";

type AssetModelProps = {
  assetId: string;
  children: ReactNode;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number | [number, number, number];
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

function LoadedGLB({ src }: { src: string }) {
  const gltf = useGLTF(src);
  return <Clone object={gltf.scene} />;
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
  scale = 1
}: AssetModelProps) {
  const asset = EXPERIENCE_ASSETS.find((entry) => entry.id === assetId);
  if (!asset || asset.status !== "ready") return <>{children}</>;

  const fallback = <group>{children}</group>;
  return (
    <group position={position} rotation={rotation as Euler} scale={scale as Vector3 | number}>
      <ModelErrorBoundary key={asset.src} fallback={fallback}>
        <Suspense fallback={fallback}>
          <LoadedGLB src={asset.src} />
        </Suspense>
      </ModelErrorBoundary>
    </group>
  );
}
