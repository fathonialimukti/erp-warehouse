import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";

// ---------------------------------------------------------------------------
// warehouse — configurable dock-elevation version of the portal-frame shed.
// Same steel shell as v1, but the front wall is driven by a dock schedule:
// dock centres, personnel-door centre and dock opening width are props, so the
// exterior elevation can match an interior floor plan exactly.
// ---------------------------------------------------------------------------
// Procedural steel portal-frame warehouse — ornamented on EVERY side.
// Footprint driven by width/depth props (standard 24 m x 60 m). Front (roller
// doors) faces +Z. Reference: prefabricated steel warehouse / portal-frame PEB
//   - steel-structurewarehouse.com "50M×20M Prefabricated Steel Warehouse"
//   - Wernick "Jawini" wide-span portal frame (clear span, roller shutter +
//     personnel doors, insulated cladding, rooflights, gutters)
//   - made-in-china 20x50m portal-frame warehouse w/ sandwich panel cladding
// Front elevation: one roller door per entry in `dockCenters`, each
// `dockWidth` wide, plus a personnel door at `personnelX`. Doors, bollards,
// lamps and dock approach lanes all derive from the same schedule.
// BACK (-Z): personnel door (emergency exit) + push bar + exit sign, louvre
//   vents, lamps, bollards, ribbon vision-lites.
// LONG WALLS (±X): ribbon vision-lites + mullions + frame bands, louvre vents,
//   wall lamps, pilasters, girts, corrugation, corner guards.
// Structure: I-section portal frames, shallow gable roof, profiled cladding,
//   rooflights, ridge smoke vents, gutters & downpipes, plinth + slab w/ joints,
//   base plates + anchor bolts, grime band at grade.
// ---------------------------------------------------------------------------

type Vec3 = [number, number, number];

// --- shared materials (created once, reused by every mesh) ------------------
function useMaterials() {
  return useMemo(() => {
    const steel = new THREE.MeshStandardMaterial({
      color: "#8a97a3",
      metalness: 0.75,
      roughness: 0.48,
      envMapIntensity: 1.0,
    });
    const steelDark = new THREE.MeshStandardMaterial({
      color: "#5f6b76",
      metalness: 0.8,
      roughness: 0.45,
      envMapIntensity: 1.0,
    });
    const cladding = new THREE.MeshStandardMaterial({
      color: "#c2cad2",
      metalness: 0.55,
      roughness: 0.42,
      envMapIntensity: 1.0,
    });
    const rib = new THREE.MeshStandardMaterial({
      color: "#aeb7c0",
      metalness: 0.6,
      roughness: 0.4,
      envMapIntensity: 1.1,
    });
    const trim = new THREE.MeshStandardMaterial({
      color: "#7d868f",
      metalness: 0.65,
      roughness: 0.4,
      envMapIntensity: 1.1,
    });
    const roof = new THREE.MeshStandardMaterial({
      color: "#9aa5ae",
      metalness: 0.6,
      roughness: 0.45,
      envMapIntensity: 1.1,
    });
    const door = new THREE.MeshStandardMaterial({
      color: "#2f6f9e",
      metalness: 0.5,
      roughness: 0.4,
      envMapIntensity: 1.0,
    });
    const doorSlat = new THREE.MeshStandardMaterial({
      color: "#3d82b4",
      metalness: 0.55,
      roughness: 0.35,
      envMapIntensity: 1.1,
    });
    const frame = new THREE.MeshStandardMaterial({
      color: "#3a3f45",
      metalness: 0.7,
      roughness: 0.5,
    });
    const concrete = new THREE.MeshStandardMaterial({
      color: "#8b8d8f",
      metalness: 0.0,
      roughness: 0.95,
    });
    const plinth = new THREE.MeshStandardMaterial({
      color: "#9a9c9e",
      metalness: 0.0,
      roughness: 0.9,
    });
    const joint = new THREE.MeshStandardMaterial({
      color: "#5c5e60",
      metalness: 0.0,
      roughness: 1.0,
    });
    const bolt = new THREE.MeshStandardMaterial({
      color: "#43484e",
      metalness: 0.95,
      roughness: 0.3,
      envMapIntensity: 1.2,
    });
    const guard = new THREE.MeshStandardMaterial({
      color: "#e6b800",
      metalness: 0.3,
      roughness: 0.55,
      envMapIntensity: 0.8,
    });
    const rubber = new THREE.MeshStandardMaterial({
      color: "#15181b",
      metalness: 0.1,
      roughness: 0.85,
    });
    const blocked = new THREE.MeshStandardMaterial({
      color: "#6b6e70",
      metalness: 0.0,
      roughness: 0.95,
    });
    const grime = new THREE.MeshStandardMaterial({
      color: "#2a2f36",
      metalness: 0.2,
      roughness: 0.95,
      transparent: true,
      opacity: 0.45,
    });
    const lamp = new THREE.MeshStandardMaterial({
      color: "#fff3d0",
      emissive: new THREE.Color("#ffdca0"),
      emissiveIntensity: 1.4,
      roughness: 0.4,
    });
    const glass = new THREE.MeshPhysicalMaterial({
      color: "#dfe9f0",
      metalness: 0.0,
      roughness: 0.12,
      transmission: 0.55,
      transparent: true,
      opacity: 0.5,
      thickness: 0.3,
    });
    return {
      steel,
      steelDark,
      cladding,
      rib,
      trim,
      roof,
      door,
      doorSlat,
      frame,
      concrete,
      plinth,
      joint,
      bolt,
      guard,
      rubber,
      blocked,
      grime,
      lamp,
      glass,
    };
  }, []);
}

type Mats = ReturnType<typeof useMaterials>;

// --- generic instanced unit-box batch (one draw call) -----------------------
type Xform = { position: Vec3; rotation?: Vec3; scale: Vec3 };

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

// --- I-section member (approx: web + two flanges), axis along local X -------
function IBeam({
  position,
  length,
  rotation = [0, 0, 0],
  mats,
  depth = 0.18,
  flange = 0.14,
}: {
  position: Vec3;
  length: number;
  rotation?: Vec3;
  mats: Mats;
  depth?: number;
  flange?: number;
}) {
  const t = 0.022;
  return (
    <group position={position} rotation={rotation}>
      <mesh material={mats.steel} castShadow receiveShadow>
        <boxGeometry args={[length, depth, t]} />
      </mesh>
      <mesh
        position={[0, depth / 2, 0]}
        material={mats.steel}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[length, t, flange]} />
      </mesh>
      <mesh
        position={[0, -depth / 2, 0]}
        material={mats.steel}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[length, t, flange]} />
      </mesh>
    </group>
  );
}

// --- reusable ornament units (local +Z points OUTWARD from the wall) --------
// Animated roller shutter: rolls up into the header when `active` is true.
// The group origin sits at the door top (y=5) so scaling Y keeps the top fixed.
function RollerDoor({
  cx,
  width,
  active,
  halfD,
  mats,
  chevronTex,
}: {
  cx: number;
  width: number;
  active: boolean;
  halfD: number;
  mats: Mats;
  chevronTex: THREE.Texture;
}) {
  const doorRef = useRef<THREE.Group>(null);
  const progress = useRef(active ? 1 : 0);
  const invalidate = useThree((s) => s.invalidate);
  const gl = useThree((s) => s.gl);

  // World-space clip plane at the opening top (y=5): everything above is
  // clipped away, so the shutter slides straight up and disappears into the
  // header/wall instead of floating in front of it. Dedicated material clones
  // keep the shared materials (windows, louvres) unaffected.
  const clipPlane = useMemo(
    () => new THREE.Plane(new THREE.Vector3(0, -1, 0), 5),
    [],
  );
  const localMats = useMemo(() => {
    const clipped = (m: THREE.Material) => {
      const c = m.clone() as THREE.Material & { clippingPlanes: THREE.Plane[] };
      c.clippingPlanes = [clipPlane];
      return c;
    };
    return {
      door: clipped(mats.door),
      slat: clipped(mats.doorSlat),
      glass: clipped(mats.glass),
      rubber: clipped(mats.rubber),
    };
  }, [mats, clipPlane]);

  useEffect(() => {
    gl.localClippingEnabled = true;
  }, [gl]);

  // Kick the render loop when the target changes.
  useEffect(() => {
    invalidate();
  }, [active, invalidate]);

  useFrame((_, delta) => {
    const target = active ? 1 : 0;
    const g = doorRef.current;
    if (!g) return;
    // Clamp delta: the first frame after idle has a huge delta in demand mode.
    const dt = Math.min(delta, 1 / 30);
    // Slow, frame-rate-independent easing toward the target.
    progress.current += (target - progress.current) * Math.min(1, dt * 2.2);
    if (Math.abs(target - progress.current) < 0.001) progress.current = target;
    // Slide the whole shutter straight up; the clip plane hides the part above.
    g.position.y = 5 + progress.current * 5;
    // Keep rendering while the shutter is still moving.
    if (progress.current !== target) invalidate();
  });

  const rows = Math.floor(5 / 0.24);
  // vision panes scale with the opening width (7 across the old 4.6 m door)
  const liteCount = Math.max(1, Math.round(width / 0.62));
  const liteStep = width / liteCount;
  const liteW = Math.min(0.46, liteStep * 0.72);

  return (
    <group
      ref={doorRef}
      position={[cx, 5, halfD]}
      name={`RollerDoor_${cx}`}
      userData={{ name: `RollerDoor_${cx}` }}
    >
      {/* door panel (local top at 0, hangs down to -5) */}
      <mesh position={[0, -2.5, 0.03]} material={localMats.door} castShadow>
        <boxGeometry args={[width, 5, 0.1]} />
      </mesh>
      {/* horizontal slats */}
      {Array.from({ length: rows }, (_, r) => (
        <mesh
          key={`slat-${r}`}
          position={[0, -(0.1 + r * 0.24), 0.09]}
          material={localMats.slat}
          castShadow
        >
          <boxGeometry args={[width, 0.2, 0.06]} />
        </mesh>
      ))}
      {/* vision-panel panes */}
      {Array.from({ length: liteCount }, (_, i) => (
        <mesh
          key={`lite-${i}`}
          position={[-width / 2 + liteStep * (i + 0.5), -4.1, 0.13]}
          material={localMats.glass}
        >
          <boxGeometry args={[liteW, 0.4, 0.02]} />
        </mesh>
      ))}
      {/* bottom chevron + rubber seal */}
      <mesh position={[0, -4.68, 0.145]}>
        <planeGeometry args={[Math.max(0.4, width - 0.2), 0.34]} />
        <meshStandardMaterial
          map={chevronTex}
          roughness={0.7}
          clippingPlanes={[clipPlane]}
        />
      </mesh>
      <mesh position={[0, -4.94, 0.09]} material={localMats.rubber}>
        <boxGeometry args={[width, 0.12, 0.08]} />
      </mesh>
    </group>
  );
}

function PersonnelDoorUnit({
  position,
  rotationY = 0,
  mats,
}: {
  position: Vec3;
  rotationY?: number;
  mats: Mats;
}) {
  return (
    <group
      position={position}
      rotation={[0, rotationY, 0]}
      name="PersonnelDoor"
      userData={{ name: "PersonnelDoor" }}
    >
      <mesh position={[0, 1.05, 0.03]} material={mats.frame} castShadow>
        <boxGeometry args={[1.0, 2.1, 0.1]} />
      </mesh>
      <mesh position={[0, 1.05, 0.09]} material={mats.door} castShadow>
        <boxGeometry args={[0.86, 1.96, 0.04]} />
      </mesh>
      <mesh position={[0.32, 1.0, 0.12]} material={mats.bolt}>
        <boxGeometry args={[0.06, 0.16, 0.04]} />
      </mesh>
      <mesh position={[0, 1.98, 0.12]} material={mats.steelDark}>
        <boxGeometry args={[0.2, 0.06, 0.05]} />
      </mesh>
      <mesh
        position={[0, 2.32, 0.28]}
        rotation={[-0.28, 0, 0]}
        material={mats.trim}
        castShadow
      >
        <boxGeometry args={[1.5, 0.06, 0.6]} />
      </mesh>
      <mesh position={[0, 0.18, 0.12]} material={mats.bolt}>
        <boxGeometry args={[0.82, 0.24, 0.02]} />
      </mesh>
    </group>
  );
}

function WallLamp({
  position,
  rotationY = 0,
  mats,
}: {
  position: Vec3;
  rotationY?: number;
  mats: Mats;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh material={mats.frame} castShadow>
        <boxGeometry args={[0.34, 0.12, 0.18]} />
      </mesh>
      <mesh position={[0, -0.08, 0.02]} material={mats.lamp}>
        <boxGeometry args={[0.28, 0.04, 0.14]} />
      </mesh>
    </group>
  );
}

function LouvreVent({
  position,
  rotationY = 0,
  mats,
}: {
  position: Vec3;
  rotationY?: number;
  mats: Mats;
}) {
  const w = 2.2;
  const h = 1.0;
  const slats = 6;
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0, -0.03]} material={mats.rubber}>
        <boxGeometry args={[w - 0.12, h - 0.12, 0.04]} />
      </mesh>
      <mesh position={[0, h / 2, 0]} material={mats.trim} castShadow>
        <boxGeometry args={[w + 0.16, 0.1, 0.14]} />
      </mesh>
      <mesh position={[0, -h / 2, 0]} material={mats.trim} castShadow>
        <boxGeometry args={[w + 0.16, 0.1, 0.16]} />
      </mesh>
      <mesh position={[-w / 2, 0, 0]} material={mats.trim} castShadow>
        <boxGeometry args={[0.1, h, 0.14]} />
      </mesh>
      <mesh position={[w / 2, 0, 0]} material={mats.trim} castShadow>
        <boxGeometry args={[0.1, h, 0.14]} />
      </mesh>
      {Array.from({ length: slats }, (_, i) => {
        const y = -h / 2 + 0.1 + (i * (h - 0.2)) / (slats - 1);
        return (
          <mesh
            key={i}
            position={[0, y, 0.03]}
            rotation={[0.62, 0, 0]}
            material={mats.steelDark}
            castShadow
          >
            <boxGeometry args={[w - 0.14, 0.05, 0.12]} />
          </mesh>
        );
      })}
      <mesh
        position={[0, h / 2 + 0.1, 0.06]}
        rotation={[0.18, 0, 0]}
        material={mats.trim}
        castShadow
      >
        <boxGeometry args={[w + 0.3, 0.06, 0.3]} />
      </mesh>
    </group>
  );
}

// --- canvas-generated textures (no external assets) -------------------------
// Nameplate sizing: the sign grows with the text length, clamped to a range.
const SIGN_HEIGHT = 256;
const SIGN_MIN_WIDTH = 256;
const SIGN_MAX_WIDTH = 2048;
const NAME_MAX_LEN = 30;
const DESC_MAX_LEN = 46;
const SIGN_PAD = 48;
const NAME_BASE_SIZE = 120;
const DESC_BASE_SIZE = 34;

function truncateText(text: string, max: number): string {
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

/** Largest font size (<= base, >= min) that keeps `text` within `maxWidth`. */
function fitFontSize(
  ctx: CanvasRenderingContext2D,
  text: string,
  base: number,
  min: number,
  maxWidth: number,
): number {
  ctx.font = `bold ${base}px sans-serif`;
  const w = ctx.measureText(text).width;
  if (w <= maxWidth || w === 0) return base;
  return Math.max(min, Math.floor(base * (maxWidth / w)));
}

function useSignTexture(name: string, desc: string) {
  return useMemo(() => {
    const nameText = truncateText(name, NAME_MAX_LEN);
    const descText = truncateText(desc, DESC_MAX_LEN);

    // Measure both lines to derive a canvas width from the longer one.
    const measure = document.createElement("canvas").getContext("2d")!;
    measure.font = `bold ${NAME_BASE_SIZE}px sans-serif`;
    const nameW = measure.measureText(nameText).width;
    measure.font = `bold ${DESC_BASE_SIZE}px sans-serif`;
    const descW = measure.measureText(descText).width;

    const contentW = Math.max(nameW, descW) + SIGN_PAD * 2;
    const width = Math.round(
      Math.min(SIGN_MAX_WIDTH, Math.max(SIGN_MIN_WIDTH, contentW)),
    );
    const height = SIGN_HEIGHT;
    const availW = width - SIGN_PAD * 2;

    const c = document.createElement("canvas");
    c.width = width;
    c.height = height;
    const g = c.getContext("2d")!;
    g.fillStyle = "#12324f";
    g.fillRect(0, 0, width, height);
    g.fillStyle = "#e6b800";
    g.fillRect(0, height - 60, width, 60);

    // Building name — size adapts to the (capped) text length.
    const nameSize = fitFontSize(g, nameText, NAME_BASE_SIZE, 40, availW);
    g.font = `bold ${nameSize}px sans-serif`;
    g.fillStyle = "#ffffff";
    g.fillText(nameText, SIGN_PAD, 150);

    // Description / sub-line.
    const descSize = fitFontSize(g, descText, DESC_BASE_SIZE, 16, availW);
    g.font = `bold ${descSize}px sans-serif`;
    g.fillStyle = "#12324f";
    g.fillText(descText, SIGN_PAD + 12, height - 18);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return { texture: tex, aspect: width / height };
  }, [name, desc]);
}

function useChevronTexture() {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 64;
    const g = c.getContext("2d")!;
    g.fillStyle = "#e6b800";
    g.fillRect(0, 0, 256, 64);
    g.fillStyle = "#1a1a1a";
    for (let x = -64; x < 300; x += 48) {
      g.beginPath();
      g.moveTo(x, 64);
      g.lineTo(x + 24, 64);
      g.lineTo(x + 64, 0);
      g.lineTo(x + 40, 0);
      g.closePath();
      g.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }, []);
}

function useExitTexture() {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 160;
    const g = c.getContext("2d")!;
    g.fillStyle = "#0a7d2c";
    g.fillRect(0, 0, 512, 160);
    g.strokeStyle = "#ffffff";
    g.lineWidth = 8;
    g.strokeRect(10, 10, 492, 140);
    g.fillStyle = "#ffffff";
    g.font = "bold 74px sans-serif";
    g.fillText("EMERGENCY EXIT", 30, 104);
    g.font = "bold 90px sans-serif";
    g.fillText("→", 432, 110);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  }, []);
}

// --- main warehouse ---------------------------------------------------------
export interface WarehouseProps {
  /** Building name shown on the front nameplate. */
  name?: string;
  /** Description / sub-line shown under the name on the nameplate. */
  desc?: string;
  /** When true the loading dock roller doors are open, blocked by a plain gray panel. */
  active?: boolean;
  width?: number;
  depth?: number;
  /** Centre X of each dock (roller) door on the front (+Z) wall. */
  dockCenters?: number[];
  /** Centre X of the personnel door on the front (+Z) wall. */
  personnelX?: number;
  /** Centre X of the emergency personnel door on the back (-Z) wall. */
  backPersonnelX?: number;
  /** Clear width of each dock opening (m). */
  dockWidth?: number;
  eaveHeight?: number;
  ridgeHeight?: number;
  frameSpacing?: number;
}

/** Default front elevation: 3 x 4.6 m docks across the 90% zone + a personnel
 *  door in the right 10% zone; the emergency exit sits directly opposite the
 *  front door so the green walkway runs straight through. */
const DEFAULT_DOCK_CENTERS = [-7.75, -1.2, 5.35];
const DEFAULT_PERSONNEL_X = 10.8;
const DEFAULT_BACK_PERSONNEL_X = 10.8;
const DEFAULT_DOCK_WIDTH = 4.6;

/** Prop schema (data) the preview panel reads to auto-populate editable fields.
 *  The field list is fixed — there is no manual "add prop". */
export type PropSpec = {
  key: string;
  type: "string" | "number" | "boolean";
  value: string | number | boolean;
};

export const propSchema: PropSpec[] = [
  { key: "name", type: "string", value: "WAREHOUSE 01" },
  { key: "desc", type: "string", value: "LOGISTICS  ·  BAY A" },
  { key: "active", type: "boolean", value: false },
];

export function Warehouse({
  name = "WAREHOUSE 01",
  desc = "LOGISTICS  ·  BAY A",
  active = false,
  width = 24,
  depth = 60,
  dockCenters = DEFAULT_DOCK_CENTERS,
  personnelX = DEFAULT_PERSONNEL_X,
  backPersonnelX = DEFAULT_BACK_PERSONNEL_X,
  dockWidth = DEFAULT_DOCK_WIDTH,
  eaveHeight = 10,
  ridgeHeight = 12,
  frameSpacing = 5,
}: WarehouseProps) {
  const mats = useMaterials();
  const sign = useSignTexture(name, desc);
  const chevronTex = useChevronTexture();
  const exitTex = useExitTexture();
  const halfW = width / 2;
  const halfD = depth / 2;
  const rise = ridgeHeight - eaveHeight;
  const pitch = Math.atan2(rise, halfW);
  const rafterLen = Math.hypot(halfW, rise);

  const frameZ = useMemo(() => {
    const n = Math.max(2, Math.round(depth / frameSpacing));
    const step = depth / (n - 1);
    return Array.from({ length: n }, (_, i) => -halfD + i * step);
  }, [depth, frameSpacing, halfD]);

  const gableGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-halfW, 0);
    s.lineTo(halfW, 0);
    s.lineTo(0, rise);
    s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: false });
  }, [halfW, rise]);

  // vertical corrugation ribs on both long walls — instanced
  const wallRibs = useMemo(() => {
    const out: Xform[] = [];
    const n = Math.floor(depth / 0.3);
    for (let i = 0; i <= n; i++) {
      const z = -halfD + (i * depth) / n;
      for (const sx of [-1, 1]) {
        out.push({
          position: [sx * (halfW + 0.05), eaveHeight / 2, z],
          scale: [0.05, eaveHeight, 0.04],
        });
      }
    }
    return out;
  }, [depth, halfD, halfW, eaveHeight]);

  // horizontal girt lines on long walls — instanced
  const girts = useMemo(() => {
    const out: Xform[] = [];
    const rows = Math.floor(eaveHeight / 1.2);
    for (let r = 1; r <= rows; r++) {
      const y = (r * eaveHeight) / (rows + 1);
      for (const sx of [-1, 1]) {
        out.push({
          position: [sx * (halfW + 0.09), y, 0],
          scale: [0.02, 0.05, depth],
        });
      }
    }
    return out;
  }, [eaveHeight, halfW, depth]);

  // pilaster accent strips at each portal frame — instanced
  const pilasters = useMemo(() => {
    const out: Xform[] = [];
    for (const z of frameZ) {
      for (const sx of [-1, 1]) {
        out.push({
          position: [sx * (halfW + 0.1), eaveHeight / 2, z],
          scale: [0.12, eaveHeight, 0.24],
        });
      }
    }
    return out;
  }, [frameZ, halfW, eaveHeight]);

  // roof ribs down-slope, repeated along Z — instanced
  const roofRibs = useMemo(() => {
    const out: Xform[] = [];
    const n = Math.floor(depth / 0.35);
    for (let i = 0; i <= n; i++) {
      const z = -halfD + (i * depth) / n;
      out.push({
        position: [-halfW / 2, (eaveHeight + ridgeHeight) / 2 + 0.05, z],
        rotation: [0, 0, pitch],
        scale: [rafterLen, 0.04, 0.05],
      });
      out.push({
        position: [halfW / 2, (eaveHeight + ridgeHeight) / 2 + 0.05, z],
        rotation: [0, 0, -pitch],
        scale: [rafterLen, 0.04, 0.05],
      });
    }
    return out;
  }, [depth, halfD, halfW, eaveHeight, ridgeHeight, pitch, rafterLen]);

  // ribbon vision-lites on both long walls + back gable — instanced
  const windowStrips = useMemo(() => {
    const out: Xform[] = [];
    const y = eaveHeight - 2.4;
    for (let z = -halfD + 4; z <= halfD - 4; z += 2.6) {
      for (const sx of [-1, 1]) {
        out.push({
          position: [sx * (halfW + 0.06), y, z],
          scale: [0.03, 0.55, 1.7],
        });
      }
    }
    for (let x = -halfW + 3; x <= halfW - 3; x += 2.6) {
      out.push({ position: [x, y, -halfD - 0.06], scale: [1.7, 0.55, 0.03] });
    }
    return out;
  }, [eaveHeight, halfW, halfD]);

  // anchor bolts at every column base — instanced
  const anchorBolts = useMemo(() => {
    const out: Xform[] = [];
    for (const z of frameZ) {
      for (const sx of [-1, 1]) {
        const cx = sx * (halfW - 0.14);
        for (const dx of [-0.06, 0.06]) {
          for (const dz of [-0.05, 0.05]) {
            out.push({
              position: [cx + dx, 0.05, z + dz],
              scale: [0.026, 0.05, 0.026],
            });
          }
        }
      }
    }
    return out;
  }, [frameZ, halfW]);

  // downpipe brackets — instanced
  const pipeBrackets = useMemo(() => {
    const out: Xform[] = [];
    for (const sx of [-1, 1]) {
      for (const z of [-halfD + 1, halfD - 1]) {
        for (let y = 1; y < eaveHeight; y += 1.5) {
          out.push({
            position: [sx * (halfW + 0.12), y, z],
            scale: [0.16, 0.04, 0.04],
          });
        }
      }
    }
    return out;
  }, [halfD, halfW, eaveHeight]);

  // saw-cut slab joints — instanced
  const joints = useMemo(() => {
    const out: Xform[] = [];
    for (let x = -halfW + 5; x < halfW; x += 5) {
      out.push({ position: [x, 0.002, 0], scale: [0.03, 0.004, depth] });
    }
    for (let z = -halfD + 5; z < halfD; z += 5) {
      out.push({ position: [0, 0.002, z], scale: [width, 0.004, 0.03] });
    }
    return out;
  }, [halfW, halfD, width, depth]);

  // grime band at grade — instanced
  const grimeBand = useMemo(() => {
    const out: Xform[] = [];
    for (const sx of [-1, 1]) {
      out.push({
        position: [sx * (halfW + 0.1), 0.3, 0],
        scale: [0.02, 0.6, depth],
      });
    }
    for (const sz of [-1, 1]) {
      out.push({
        position: [0, 0.3, sz * (halfD + 0.05)],
        scale: [width, 0.6, 0.02],
      });
    }
    return out;
  }, [halfW, halfD, width, depth]);

  return (
    <group dispose={null} userData={{ name: "Warehouse" }}>
      {/* concrete slab + plinth upstand */}
      <mesh position={[0, -0.05, 0]} receiveShadow material={mats.concrete}>
        <boxGeometry args={[width, 0.1, depth]} />
      </mesh>
      <Boxes transforms={joints} material={mats.joint} castShadow={false} />
      {[-1, 1].map((sx) => (
        <mesh
          key={`pl-${sx}`}
          position={[sx * (halfW + 0.02), 0.09, 0]}
          material={mats.plinth}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[0.12, 0.18, depth + 0.2]} />
        </mesh>
      ))}
      {[-1, 1].map((sz) => (
        <mesh
          key={`plz-${sz}`}
          position={[0, 0.09, sz * (halfD + 0.02)]}
          material={mats.plinth}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[width + 0.2, 0.18, 0.12]} />
        </mesh>
      ))}

      {/* portal frames */}
      {frameZ.map((z) => (
        <group
          key={z}
          name={`PortalFrame_${z.toFixed(1)}`}
          userData={{ name: `PortalFrame_${z.toFixed(1)}` }}
        >
          <IBeam
            position={[-(halfW - 0.14), eaveHeight / 2, z]}
            length={eaveHeight}
            rotation={[0, 0, Math.PI / 2]}
            mats={mats}
          />
          <IBeam
            position={[halfW - 0.14, eaveHeight / 2, z]}
            length={eaveHeight}
            rotation={[0, 0, Math.PI / 2]}
            mats={mats}
          />
          <IBeam
            position={[-halfW / 2, (eaveHeight + ridgeHeight) / 2, z]}
            length={rafterLen}
            rotation={[0, 0, pitch]}
            mats={mats}
          />
          <IBeam
            position={[halfW / 2, (eaveHeight + ridgeHeight) / 2, z]}
            length={rafterLen}
            rotation={[0, 0, -pitch]}
            mats={mats}
          />
          <mesh
            position={[-(halfW - 0.14), 0.02, z]}
            material={mats.steelDark}
            castShadow
          >
            <boxGeometry args={[0.24, 0.04, 0.24]} />
          </mesh>
          <mesh
            position={[halfW - 0.14, 0.02, z]}
            material={mats.steelDark}
            castShadow
          >
            <boxGeometry args={[0.24, 0.04, 0.24]} />
          </mesh>
        </group>
      ))}
      <Boxes transforms={anchorBolts} material={mats.bolt} />

      {/* long-wall cladding + ribs + girts + pilasters + grime + vision-lites */}
      {[-1, 1].map((sx) => (
        <mesh
          key={`wall-${sx}`}
          position={[sx * halfW, eaveHeight / 2, 0]}
          material={mats.cladding}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[0.08, eaveHeight, depth]} />
        </mesh>
      ))}
      <Boxes transforms={wallRibs} material={mats.rib} />
      <Boxes transforms={girts} material={mats.trim} />
      <Boxes transforms={pilasters} material={mats.trim} />
      <Boxes transforms={grimeBand} material={mats.grime} castShadow={false} />
      <Boxes
        transforms={windowStrips}
        material={mats.glass}
        castShadow={false}
      />

      {/* corner flashings */}
      {[-1, 1].map((sx) =>
        [-1, 1].map((sz) => (
          <mesh
            key={`cf-${sx}-${sz}`}
            position={[
              sx * (halfW + 0.06),
              eaveHeight / 2,
              sz * (halfD + 0.06),
            ]}
            material={mats.trim}
            castShadow
          >
            <boxGeometry args={[0.14, eaveHeight, 0.14]} />
          </mesh>
        )),
      )}

      {/* gable-end walls (front +Z, back -Z) */}
      <mesh
        position={[0, eaveHeight, halfD]}
        geometry={gableGeo}
        material={mats.cladding}
        castShadow
        receiveShadow
      />
      <mesh
        position={[0, eaveHeight, -halfD - 0.08]}
        geometry={gableGeo}
        material={mats.cladding}
        castShadow
        receiveShadow
      />
      <mesh
        position={[0, eaveHeight / 2, halfD]}
        material={mats.cladding}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[width, eaveHeight, 0.08]} />
      </mesh>
      <mesh
        position={[0, eaveHeight / 2, -halfD]}
        material={mats.cladding}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[width, eaveHeight, 0.08]} />
      </mesh>

      {/* roof planes + ribs + ridge cap + barge boards + fascia */}
      <mesh
        position={[-halfW / 2, (eaveHeight + ridgeHeight) / 2 + 0.02, 0]}
        rotation={[0, 0, pitch]}
        material={mats.roof}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[rafterLen + 0.4, 0.06, depth + 0.6]} />
      </mesh>
      <mesh
        position={[halfW / 2, (eaveHeight + ridgeHeight) / 2 + 0.02, 0]}
        rotation={[0, 0, -pitch]}
        material={mats.roof}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[rafterLen + 0.4, 0.06, depth + 0.6]} />
      </mesh>
      <Boxes transforms={roofRibs} material={mats.rib} />
      <mesh
        position={[0, ridgeHeight + 0.06, 0]}
        material={mats.steelDark}
        castShadow
      >
        <boxGeometry args={[0.3, 0.1, depth + 0.6]} />
      </mesh>
      {[-1, 1].map((sz) => (
        <group key={`barge-${sz}`} position={[0, 0, sz * (halfD + 0.32)]}>
          <mesh
            position={[-halfW / 2, (eaveHeight + ridgeHeight) / 2, 0]}
            rotation={[0, 0, pitch]}
            material={mats.trim}
            castShadow
          >
            <boxGeometry args={[rafterLen + 0.4, 0.12, 0.06]} />
          </mesh>
          <mesh
            position={[halfW / 2, (eaveHeight + ridgeHeight) / 2, 0]}
            rotation={[0, 0, -pitch]}
            material={mats.trim}
            castShadow
          >
            <boxGeometry args={[rafterLen + 0.4, 0.12, 0.06]} />
          </mesh>
        </group>
      ))}
      {[-1, 1].map((sx) => (
        <mesh
          key={`fascia-${sx}`}
          position={[sx * (halfW + 0.22), eaveHeight + 0.02, 0]}
          material={mats.trim}
          castShadow
        >
          <boxGeometry args={[0.06, 0.16, depth + 0.6]} />
        </mesh>
      ))}

      {/* rooflights */}
      {[-15, -5, 5, 15].map((z) => (
        <mesh
          key={`rl-${z}`}
          position={[halfW / 2, (eaveHeight + ridgeHeight) / 2 + 0.09, z]}
          rotation={[0, 0, -pitch]}
          material={mats.glass}
        >
          <boxGeometry args={[rafterLen * 0.5, 0.04, 2.2]} />
        </mesh>
      ))}

      {/* ridge smoke vents */}
      {[-12, 12].map((z) => (
        <group key={`rv-${z}`} position={[0, ridgeHeight + 0.16, z]}>
          <mesh material={mats.steelDark} castShadow>
            <boxGeometry args={[0.9, 0.28, 0.9]} />
          </mesh>
          <mesh position={[0, 0.18, 0]} material={mats.trim} castShadow>
            <boxGeometry args={[1.0, 0.08, 1.0]} />
          </mesh>
        </group>
      ))}

      {/* ===== FRONT (+Z) — full detail ===== */}
      {dockCenters.map((cx) => (
        <group key={`door-${cx}`}>
          {/* Open dock: opening blocked by a plain gray panel (no interior). */}
          <mesh position={[cx, 2.5, halfD + 0.02]} material={mats.blocked}>
            <boxGeometry args={[dockWidth + 0.06, 5, 0.08]} />
          </mesh>
          <RollerDoor
            cx={cx}
            width={dockWidth}
            active={active}
            halfD={halfD}
            mats={mats}
            chevronTex={chevronTex}
          />
          <mesh
            position={[cx - dockWidth / 2 - 0.02, 2.5, halfD + 0.1]}
            material={mats.frame}
            castShadow
          >
            <boxGeometry args={[0.12, 5, 0.14]} />
          </mesh>
          <mesh
            position={[cx + dockWidth / 2 + 0.02, 2.5, halfD + 0.1]}
            material={mats.frame}
            castShadow
          >
            <boxGeometry args={[0.12, 5, 0.14]} />
          </mesh>
          <mesh
            position={[cx, 5.15, halfD + 0.12]}
            material={mats.frame}
            castShadow
          >
            <boxGeometry args={[dockWidth + 0.4, 0.34, 0.3]} />
          </mesh>
        </group>
      ))}

      <PersonnelDoorUnit position={[personnelX, 0, halfD]} mats={mats} />
      {[...dockCenters, personnelX].map((x) => (
        <WallLamp
          key={`lamp-${x}`}
          position={[x, 5.5, halfD + 0.24]}
          mats={mats}
        />
      ))}

      {/* building nameplate — FRONT only (width scales with text length) */}
      <mesh position={[0, eaveHeight - 2.6, halfD + 0.1]}>
        <planeGeometry args={[1.25 * sign.aspect, 1.25]} />
        <meshStandardMaterial
          map={sign.texture}
          roughness={0.55}
          metalness={0.05}
        />
      </mesh>

      {/* yellow bollards guarding the dock-door openings */}
      {dockCenters
        .flatMap((cx) => [cx - dockWidth / 2 - 0.4, cx + dockWidth / 2 + 0.4])
        .map((x) => (
          <mesh
            key={`bol-${x}`}
            position={[x, 0.55, halfD + 0.9]}
            material={mats.guard}
            castShadow
          >
            <cylinderGeometry args={[0.11, 0.11, 1.1, 12]} />
          </mesh>
        ))}

      {/* yellow corner guards on all four building corners */}
      {[-1, 1].map((sx) =>
        [-1, 1].map((sz) => (
          <group
            key={`cg-${sx}-${sz}`}
            position={[sx * (halfW + 0.1), 0, sz * (halfD + 0.1)]}
          >
            <mesh position={[0, 0.6, 0]} material={mats.guard} castShadow>
              <boxGeometry args={[0.16, 1.2, 0.16]} />
            </mesh>
            <mesh position={[0, 0.08, 0]} material={mats.guard} castShadow>
              <boxGeometry args={[0.24, 0.16, 0.24]} />
            </mesh>
          </group>
        )),
      )}

      {/* ===== BACK (-Z) — full detail (faces -Z) ===== */}
      <PersonnelDoorUnit
        position={[backPersonnelX, 0, -halfD]}
        rotationY={Math.PI}
        mats={mats}
      />
      <mesh
        position={[backPersonnelX, 1.05, -halfD - 0.12]}
        material={mats.bolt}
      >
        <boxGeometry args={[0.8, 0.06, 0.04]} />
      </mesh>
      <mesh
        position={[backPersonnelX, 2.7, -halfD - 0.1]}
        rotation={[0, Math.PI, 0]}
      >
        <planeGeometry args={[1.4, 0.44]} />
        <meshStandardMaterial map={exitTex} roughness={0.5} />
      </mesh>
      <LouvreVent
        position={[-6, eaveHeight - 1.0, -halfD - 0.1]}
        rotationY={Math.PI}
        mats={mats}
      />
      <LouvreVent
        position={[6, eaveHeight - 1.0, -halfD - 0.1]}
        rotationY={Math.PI}
        mats={mats}
      />
      {[-7, 0, 7].map((x) => (
        <WallLamp
          key={`blamp-${x}`}
          position={[x, 5.5, -halfD - 0.24]}
          rotationY={Math.PI}
          mats={mats}
        />
      ))}
      {[backPersonnelX - 1.1, backPersonnelX + 1.1].map((x) => (
        <mesh
          key={`bbol-${x}`}
          position={[x, 0.55, -halfD - 0.9]}
          material={mats.guard}
          castShadow
        >
          <cylinderGeometry args={[0.11, 0.11, 1.1, 12]} />
        </mesh>
      ))}

      {/* ===== LONG WALL +X (right) — louvre vents + lamps ===== */}
      <LouvreVent
        position={[halfW + 0.1, eaveHeight - 1.0, -halfD + 6]}
        rotationY={Math.PI / 2}
        mats={mats}
      />
      <LouvreVent
        position={[halfW + 0.1, eaveHeight - 1.0, halfD - 10]}
        rotationY={Math.PI / 2}
        mats={mats}
      />
      {[-halfD + 4, 0, halfD - 8].map((z) => (
        <WallLamp
          key={`rlamp-${z}`}
          position={[halfW + 0.24, 5.5, z]}
          rotationY={Math.PI / 2}
          mats={mats}
        />
      ))}

      {/* ===== LONG WALL -X (left) — louvre vents + lamps ===== */}
      <LouvreVent
        position={[-halfW - 0.1, eaveHeight - 1.0, -halfD + 6]}
        rotationY={-Math.PI / 2}
        mats={mats}
      />
      <LouvreVent
        position={[-halfW - 0.1, eaveHeight - 1.0, halfD - 10]}
        rotationY={-Math.PI / 2}
        mats={mats}
      />
      {[-halfD + 4, 0, halfD - 8].map((z) => (
        <WallLamp
          key={`llamp-${z}`}
          position={[-halfW - 0.24, 5.5, z]}
          rotationY={-Math.PI / 2}
          mats={mats}
        />
      ))}

      {/* gutters + downpipes + brackets along both eaves */}
      {[-1, 1].map((sx) => (
        <mesh
          key={`gutter-${sx}`}
          position={[sx * (halfW + 0.12), eaveHeight + 0.02, 0]}
          material={mats.steelDark}
          castShadow
        >
          <boxGeometry args={[0.14, 0.14, depth + 0.4]} />
        </mesh>
      ))}
      {[-1, 1].map((sx) =>
        [-halfD + 1, halfD - 1].map((z) => (
          <mesh
            key={`dp-${sx}-${z}`}
            position={[sx * (halfW + 0.12), eaveHeight / 2, z]}
            material={mats.steelDark}
            castShadow
          >
            <cylinderGeometry args={[0.06, 0.06, eaveHeight, 8]} />
          </mesh>
        )),
      )}
      <Boxes transforms={pipeBrackets} material={mats.frame} />
    </group>
  );
}

export function Model(props: WarehouseProps) {
  return (
    <group>
      <Warehouse {...props} />
    </group>
  );
}
