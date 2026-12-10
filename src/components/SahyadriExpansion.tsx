import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";

function BasaltPillar({ position, height = 3.8 }: { position: [number, number, number]; height?: number }) {
  return <group position={position}>
    <mesh position={[0,.18,0]} castShadow receiveShadow><boxGeometry args={[.82,.36,.82]}/><meshStandardMaterial color="#55514b" roughness={.96}/></mesh>
    <mesh position={[0,height/2+.36,0]} castShadow receiveShadow><cylinderGeometry args={[.24,.31,height,8]}/><meshStandardMaterial color="#625c53" roughness={.92}/></mesh>
    <mesh position={[0,height+.48,0]} castShadow><boxGeometry args={[.92,.28,.92]}/><meshStandardMaterial color="#514b43" roughness={.95}/></mesh>
    <mesh position={[0,height+.67,0]} castShadow><boxGeometry args={[1.04,.12,1.04]}/><meshStandardMaterial color="#746657" roughness={.9}/></mesh>
  </group>;
}

function Shikhara({ position, scale = 1 }: { position: [number,number,number]; scale?: number }) {
  return <group position={position} scale={scale}>
    <mesh position={[0,1.15,0]} castShadow><boxGeometry args={[4.5,2.3,4.5]}/><meshStandardMaterial color="#49453f" roughness={.94}/></mesh>
    <mesh position={[0,3.2,0]} castShadow><cylinderGeometry args={[2.25,2.55,1.7,8,1]}/><meshStandardMaterial color="#5b5146" roughness={.9}/></mesh>
    {Array.from({length:5},(_,i)=><mesh key={i} position={[0,4.15+i*.55,0]} castShadow><cylinderGeometry args={[1.95-i*.31,2.2-i*.31,.72,8,1]}/><meshStandardMaterial color={i%2?"#62574a":"#76644f"} roughness={.88}/></mesh>)}
    <mesh position={[0,7.15,0]} castShadow><sphereGeometry args={[.28,12,8]}/><meshStandardMaterial color="#b38a43" metalness={.55} roughness={.4}/></mesh>
    <mesh position={[0,7.65,0]} castShadow><cylinderGeometry args={[.045,.06,.8,8]}/><meshStandardMaterial color="#b38a43" metalness={.6}/></mesh>
  </group>;
}

export function JyotibaTempleExterior({ position = [58,-1, -80] }: { position?: [number,number,number] }) {
  return <group position={position}>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,.02,0]} receiveShadow><boxGeometry args={[35,.24,29]}/><meshStandardMaterial color="#8a7966" roughness={1}/></mesh>
    {[-1,1].map((side)=><group key={side} position={[side*6,0,-2]}>
      <mesh position={[0,1.2,0]} castShadow><boxGeometry args={[10,2.4,9]}/><meshStandardMaterial color="#514b43" roughness={.94}/></mesh>
      <mesh position={[0,2.55,0]} castShadow><boxGeometry args={[10.8,.32,9.8]}/><meshStandardMaterial color="#776653" roughness={.9}/></mesh>
      <Shikhara position={[0,2.7,0]} scale={.78}/>
    </group>)}
    <mesh position={[0,1.25,-1]} castShadow receiveShadow><boxGeometry args={[12,2.5,10]}/><meshStandardMaterial color="#4d4942" roughness={.96}/></mesh>
    <mesh position={[0,2.62,-1]} castShadow><boxGeometry args={[13,.28,11]}/><meshStandardMaterial color="#766654" roughness={.92}/></mesh>
    <Shikhara position={[0,2.75,-1]} scale={1.1}/>
    <mesh position={[0,1.9,5.8]} castShadow><boxGeometry args={[17,3.8,7]}/><meshStandardMaterial color="#5c554b" roughness={.95}/></mesh>
    <mesh position={[0,3.9,5.8]} castShadow><boxGeometry args={[18,.28,7.8]}/><meshStandardMaterial color="#81705a" roughness={.9}/></mesh>
    {[-7,-3.5,0,3.5,7].map(x=>[-1,1].map(z=><BasaltPillar key={x+":"+z} position={[x,0,5.8+z*2.5]} height={3.3}/>))}
    <mesh position={[0,1.4,9.35]} castShadow><boxGeometry args={[5.5,2.8,.35]}/><meshStandardMaterial color="#37332e" roughness={.9}/></mesh>
    {[-13,13].map(x=><group key={x} position={[x,0,8]}><mesh position={[0,2,0]} castShadow><cylinderGeometry args={[.2,.34,4,8]}/><meshStandardMaterial color="#615448" roughness={.9}/></mesh><mesh position={[0,4.15,0]}><sphereGeometry args={[.3,12,8]}/><meshStandardMaterial color="#b28a45" metalness={.45}/></mesh></group>)}
    <mesh position={[0,.55,12]} castShadow><boxGeometry args={[2.1,.65,1.3]}/><meshStandardMaterial color="#777064" roughness={.92}/></mesh>
    <mesh position={[0,.95,12]} castShadow><sphereGeometry args={[.42,12,8]}/><meshStandardMaterial color="#4c4944" roughness={.95}/></mesh>
    <mesh position={[0,.3,-10]}><cylinderGeometry args={[1.5,1.5,.45,24]}/><meshStandardMaterial color="#77736b" roughness={.9}/></mesh>
    <mesh position={[0,.65,-10]}><cylinderGeometry args={[.9,.9,.3,24]}/><meshStandardMaterial color="#252b2c" metalness={.3}/></mesh>
    {Array.from({length:8},(_,i)=><mesh key={i} position={[Math.cos(i*Math.PI/4)*14,.12,Math.sin(i*Math.PI/4)*11]} rotation={[-Math.PI/2,0,0]}><cylinderGeometry args={[.16,.16,.25,8]}/><meshStandardMaterial color="#a88b5a" metalness={.45}/></mesh>)}
  </group>;
}


export function JyotibaInteriorCamera() {
  const { camera } = useThree();
  useFrame(() => { camera.position.lerp(new THREE.Vector3(58, 4.2, -67.2), .055); camera.lookAt(58, 1.6, -80); });
  return null;
}

export function JyotibaTempleInterior() {
  return <group position={[58,-1,-80]}>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,.02,0]} receiveShadow><planeGeometry args={[17,17]}/><meshStandardMaterial color="#514b43" roughness={.96}/></mesh>
    <mesh position={[0,4,-5]}><boxGeometry args={[17,.6,7]}/><meshStandardMaterial color="#4d473f" roughness={.95}/></mesh>
    {[-7,-3.5,3.5,7].map(x=>[-7,-3,1,5].map(z=><BasaltPillar key={x+":"+z} position={[x,0,z]} height={4.5}/>))}
    <mesh position={[0,1.8,-5.7]} castShadow><boxGeometry args={[5,3.6,3.2]}/><meshStandardMaterial color="#393630" roughness={.98}/></mesh>
    <mesh position={[0,3.8,-5.7]}><boxGeometry args={[6,.28,4.2]}/><meshStandardMaterial color="#8a7255" roughness={.9}/></mesh>
    <mesh position={[0,.7,-4.7]}><cylinderGeometry args={[.58,.7,1.4,16]}/><meshStandardMaterial color="#171e20" metalness={.25} roughness={.55}/></mesh>
    <mesh position={[0,1.48,-4.7]}><sphereGeometry args={[.48,20,14]}/><meshStandardMaterial color="#1d2526" metalness={.35} roughness={.45}/></mesh>
    <mesh position={[0,.5,-1.8]} rotation={[0,0,Math.PI/2]}><capsuleGeometry args={[.36,.95,5,10]}/><meshStandardMaterial color="#39352f" roughness={.9}/></mesh>
    <mesh position={[0,2.1,-4.2]}><pointLight color="#e4a85d" intensity={13} distance={9}/></mesh>
    {[-1,1].map(x=><group key={x} position={[x*5,.1,-4]}><mesh position={[0,1,0]}><cylinderGeometry args={[.07,.11,2,8]}/><meshStandardMaterial color="#a47a3e" metalness={.65}/></mesh><pointLight position={[0,1.7,0]} color="#ffb75f" intensity={2.5} distance={4}/></group>)}
    <group position={[3.1,0,2.8]}>
      <mesh position={[0,1.05,0]} castShadow><capsuleGeometry args={[.24,.72,5,10]}/><meshStandardMaterial color="#8a3028" roughness={.85}/></mesh>
      <mesh position={[0,1.78,0]} castShadow><sphereGeometry args={[.2,12,10]}/><meshStandardMaterial color="#a97853" roughness={.8}/></mesh>
      <mesh position={[0,1.98,0]} castShadow><cylinderGeometry args={[.23,.25,.13,12]}/><meshStandardMaterial color="#8d3b2c" roughness={.85}/></mesh>
      <mesh position={[0,.42,0]} castShadow><boxGeometry args={[.48,.2,.34]}/><meshStandardMaterial color="#41372f" roughness={.9}/></mesh>
    </group>
    <mesh position={[0,2.7,6.8]}><boxGeometry args={[2.5,1.2,.1]}/><meshStandardMaterial color="#8d6a3e" metalness={.25}/></mesh>
  </group>;
}

type Animal = { x:number; z:number; phase:number; speed:number; species:number };
export function SahyadriForestFauna({ center = [-92,76], size = 56 }: { center?: [number,number]; size?: number }) {
  const { camera } = useThree();
  const refs = useRef<Array<THREE.Group|null>>([]);
  const animals = useMemo<Animal[]>(()=>Array.from({length:10},(_,i)=>({x:center[0]+Math.sin(i*7.7)*size*.38,z:center[1]+Math.cos(i*4.1)*size*.38,phase:i*2.31,speed:.12+(i%4)*.035,species:i%3})),[center[0],center[1],size]);
  const trees = useMemo(()=>Array.from({length:900},(_,i)=>({x:center[0]+Math.sin(i*12.9898)*size*.49,z:center[1]+Math.cos(i*78.233)*size*.49,s:i%7===0?1.9:1.05})),[center[0],center[1],size]);
  const trunks = useRef<THREE.InstancedMesh>(null);
  const crowns = useRef<THREE.InstancedMesh>(null);
  useEffect(()=>{
    const trunk=trunks.current, crown=crowns.current; if(!trunk||!crown)return;
    const dummy=new THREE.Object3D();
    trees.forEach((tree,i)=>{
      dummy.position.set(tree.x,-1.2+1.5*tree.s,tree.z); dummy.scale.set(tree.s,tree.s,tree.s); dummy.rotation.y=(i*2.399)%Math.PI; dummy.updateMatrix(); trunk.setMatrixAt(i,dummy.matrix);
      dummy.position.set(tree.x,-1.2+3.7*tree.s,tree.z); dummy.scale.set(tree.s,tree.s,tree.s); dummy.updateMatrix(); crown.setMatrixAt(i,dummy.matrix);
    });
    trunk.instanceMatrix.needsUpdate=true; crown.instanceMatrix.needsUpdate=true;
  },[trees]);
  useFrame(({clock})=>{
    const t=clock.elapsedTime;
    refs.current.forEach((ref,i)=>{
      if(!ref)return;
      if(camera.position.distanceToSquared(ref.position)>115*115){ref.visible=false;return;}
      ref.visible=true;
      const a=animals[i];const x=a.x+Math.sin(t*a.speed+a.phase)*3.8;const z=a.z+Math.cos(t*a.speed*.83+a.phase)*3.8;
      ref.position.set(x,-1.2,z);ref.rotation.y=Math.atan2(Math.cos(t*a.speed+a.phase),-Math.sin(t*a.speed*.83+a.phase));ref.position.y=-1.2+Math.abs(Math.sin(t*2+a.phase))*.05;
    });
  });
  return <group>
    <instancedMesh ref={trunks} args={[undefined,undefined,trees.length]} castShadow><cylinderGeometry args={[.16,.27,3,6]}/><meshStandardMaterial color="#514333" roughness={1}/></instancedMesh>
    <instancedMesh ref={crowns} args={[undefined,undefined,trees.length]} castShadow><sphereGeometry args={[1.5,7,6]}/><meshStandardMaterial color="#3e6041" roughness={1}/></instancedMesh>
    {animals.map((a,i)=><group key={i} ref={el=>{refs.current[i]=el;}} position={[a.x,-.55,a.z]}>
      <mesh position={[0,.62,0]} castShadow><boxGeometry args={a.species===0?[.7,.55,1.25]:[.55,.42,.9]}/><meshStandardMaterial color={a.species===0?"#8c7657":a.species===1?"#5e5040":"#b49a70"} roughness={.95}/></mesh>
      <mesh position={[0,.9,-.47]} castShadow><sphereGeometry args={[.25,10,8]}/><meshStandardMaterial color="#927d60" roughness={.9}/></mesh>
      {[-1,1].map(side=><mesh key={side} position={[side*.2,.28,.25]}><cylinderGeometry args={[.055,.07,.55,6]}/><meshStandardMaterial color="#4b4034"/></mesh>)}
      {a.species===0&&[-1,1].map(side=><mesh key={side} position={[side*.17,1.2,-.55]}><cylinderGeometry args={[.025,.045,.42,5]}/><meshStandardMaterial color="#d5c4a2"/></mesh>)}
    </group>)}
  </group>;
}
