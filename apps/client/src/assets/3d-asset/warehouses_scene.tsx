import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import * as THREE from "three";
import { Html } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { useIntl } from "react-intl";
import { Warehouse } from "./Warehouse";
import {
  BACK_PERSONNEL_X,
  DOCK_CENTERS,
  DOCK_WIDTH,
  FRONT_PERSONNEL_X,
} from "./wh-shared-asset/docks";

// ---------------------------------------------------------------------------
// warehouses_scene — released 24 x 60 three-shed scene. Three portal-frame
// sheds in a row, each on its own heavy-duty concrete yard, dressed as a
// working distribution park:
//   · asphalt truck court with painted dock-approach lanes + concrete strip
//     beside the docks (Mecalux: a concrete strip is laid next to the asphalt)
//   · forklifts kept to the sides so the front elevation of all 3 sheds reads
//   · palletised loads by the personnel doors, shipping containers on the sides
//   · yard light masts and a perimeter palisade fence
// Footprint per shed: 24 m (X) x 60 m (Z) — the same standard as WH01/02/03;
// the yard adds a uniform `gap` (5 m) on every side -> 34 m x 70 m of paving.
// Docks face +Z in the shed's local space. The whole scene is rotated 180°
// below so those dock faces point to world -Z — the same orientation as the
// interior WH01/02/03 plans. Door X values are negated locally so the world
// positions still match the interior schedule (three 4.6 m gates + personnel).
// Reuses `Warehouse`, driven by its width/depth and door-schedule props.
// References:
//   - interlakemecalux.com "Warehouse docking areas" (concrete strip by docks,
//     dock height ~1.2 m, approach apron, container stands)
//   - total-ind.com "Loading Dock Dimensions" (dock 48-52", apron depth)
//   - vishwakalpa.com "Industrial Warehouse Planning" (bay doors, forklifts)
// ---------------------------------------------------------------------------

// Standard shed footprint shared with the WH01/02/03 floor-plan models.
const SHED_W = 24;
const SHED_D = 60;

// World X of each shed centre: 24 m shed + 2 x 5 m yard gap = 34 m pitch.
const SHED_X = [-34, 0, 34];

// The scene is rotated 180° at the root, so local X is negated to keep the
// doors at the same world-X positions as the interior floor plans.
const SHED_DOCK_CENTERS = DOCK_CENTERS.map((x) => -x);
const SHED_FRONT_PERSONNEL_X = -FRONT_PERSONNEL_X;
const SHED_BACK_PERSONNEL_X = -BACK_PERSONNEL_X;

/** A warehouse shown in the ERP dashboard scene. */
export interface SceneWarehouse {
  id: string;
  objectId: string | null;
  name: string | null;
}

export interface WarehousesSceneProps {
  /** Uniform paving gap around each 24 x 60 m shed (m). */
  gap?: number;
  /** Warehouses to show, up to three (one per shed). */
  warehouses?: SceneWarehouse[];
  /** Left-click a shed. */
  onOpenWarehouse?: (warehouse: SceneWarehouse) => void;
  /** Right-click a shed. */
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
  width,
  depth,
  doorCenters,
  doorWidth,
  mats,
  hatch,
}: {
  gap: number;
  width: number;
  depth: number;
  doorCenters: number[];
  doorWidth: number;
  mats: SceneMats;
  hatch: THREE.Texture;
}) {
  const concrete = useConcreteTexture();
  const yardW = width + gap * 2;
  const yardD = depth + gap * 2;
  const halfD = depth / 2;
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
      {doorCenters.map((cx) => (
        <group key={`dock-${cx}`}>
          <mesh
            position={[cx, 0.023, halfD + apronDepth / 2]}
            rotation={[-Math.PI / 2, 0, 0]}
            material={mats.wearMat}
          >
            <planeGeometry args={[doorWidth, apronDepth]} />
          </mesh>
          <mesh
            position={[cx, 0.024, halfD + apronDepth * 0.5]}
            rotation={[-Math.PI / 2, 0, 0]}
            material={hatchMat}
          >
            <planeGeometry args={[doorWidth + 1.0, apronDepth * 0.8]} />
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

// Hover tint — same white / 0.1 emissive look the retired GLB renderer used.
const HOVER_EMISSIVE = new THREE.Color("#ffffff");
const HOVER_EMISSIVE_INTENSITY = 0.1;
// Debounce leaving a shed: child-mesh boundaries fire pointerout/over in pairs.
const HOVER_OUT_GRACE_MS = 120;

// Across the whole shed (yard included) so hovering anywhere works.
type ShedMaterialSnapshot = {
  emissive: THREE.Color;
  intensity: number;
};

function Shed({
  warehouse,
  name,
  position,
  gap,
  mats,
  hatch,
  onOpen,
  onInspect,
  onHoverChange,
}: {
  warehouse?: SceneWarehouse;
  name: string;
  position: Vec3;
  gap: number;
  mats: SceneMats;
  hatch: THREE.Texture;
  onOpen?: (warehouse: SceneWarehouse) => void;
  onInspect?: (warehouse: SceneWarehouse) => void;
  /** Scene-level cursor coordination (see `hoveredShedKeys`). */
  onHoverChange?: (shedKey: string, hovered: boolean) => void;
}) {
  const intl = useIntl();
  const invalidate = useThree((state) => state.invalidate);
  const [hovered, setHovered] = useState(false);
  const interactive = Boolean(warehouse);

  // The cursor belongs to the scene, not to one shed: a delayed hover-out on
  // the shed the pointer just left must not clear the cursor while the pointer
  // is already over another shed. Filter by shed key at the scene level.
  const shedKey = warehouse?.id ?? name;
  const hoveredRef = useRef(false);
  const setShedHovered = (value: boolean) => {
    if (hoveredRef.current === value) return;
    hoveredRef.current = value;
    setHovered(value);
    onHoverChange?.(shedKey, value);
  };

  // R3F fires pointerout/over while the pointer crosses child meshes inside the
  // same shed (wall → roof → door …), so leaving is debounced: hover clears
  // only after the pointer stays off the shed for HOVER_OUT_GRACE_MS.
  const hoverOutTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clearHoverOutTimer = () => {
    if (hoverOutTimer.current !== null) {
      clearTimeout(hoverOutTimer.current);
      hoverOutTimer.current = null;
    }
  };

  // Ref wraps ONLY <Warehouse>, so shared yard materials never glow.
  const buildingRef = useRef<THREE.Group>(null);
  const highlighted = useRef(false);
  const originals = useRef<Map<
    THREE.MeshStandardMaterial,
    ShedMaterialSnapshot
  > | null>(null);

  // Never leave a pending out-timer (or a stuck cursor) behind on unmount.
  useEffect(
    () => () => {
      if (hoverOutTimer.current !== null) {
        clearTimeout(hoverOutTimer.current);
        hoverOutTimer.current = null;
      }
      if (hoveredRef.current) {
        hoveredRef.current = false;
        onHoverChange?.(shedKey, false);
      }
    },
    [onHoverChange, shedKey],
  );

  const setHighlight = (on: boolean) => {
    if (highlighted.current === on) return;
    if (!originals.current) {
      const root = buildingRef.current;
      if (!root) return;
      const map = new Map<THREE.MeshStandardMaterial, ShedMaterialSnapshot>();
      root.traverse((obj) => {
        if (!(obj instanceof THREE.Mesh)) return;
        const list = Array.isArray(obj.material)
          ? obj.material
          : [obj.material];
        for (const m of list) {
          if (!(m instanceof THREE.MeshStandardMaterial)) continue;
          // keep lamps glowing and glass clear
          if (m.transparent || m.emissive.getHex() !== 0) continue;
          if (!map.has(m)) {
            map.set(m, {
              emissive: m.emissive.clone(),
              intensity: m.emissiveIntensity,
            });
          }
        }
      });
      originals.current = map;
    }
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

  // Tooltip, tint and cursor all follow the one delayed `hovered` state. The
  // tint is a material change on an already-drawn frame, so a demand-mode
  // canvas needs an explicit repaint — it must not depend on the tooltip
  // mounting to trigger one.
  useLayoutEffect(() => {
    setHighlight(hovered && interactive);
    invalidate();
  }, [hovered, interactive, invalidate]);

  return (
    <group
      position={position}
      name={name}
      onPointerOver={(e) => {
        if (!warehouse) return;
        e.stopPropagation();
        clearHoverOutTimer();
        setShedHovered(true);
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        clearHoverOutTimer();
        hoverOutTimer.current = setTimeout(() => {
          hoverOutTimer.current = null;
          setShedHovered(false);
        }, HOVER_OUT_GRACE_MS);
      }}
      onClick={(e) => {
        if (!warehouse) return;
        e.stopPropagation();
        // A left-drag that ends over the shed is an orbit, not a click.
        if (e.delta > 4) return;
        onOpen?.(warehouse);
      }}
      onContextMenu={(e) => {
        if (!warehouse) return;
        e.stopPropagation();
        onInspect?.(warehouse);
      }}
    >
      <Yard
        gap={gap}
        width={SHED_W}
        depth={SHED_D}
        doorCenters={SHED_DOCK_CENTERS}
        doorWidth={DOCK_WIDTH}
        mats={mats}
        hatch={hatch}
      />
      <group ref={buildingRef}>
        <Warehouse
          name={name}
          desc={warehouse?.objectId ?? "DISTRIBUTION"}
          width={SHED_W}
          depth={SHED_D}
          dockCenters={SHED_DOCK_CENTERS}
          personnelX={SHED_FRONT_PERSONNEL_X}
          backPersonnelX={SHED_BACK_PERSONNEL_X}
          dockWidth={DOCK_WIDTH}
        />
      </group>

      {/* Hover tooltip — only for sheds mapped to a DB warehouse */}
      {hovered && warehouse && (
        <Html
          position={[0, 15, 8]}
          center
          distanceFactor={90}
          pointerEvents="none"
        >
          <div
            data-testid="warehouse-hover-tooltip"
            className="pointer-events-none flex items-baseline gap-2 whitespace-nowrap rounded-md border border-border/60 bg-surface/90 px-3 py-1.5 text-xs shadow-lg backdrop-blur-sm"
          >
            <span className="font-bold text-foreground">{name}</span>
            <span className="text-muted">
              {intl.formatMessage({
                id: "dashboard.canvas_legend_left_click",
                defaultMessage: "Left click — open detail",
              })}
            </span>
          </div>
        </Html>
      )}
    </group>
  );
}

// --- the scene --------------------------------------------------------------
const DEFAULT_WAREHOUSES: SceneWarehouse[] = [
  { id: "WH01", objectId: "WH01", name: "WAREHOUSE 01" },
  { id: "WH02", objectId: "WH02", name: "WAREHOUSE 02" },
  { id: "WH03", objectId: "WH03", name: "WAREHOUSE 03" },
];

const SITE_W = 110; // fence width (X) — 102 m of shed yards + 4 m side skirts
const COURT_Z0 = SHED_D / 2 + 5; // truck court starts at the yard front edge (35)
const COURT_DEPTH = 34;
const SITE_FRONT = COURT_Z0 + COURT_DEPTH; // 69 (front fence line)
const SITE_BACK = -40; // shallow rear yard (behind the 70 m shed yards)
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
  warehouses,
  onOpenWarehouse,
  onInspectWarehouse,
}: WarehousesSceneProps) {
  const mats = useSceneMaterials();
  const hatch = useHatchTexture();

  // One cursor owner for the whole scene. Sheds report hover/leave by key, so
  // a stale timed hover-out from shed A cannot clear the pointer while shed B
  // is hovered.
  const { gl } = useThree();
  const hoveredShedKeys = useRef<Set<string>>(new Set());
  const handleShedHover = useCallback(
    (shedKey: string, hovered: boolean) => {
      if (hovered) hoveredShedKeys.current.add(shedKey);
      else hoveredShedKeys.current.delete(shedKey);
      gl.domElement.style.cursor =
        hoveredShedKeys.current.size > 0 ? "pointer" : "";
    },
    [gl],
  );
  useEffect(
    () => () => {
      gl.domElement.style.cursor = "";
    },
    [gl],
  );

  const shown = (
    warehouses && warehouses.length > 0 ? warehouses : DEFAULT_WAREHOUSES
  ).slice(0, SHED_X.length);
  const shedCount = shown.length;

  // painted dock-approach lanes (two lines per dock, same standard layout)
  const laneLines = useMemo(() => {
    const out: Xform[] = [];
    const halfLane = DOCK_WIDTH / 2 + 0.5;
    for (let i = 0; i < shedCount; i++) {
      for (const cx of SHED_DOCK_CENTERS) {
        for (const side of [-halfLane, halfLane]) {
          out.push({
            position: [
              SHED_X[i] + cx + side,
              0.012,
              COURT_Z0 + COURT_DEPTH / 2,
            ],
            scale: [0.14, 0.02, COURT_DEPTH - 2],
          });
        }
      }
    }
    return out;
  }, [shedCount]);

  const courtMat = mats.asphalt;

  return (
    <group
      name="WarehousesScene"
      userData={{ name: "WarehousesScene" }}
      rotation={[0, Math.PI, 0]}
    >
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

      {shown.map((w, i) => (
        <Shed
          key={w.id}
          warehouse={w}
          name={w.name ?? w.objectId ?? `WAREHOUSE 0${i + 1}`}
          position={[SHED_X[i], 0, 0]}
          gap={gap}
          mats={mats}
          hatch={hatch}
          onOpen={onOpenWarehouse}
          onInspect={onInspectWarehouse}
          onHoverChange={handleShedHover}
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
