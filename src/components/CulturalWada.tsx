import { Float } from "@react-three/drei";
import { AssetModel } from "@/components/AssetModel";

function WadaFacadeDetails() {
  return <group position={[0, 0, -.665]} rotation={[0, Math.PI, 0]}>
    {[-2.35, 2.35].map((x, index) => <group key={x} position={[x, 1.12, .025]}>
      {/* Deep shadowed window recess with paired timber shutters and a dressed sill. */}
      <mesh><boxGeometry args={[1.02, .82, .045]} /><meshStandardMaterial color="#26372f" roughness={1} /></mesh>
      {[-.52, .52].map((side) => <mesh key={side} position={[side, 0, .055]}><boxGeometry args={[.09, .94, .12]} /><meshStandardMaterial color="#68472f" roughness={.92} /></mesh>)}
      {[-.45, .45].map((y) => <mesh key={y} position={[0, y, .06]}><boxGeometry args={[1.12, .09, .14]} /><meshStandardMaterial color="#9b7650" roughness={.9} /></mesh>)}
      {[-.235, .235].map((side) => <group key={side} position={[side, 0, .105]}>
        <mesh><boxGeometry args={[.39, .7, .065]} /><meshStandardMaterial color={index ? "#68462f" : "#765239"} roughness={.93} /></mesh>
        {[-.22, -.07, .08, .23].map((y) => <mesh key={y} position={[0, y, .04]}><boxGeometry args={[.33, .035, .025]} /><meshStandardMaterial color="#a17a50" roughness={.92} /></mesh>)}
        <mesh position={[0, 0, .055]}><boxGeometry args={[.025, .62, .025]} /><meshStandardMaterial color="#4e3829" roughness={.94} /></mesh>
      </group>)}
      <mesh position={[0, -.54, .075]}><boxGeometry args={[1.28, .13, .24]} /><meshStandardMaterial color="#88745a" roughness={1} /></mesh>
      <mesh position={[0, .56, .075]}><boxGeometry args={[1.22, .12, .2]} /><meshStandardMaterial color="#65452f" roughness={.92} /></mesh>
      {[-.36, .36].map((side) => <mesh key={side} position={[side, .59, .19]}><sphereGeometry args={[.035, 8, 6]} /><meshStandardMaterial color="#c7a15b" metalness={.48} roughness={.56} /></mesh>)}
    </group>)}
    {/* A framed, closed double-leaf door is represented as joinery, not an open passage. */}
    <group position={[0, .77, .04]}>
      <mesh><boxGeometry args={[1.42, 1.56, .075]} /><meshStandardMaterial color="#493629" roughness={.95} /></mesh>
      {[-.34, .34].map((x) => <group key={x} position={[x, 0, .055]}>
        <mesh><boxGeometry args={[.62, 1.42, .045]} /><meshStandardMaterial color="#765239" roughness={.93} /></mesh>
        {[-.47, 0, .47].map((y) => <mesh key={y} position={[0, y, .03]}><boxGeometry args={[.5, .035, .025]} /><meshStandardMaterial color="#a17a50" roughness={.9} /></mesh>)}
        <mesh position={[0, 0, .035]}><boxGeometry args={[.025, 1.28, .025]} /><meshStandardMaterial color="#523a2b" roughness={.94} /></mesh>
        <mesh position={[x < 0 ? .22 : -.22, -.02, .07]}><sphereGeometry args={[.045, 8, 6]} /><meshStandardMaterial color="#c7a15b" metalness={.58} roughness={.42} /></mesh>
      </group>)}
      <mesh position={[0, .83, .015]}><boxGeometry args={[1.62, .16, .2]} /><meshStandardMaterial color="#a17a50" roughness={.9} /></mesh>
      <mesh position={[0, -.83, .015]}><boxGeometry args={[1.62, .13, .22]} /><meshStandardMaterial color="#88745a" roughness={1} /></mesh>
    </group>
  </group>;
}

function WadaWing({ position, rotation = 0, entryPassage = false }: { position: [number, number, number]; rotation?: number; entryPassage?: boolean }) {
  return <group position={position} rotation={[0, rotation, 0]}>
    {entryPassage ? <>
      {[-2.6375, 2.6375].map((x) => <mesh key={x} position={[x, .88, -.48]} castShadow receiveShadow>
        <boxGeometry args={[2.875, 1.72, .34]} />
        <meshStandardMaterial color="#765b43" roughness={.96} />
      </mesh>)}
      {/* Paired basalt jambs and a timber lintel make the courtyard entry legible. */}
      {[-1, 1].map((side) => <group key={side} position={[side * 1.2, .9, -.48]}>
        <mesh castShadow receiveShadow><boxGeometry args={[.28, 1.8, .48]} /><meshStandardMaterial color="#766a58" roughness={1} /></mesh>
        <mesh position={[0, .94, 0]} castShadow><boxGeometry args={[.42, .16, .58]} /><meshStandardMaterial color="#9a866a" roughness={1} /></mesh>
      </group>)}
      <mesh position={[0, 1.82, -.48]} castShadow><boxGeometry args={[2.7, .18, .42]} /><meshStandardMaterial color="#65452f" roughness={.92} /></mesh>
    </> : <>
      <mesh position={[0, .88, -.48]} castShadow receiveShadow>
        <boxGeometry args={[8.15, 1.72, .34]} />
        <meshStandardMaterial color="#765b43" roughness={.96} />
      </mesh>
      <WadaFacadeDetails />
    </>}
    <mesh position={[0, .16, -.45]} castShadow receiveShadow>
      <boxGeometry args={[8.55, .32, 3.05]} />
      <meshStandardMaterial color="#66513e" roughness={1} />
    </mesh>
    {Array.from({ length: 7 }, (_, index) => {
      const x = -3.6 + index * 1.2;
      return <group key={index} position={[x, 1.55, .52]}>
        {/* Raised basalt footings protect timber posts from ground contact. */}
        <mesh position={[0, -.99, 0]} castShadow receiveShadow>
          <boxGeometry args={[.42, .5, .42]} />
          <meshStandardMaterial color="#756b5b" roughness={1} />
        </mesh>
        <mesh position={[0, -.72, 0]} castShadow>
          <boxGeometry args={[.29, .08, .29]} />
          <meshStandardMaterial color="#9a866a" roughness={.98} />
        </mesh>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[.19, 2.65, .2]} />
          <meshStandardMaterial color="#553b2b" roughness={.88} />
        </mesh>
        <mesh position={[0, 1.29, 0]} castShadow>
          <boxGeometry args={[.34, .14, .34]} />
          <meshStandardMaterial color="#a17a50" roughness={.82} />
        </mesh>
        {/* Two-stage capital collar makes the post-to-beam load path legible. */}
        <mesh position={[0, 1.18, 0]} castShadow>
          <boxGeometry args={[.27, .07, .27]} />
          <meshStandardMaterial color="#b18a5b" roughness={.86} />
        </mesh>
        <mesh position={[0, 1.37, 0]}>
          <boxGeometry args={[.25, .035, .25]} />
          <meshStandardMaterial color="#493326" roughness={.92} />
        </mesh>
        <mesh position={[0, -.48, .025]}>
          <boxGeometry args={[.23, .018, .22]} />
          <meshStandardMaterial color="#bd9867" roughness={.85} />
        </mesh>
      </group>;
    })}
    <mesh position={[0, 2.94, -.28]} rotation={[.34, 0, 0]} castShadow receiveShadow>
      <boxGeometry args={[8.8, .2, 1.95]} />
      <meshStandardMaterial color="#7b3f2b" roughness={.92} />
    </mesh>
    <mesh position={[0, 2.94, -1.65]} rotation={[-.34, 0, 0]} castShadow receiveShadow>
      <boxGeometry args={[8.8, .2, 1.95]} />
      <meshStandardMaterial color="#713a29" roughness={.94} />
    </mesh>
    <mesh position={[0, 2.62, .56]} castShadow>
      <boxGeometry args={[8.95, .18, .24]} />
      <meshStandardMaterial color="#493326" roughness={.92} />
    </mesh>
    {/* Exposed rafter tails and fascia boards articulate the long veranda eave. */}
    {Array.from({ length: 17 }, (_, index) => {
      const x = -4.05 + index * .506;
      return <group key={index} position={[x, 2.69, .68]}>
        <mesh position={[0, -.045, .13]} rotation={[.12, 0, -.12]} castShadow>
          <boxGeometry args={[.12, .16, .48]} />
          <meshStandardMaterial color="#68472f" roughness={.94} />
        </mesh>
        <mesh position={[0, .045, .31]}>
          <boxGeometry args={[.16, .045, .08]} />
          <meshStandardMaterial color="#a17a50" roughness={.9} />
        </mesh>
      </group>;
    })}
    <mesh position={[0, 2.52, .78]} castShadow>
      <boxGeometry args={[8.92, .12, .16]} />
      <meshStandardMaterial color="#5a3d2b" roughness={.93} />
    </mesh>
    {/* Exposed timber brackets articulate the veranda beam-to-post connection. */}
    {Array.from({ length: 7 }, (_, index) => {
      const x = -3.6 + index * 1.2;
      return <group key={index} position={[x, 2.34, .54]}>
        <mesh rotation={[0, 0, -.48]} position={[-.11, -.08, 0]} castShadow>
          <boxGeometry args={[.42, .13, .16]} />
          <meshStandardMaterial color="#62432e" roughness={.9} />
        </mesh>
        <mesh rotation={[0, 0, .48]} position={[.11, -.08, 0]} castShadow>
          <boxGeometry args={[.42, .13, .16]} />
          <meshStandardMaterial color="#62432e" roughness={.9} />
        </mesh>
        {/* Small carved rosette and peg details distinguish the bracket face. */}
        <mesh position={[0, -.015, .091]}>
          <cylinderGeometry args={[.055, .055, .018, 8]} />
          <meshStandardMaterial color="#c09a67" roughness={.82} />
        </mesh>
        <mesh position={[0, -.015, .105]}>
          <circleGeometry args={[.023, 8]} />
          <meshStandardMaterial color="#493326" roughness={.9} />
        </mesh>
        <mesh position={[0, .14, .01]}>
          <boxGeometry args={[.25, .045, .19]} />
          <meshStandardMaterial color="#b18a5b" roughness={.86} />
        </mesh>
      </group>;
    })}
    {/* Repeated roof battens create a legible tiled-roof rhythm without a heavy mesh. */}
    {Array.from({ length: 17 }, (_, index) => {
      const x = -4.05 + index * .506;
      return <group key={index}>
        <mesh position={[x, 3.055, -.28]} rotation={[.34, 0, 0]} castShadow>
          <boxGeometry args={[.43, .035, 1.72]} />
          <meshStandardMaterial color={index % 3 === 0 ? "#8b4a32" : "#713b2b"} roughness={.98} />
        </mesh>
        <mesh position={[x, 3.055, -1.65]} rotation={[-.34, 0, 0]} castShadow>
          <boxGeometry args={[.43, .035, 1.72]} />
          <meshStandardMaterial color={index % 3 === 1 ? "#8b4a32" : "#713b2b"} roughness={.98} />
        </mesh>
      </group>;
    })}
    {[-3.6, -1.8, 0, 1.8, 3.6].map((x) => <mesh key={x} position={[x, 2.72, .66]}>
      <boxGeometry args={[.035, .16, .045]} />
      <meshStandardMaterial color="#c39a62" roughness={.8} />
    </mesh>)}
    {/* Segmented terracotta ridge caps overlap along the roof apex. */}
    {Array.from({ length: 17 }, (_, index) => {
      const x = -4.05 + index * .506;
      return <group key={index} position={[x, 3.235, -.97]}>
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[.145, .145, .53, 10, 1, false, 0, Math.PI]} />
          <meshStandardMaterial color={index % 3 === 0 ? "#99563a" : "#82452f"} roughness={.97} side={2} />
        </mesh>
        <mesh position={[0, .015, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[.035, .035, .54, 8]} />
          <meshStandardMaterial color="#b2744d" roughness={.98} />
        </mesh>
      </group>;
    })}
    {/* Closed verge boards finish the exposed gable ends and conceal tile edges. */}
    {[-1, 1].map((side) => <group key={side} position={[side * 4.43, 2.99, -.96]}>
      <mesh rotation={[.34, 0, 0]} castShadow>
        <boxGeometry args={[.14, .2, 2.05]} />
        <meshStandardMaterial color="#563a29" roughness={.94} />
      </mesh>
      <mesh position={[0, -.04, .02]} rotation={[.34, 0, 0]}>
        <boxGeometry args={[.17, .055, 1.92]} />
        <meshStandardMaterial color="#9a6845" roughness={.92} />
      </mesh>
    </group>)}
    {/* Short terracotta drip channels terminate the two outer eaves. */}
    {[-1, 1].map((side) => <group key={side} position={[side * 4.12, 2.49, .82]}>
      <mesh position={[side * .16, -.035, .08]} rotation={[0, 0, side * -.08]} castShadow>
        <boxGeometry args={[.62, .075, .22]} />
        <meshStandardMaterial color="#82452f" roughness={.97} />
      </mesh>
      <mesh position={[side * .43, -.12, .08]} castShadow>
        <boxGeometry args={[.12, .22, .16]} />
        <meshStandardMaterial color="#9a593b" roughness={.98} />
      </mesh>
      <mesh position={[side * .43, -.245, .08]}>
        <sphereGeometry args={[.045, 8, 6]} />
        <meshStandardMaterial color="#b77a50" roughness={.95} />
      </mesh>
    </group>)}
  </group>;
}

function WadaCornerJoinery() {
  const corners = [-1, 1].flatMap((x) => [-1, 1].map((z) => [x, z] as const));
  return <group>
    {/* Timber tie members visually bind adjacent veranda beams at each courtyard corner. */}
    {corners.map(([sx, sz]) => <group key={sx + ":" + sz} position={[sx * 3.98, 2.57, sz * 3.98]}>
      <mesh position={[-sx * .42, 0, 0]} castShadow>
        <boxGeometry args={[1.02, .16, .2]} />
        <meshStandardMaterial color="#60412d" roughness={.92} />
      </mesh>
      <mesh position={[0, 0, -sz * .42]} castShadow>
        <boxGeometry args={[.2, .16, 1.02]} />
        <meshStandardMaterial color="#684831" roughness={.92} />
      </mesh>
      {/* A compact corner plate and timber pegs make the overlap read as joinery. */}
      <mesh position={[-sx * .08, .095, -sz * .08]} castShadow>
        <boxGeometry args={[.34, .045, .34]} />
        <meshStandardMaterial color="#a17a50" roughness={.86} />
      </mesh>
      {[-1, 1].map((offset) => <mesh key={offset} position={[-sx * (.22 + offset * .075), .124, -sz * (.22 - offset * .075)]}>
        <cylinderGeometry args={[.027, .027, .018, 8]} />
        <meshStandardMaterial color="#c7a15b" metalness={.42} roughness={.58} />
      </mesh>)}
      <mesh position={[-sx * .9, -.13, -sz * .9]} rotation={[0, sx * sz * .12, sx * -.42]} castShadow>
        <boxGeometry args={[.14, .38, .14]} />
        <meshStandardMaterial color="#553a29" roughness={.94} />
      </mesh>
    </group>)}
  </group>;
}

function CourtyardRangoli() {
  const petals = Array.from({ length: 8 }, (_, index) => index * Math.PI / 4);
  return <group position={[1.55, -.015, 1.55]} rotation={[-Math.PI / 2, 0, 0]}>
    <mesh><ringGeometry args={[.92, .98, 48]} /><meshBasicMaterial color="#d9c7a5" side={2} /></mesh>
    <mesh><ringGeometry args={[.62, .66, 48]} /><meshBasicMaterial color="#b97845" side={2} /></mesh>
    <mesh><circleGeometry args={[.13, 24]} /><meshBasicMaterial color="#d7b56f" side={2} /></mesh>
    {petals.map((angle, index) => <group key={index} rotation={[0, 0, angle]}>
      <mesh position={[.4, 0, 0]}><circleGeometry args={[.18, 16]} /><meshBasicMaterial color={index % 2 ? "#e8dfca" : "#c68b57"} side={2} /></mesh>
      <mesh position={[.77, 0, 0]}><circleGeometry args={[.075, 12]} /><meshBasicMaterial color="#d7b56f" side={2} /></mesh>
    </group>)}
  </group>;
}

function WadaLantern({ position }: { position: [number, number, number] }) {
  return <Float speed={.65} rotationIntensity={.015} floatIntensity={.025}>
    <group position={position}>
      <mesh position={[0, .24, 0]}><boxGeometry args={[.32, .055, .32]} /><meshStandardMaterial color="#4b3528" metalness={.35} roughness={.65} /></mesh>
      <mesh position={[0, 0, 0]}><boxGeometry args={[.24, .43, .24]} /><meshStandardMaterial color="#b77c42" emissive="#d58a3d" emissiveIntensity={.42} transparent opacity={.78} roughness={.32} /></mesh>
      <mesh position={[0, -.24, 0]}><boxGeometry args={[.32, .055, .32]} /><meshStandardMaterial color="#4b3528" metalness={.35} roughness={.65} /></mesh>
      <mesh position={[0, .34, 0]}><cylinderGeometry args={[.025, .025, .16, 8]} /><meshStandardMaterial color="#5c422d" metalness={.45} roughness={.6} /></mesh>
      <pointLight position={[0, -.02, .08]} color="#ffbd70" intensity={.55} distance={3.8} decay={2} />
    </group>
  </Float>;
}

function VillageApproach() {
  const pathStones = Array.from({ length: 42 }, (_, index) => {
    const row = Math.floor(index / 3);
    const lane = index % 3;
    return {
      x: (lane - 1) * .88 + Math.sin(row * .58) * .32,
      z: 9.8 + row * .34,
      width: .78 + Math.sin(index * 1.7) * .08,
      depth: .29 + Math.cos(index * .9) * .035,
      tone: (row + lane * 2) % 4
    };
  });
  const stoneTones = ["#9a876c", "#82735d", "#a18e72", "#766750"];
  return <group>
    {pathStones.map((stone, index) => <mesh key={index} position={[stone.x, -.005 + (index % 3) * .003, stone.z]} rotation={[-Math.PI / 2, 0, Math.sin(index) * .025]} receiveShadow>
      <boxGeometry args={[stone.width, stone.depth, .09]} />
      <meshStandardMaterial color={stoneTones[stone.tone]} roughness={1} />
    </mesh>)}
    {[-1, 1].map((side) => <group key={side}>
      {Array.from({ length: 9 }, (_, index) => <mesh key={index} position={[side * (1.72 + Math.sin(index * .48) * .12), .11, 10.2 + index * .31]} castShadow receiveShadow>
        <boxGeometry args={[.3, .22 + (index % 3) * .035, .52]} />
        <meshStandardMaterial color={index % 2 ? "#75634d" : "#89765a"} roughness={1} />
      </mesh>)}
      {Array.from({ length: 5 }, (_, index) => <group key={index} position={[side * (2.25 + (index % 2) * .22), .05, 10.8 + index * 1.05]}>
        <mesh position={[0, .18, 0]} scale={[.17, .32, .14]}><sphereGeometry args={[1, 8, 6]} /><meshStandardMaterial color={index % 2 ? "#526b43" : "#66794c"} roughness={1} /></mesh>
        <mesh position={[.12, .12, .08]} scale={[.11, .22, .1]}><sphereGeometry args={[1, 8, 6]} /><meshStandardMaterial color="#718052" roughness={1} /></mesh>
      </group>)}
    </group>)}
  </group>;
}

function EntranceToran() {
  return <group position={[0, 3.02, 8.1]}>
    <mesh position={[0, .08, 0]}><boxGeometry args={[2.55, .08, .12]} /><meshStandardMaterial color="#5b422d" roughness={.9} /></mesh>
    {Array.from({ length: 13 }, (_, index) => {
      const x = -1.18 + index * .196;
      const drop = .12 + Math.sin((index / 12) * Math.PI) * .18;
      return <group key={index} position={[x, -.04 - drop, .015]}>
        <mesh rotation={[0, 0, (index % 2 ? 1 : -1) * .25]}><sphereGeometry args={[.105, 8, 6]} /><meshStandardMaterial color={index % 3 === 0 ? "#c68c53" : "#65784c"} roughness={1} /></mesh>
        <mesh position={[0, -.12, .01]} scale={[.62, 1.35, .55]}><sphereGeometry args={[.09, 8, 6]} /><meshStandardMaterial color="#718553" roughness={1} /></mesh>
      </group>;
    })}
    {[-1.12, 1.12].map((x) => <mesh key={x} position={[x, -.03, .08]}><sphereGeometry args={[.12, 10, 8]} /><meshStandardMaterial color="#c28b52" roughness={.9} /></mesh>)}
  </group>;
}

function VillageUtilityCorner() {
  return <group>
    {/* Compact lean-to shelter and neatly stacked firewood. */}
    <group position={[-10.15, .08, 15.95]}>
      <mesh position={[0, .12, 0]} receiveShadow><boxGeometry args={[2.35, .24, 2.2]} /><meshStandardMaterial color="#77634a" roughness={1} /></mesh>
      {[-.98, .98].map((x) => <mesh key={x} position={[x, 1.15, -.72]} castShadow><boxGeometry args={[.13, 2.1, .13]} /><meshStandardMaterial color="#593c29" roughness={.92} /></mesh>)}
      <mesh position={[0, 2.13, -.72]} rotation={[0, 0, -.16]} castShadow><boxGeometry args={[2.55, .14, 1.85]} /><meshStandardMaterial color="#70412e" roughness={.96} /></mesh>
      {Array.from({ length: 4 }, (_, row) => Array.from({ length: 5 }, (_, log) => <group key={row * 5 + log} position={[-.78 + log * .39 + (row % 2) * .08, .34 + row * .23, .55]}>
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[.105, .105, .62, 8]} /><meshStandardMaterial color={row % 2 ? "#775137" : "#65452f"} roughness={1} /></mesh>
        <mesh position={[0, 0, .315]}><circleGeometry args={[.09, 8]} /><meshStandardMaterial color="#b18a61" roughness={1} /></mesh>
      </group>))}
    </group>
    {/* Outdoor hearth: stone surround, ash bed and three cooking supports. */}
    <group position={[-9.35, .08, 19.25]}>
      <mesh position={[0, .12, 0]} castShadow receiveShadow><cylinderGeometry args={[.82, .9, .24, 10]} /><meshStandardMaterial color="#85745d" roughness={1} /></mesh>
      <mesh position={[0, .27, 0]}><cylinderGeometry args={[.55, .58, .08, 10]} /><meshStandardMaterial color="#342d25" roughness={1} /></mesh>
      <mesh position={[0, .45, 0]}><cylinderGeometry args={[.38, .42, .12, 10]} /><meshStandardMaterial color="#27221d" roughness={1} /></mesh>
      {Array.from({ length: 3 }, (_, index) => {
        const angle = index * Math.PI * 2 / 3;
        return <mesh key={index} position={[Math.cos(angle) * .48, .52, Math.sin(angle) * .48]} rotation={[0, -angle, .12]} castShadow>
          <boxGeometry args={[.22, .22, .3]} /><meshStandardMaterial color="#8c765a" roughness={1} />
        </mesh>;
      })}
      <group position={[0, .82, 0]}>
        <mesh castShadow><cylinderGeometry args={[.39, .46, .42, 12]} /><meshStandardMaterial color="#76503a" roughness={.86} /></mesh>
        <mesh position={[0, .23, 0]}><torusGeometry args={[.39, .045, 6, 12]} /><meshStandardMaterial color="#a98258" metalness={.25} roughness={.68} /></mesh>
        <mesh position={[0, -.19, 0]}><cylinderGeometry args={[.43, .43, .07, 12]} /><meshStandardMaterial color="#5a3b2c" roughness={.9} /></mesh>
      </group>
    </group>
    {/* A pair of low earthen water jars near the work area. */}
    {[-1, 1].map((side) => <group key={side} position={[-7.95 + side * .45, .08, 19.55]}>
      <mesh position={[0, .38, 0]} scale={[.62, 1, .62]}><sphereGeometry args={[.48, 12, 9]} /><meshStandardMaterial color={side < 0 ? "#9b6245" : "#ad7955"} roughness={.93} /></mesh>
      <mesh position={[0, .78, 0]}><cylinderGeometry args={[.2, .24, .12, 10]} /><meshStandardMaterial color="#8b573e" roughness={.95} /></mesh>
      <mesh position={[0, .86, 0]}><torusGeometry args={[.2, .035, 6, 10]} /><meshStandardMaterial color="#bd8c64" roughness={.9} /></mesh>
    </group>)}
  </group>;
}

function VillageGatheringSpace() {
  return <group position={[8.1, .08, 16.05]}>
    {/* Raised basalt gathering pad, set clear of the central riding approach. */}
    <mesh position={[0, .13, 0]} castShadow receiveShadow>
      <boxGeometry args={[4.9, .26, 3.75]} />
      <meshStandardMaterial color="#74624d" roughness={1} />
    </mesh>
    <mesh position={[0, .275, 0]} receiveShadow>
      <boxGeometry args={[4.55, .035, 3.42]} />
      <meshStandardMaterial color="#a08a6a" roughness={1} />
    </mesh>
    {/* Four timber uprights and a simple shaded slatted canopy. */}
    {[-2.05, 2.05].flatMap((x) => [-1.35, 1.35].map((z) => <group key={x + ":" + z} position={[x, 1.72, z]}>
      <mesh castShadow><boxGeometry args={[.17, 2.9, .17]} /><meshStandardMaterial color="#5b3d2b" roughness={.92} /></mesh>
      <mesh position={[0, 1.42, 0]}><boxGeometry args={[.3, .13, .3]} /><meshStandardMaterial color="#a17a50" roughness={.88} /></mesh>
    </group>))}
    <mesh position={[0, 3.18, 0]} castShadow><boxGeometry args={[4.65, .16, 3.35]} /><meshStandardMaterial color="#67452f" roughness={.94} /></mesh>
    {Array.from({ length: 9 }, (_, index) => <mesh key={index} position={[-2.05 + index * .51, 3.29, 0]} castShadow>
      <boxGeometry args={[.11, .12, 3.22]} /><meshStandardMaterial color={index % 2 ? "#855b3b" : "#704a32"} roughness={.92} />
    </mesh>)}
    {/* Two facing timber benches. */}
    {[-1.12, 1.12].map((z) => <group key={z} position={[0, .52, z]}>
      <mesh castShadow><boxGeometry args={[2.75, .14, .42]} /><meshStandardMaterial color="#765137" roughness={.9} /></mesh>
      {[-1.12, 1.12].map((x) => <mesh key={x} position={[x, -.22, 0]} castShadow><boxGeometry args={[.13, .46, .34]} /><meshStandardMaterial color="#59402d" roughness={.92} /></mesh>)}
      <mesh position={[0, .48, z < 0 ? -.13 : .13]} castShadow><boxGeometry args={[2.75, .72, .12]} /><meshStandardMaterial color="#67472f" roughness={.9} /></mesh>
    </group>)}
    {/* Community board with a framed, replaceable-looking notice surface. */}
    <group position={[0, 1.72, -1.62]}>
      <mesh castShadow><boxGeometry args={[1.72, 1.52, .16]} /><meshStandardMaterial color="#5c3d2a" roughness={.9} /></mesh>
      <mesh position={[0, 0, .095]}><boxGeometry args={[1.46, 1.25, .035]} /><meshStandardMaterial color="#d8c7a4" roughness={.98} /></mesh>
      {[-.42, 0, .42].map((y) => <mesh key={y} position={[0, y, .12]}><boxGeometry args={[1.1, .025, .018]} /><meshStandardMaterial color="#9c815c" roughness={1} /></mesh>)}
      {[-.48, .48].map((x) => <mesh key={x} position={[x, -.43, .125]}><boxGeometry args={[.17, .24, .025]} /><meshStandardMaterial color="#b98d55" roughness={.9} /></mesh>)}
    </group>
    {/* Subtle rangoli-inspired geometric inlay on the open floor. */}
    <group position={[0, .305, .15]} rotation={[-Math.PI / 2, 0, 0]}>
      <mesh><ringGeometry args={[.48, .53, 8]} /><meshStandardMaterial color="#c7a15b" roughness={.8} /></mesh>
      <mesh><circleGeometry args={[.12, 8]} /><meshStandardMaterial color="#a65f42" roughness={.9} /></mesh>
      {Array.from({ length: 8 }, (_, index) => <mesh key={index} position={[Math.cos(index * Math.PI / 4) * .32, Math.sin(index * Math.PI / 4) * .32, 0]}>
        <circleGeometry args={[.055, 7]} /><meshStandardMaterial color="#e2d2b3" roughness={.9} />
      </mesh>)}
    </group>
  </group>;
}

function VillageDwelling() {
  return <group position={[-6.35, .08, 16.2]}>
    {/* A modest contemporary interpretation of a regional rural dwelling. */}
    <mesh position={[0, .18, 0]} receiveShadow castShadow>
      <boxGeometry args={[5.25, .36, 4.45]} />
      <meshStandardMaterial color="#75624c" roughness={1} />
    </mesh>
    <mesh position={[0, 1.42, -.08]} castShadow receiveShadow>
      <boxGeometry args={[4.75, 2.2, 3.95]} />
      <meshStandardMaterial color="#c6b394" roughness={.98} />
    </mesh>
    {/* Basalt plinth: individually coursed stones ground the lime-plastered wall. */}
    {Array.from({ length: 7 }, (_, index) => {
      const x = -2.02 + index * .673;
      return <group key={index}>
        <mesh position={[x, .43, 1.925]} castShadow receiveShadow>
          <boxGeometry args={[.65, .42, .16]} />
          <meshStandardMaterial color={index % 2 ? "#665d50" : "#756a5a"} roughness={1} />
        </mesh>
        <mesh position={[x + .12, .43, -2.055]} castShadow receiveShadow>
          <boxGeometry args={[.65, .42, .16]} />
          <meshStandardMaterial color={index % 2 ? "#756a5a" : "#665d50"} roughness={1} />
        </mesh>
      </group>;
    })}
    {[-1.83, 1.83].map((x) => <group key={x}>
      {Array.from({ length: 5 }, (_, index) => <mesh key={index} position={[x, .43, -1.58 + index * .79]} castShadow receiveShadow>
        <boxGeometry args={[.16, .42, .75]} />
        <meshStandardMaterial color={index % 2 ? "#756a5a" : "#665d50"} roughness={1} />
      </mesh>)}
    </group>)}
    {/* Limewash reveals restrained hand-finished variation, not ornamental plaster relief. */}
    {[-1.72, -.82, .82, 1.72].map((x, index) => <mesh key={x} position={[x, 1.82, 1.905]}>
      <boxGeometry args={[.34, .72, .012]} />
      <meshStandardMaterial color={index % 2 ? "#d0bea0" : "#bca987"} roughness={1} />
    </mesh>)}
    {/* Timber corner posts and a continuous lintel clarify the wall-to-veranda structure. */}
    {[-2.27, 2.27].map((x) => <group key={x}>
      <mesh position={[x, 1.48, 1.99]} castShadow>
        <boxGeometry args={[.16, 2.05, .16]} />
        <meshStandardMaterial color="#69482f" roughness={.94} />
      </mesh>
      <mesh position={[x, 2.55, 1.99]} castShadow>
        <boxGeometry args={[.28, .12, .24]} />
        <meshStandardMaterial color="#9a7650" roughness={.9} />
      </mesh>
    </group>)}
    <mesh position={[0, 2.48, 2.015]} castShadow>
      <boxGeometry args={[4.7, .13, .14]} />
      <meshStandardMaterial color="#78583a" roughness={.92} />
    </mesh>
    <mesh position={[0, .78, 1.94]}>
      <boxGeometry args={[1.16, 1.55, .08]} />
      <meshStandardMaterial color="#65432f" roughness={.92} />
    </mesh>
    {[-1.55, 1.55].map((x) => <group key={x} position={[x, 1.42, 2.03]}>
      <mesh castShadow><boxGeometry args={[.82, .92, .12]} /><meshStandardMaterial color="#60432f" roughness={.92} /></mesh>
      <mesh position={[0, 0, .075]}><boxGeometry args={[.58, .68, .025]} /><meshStandardMaterial color="#354c47" roughness={.75} /></mesh>
      <mesh position={[0, .52, .02]}><boxGeometry args={[1.02, .1, .2]} /><meshStandardMaterial color="#755239" roughness={.9} /></mesh>
    </group>)}
    {/* Veranda deck and timber posts. */}
    <mesh position={[0, .46, 2.65]} castShadow receiveShadow>
      <boxGeometry args={[5.4, .16, 1.18]} />
      <meshStandardMaterial color="#806b50" roughness={.96} />
    </mesh>
    {[-2.25, 0, 2.25].map((x) => <group key={x} position={[x, 1.55, 3.12]}>
      <mesh castShadow><boxGeometry args={[.17, 2.2, .17]} /><meshStandardMaterial color="#593c2a" roughness={.9} /></mesh>
      <mesh position={[0, 1.08, 0]}><boxGeometry args={[.3, .13, .3]} /><meshStandardMaterial color="#a17a50" roughness={.88} /></mesh>
    </group>)}
    <mesh position={[0, 2.72, 1.95]} castShadow><boxGeometry args={[5.55, .16, 1.55]} /><meshStandardMaterial color="#553a29" roughness={.92} /></mesh>
    {/* Two pitched roof planes with individual terracotta tile courses. */}
    <mesh position={[-1.18, 3.05, -.02]} rotation={[0, 0, -.38]} castShadow receiveShadow>
      <boxGeometry args={[3.15, .18, 4.65]} />
      <meshStandardMaterial color="#814832" roughness={.96} />
    </mesh>
    <mesh position={[1.18, 3.05, -.02]} rotation={[0, 0, .38]} castShadow receiveShadow>
      <boxGeometry args={[3.15, .18, 4.65]} />
      <meshStandardMaterial color="#8e5137" roughness={.96} />
    </mesh>
    {[-1, 1].map((side) => <group key={side} position={[side * 1.18, 3.05, -.02]} rotation={[0, 0, side * .38]}>
      {Array.from({ length: 7 }, (_, row) => <mesh key={row} position={[0, -.105, -1.92 + row * .62]}>
        <boxGeometry args={[3.05, .045, .045]} />
        <meshStandardMaterial color="#b27650" roughness={.95} />
      </mesh>)}
      {Array.from({ length: 5 }, (_, column) => <mesh key={column} position={[-1.22 + column * .61, -.12, 0]}>
        <boxGeometry args={[.035, .045, 4.5]} />
        <meshStandardMaterial color="#693d2d" roughness={.96} />
      </mesh>)}
    </group>)}
    <mesh position={[0, 3.67, -.02]}><boxGeometry args={[.22, .2, 4.8]} /><meshStandardMaterial color="#5c3b2b" roughness={.9} /></mesh>
    {/* Repeated curved ridge caps finish the meeting line of the tiled roof planes. */}
    {Array.from({ length: 10 }, (_, index) => <mesh key={index} position={[0, 3.79, -2.08 + index * .455]} rotation={[Math.PI / 2, 0, 0]} castShadow>
      <cylinderGeometry args={[.13, .13, .39, 8, 1, false, 0, Math.PI]} />
      <meshStandardMaterial color={index % 2 ? "#8d5037" : "#a36343"} roughness={.96} />
    </mesh>)}
    {/* Roof fascia and exposed veranda beam. */}
    <mesh position={[0, 2.7, 3.12]}><boxGeometry args={[5.6, .16, .18]} /><meshStandardMaterial color="#62432e" roughness={.9} /></mesh>
    {[-2.25, 0, 2.25].map((x) => <mesh key={x} position={[x, 2.56, 3.1]} rotation={[0, 0, x === 0 ? 0 : x < 0 ? -.35 : .35]}>
      <boxGeometry args={[.42, .12, .16]} /><meshStandardMaterial color="#8e6945" roughness={.9} />
    </mesh>)}
    <mesh position={[0, .72, 3.28]}><boxGeometry args={[1.7, .11, .48]} /><meshStandardMaterial color="#765238" roughness={.9} /></mesh>
    <mesh position={[0, .08, 0]}><boxGeometry args={[5.6, .12, 4.8]} /><meshStandardMaterial color="#8d785d" roughness={1} /></mesh>
    {/* Hand-finished doorway: shallow timber panels, brass pins and a carved lintel. */}
    <group position={[0, 0, 2.105]}>
      {[-.29, .29].map((x) => <group key={x} position={[x, .82, .012]}>
        <mesh><boxGeometry args={[.38, 1.34, .035]} /><meshStandardMaterial color="#80583a" roughness={.9} /></mesh>
        <mesh><boxGeometry args={[.29, 1.22, .045]} /><meshStandardMaterial color="#68452f" roughness={.94} /></mesh>
        <mesh><boxGeometry args={[.22, .94, .052]} /><meshStandardMaterial color="#795238" roughness={.92} /></mesh>
        {[-.48, .48].map((y) => <mesh key={y} position={[0, y, .035]}><sphereGeometry args={[.035, 8, 6]} /><meshStandardMaterial color="#c7a15b" metalness={.58} roughness={.42} /></mesh>)}
      </group>)}
      <mesh position={[0, 1.72, .025]}><boxGeometry args={[1.62, .14, .16]} /><meshStandardMaterial color="#63432e" roughness={.9} /></mesh>
      {[-.56, 0, .56].map((x) => <group key={x} position={[x, 1.72, .12]}>
        <mesh><torusGeometry args={[.075, .018, 5, 12]} /><meshStandardMaterial color="#c7a15b" metalness={.42} roughness={.58} /></mesh>
        <mesh><circleGeometry args={[.025, 8]} /><meshStandardMaterial color="#d8b879" roughness={.8} /></mesh>
      </group>)}
    </group>
    {/* Restrained timber bands and shutter rails articulate the front windows. */}
    {[-1.55, 1.55].map((x) => <group key={x} position={[x, 1.42, 2.12]}>
      <mesh position={[0, .53, 0]}><boxGeometry args={[.98, .09, .16]} /><meshStandardMaterial color="#9a7650" roughness={.9} /></mesh>
      <mesh position={[0, -.53, 0]}><boxGeometry args={[.98, .09, .16]} /><meshStandardMaterial color="#9a7650" roughness={.9} /></mesh>
      {[-.22, 0, .22].map((offset) => <mesh key={offset} position={[offset, 0, .075]}><boxGeometry args={[.035, .78, .035]} /><meshStandardMaterial color="#b18a5b" roughness={.88} /></mesh>)}
    </group>)}
    {/* Small earthen oil lamps sit on the veranda edge; flames are emissive, not extra lights. */}
    {[-1.75, 1.75].map((x) => <group key={x} position={[x, .58, 3.02]}>
      <mesh position={[0, .035, 0]} rotation={[Math.PI, 0, 0]}><cylinderGeometry args={[.13, .07, .09, 10]} /><meshStandardMaterial color="#a96340" roughness={.96} /></mesh>
      <mesh position={[0, .09, 0]}><torusGeometry args={[.105, .018, 5, 10]} /><meshStandardMaterial color="#c58b5d" roughness={.9} /></mesh>
      <mesh position={[.015, .18, 0]} scale={[.045, .1, .045]}><sphereGeometry args={[1, 7, 6]} /><meshStandardMaterial color="#f0a34d" emissive="#e87522" emissiveIntensity={1.15} roughness={.5} /></mesh>
    </group>)}
  </group>;
}

function VillageCultivation() {
  const plots = [-1, 1];
  return <group>
    {plots.map((side) => <group key={side} position={[side * 3.25, 0, 17.15]}>
      <mesh position={[0, .045, 0]} receiveShadow><boxGeometry args={[2.25, .12, 6.2]} /><meshStandardMaterial color="#66513a" roughness={1} /></mesh>
      {[-1, 1].map((edge) => <mesh key={edge} position={[edge * 1.12, .13, 0]} castShadow><boxGeometry args={[.16, .22, 6.3]} /><meshStandardMaterial color="#88765b" roughness={1} /></mesh>)}
      {Array.from({ length: 5 }, (_, row) => <group key={row} position={[(row - 2) * .39, .12, 0]}>
        <mesh position={[0, .018, 0]}><boxGeometry args={[.055, .025, 5.85]} /><meshStandardMaterial color="#473d2c" roughness={1} /></mesh>
        {Array.from({ length: 9 }, (_, plant) => <group key={plant} position={[0, .08, -2.72 + plant * .68]} rotation={[0, (plant % 2 ? 1 : -1) * .12, 0]}>
          <mesh position={[0, .35, 0]}><cylinderGeometry args={[.018, .03, .7, 5]} /><meshStandardMaterial color="#78804a" roughness={1} /></mesh>
          {[-1, 1].map((leaf) => <mesh key={leaf} position={[leaf * .085, .34, 0]} rotation={[0, 0, leaf * -.52]} scale={[.07, .22, .035]}><sphereGeometry args={[1, 7, 5]} /><meshStandardMaterial color={plant % 3 === 0 ? "#78804a" : "#667345"} roughness={1} /></mesh>)}
          <mesh position={[0, .72, 0]} rotation={[0, 0, .12]}><cylinderGeometry args={[.012, .025, .22, 5]} /><meshStandardMaterial color="#b39a60" roughness={1} /></mesh>
        </group>)}
      </group>)}
    </group>)}
    {/* A shallow stone trough beside the track, kept outside the clear riding line. */}
    <group position={[-2.85, .08, 12.15]}>
      <mesh position={[0, .16, 0]} castShadow receiveShadow><boxGeometry args={[1.2, .32, .72]} /><meshStandardMaterial color="#88765b" roughness={1} /></mesh>
      <mesh position={[0, .34, 0]}><boxGeometry args={[.94, .025, .48]} /><meshStandardMaterial color="#385a55" roughness={.22} metalness={.08} /></mesh>
      {[-.53, .53].map((x) => <mesh key={x} position={[x, .36, 0]}><boxGeometry args={[.12, .1, .82]} /><meshStandardMaterial color="#a18c6c" roughness={1} /></mesh>)}
    </group>
  </group>;
}

function CourtyardWell() {
  return <group position={[-2.65, .08, -2.15]}>
    <mesh position={[0, .12, 0]}><cylinderGeometry args={[.91, .98, .22, 16]} /><meshStandardMaterial color="#78664f" roughness={1} /></mesh>
    {Array.from({ length: 12 }, (_, index) => {
      const angle = index * Math.PI / 6;
      return <group key={index} rotation={[0, angle, 0]}>
        <mesh position={[0, .43, .77]} castShadow receiveShadow>
          <boxGeometry args={[.43, .52, .34]} />
          <meshStandardMaterial color={index % 3 === 0 ? "#9b8769" : "#82715a"} roughness={1} />
        </mesh>
        <mesh position={[0, .72, .77]}>
          <boxGeometry args={[.44, .055, .35]} />
          <meshStandardMaterial color="#b09a78" roughness={.94} />
        </mesh>
      </group>;
    })}
    <mesh position={[0, .48, 0]}>
      <cylinderGeometry args={[.65, .65, .025, 32]} />
      <meshStandardMaterial color="#334e4a" roughness={.24} metalness={.12} />
    </mesh>
    <mesh position={[0, .78, 0]}><torusGeometry args={[.68, .045, 8, 32]} /><meshStandardMaterial color="#c0a37a" roughness={.9} /></mesh>
    <mesh position={[0, 1.52, -.8]}><boxGeometry args={[.16, 1.65, .16]} /><meshStandardMaterial color="#553b2b" roughness={.9} /></mesh>
    <mesh position={[0, 2.35, -.8]}><boxGeometry args={[1.5, .14, .18]} /><meshStandardMaterial color="#553b2b" roughness={.9} /></mesh>
    <mesh position={[.55, 1.8, -.8]} rotation={[0, 0, -.38]}><cylinderGeometry args={[.025, .025, 1.25, 8]} /><meshStandardMaterial color="#a58a63" metalness={.3} roughness={.65} /></mesh>
  </group>;
}

function WadaSeating() {
  return <group position={[2.55, .08, 1.45]}>
    <mesh position={[0, .52, 0]} castShadow receiveShadow><boxGeometry args={[2.15, .16, .48]} /><meshStandardMaterial color="#795338" roughness={.9} /></mesh>
    <mesh position={[0, .66, -.18]} castShadow><boxGeometry args={[2.15, .42, .12]} /><meshStandardMaterial color="#67452f" roughness={.92} /></mesh>
    {[-.86, .86].map((x) => <group key={x} position={[x, .24, 0]}>
      {[-.16, .16].map((z) => <mesh key={z} position={[0, 0, z]} castShadow><boxGeometry args={[.13, .48, .13]} /><meshStandardMaterial color="#503927" roughness={.92} /></mesh>)}
      <mesh position={[0, -.14, 0]}><boxGeometry args={[.38, .08, .48]} /><meshStandardMaterial color="#62432e" roughness={.94} /></mesh>
    </group>)}
    {Array.from({ length: 3 }, (_, index) => <mesh key={index} position={[-.58 + index * .58, .612, .02]}><boxGeometry args={[.42, .012, .34]} /><meshStandardMaterial color={index === 1 ? "#b18a5b" : "#946b45"} roughness={.95} /></mesh>)}
  </group>;
}

function EarthenStorage() {
  return <group position={[-2.85, .08, 2.55]}>
    {[[-.38, 0, 0, .78], [.42, 0, -.12, .58], [.18, 0, .48, .43]].map(([x, y, z, size], index) => (
      <group key={index} position={[x, y, z]} scale={size}>
        <mesh position={[0, .42, 0]} scale={[.48, .62, .48]} castShadow receiveShadow>
          <sphereGeometry args={[1, 12, 10]} />
          <meshStandardMaterial color={index === 1 ? "#9a583b" : "#ad6946"} roughness={.97} />
        </mesh>
        <mesh position={[0, .82, 0]}><cylinderGeometry args={[.17, .2, .14, 12]} /><meshStandardMaterial color="#704632" roughness={.95} /></mesh>
        <mesh position={[0, .91, 0]}><torusGeometry args={[.17, .035, 6, 12]} /><meshStandardMaterial color="#c08a61" roughness={.9} /></mesh>
        <mesh position={[0, .99, 0]}><cylinderGeometry args={[.145, .145, .025, 12]} /><meshStandardMaterial color="#67442f" roughness={.95} /></mesh>
      </group>
    ))}
    <mesh position={[0, .12, 0]}><cylinderGeometry args={[.78, .84, .18, 12]} /><meshStandardMaterial color="#746149" roughness={1} /></mesh>
  </group>;
}

function GrainBaskets() {
  return <group position={[3.05, .08, -2.55]}>
    {[0, 1].map((index) => <group key={index} position={[index * .72, 0, index * .18]}>
      <mesh position={[0, .35, 0]} scale={[.46, .5, .46]} castShadow>
        <sphereGeometry args={[1, 12, 10]} />
        <meshStandardMaterial color="#a17b4e" roughness={1} />
      </mesh>
      {Array.from({ length: 5 }, (_, band) => <mesh key={band} position={[0, .13 + band * .105, 0]} scale={[.43 + Math.sin((band / 4) * Math.PI) * .04, 1, .43 + Math.sin((band / 4) * Math.PI) * .04]}>
        <torusGeometry args={[1, .018, 5, 16]} />
        <meshStandardMaterial color="#d0aa72" roughness={1} />
      </mesh>)}
      <mesh position={[0, .68, 0]}><torusGeometry args={[.29, .045, 6, 16]} /><meshStandardMaterial color="#c29a64" roughness={.95} /></mesh>
    </group>)}
  </group>;
}

function CourtyardPlant({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return <group position={position} scale={scale}>
    <mesh position={[0, .16, 0]} castShadow><cylinderGeometry args={[.28, .22, .32, 10]} /><meshStandardMaterial color="#9b6040" roughness={.96} /></mesh>
    <mesh position={[0, .34, 0]}><torusGeometry args={[.24, .035, 6, 12]} /><meshStandardMaterial color="#c18a5c" roughness={.9} /></mesh>
    {Array.from({ length: 7 }, (_, index) => {
      const angle = index * Math.PI * 2 / 7;
      return <group key={index} position={[Math.cos(angle) * .13, .48 + (index % 3) * .07, Math.sin(angle) * .13]} rotation={[0, -angle, -.28]}>
        <mesh scale={[.12, .32, .055]}><sphereGeometry args={[1, 8, 6]} /><meshStandardMaterial color={index % 2 ? "#47613d" : "#60784b"} roughness={1} /></mesh>
      </group>;
    })}
  </group>;
}

function VillageTree({ position, scale = 1, tone = 0 }: { position: [number, number, number]; scale?: number; tone?: number }) {
  const foliage = tone % 2 === 0 ? ["#405b3b", "#526d43", "#61794a"] : ["#465f3e", "#5d7547", "#708451"];
  return <group position={position} scale={scale}>
    {/* The trunk stays stable while the light canopy responds subtly to the wind. */}
    <mesh position={[0, 1.45, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[.18, .28, 2.9, 7]} />
      <meshStandardMaterial color="#60452f" roughness={1} />
    </mesh>
    <Float speed={.42 + tone * .04} rotationIntensity={.018} floatIntensity={.012}>
      <group>
        {[-.58, .58].map((side) => <mesh key={side} position={[side * .42, 2.1, 0]} rotation={[0, 0, side * -.48]} castShadow>
          <cylinderGeometry args={[.075, .13, 1.2, 6]} />
          <meshStandardMaterial color="#674a31" roughness={1} />
        </mesh>)}
        {[
          [0, 3.15, 0, 1.05],
          [-.72, 2.78, .12, .72],
          [.7, 2.82, -.1, .78],
          [-.28, 3.62, -.2, .68],
          [.42, 3.58, .16, .7],
        ].map(([x, y, z, radius], index) => <mesh key={index} position={[x, y, z]} scale={[1, .82, .94]} castShadow receiveShadow>
          <dodecahedronGeometry args={[radius, 1]} />
          <meshStandardMaterial color={foliage[index % foliage.length]} roughness={1} flatShading />
        </mesh>)}
      </group>
    </Float>
  </group>;
}

function VillageEdgePlanting() {
  const patches = [
    [-11.8, .04, 11.7, .9], [11.6, .04, 11.2, 1.05],
    [-12.4, .04, 22.1, 1.15], [12.1, .04, 22.8, .92],
    [-9.2, .04, 25.1, .8], [9.7, .04, 25.3, 1.1],
  ] as const;
  return <group>
    {patches.map(([x, y, z, scale], patch) => <group key={patch} position={[x, y, z]} scale={scale}>
      <mesh position={[0, .035, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[.92, 12]} />
        <meshStandardMaterial color="#625a3e" roughness={1} />
      </mesh>
      {Array.from({ length: 9 }, (_, index) => {
        const angle = index * Math.PI * 2 / 9;
        const radius = .25 + (index % 3) * .19;
        return <group key={index} position={[Math.cos(angle) * radius, .08, Math.sin(angle) * radius]} rotation={[0, -angle, (index % 2 ? -.18 : .18)]}>
          <mesh position={[0, .22, 0]} scale={[.075, .27 + (index % 3) * .045, .045]}>
            <sphereGeometry args={[1, 7, 5]} />
            <meshStandardMaterial color={index % 3 === 0 ? "#7c8750" : "#586f43"} roughness={1} />
          </mesh>
        </group>;
      })}
    </group>)}
  </group>;
}

function VillageGroundTransitions() {
  const earthPatches = [
    [-10.8, .012, 12.4, 2.2, 1.45, "#78664a"],
    [10.9, .012, 12.1, 2.15, 1.55, "#806b4d"],
    [-10.7, .014, 20.8, 2.35, 1.55, "#756247"],
    [10.9, .014, 21.2, 2.15, 1.65, "#806b4d"],
    [-6.2, .016, 19.1, 1.8, 1.25, "#887252"],
    [7.9, .016, 18.1, 1.9, 1.2, "#79674c"],
  ] as const;
  const edging = [-1, 1];
  return <group>
    {/* Thin, irregular earth-colour overlays soften the hard edge of built platforms. */}
    {earthPatches.map(([x, y, z, width, depth, color], index) => <mesh key={index} position={[x, y, z]} rotation={[-Math.PI / 2, 0, index * .17]} scale={[width, depth, 1]} receiveShadow>
      <circleGeometry args={[1, 16]} />
      <meshStandardMaterial color={color} roughness={1} />
    </mesh>)}
    {/* Low, spaced basalt edging guides the path without becoming a horse barrier. */}
    {edging.map((side) => Array.from({ length: 7 }, (_, index) => <mesh key={side + ":" + index} position={[side * (2.08 + Math.sin(index * .4) * .08), .095, 11.1 + index * 1.72]} rotation={[0, (index % 2 ? .08 : -.06), 0]} receiveShadow castShadow>
      <boxGeometry args={[.22 + (index % 3) * .035, .18, .62]} />
      <meshStandardMaterial color={index % 2 ? "#74634e" : "#89765b"} roughness={1} />
    </mesh>))}
  </group>;
}

function VillageFootWornTracks() {
  const tracks = [
    ...Array.from({ length: 13 }, (_, index) => ({
      x: -1.2 - index * .43 + Math.sin(index * .72) * .12,
      z: 11.2 + index * .62,
      width: .48 + (index % 3) * .07,
      depth: .3 + (index % 2) * .08,
      rotation: -.18 + Math.sin(index * .41) * .08,
    })),
    ...Array.from({ length: 10 }, (_, index) => ({
      x: 1.15 + index * .55 + Math.sin(index * .61) * .14,
      z: 12.4 + index * .68,
      width: .42 + (index % 2) * .1,
      depth: .28 + (index % 3) * .045,
      rotation: .16 + Math.cos(index * .53) * .09,
    })),
  ];
  return <group>
    {/* Compacted earth marks informal foot traffic beside, not over, the riding line. */}
    {tracks.map((track, index) => <mesh key={index} position={[track.x, .018 + (index % 3) * .001, track.z]} rotation={[-Math.PI / 2, 0, track.rotation]} scale={[track.width, track.depth, 1]} receiveShadow>
      <circleGeometry args={[1, 12]} />
      <meshStandardMaterial color={index % 4 === 0 ? "#62543e" : "#786447"} roughness={1} transparent opacity={.72} depthWrite={false} />
    </mesh>)}
    {/* Small worn-earth landing areas connect the paths to the work and gathering spaces. */}
    {[
      [-8.95, 16.7, 1.55, 1.05],
      [7.55, 16.5, 1.65, 1.12],
      [-7.1, 21.1, 1.2, .78],
    ].map(([x, z, width, depth], index) => <mesh key={index} position={[x, .014, z]} rotation={[-Math.PI / 2, 0, index * .22]} scale={[width, depth, 1]} receiveShadow>
      <circleGeometry args={[1, 16]} />
      <meshStandardMaterial color="#705d43" roughness={1} transparent opacity={.66} depthWrite={false} />
    </mesh>)}
  </group>;
}

function CourtyardPaving() {
  const stones = Array.from({ length: 49 }, (_, index) => {
    const row = Math.floor(index / 7);
    const column = index % 7;
    const stagger = row % 2 ? .075 : 0;
    return {
      x: (column - 3) * .78 + stagger + Math.sin(index * 2.17) * .025,
      z: (row - 3) * .78 + Math.cos(index * 1.31) * .022,
      tone: (row * 3 + column * 5) % 4,
      width: .69 + (index % 3) * .018,
      depth: .66 + (index % 4) * .014,
      rotation: (index % 3 - 1) * .018
    };
  });
  const tones = ["#88765e", "#9b8669", "#75654f", "#a08c6f"];
  return <group>
    {stones.map((stone, index) => {
      const damp = [9, 10, 16, 17, 23, 24, 30, 31, 37, 38].includes(index);
      return <mesh key={index} position={[stone.x, -.025 + (index % 5) * .0015, stone.z]} rotation={[-Math.PI / 2, 0, stone.rotation]} receiveShadow>
        <boxGeometry args={[stone.width, stone.depth, .065]} />
        <meshStandardMaterial color={damp ? "#625e50" : tones[stone.tone]} roughness={damp ? .78 : 1} />
      </mesh>;
    })}
    {/* A narrow, shallow water ribbon catches light inside the drainage runnel. */}
    <mesh position={[-.12, -.018, -3.08]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[4.95, .145]} />
      <meshStandardMaterial color="#526b68" transparent opacity={.68} roughness={.24} metalness={.08} />
    </mesh>
    {/* Irregular damp patches darken paving nearest the channel without covering the stonework. */}
    {[
      [-2.12, -.014, -2.73, .34, .19],
      [-1.18, -.013, -2.76, .28, .16],
      [.42, -.013, -2.75, .4, .18],
      [1.55, -.014, -2.78, .3, .15],
      [2.45, -.013, -2.66, .22, .18],
    ].map(([x, y, z, width, depth], index) => <mesh key={index} position={[x, y, z]} rotation={[-Math.PI / 2, 0, index * .31]} receiveShadow>
      <circleGeometry args={[1, 12]} />
      <meshBasicMaterial color="#4e5b50" transparent opacity={.2} depthWrite={false} />
    </mesh>)}
    {/* A shallow open runnel collects courtyard runoff along the rear paving edge. */}
    <mesh position={[0, -.052, -3.08]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <boxGeometry args={[5.35, .22, .018]} />
      <meshStandardMaterial color="#3e4038" roughness={1} />
    </mesh>
    {[-1, 1].map((side) => <mesh key={side} position={[0, -.008, -3.08 + side * .16]} receiveShadow castShadow>
      <boxGeometry args={[5.55, .09, .12]} />
      <meshStandardMaterial color="#6e6657" roughness={1} />
    </mesh>)}
    {Array.from({ length: 9 }, (_, index) => <mesh key={index} position={[-2.38 + index * .595, -.014, -3.08]} receiveShadow>
      <boxGeometry args={[.035, .012, .16]} />
      <meshStandardMaterial color="#292f2a" roughness={.95} />
    </mesh>)}
    {/* Small stone catch basin at the end of the channel. */}
    <group position={[2.9, -.025, -3.08]}>
      <mesh receiveShadow castShadow><boxGeometry args={[.48, .13, .42]} /><meshStandardMaterial color="#776a57" roughness={1} /></mesh>
      <mesh position={[0, .071, 0]}><boxGeometry args={[.31, .012, .25]} /><meshStandardMaterial color="#303c38" roughness={.42} metalness={.05} /></mesh>
    </group>
    {/* Perimeter border course visually separates the paved court from the veranda edge. */}
    {[-1, 1].map((side) => <mesh key={side} position={[side * 2.92, -.018, 0]} receiveShadow>
      <boxGeometry args={[.16, .07, 5.8]} />
      <meshStandardMaterial color="#6f6250" roughness={1} />
    </mesh>)}
  </group>;
}

export function CulturalWada({ position = [14, -1.15, -35] }: { position?: [number, number, number] }) {
  return <group position={position}>
    {/* The compound is a contemporary interpretive wada, not a measured historic reconstruction. */}
    <mesh position={[0, -.12, 0]} receiveShadow>
      <boxGeometry args={[17.8, .24, 17.8]} />
      <meshStandardMaterial color="#514536" roughness={1} />
    </mesh>
    <mesh position={[0, .025, 0]} receiveShadow>
      <boxGeometry args={[16.9, .08, 16.9]} />
      <meshStandardMaterial color="#75644f" roughness={1} />
    </mesh>
    <AssetModel assetId="wada-architectural-shell">
      <>
        <WadaWing position={[0, 0, 4.45]} entryPassage />
        <WadaWing position={[0, 0, -4.45]} rotation={Math.PI} />
        <WadaWing position={[-4.45, 0, 0]} rotation={-Math.PI / 2} />
        <WadaWing position={[4.45, 0, 0]} rotation={Math.PI / 2} />
        <WadaCornerJoinery />
      </>
    </AssetModel>
    <CourtyardPaving />
    <VillageApproach />
    <VillageCultivation />
    <VillageDwelling />
    <VillageUtilityCorner />
    <VillageGatheringSpace />
    <VillageTree position={[-12.8, .04, 13.2]} scale={1.05} tone={0} />
    <VillageTree position={[12.9, .04, 13.6]} scale={.92} tone={1} />
    <VillageTree position={[12.6, .04, 23.7]} scale={1.12} tone={0} />
    <VillageEdgePlanting />
    <VillageGroundTransitions />
    <VillageFootWornTracks />
    <EntranceToran />
    <CourtyardWell />
    <WadaSeating />
    <EarthenStorage />
    <GrainBaskets />
    <CourtyardPlant position={[-6.15, .04, 2.1]} scale={1.05} />
    <CourtyardPlant position={[6.15, .04, -2.05]} scale={.9} />
    <CourtyardPlant position={[-5.95, .04, -2.35]} scale={.82} />
    <CourtyardRangoli />
    <WadaLantern position={[-3.6, 2.2, 4.95]} />
    <WadaLantern position={[3.6, 2.2, 4.95]} />
    {/* Tulsi Vrindavan is placed as a courtyard focal point, with restrained stone detailing. */}
    <group position={[0, .08, 0]}>
      <mesh position={[0, .18, 0]} castShadow receiveShadow><boxGeometry args={[1.35, .28, 1.35]} /><meshStandardMaterial color="#a58b68" roughness={.94} /></mesh>
      <mesh position={[0, .65, 0]} castShadow receiveShadow><boxGeometry args={[.92, .72, .92]} /><meshStandardMaterial color="#c0a27a" roughness={.92} /></mesh>
      <mesh position={[0, 1.06, 0]} castShadow><boxGeometry args={[1.08, .12, 1.08]} /><meshStandardMaterial color="#8b7255" roughness={.94} /></mesh>
      <mesh position={[0, 1.23, 0]} castShadow><cylinderGeometry args={[.13, .16, .22, 8]} /><meshStandardMaterial color="#5c4937" roughness={.95} /></mesh>
      <mesh position={[0, 1.56, 0]}><sphereGeometry args={[.18, 12, 10]} /><meshStandardMaterial color="#47613d" roughness={1} /></mesh>
      {Array.from({ length: 8 }, (_, index) => {
        const angle = index * Math.PI / 4;
        return <mesh key={index} position={[Math.cos(angle) * .18, 1.42, Math.sin(angle) * .18]} rotation={[0, -angle, 0]}>
          <sphereGeometry args={[.085, 8, 6]} /><meshStandardMaterial color="#557449" roughness={1} />
        </mesh>;
      })}
    </group>
    {/* Front threshold and carved timber entrance frame. */}
    <group position={[0, 0, 8.12]}>
      <mesh position={[-1.05, 1.48, 0]} castShadow><boxGeometry args={[.24, 2.95, .28]} /><meshStandardMaterial color="#553a29" roughness={.9} /></mesh>
      <mesh position={[1.05, 1.48, 0]} castShadow><boxGeometry args={[.24, 2.95, .28]} /><meshStandardMaterial color="#553a29" roughness={.9} /></mesh>
      <mesh position={[0, 2.98, 0]} castShadow><boxGeometry args={[2.38, .28, .42]} /><meshStandardMaterial color="#9b754b" roughness={.88} /></mesh>
      {/* Double-leaf timber door: plank seams, cross rails and restrained ironwork. */}
      {[-1, 1].map((side) => <group key={side} position={[side * .49, 1.28, .17]}>
        <mesh castShadow receiveShadow><boxGeometry args={[.94, 2.28, .12]} /><meshStandardMaterial color="#68452f" roughness={.91} /></mesh>
        {Array.from({ length: 5 }, (_, index) => <mesh key={index} position={[-.37 + index * .185, 0, .067]}>
          <boxGeometry args={[.025, 2.12, .018]} /><meshStandardMaterial color="#a0784f" roughness={.9} />
        </mesh>)}
        {[-.72, .72].map((y) => <mesh key={y} position={[0, y, .085]}>
          <boxGeometry args={[.84, .095, .045]} /><meshStandardMaterial color="#493326" roughness={.86} />
        </mesh>)}
        <mesh position={[side * -.31, 0, .105]}><boxGeometry args={[.07, .12, .025]} /><meshStandardMaterial color="#c7a15b" metalness={.58} roughness={.42} /></mesh>
        <mesh position={[side * -.31, -.12, .12]}><sphereGeometry args={[.045, 8, 6]} /><meshStandardMaterial color="#c7a15b" metalness={.68} roughness={.34} /></mesh>
      </group>)}
      {/* Broad stone sill and paired approach steps create a readable, rideable entry transition. */}
      <mesh position={[0, .09, .2]} receiveShadow><boxGeometry args={[2.8, .16, 1.1]} /><meshStandardMaterial color="#a08a6a" roughness={1} /></mesh>
      <mesh position={[0, .015, .82]} castShadow receiveShadow>
        <boxGeometry args={[2.95, .18, .42]} />
        <meshStandardMaterial color="#756b59" roughness={1} />
      </mesh>
      <mesh position={[0, -.065, 1.18]} castShadow receiveShadow>
        <boxGeometry args={[3.12, .14, .3]} />
        <meshStandardMaterial color="#88785f" roughness={1} />
      </mesh>
      {[-1, 1].map((side) => <group key={side} position={[side * 1.13, .25, .2]}>
        <mesh castShadow receiveShadow><boxGeometry args={[.42, .5, .48]} /><meshStandardMaterial color="#716756" roughness={1} /></mesh>
        <mesh position={[0, .27, 0]}><boxGeometry args={[.48, .06, .54]} /><meshStandardMaterial color="#9a866a" roughness={1} /></mesh>
      </group>)}
    </group>
    {/* Low boundary stones define the courtyard edge without enclosing the open plan. */}
    {Array.from({ length: 18 }, (_, index) => {
      const side = index < 9 ? -1 : 1;
      const slot = index % 9;
      return <mesh key={index} position={[side * 8.25, .28, -6.4 + slot * 1.6]} castShadow receiveShadow>
        <boxGeometry args={[.38, .56, 1.42]} />
        <meshStandardMaterial color={["#75624c", "#8a765a", "#665540"][index % 3]} roughness={1} />
      </mesh>;
    })}
    <mesh position={[0, .11, 9.25]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[3.2, 2.6]} /><meshStandardMaterial color="#8b7558" roughness={1} />
    </mesh>
  </group>;
}

export default CulturalWada;
