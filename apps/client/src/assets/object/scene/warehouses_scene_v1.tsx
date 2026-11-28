import { useLayoutEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Html } from "@react-three/drei";
import { Warehouse } from "./Warehouse_v1";

// ---------------------------------------------------------------------------
// Industrial warehouse scene — three portal-frame sheds in a row, each on its
// own heavy-duty concrete yard, dressed as a working distribution park:
//   · asphalt truck court with painted dock-approach lanes + concrete strip
//     beside the docks (Mecalux: a concrete strip is laid next to the asphalt)
//   · forklifts kept to the sides so the front elevation of all 3 sheds reads
//   · palletised loads by the personnel doors, shipping containers on the sides
//   · yard light masts and a perimeter palisade fence
// Footprint per shed: 20 m (X) x 50 m (Z); yard adds a uniform `gap` (5 m)
// on every side -> 30 m x 60 m of paving. Docks face +Z (door centres
// x = -5, 1, 7). Reuses the released `Warehouse_v1`.
// References:
//   - interlakemecalux.com "Warehouse docking areas" (concrete strip by docks,
//     dock height ~1.2 m, approach apron, container stands)
//   - total-ind.com "Loading Dock Dimensions" (dock 48-52", apron depth)
//   - vishwakalpa.com "Industrial Warehouse Planning" (bay doors, forklifts)
// ---------------------------------------------------------------------------

// Dock (roller) door centres in a shed's local X, matching Warehouse_v1.
const DOOR_CENTERS = [-5, 1, 7];
const SHED_X = [-30, 0, 30]; // world X of each shed centre

/** A DB warehouse mapped onto a shed by `objectId` (WH01 / WH02 / WH03). */
export interface SceneWarehouse {
  id: string;
  objectId: string | null;
  name: string | null;
}

export interface WarehousesSceneProps {
  /** Uniform paving gap around each 20 x 50 m shed (m). */
  gap?: number;
  /** DB warehouses; a shed with no match renders but stays non-interactive. */
  warehouses?: SceneWarehouse[];
  /** Left click on a mapped shed — receives the matched DB warehouse. */
  onOpenWarehouse?: (warehouse: SceneWarehouse) => void;
  /** Right click on a mapped shed — receives the matched DB warehouse. */
  onInspectWarehouse?: (warehouse: SceneWarehouse) => void;
}

/** Prop schema (data) a preview panel reads to auto-populate editable fields. */
export type PropSpec = {
  key: string;
  type: "string" | "number" | "boolean";
  value: string | number | boolean;
};

export const propSchema: PropSpec[] = [
  { key: "gap", type: "number", value: 5 },
];

type Vec3 = [number, number, number];
type Xform = { position: Vec3; rotation?: Vec3; scale: Vec3 };

/** Generic instanced unit-box batch (one draw call for many boxes). */
function Boxes({
  transforms,
  material,
  castShadow = true,
  receiveShadow = true,
}: {
  transforms: Xform[];
  material: THREE.Material;
  castShadow?: boolean;
  receiveShadow?: boolean;
}) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    transforms.forEach((t, i) => {
      dummy.position.set(...t.position);
      dummy.rotation.set(...(t.rotation ?? [0, 0, 0]));
      dummy.scale.set(...t.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [transforms]);
  if (transforms.length === 0) return null;
  return (
    <instancedMesh
      ref={ref}
      args={[undefined, undefined, transforms.length]}
      material={material}
      castShadow={castShadow}
      receiveShadow={receiveShadow}
    >
      <boxGeometry args={[1, 1, 1]} />
    </instancedMesh>
  );
}

// --- procedural textures ----------------------------------------------------
function useConcreteTexture(): THREE.Texture {
  return useMemo(() => {
    const S = 512;
    const c = document.createElement("canvas");
    c.width = c.height = S;
    const g = c.getContext("2d")!;
    g.fillStyle = "#9d9c98";
    g.fillRect(0, 0, S, S);
    for (let i = 0; i < 70; i++) {
      const r = 30 + Math.random() * 120;
      const x = Math.random() * S;
      const y = Math.random() * S;
      const v = 150 + Math.random() * 40;
      const grd = g.createRadialGradient(x, y, 0, x, y, r);
      grd.addColorStop(0, `rgba(${v},${v},${v - 4},0.10)`);
      grd.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = grd;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    const img = g.getImageData(0, 0, S, S);
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const n = (Math.random() - 0.5) * 20;
      d[i] += n;
      d[i + 1] += n;
      d[i + 2] += n;
    }
    g.putImageData(img, 0, 0);
    for (let i = 0; i < 5; i++) {
      const r = 24 + Math.random() * 56;
      const x = Math.random() * S;
      const y = Math.random() * S;
      const grd = g.createRadialGradient(x, y, 0, x, y, r);
      grd.addColorStop(0, "rgba(58,56,52,0.20)");
      grd.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = grd;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  }, []);
}

/** Faint yellow keep-clear hatch for one dock approach. */
function useHatchTexture(): THREE.Texture {
  return useMemo(() => {
    const W = 128;
    const H = 128;
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const g = c.getContext("2d")!;
    g.clearRect(0, 0, W, H);
    g.strokeStyle = "rgba(214,176,58,0.9)";
    g.lineWidth = 8;
    for (let i = -H; i < W; i += 34) {
      g.beginPath();
      g.moveTo(i, 0);
      g.lineTo(i + H, H);
      g.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  }, []);
}

// --- shared scene materials -------------------------------------------------
function useSceneMaterials() {
  return useMemo(() => {
    const asphalt = new THREE.MeshStandardMaterial({
      color: "#3b3c3e",
      roughness: 0.98,
      metalness: 0,
    });
    const paintWhite = new THREE.MeshStandardMaterial({
      color: "#e8e6dd",
      roughness: 0.85,
    });
    const paintYellow = new THREE.MeshStandardMaterial({
      color: "#e6b800",
      roughness: 0.7,
    });
    const concreteStrip = new THREE.MeshStandardMaterial({
      color: "#a7a6a1",
      roughness: 0.95,
    });
    const jointMat = new THREE.MeshStandardMaterial({
      color: "#6f6e6a",
      roughness: 1,
    });
    const curbMat = new THREE.MeshStandardMaterial({
      color: "#8c8b86",
      roughness: 0.9,
    });
    const wearMat = new THREE.MeshStandardMaterial({
      color: "#2c2b28",
      roughness: 1,
      transparent: true,
      opacity: 0.32,
    });
    const drainMat = new THREE.MeshStandardMaterial({
      color: "#4a4a48",
      roughness: 0.8,
      metalness: 0.2,
    });
    const tyre = new THREE.MeshStandardMaterial({
      color: "#141618",
      roughness: 0.85,
      metalness: 0.1,
    });
    const hub = new THREE.MeshStandardMaterial({
      color: "#6a6f74",
      roughness: 0.4,
      metalness: 0.8,
    });
    const glassDark = new THREE.MeshStandardMaterial({
      color: "#1c2733",
      roughness: 0.15,
      metalness: 0.2,
    });
    const chrome = new THREE.MeshStandardMaterial({
      color: "#b9c0c6",
      roughness: 0.25,
      metalness: 0.9,
    });
    const wood = new THREE.MeshStandardMaterial({
      color: "#b98b4a",
      roughness: 0.9,
    });
    const cardboard = new THREE.MeshStandardMaterial({
      color: "#c2a06a",
      roughness: 0.95,
    });
    const wrap = new THREE.MeshStandardMaterial({
      color: "#dfe6ea",
      roughness: 0.5,
      transparent: true,
      opacity: 0.28,
    });
    const galv = new THREE.MeshStandardMaterial({
      color: "#9aa2a8",
      roughness: 0.5,
      metalness: 0.7,
    });
    const lamp = new THREE.MeshStandardMaterial({
      color: "#fff3d0",
      emissive: new THREE.Color("#ffdca0"),
      emissiveIntensity: 1.6,
      roughness: 0.4,
    });
    const fenceMesh = new THREE.MeshStandardMaterial({
      color: "#8f979d",
      roughness: 0.6,
      metalness: 0.6,
      transparent: true,
      opacity: 0.35,
      side: THREE.DoubleSide,
    });
    return {
      asphalt,
      paintWhite,
      paintYellow,
      concreteStrip,
      jointMat,
      curbMat,
      wearMat,
      drainMat,
      tyre,
      hub,
      glassDark,
      chrome,
      wood,
      cardboard,
      wrap,
      galv,
      lamp,
      fenceMesh,
    };
  }, []);
}

type SceneMats = ReturnType<typeof useSceneMaterials>;

// --- yard (per shed) --------------------------------------------------------
function Yard({
  gap,
  mats,
  hatch,
}: {
  gap: number;
  mats: SceneMats;
  hatch: THREE.Texture;
}) {
  const concrete = useConcreteTexture();
  const yardW = 20 + gap * 2;
  const yardD = 50 + gap * 2;
  const halfD = 25;
  const apronDepth = gap;

  const paving = useMemo(() => {
    const t = concrete.clone();
    t.needsUpdate = true;
    t.repeat.set(yardW / 6, yardD / 6);
    return new THREE.MeshStandardMaterial({
      map: t,
      color: "#b8b7b2",
      roughness: 0.97,
      metalness: 0,
    });
  }, [concrete, yardW, yardD]);

  const apron = useMemo(() => {
    const t = concrete.clone();
    t.needsUpdate = true;
    t.repeat.set(yardW / 5, apronDepth / 5);
    return new THREE.MeshStandardMaterial({
      map: t,
      color: "#a9a8a3",
      roughness: 0.95,
      metalness: 0,
    });
  }, [concrete, yardW, apronDepth]);

  const hatchMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: hatch,
        transparent: true,
        opacity: 0.55,
        roughness: 1,
        polygonOffset: true,
        polygonOffsetFactor: -1,
      }),
    [hatch],
  );

  const joints = useMemo(() => {
    const out: Xform[] = [];
    const step = 5;
    for (let x = -yardW / 2 + step; x < yardW / 2 - 0.01; x += step) {
      out.push({ position: [x, 0.006, 0], scale: [0.05, 0.02, yardD] });
    }
    for (let z = -yardD / 2 + step; z < yardD / 2 - 0.01; z += step) {
      out.push({ position: [0, 0.006, z], scale: [yardW, 0.02, 0.05] });
    }
    return out;
  }, [yardW, yardD]);

  return (
    <group name="Yard" userData={{ name: "Yard" }}>
      <mesh position={[0, -0.1, 0]} material={paving} receiveShadow name="Slab">
        <boxGeometry args={[yardW, 0.2, yardD]} />
      </mesh>
      <mesh
        position={[0, 0.011, halfD + apronDepth / 2]}
        material={apron}
        receiveShadow
        name="DockApron"
      >
        <boxGeometry args={[yardW, 0.02, apronDepth]} />
      </mesh>
      <Boxes transforms={joints} material={mats.jointMat} castShadow={false} />
      {DOOR_CENTERS.map((cx) => (
        <group key={`dock-${cx}`}>
          <mesh
            position={[cx, 0.023, halfD + apronDepth / 2]}
            rotation={[-Math.PI / 2, 0, 0]}
            material={mats.wearMat}
          >
            <planeGeometry args={[2.6, apronDepth]} />
          </mesh>
          <mesh
            position={[cx, 0.024, halfD + apronDepth * 0.5]}
            rotation={[-Math.PI / 2, 0, 0]}
            material={hatchMat}
          >
            <planeGeometry args={[4.4, apronDepth * 0.8]} />
          </mesh>
        </group>
      ))}
      <mesh
        position={[0, 0.02, halfD + 0.5]}
        material={mats.drainMat}
        name="DrainChannel"
      >
        <boxGeometry args={[yardW - 1, 0.04, 0.32]} />
      </mesh>
      <mesh
        position={[-yardW / 2 + 0.15, 0.09, 0]}
        material={mats.curbMat}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[0.3, 0.22, yardD]} />
      </mesh>
      <mesh
        position={[yardW / 2 - 0.15, 0.09, 0]}
        material={mats.curbMat}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[0.3, 0.22, yardD]} />
      </mesh>
      <mesh
        position={[0, 0.09, -yardD / 2 + 0.15]}
        material={mats.curbMat}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[yardW, 0.22, 0.3]} />
      </mesh>
    </group>
  );
}

// --- yard light mast --------------------------------------------------------
function LightMast({ mats, position }: { mats: SceneMats; position: Vec3 }) {
  return (
    <group
      position={position}
      name="LightMast"
      userData={{ name: "LightMast" }}
    >
      <mesh position={[0, 6, 0]} material={mats.galv} castShadow>
        <cylinderGeometry args={[0.12, 0.16, 12, 10]} />
      </mesh>
      <mesh position={[0, 12, 0]} material={mats.galv} castShadow>
        <boxGeometry args={[2.4, 0.12, 0.12]} />
      </mesh>
      {[-0.9, -0.3, 0.3, 0.9].map((dx) => (
        <mesh
          key={`fl-${dx}`}
          position={[dx, 11.9, 0.12]}
          rotation={[0.5, 0, 0]}
          material={mats.lamp}
        >
          <boxGeometry args={[0.4, 0.3, 0.12]} />
        </mesh>
      ))}
    </group>
  );
}

// --- perimeter palisade fence ----------------------------------------------
function Fence({
  mats,
  width,
  zFront,
  zBack,
}: {
  mats: SceneMats;
  width: number;
  zFront: number;
  zBack: number;
}) {
  const posts = useMemo(() => {
    const out: Xform[] = [];
    const step = 2.4;
    for (let x = -width / 2; x <= width / 2 + 0.01; x += step) {
      out.push({ position: [x, 1.1, zFront], scale: [0.08, 2.2, 0.08] });
      out.push({ position: [x, 1.1, zBack], scale: [0.08, 2.2, 0.08] });
    }
    for (let z = zBack; z <= zFront + 0.01; z += step) {
      out.push({ position: [-width / 2, 1.1, z], scale: [0.08, 2.2, 0.08] });
      out.push({ position: [width / 2, 1.1, z], scale: [0.08, 2.2, 0.08] });
    }
    return out;
  }, [width, zFront, zBack]);
  const rails = useMemo(() => {
    const out: Xform[] = [];
    const zMid = (zFront + zBack) / 2;
    const zLen = zFront - zBack;
    for (const y of [0.4, 2.0]) {
      out.push({ position: [0, y, zFront], scale: [width, 0.06, 0.06] });
      out.push({ position: [0, y, zBack], scale: [width, 0.06, 0.06] });
      out.push({ position: [-width / 2, y, zMid], scale: [0.06, 0.06, zLen] });
      out.push({ position: [width / 2, y, zMid], scale: [0.06, 0.06, zLen] });
    }
    return out;
  }, [width, zFront, zBack]);
  const zMid = (zFront + zBack) / 2;
  const zLen = zFront - zBack;
  return (
    <group name="Fence" userData={{ name: "Fence" }}>
      <Boxes transforms={posts} material={mats.galv} />
      <Boxes transforms={rails} material={mats.galv} />
      {/* translucent chain-link infill panels */}
      <mesh position={[0, 1.1, zFront]} material={mats.fenceMesh}>
        <planeGeometry args={[width, 2.0]} />
      </mesh>
      <mesh position={[0, 1.1, zBack]} material={mats.fenceMesh}>
        <planeGeometry args={[width, 2.0]} />
      </mesh>
      <mesh
        position={[-width / 2, 1.1, zMid]}
        rotation={[0, Math.PI / 2, 0]}
        material={mats.fenceMesh}
      >
        <planeGeometry args={[zLen, 2.0]} />
      </mesh>
      <mesh
        position={[width / 2, 1.1, zMid]}
        rotation={[0, Math.PI / 2, 0]}
        material={mats.fenceMesh}
      >
        <planeGeometry args={[zLen, 2.0]} />
      </mesh>
    </group>
  );
}

// --- the scene --------------------------------------------------------------
type ShedDef = { x: number; objectId: string; name: string; desc: string };

const SHEDS: ShedDef[] = [
  {
    x: SHED_X[0],
    objectId: "WH01",
    name: "WAREHOUSE 01",
    desc: "LOGISTICS · BAY A",
  },
  {
    x: SHED_X[1],
    objectId: "WH02",
    name: "WAREHOUSE 02",
    desc: "COLD STORE · BAY B",
  },
  {
    x: SHED_X[2],
    objectId: "WH03",
    name: "WAREHOUSE 03",
    desc: "DISTRIBUTION · BAY C",
  },
];

// Hover tint — same white / 0.1 emissive look the retired GLB renderer used.
const HOVER_EMISSIVE = new THREE.Color("#ffffff");
const HOVER_EMISSIVE_INTENSITY = 0.1;

/** Shed wrapper: yard + building, hover tint + tooltip + click wiring. */
function Shed({
  shed,
  warehouse,
  mats,
  hatch,
  gap,
  onOpen,
  onInspect,
}: {
  shed: ShedDef;
  warehouse?: SceneWarehouse;
  mats: SceneMats;
  hatch: THREE.Texture;
  gap: number;
  onOpen?: (warehouse: SceneWarehouse) => void;
  onInspect?: (warehouse: SceneWarehouse) => void;
}) {
  const [hovered, setHovered] = useState(false);
  const highlighted = useRef(false);
  // Ref wraps ONLY <Warehouse>, so shared yard materials never glow.
  const buildingRef = useRef<THREE.Group>(null);
  const originals =
    useRef<
      Map<
        THREE.MeshStandardMaterial,
        { emissive: THREE.Color; intensity: number }
      >
    >(null);

  const setHighlight = (on: boolean) => {
    if (highlighted.current === on) return;
    if (!originals.current) {
      const root = buildingRef.current;
      if (!root) return;
      const map = new Map<
        THREE.MeshStandardMaterial,
        { emissive: THREE.Color; intensity: number }
      >();
      root.traverse((obj) => {
        if (!(obj instanceof THREE.Mesh)) return;
        const list = Array.isArray(obj.material)
          ? obj.material
          : [obj.material];
        for (const m of list) {
          if (!(m instanceof THREE.MeshStandardMaterial)) continue;
          // keep lamps glowing and glass clear
          if (m.transparent || m.emissive.getHex() !== 0) continue;
          if (!map.has(m))
            map.set(m, {
              emissive: m.emissive.clone(),
              intensity: m.emissiveIntensity,
            });
        }
      });
      originals.current = map;
    }
    if (!originals.current) return;
    for (const [m, original] of originals.current) {
      if (on) {
        m.emissive.copy(HOVER_EMISSIVE);
        m.emissiveIntensity = HOVER_EMISSIVE_INTENSITY;
      } else {
        m.emissive.copy(original.emissive);
        m.emissiveIntensity = original.intensity;
      }
    }
    highlighted.current = on;
  };

  return (
    <group position={[shed.x, 0, 0]} name={shed.name}>
      <Yard gap={gap} mats={mats} hatch={hatch} />
      {/* Events on the building wrapper only — the yard stays inert. */}
      <group
        ref={buildingRef}
        onPointerOver={(e) => {
          if (!warehouse) return;
          e.stopPropagation();
          setHovered(true);
          setHighlight(true);
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setHovered(false);
          setHighlight(false);
        }}
        onClick={(e) => {
          if (!warehouse) return;
          e.stopPropagation();
          onOpen?.(warehouse);
        }}
        onContextMenu={(e) => {
          if (!warehouse) return;
          e.stopPropagation();
          onInspect?.(warehouse);
        }}
      >
        <Warehouse name={shed.name} desc={shed.desc} />

        {/* Hover tooltip — only for sheds mapped to a DB warehouse */}
        {hovered && warehouse && (
          <Html
            position={[0, 15, 8]}
            center
            distanceFactor={40}
            pointerEvents="none"
          >
            <div
              style={{
                background: "rgba(10,10,16,0.92)",
                border: "1px solid rgba(99,102,241,0.6)",
                borderRadius: 7,
                padding: "5px 14px",
                color: "#e0e0ff",
                fontSize: 11,
                fontFamily: "system-ui, sans-serif",
                whiteSpace: "nowrap",
                pointerEvents: "none",
                boxShadow: "0 4px 24px rgba(67,56,202,0.35)",
              }}
            >
              <span style={{ fontWeight: 700 }}>
                {warehouse.name ?? shed.objectId}
              </span>
              <span style={{ opacity: 0.5, marginLeft: 8, fontSize: 10 }}>
                click · right-click for info
              </span>
            </div>
          </Html>
        )}
      </group>
    </group>
  );
}

const SITE_W = 110; // fence width (X) — modest side yards beyond the 90 m of sheds
const COURT_Z0 = 30; // truck court starts at the yard front edge
const COURT_DEPTH = 34;
const SITE_FRONT = COURT_Z0 + COURT_DEPTH; // 64 (front fence line)
const SITE_BACK = -40; // shallow rear yard (just behind the sheds)
const SITE_D = SITE_FRONT - SITE_BACK;
const SITE_MID_Z = (SITE_FRONT + SITE_BACK) / 2;

// Small site office / guard hut for the front corner.
function SiteOffice({ mats, position }: { mats: SceneMats; position: Vec3 }) {
  return (
    <group
      position={position}
      name="SiteOffice"
      userData={{ name: "SiteOffice" }}
    >
      <mesh
        position={[0, 1.5, 0]}
        material={mats.paintWhite}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[3.2, 3, 3.2]} />
      </mesh>
      <mesh position={[0, 3.05, 0]} material={mats.galv} castShadow>
        <boxGeometry args={[3.5, 0.14, 3.5]} />
      </mesh>
      {/* window band + door */}
      <mesh position={[0, 1.9, 1.62]} material={mats.glassDark}>
        <boxGeometry args={[2.4, 1.0, 0.05]} />
      </mesh>
      <mesh
        position={[1.62, 1.1, 0]}
        rotation={[0, Math.PI / 2, 0]}
        material={mats.glassDark}
      >
        <boxGeometry args={[1.6, 1.0, 0.05]} />
      </mesh>
      <mesh position={[-1.0, 1.05, 1.63]} material={mats.galv}>
        <boxGeometry args={[0.9, 2.1, 0.06]} />
      </mesh>
    </group>
  );
}

export function WarehousesScene({
  gap = 5,
  warehouses = [],
  onOpenWarehouse,
  onInspectWarehouse,
}: WarehousesSceneProps) {
  const mats = useSceneMaterials();
  const hatch = useHatchTexture();

  const warehouseByObjectId = useMemo(() => {
    const map: Record<string, SceneWarehouse> = {};
    for (const w of warehouses) {
      if (w.objectId) map[w.objectId] = w;
    }
    return map;
  }, [warehouses]);

  // painted dock-approach lanes (two lines per dock, all sheds)
  const laneLines = useMemo(() => {
    const out: Xform[] = [];
    for (const sx of SHED_X) {
      for (const cx of DOOR_CENTERS) {
        for (const side of [-1.7, 1.7]) {
          out.push({
            position: [sx + cx + side, 0.012, COURT_Z0 + COURT_DEPTH / 2],
            scale: [0.14, 0.02, COURT_DEPTH - 2],
          });
        }
      }
    }
    return out;
  }, []);

  const courtMat = mats.asphalt;

  return (
    <group name="WarehousesScene" userData={{ name: "WarehousesScene" }}>
      {/* site-wide ground so the side / back yards are never void */}
      <mesh
        position={[0, -0.08, SITE_MID_Z]}
        material={courtMat}
        receiveShadow
        name="SiteGround"
      >
        <boxGeometry args={[SITE_W, 0.1, SITE_D]} />
      </mesh>

      {/* asphalt truck court + concrete strip beside the docks */}
      <mesh
        position={[0, -0.05, COURT_Z0 + COURT_DEPTH / 2]}
        material={courtMat}
        receiveShadow
        name="TruckCourt"
      >
        <boxGeometry args={[SITE_W, 0.1, COURT_DEPTH]} />
      </mesh>
      <mesh
        position={[0, 0.005, COURT_Z0 + 1.2]}
        material={mats.concreteStrip}
        receiveShadow
        name="ConcreteStrip"
      >
        <boxGeometry args={[SITE_W, 0.02, 2.4]} />
      </mesh>
      <Boxes
        transforms={laneLines}
        material={mats.paintWhite}
        castShadow={false}
      />

      {SHEDS.map((s) => (
        <Shed
          key={s.objectId}
          shed={s}
          warehouse={warehouseByObjectId[s.objectId]}
          mats={mats}
          hatch={hatch}
          gap={gap}
          onOpen={onOpenWarehouse}
          onInspect={onInspectWarehouse}
        />
      ))}

      {/* guard hut at the front-left entrance corner */}
      <SiteOffice mats={mats} position={[-50, 0, 56]} />

      {/* yard light masts at the court corners */}
      <LightMast mats={mats} position={[-SITE_W / 2 + 3, 0, SITE_FRONT - 3]} />
      <LightMast mats={mats} position={[SITE_W / 2 - 3, 0, SITE_FRONT - 3]} />
      <LightMast mats={mats} position={[-SITE_W / 2 + 3, 0, COURT_Z0 + 4]} />
      <LightMast mats={mats} position={[SITE_W / 2 - 3, 0, COURT_Z0 + 4]} />

      {/* perimeter palisade fence */}
      <Fence mats={mats} width={SITE_W} zFront={SITE_FRONT} zBack={SITE_BACK} />
    </group>
  );
}
