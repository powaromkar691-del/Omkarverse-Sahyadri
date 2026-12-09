"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Sparkles } from "@react-three/drei";
import { useRef } from "react";
import * as THREE from "three";

function Ridge({ position, scale, color }: { position: [number, number, number]; scale: [number, number, number]; color: string }) {
  return <mesh position={position} scale={scale} castShadow receiveShadow>
    <coneGeometry args={[1, 1.8, 5]} />
    <meshStandardMaterial color={color} roughness={1} flatShading />
  </mesh>;
}

function Gate() {
  return <group position={[0, -1.15, -3]}>
    <mesh position={[-1.1, 1.05, 0]} castShadow><boxGeometry args={[.42, 2.4, .6]} /><meshStandardMaterial color="#796047" roughness={.95} /></mesh>
    <mesh position={[1.1, 1.05, 0]} castShadow><boxGeometry args={[.42, 2.4, .6]} /><meshStandardMaterial color="#796047" roughness={.95} /></mesh>
    <mesh position={[0, 2.2, 0]} castShadow><boxGeometry args={[2.65, .48, .75]} /><meshStandardMaterial color="#8c6b4b" roughness={.95} /></mesh>
    <mesh position={[0, .95, -.08]}><boxGeometry args={[1.65, 1.85, .12]} /><meshStandardMaterial color="#241f18" roughness={1} /></mesh>
    <mesh position={[0, 2.52, 0]}><boxGeometry args={[2.9, .12, .9]} /><meshStandardMaterial color="#b58a60" roughness={.9} /></mesh>
  </group>;
}

function HorseSilhouette() {
  const group = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!group.current) return;
    group.current.position.y = -.92 + Math.sin(state.clock.elapsedTime * 2.2) * .035;
    group.current.rotation.y = Math.sin(state.clock.elapsedTime * .35) * .08;
  });
  return <group ref={group} position={[0, -.9, 1.2]} scale={.82}>
    <mesh position={[0, .55, 0]} castShadow><capsuleGeometry args={[.32, .9, 5, 10]} /><meshStandardMaterial color="#34271f" roughness={.8} /></mesh>
    <mesh position={[.08, 1.13, -.03]} rotation={[0, 0, -.35]} castShadow><capsuleGeometry args={[.16, .58, 4, 8]} /><meshStandardMaterial color="#493528" roughness={.8} /></mesh>
    <mesh position={[.22, 1.48, -.02]} rotation={[0, 0, -.15]}><sphereGeometry args={[.2, 12, 10]} /><meshStandardMaterial color="#493528" roughness={.8} /></mesh>
    {[-.2, .2].map((x) => [-.28, .28].map((z) => <mesh key={x + ":" + z} position={[x, .08, z]}><cylinderGeometry args={[.055, .07, .78, 8]} /><meshStandardMaterial color="#251d18" roughness={.9} /></mesh>))}
    <mesh position={[-.38, .72, 0]} rotation={[0, 0, .45]}><capsuleGeometry args={[.055, .42, 3, 6]} /><meshStandardMaterial color="#241a15" /></mesh>
  </group>;
}

function World() {
  return <>
    <color attach="background" args={["#182b24"]} />
    <fog attach="fog" args={["#182b24", 7, 24]} />
    <ambientLight intensity={1.1} />
    <directionalLight position={[-5, 8, 5]} intensity={2.4} castShadow shadow-mapSize={[1024, 1024]} />
    <hemisphereLight args={["#d9c9a7", "#24382d", 1.2]} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.2, 0]} receiveShadow><planeGeometry args={[80, 80]} /><meshStandardMaterial color="#253c2d" roughness={1} /></mesh>
    <Ridge position={[-5, .2, -5]} scale={[4, 5, 2]} color="#314b3b" />
    <Ridge position={[-2.7, -.1, -7]} scale={[3.8, 4, 2]} color="#3c5541" />
    <Ridge position={[4.5, .2, -7]} scale={[5, 5.4, 2]} color="#2b4436" />
    <Ridge position={[7, -.2, -4]} scale={[3, 3.5, 2]} color="#3a5140" />
    <Gate />
    <HorseSilhouette />
    <Float speed={.5} rotationIntensity={.05} floatIntensity={.15}><mesh position={[3.1, 1.6, -2]} rotation={[0, 0, -.25]}><planeGeometry args={[.9, .55]} /><meshStandardMaterial color="#e87522" side={THREE.DoubleSide} roughness={1} /></mesh></Float>
    <Sparkles count={55} scale={[15, 5, 12]} size={1.2} speed={.18} color="#e8c38a" opacity={.55} />
  </>;
}

export default function Experience() {
  return <Canvas shadows camera={{ position: [0, 2.2, 8.5], fov: 42 }} dpr={[1, 1.6]}>
    <World />
  </Canvas>;
}
