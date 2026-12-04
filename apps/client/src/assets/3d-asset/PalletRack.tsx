import * as THREE from "three";
import type { JSX } from "react";
import { useFrame } from "@react-three/fiber";
import { Edges, useGLTF } from "@react-three/drei";
import type { GLTF } from "three-stdlib";

type GLTFResult = GLTF & {
  nodes: {
    Galvanised_Grid_Shelf_1028: THREE.Mesh;
    Galvanised_Grid_Shelf_1029: THREE.Mesh;
    Galvanised_Grid_Shelf_1030: THREE.Mesh;
    Galvanised_Grid_Shelf_1031: THREE.Mesh;
    Galvanised_Grid_Shelf_1032: THREE.Mesh;
    Galvanised_Grid_Shelf_1033: THREE.Mesh;
    Galvanised_Grid_Shelf_1034: THREE.Mesh;
    Galvanised_Grid_Shelf_1035: THREE.Mesh;
    Galvanised_Grid_Shelf_1036: THREE.Mesh;
    Galvanised_Grid_Shelf_1037: THREE.Mesh;
    Galvanised_Grid_Shelf_1038: THREE.Mesh;
    Galvanised_Grid_Shelf_1039: THREE.Mesh;
    Galvanised_Grid_Shelf_1040: THREE.Mesh;
    Galvanised_Grid_Shelf_1041: THREE.Mesh;
    Galvanised_Grid_Shelf_1042: THREE.Mesh;
    Galvanised_Grid_Shelf_1043: THREE.Mesh;
    Galvanised_Grid_Shelf_1044: THREE.Mesh;
    Galvanised_Grid_Shelf_1045: THREE.Mesh;
    Galvanised_Grid_Shelf_1046: THREE.Mesh;
    Galvanised_Grid_Shelf_1047: THREE.Mesh;
    Galvanised_Grid_Shelf_1048: THREE.Mesh;
    Galvanised_Grid_Shelf_1049: THREE.Mesh;
    Galvanised_Grid_Shelf_1050: THREE.Mesh;
    Galvanised_Grid_Shelf_1051: THREE.Mesh;
    Galvanised_Grid_Shelf_1052: THREE.Mesh;
    Galvanised_Grid_Shelf_1053: THREE.Mesh;
    Shelf_Supports009: THREE.Mesh;
    Galvanised_Grid_Shelf_1027: THREE.Mesh;
    Wire_Mesh_Shelf_1027: THREE.Mesh;
    Chipboard_Shelf009: THREE.Mesh;
    Shelf_Supports010: THREE.Mesh;
    Chipboard_Shelf010: THREE.Mesh;
    Shelf_Supports011: THREE.Mesh;
    Chipboard_Shelf011: THREE.Mesh;
    Shelf_Supports012: THREE.Mesh;
    Chipboard_Shelf012: THREE.Mesh;
    Shelf_Supports013: THREE.Mesh;
    Chipboard_Shelf013: THREE.Mesh;
    Shelf_Supports014: THREE.Mesh;
    Chipboard_Shelf014: THREE.Mesh;
    Shelf_Supports015: THREE.Mesh;
    Chipboard_Shelf015: THREE.Mesh;
    Shelf_Supports016: THREE.Mesh;
    Chipboard_Shelf016: THREE.Mesh;
    Shelf_Supports017: THREE.Mesh;
    Chipboard_Shelf017: THREE.Mesh;
    Cube015_APPLIED001: THREE.Mesh;
    Cube015_APPLIED001_1: THREE.Mesh;
    Wire_Mesh_Shelf_1028: THREE.Mesh;
    Wire_Mesh_Shelf_1029: THREE.Mesh;
    Wire_Mesh_Shelf_1030: THREE.Mesh;
    Wire_Mesh_Shelf_1031: THREE.Mesh;
    Wire_Mesh_Shelf_1032: THREE.Mesh;
    Wire_Mesh_Shelf_1033: THREE.Mesh;
    Wire_Mesh_Shelf_1034: THREE.Mesh;
    Wire_Mesh_Shelf_1035: THREE.Mesh;
    Wire_Mesh_Shelf_1036: THREE.Mesh;
    Wire_Mesh_Shelf_1037: THREE.Mesh;
    Wire_Mesh_Shelf_1038: THREE.Mesh;
    Wire_Mesh_Shelf_1039: THREE.Mesh;
    Wire_Mesh_Shelf_1040: THREE.Mesh;
    Wire_Mesh_Shelf_1041: THREE.Mesh;
    Wire_Mesh_Shelf_1042: THREE.Mesh;
    Wire_Mesh_Shelf_1043: THREE.Mesh;
    Wire_Mesh_Shelf_1044: THREE.Mesh;
    Wire_Mesh_Shelf_1045: THREE.Mesh;
    Wire_Mesh_Shelf_1046: THREE.Mesh;
    Wire_Mesh_Shelf_1047: THREE.Mesh;
    Wire_Mesh_Shelf_1048: THREE.Mesh;
    Wire_Mesh_Shelf_1049: THREE.Mesh;
    Wire_Mesh_Shelf_1050: THREE.Mesh;
    Wire_Mesh_Shelf_1051: THREE.Mesh;
    Wire_Mesh_Shelf_1052: THREE.Mesh;
    Wire_Mesh_Shelf_1053: THREE.Mesh;
  };
  materials: {
    ["Mesh Metal.001"]: THREE.MeshStandardMaterial;
    ["Orange Metal.001"]: THREE.MeshStandardMaterial;
    ["Material.006"]: THREE.MeshStandardMaterial;
    ["Blue Metal.001"]: THREE.MeshStandardMaterial;
    ["Plain Metal.001"]: THREE.MeshStandardMaterial;
  };
};

// --- placeholder marker -----------------------------------------------------
// A translucent "ghost" pallet block with bright edges that beats (pulses), so it
// reads clearly as a placeholder. Every marker shares one material; a single
// PalletPulse ticks its opacity/emissive.
const PALLET_MAT = new THREE.MeshStandardMaterial({
  color: "#4da3ff",
  emissive: "#4da3ff",
  emissiveIntensity: 0.6,
  transparent: true,
  opacity: 0.3,
  roughness: 0.3,
  metalness: 0.0,
  depthWrite: false,
});

/** Pallet base thickness (m). */
const PALLET_BASE = 0.15;
/** Max load height above the pallet (m). */
const MAX_LOAD = 1.5;
/** Total pallet placeholder height = base + max load (m). */
const PALLET_TOTAL = PALLET_BASE + MAX_LOAD;
/** Gap between adjacent placeholders in a bay (m). */
const PALLET_GAP = 0.05;

/** Translucent full-height pallet-load placeholder: 1.2 x 1.2 m footprint and
 *  `height` tall (default 1.65 m = 0.15 m pallet base + 1.5 m load). Base sits
 *  at the group's local y = 0. */
export function Pallet({
  height = PALLET_TOTAL,
  ...props
}: JSX.IntrinsicElements["group"] & { height?: number }) {
  return (
    <group {...props}>
      <mesh material={PALLET_MAT} position={[0, height / 2, 0]}>
        <boxGeometry args={[1.2, height, 1.2]} />
        <Edges color="#4da3ff" />
      </mesh>
    </group>
  );
}

/** One global beating pulse for every placeholder marker (shared material). */
export function PalletPulse() {
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    // double-beat heartbeat
    const beat = 0.5 + 0.5 * Math.abs(Math.sin(t * 3.2));
    PALLET_MAT.opacity = 0.18 + beat * 0.32;
    PALLET_MAT.emissiveIntensity = 0.3 + beat * 0.9;
  });
  return null;
}

export type PalletRackProps = JSX.IntrinsicElements["group"] & {
  /** Show a pallet placeholder on every shelf of every bay. */
  showPlaceholder?: boolean;
  /** Emit invisible `pallet_placeholder.NNN` nodes for the ERP layout pipeline. */
  rackPlaceholderNodes?: boolean;
  /**
   * Clear height between shelf levels (m). 1.9 m gives the 1.65 m pallet
   * placeholder clearance so it never touches the shelf above.
   */
  levelHeight?: number;
  /** Outer X scale applied by the tiling row; the placeholder counter-scales by
   *  its inverse so it keeps a true 1.2 m footprint. Defaults to 1. */
  unitScaleX?: number;
  /** Outer Z scale applied by the tiling row (see `unitScaleX`). Defaults to 1. */
  unitScaleZ?: number;
  /** First number used for Blender-style placeholder names
   *  (`PalletPlaceholder.001`, `.002`, ...). Defaults to 0. */
  placeholderStart?: number;
};

/** Raw (unscaled) vertical pitch between shelves in the GLB, measured. */
const RAW_LEVEL_PITCH = 1.1;
/** Raw shelf-top Y positions inside the GLB (before the Y scale). */
const RAW_SHELF_Y = [0.33, 1.429, 2.529];
/** Pallet base sits this far above the shelf centre (deck thickness). */
const SHELF_TOP_OFFSET = 0.06;
/** Raw X centres of the 3 bays inside the GLB. */
const BAY_X = [-2.7, 0, 2.7];

/** 3 bays x 3 shelf levels x 2 pallets = 18 per GLB unit. */
export const PLACEHOLDERS_PER_UNIT = BAY_X.length * RAW_SHELF_Y.length * 2;

interface RackSlot {
  key: string;
  index: number;
  position: [number, number, number];
}

/**
 * Slot layout shared by the visible ghosts and the invisible ERP nodes. Two
 * pallets per bay on each shelf level; `unitScaleX` counter-scales the 5 cm
 * gap so the pair keeps its true footprint inside a tiled row.
 */
function rackSlots(placeholderStart: number, unitScaleX: number): RackSlot[] {
  const invX = 1 / unitScaleX;
  const halfGap = (0.6 + PALLET_GAP / 2) * invX;
  return BAY_X.flatMap((bx, bay) =>
    RAW_SHELF_Y.flatMap((sy, level) =>
      [-halfGap, halfGap].map((off, slot) => ({
        key: `${bx}-${sy}-${off}`,
        index:
          placeholderStart + (bay * RAW_SHELF_Y.length + level) * 2 + slot + 1,
        position: [bx + off, sy + SHELF_TOP_OFFSET, 0] as [
          number,
          number,
          number,
        ],
      })),
    ),
  );
}

/**
 * Ghost pallet markers for one rack unit. Kept separate from the rack body so
 * tiled warehouse rows can instance the rack body while still showing
 * per-unit placeholder numbers.
 */
export function RackPlaceholders({
  levelHeight = 1.9,
  unitScaleX = 1,
  unitScaleZ = 1,
  placeholderStart = 0,
  pulse = true,
}: {
  levelHeight?: number;
  unitScaleX?: number;
  unitScaleZ?: number;
  placeholderStart?: number;
  /** Render the shared pulse driver; only one is needed per scene. */
  pulse?: boolean;
}) {
  const scaleY = levelHeight / RAW_LEVEL_PITCH;
  // Inverse of the outer tiling scale, so a 1.2 m box stays 1.2 m in world space.
  const invX = 1 / unitScaleX;
  const invZ = 1 / unitScaleZ;
  const slots = rackSlots(placeholderStart, unitScaleX);

  return (
    <>
      {pulse && <PalletPulse />}
      {/* Two full-height ghost pallets per bay (1.2 x 1.2 m, up to the level
          height), on each shelf level. Each pallet counter-scales by the inverse
          of the rack's tiling scale so it keeps true metres. Names follow
          Blender's duplicate convention: PalletPlaceholder.001, .002, ...
          continued across tiled units by `placeholderStart`. */}
      {slots.map((slot) => {
        const name = `PalletPlaceholder.${String(slot.index).padStart(3, "0")}`;
        return (
          <Pallet
            key={slot.key}
            name={name}
            userData={{ name }}
            height={PALLET_TOTAL}
            position={slot.position}
            scale={[invX, 1 / scaleY, invZ]}
          />
        );
      })}
    </>
  );
}

/**
 * Invisible slot nodes for the ERP storage-location pipeline. Names use the
 * lowercase `pallet_placeholder.NNN` form the ERP collector matches.
 */
export function RackPlaceholderNodes({
  unitScaleX = 1,
  placeholderStart = 0,
}: {
  unitScaleX?: number;
  placeholderStart?: number;
}) {
  return (
    <>
      {rackSlots(placeholderStart, unitScaleX).map((slot) => (
        <group
          key={slot.key}
          name={`pallet_placeholder.${String(slot.index).padStart(3, "0")}`}
          position={slot.position}
        />
      ))}
    </>
  );
}

export function PalletRack({
  showPlaceholder,
  rackPlaceholderNodes = false,
  levelHeight = 1.9,
  unitScaleX = 1,
  unitScaleZ = 1,
  placeholderStart = 0,
  ...props
}: PalletRackProps) {
  const { nodes, materials } = useGLTF(
    "/ref-palletrack.glb",
  ) as unknown as GLTFResult;
  // Scale the GLB vertically so the shelf pitch equals the requested levelHeight,
  // and counter-scale the pallets so they keep their true 0.15 m height.
  const scaleY = levelHeight / RAW_LEVEL_PITCH;
  return (
    <group {...props} dispose={null}>
      <group scale={[1, scaleY, 1]}>
        <mesh
          geometry={nodes.Galvanised_Grid_Shelf_1028.geometry}
          material={materials["Mesh Metal.001"]}
          position={[0, 0.33, 0]}
          scale={[0.4, 0.019, 0.54]}
          userData={{ name: "Galvanised_Grid_Shelf_1028" }}
        />
        <mesh
          geometry={nodes.Galvanised_Grid_Shelf_1029.geometry}
          material={materials["Mesh Metal.001"]}
          position={[0.828, 0.33, 0]}
          scale={[0.4, 0.019, 0.54]}
          userData={{ name: "Galvanised_Grid_Shelf_1029" }}
        />
        <mesh
          geometry={nodes.Galvanised_Grid_Shelf_1030.geometry}
          material={materials["Mesh Metal.001"]}
          position={[-0.825, 1.429, 0]}
          scale={[0.4, 0.019, 0.54]}
          userData={{ name: "Galvanised_Grid_Shelf_1030" }}
        />
        <mesh
          geometry={nodes.Galvanised_Grid_Shelf_1031.geometry}
          material={materials["Mesh Metal.001"]}
          position={[0, 1.429, 0]}
          scale={[0.4, 0.019, 0.54]}
          userData={{ name: "Galvanised_Grid_Shelf_1031" }}
        />
        <mesh
          geometry={nodes.Galvanised_Grid_Shelf_1032.geometry}
          material={materials["Mesh Metal.001"]}
          position={[0.828, 1.429, 0]}
          scale={[0.4, 0.019, 0.54]}
          userData={{ name: "Galvanised_Grid_Shelf_1032" }}
        />
        <mesh
          geometry={nodes.Galvanised_Grid_Shelf_1033.geometry}
          material={materials["Mesh Metal.001"]}
          position={[-0.825, 2.529, 0]}
          scale={[0.4, 0.019, 0.54]}
          userData={{ name: "Galvanised_Grid_Shelf_1033" }}
        />
        <mesh
          geometry={nodes.Galvanised_Grid_Shelf_1034.geometry}
          material={materials["Mesh Metal.001"]}
          position={[0, 2.529, 0]}
          scale={[0.4, 0.019, 0.54]}
          userData={{ name: "Galvanised_Grid_Shelf_1034" }}
        />
        <mesh
          geometry={nodes.Galvanised_Grid_Shelf_1035.geometry}
          material={materials["Mesh Metal.001"]}
          position={[0.828, 2.529, 0]}
          scale={[0.4, 0.019, 0.54]}
          userData={{ name: "Galvanised_Grid_Shelf_1035" }}
        />
        <mesh
          geometry={nodes.Galvanised_Grid_Shelf_1036.geometry}
          material={materials["Mesh Metal.001"]}
          position={[1.874, 0.33, 0]}
          scale={[0.4, 0.019, 0.54]}
          userData={{ name: "Galvanised_Grid_Shelf_1036" }}
        />
        <mesh
          geometry={nodes.Galvanised_Grid_Shelf_1037.geometry}
          material={materials["Mesh Metal.001"]}
          position={[2.699, 0.33, 0]}
          scale={[0.4, 0.019, 0.54]}
          userData={{ name: "Galvanised_Grid_Shelf_1037" }}
        />
        <mesh
          geometry={nodes.Galvanised_Grid_Shelf_1038.geometry}
          material={materials["Mesh Metal.001"]}
          position={[3.527, 0.33, 0]}
          scale={[0.4, 0.019, 0.54]}
          userData={{ name: "Galvanised_Grid_Shelf_1038" }}
        />
        <mesh
          geometry={nodes.Galvanised_Grid_Shelf_1039.geometry}
          material={materials["Mesh Metal.001"]}
          position={[1.874, 1.429, 0]}
          scale={[0.4, 0.019, 0.54]}
          userData={{ name: "Galvanised_Grid_Shelf_1039" }}
        />
        <mesh
          geometry={nodes.Galvanised_Grid_Shelf_1040.geometry}
          material={materials["Mesh Metal.001"]}
          position={[2.699, 1.429, 0]}
          scale={[0.4, 0.019, 0.54]}
          userData={{ name: "Galvanised_Grid_Shelf_1040" }}
        />
        <mesh
          geometry={nodes.Galvanised_Grid_Shelf_1041.geometry}
          material={materials["Mesh Metal.001"]}
          position={[3.527, 1.429, 0]}
          scale={[0.4, 0.019, 0.54]}
          userData={{ name: "Galvanised_Grid_Shelf_1041" }}
        />
        <mesh
          geometry={nodes.Galvanised_Grid_Shelf_1042.geometry}
          material={materials["Mesh Metal.001"]}
          position={[1.874, 2.529, 0]}
          scale={[0.4, 0.019, 0.54]}
          userData={{ name: "Galvanised_Grid_Shelf_1042" }}
        />
        <mesh
          geometry={nodes.Galvanised_Grid_Shelf_1043.geometry}
          material={materials["Mesh Metal.001"]}
          position={[2.699, 2.529, 0]}
          scale={[0.4, 0.019, 0.54]}
          userData={{ name: "Galvanised_Grid_Shelf_1043" }}
        />
        <mesh
          geometry={nodes.Galvanised_Grid_Shelf_1044.geometry}
          material={materials["Mesh Metal.001"]}
          position={[3.527, 2.529, 0]}
          scale={[0.4, 0.019, 0.54]}
          userData={{ name: "Galvanised_Grid_Shelf_1044" }}
        />
        <mesh
          geometry={nodes.Galvanised_Grid_Shelf_1045.geometry}
          material={materials["Mesh Metal.001"]}
          position={[-3.532, 0.33, 0]}
          scale={[0.4, 0.019, 0.54]}
          userData={{ name: "Galvanised_Grid_Shelf_1045" }}
        />
        <mesh
          geometry={nodes.Galvanised_Grid_Shelf_1046.geometry}
          material={materials["Mesh Metal.001"]}
          position={[-2.707, 0.33, 0]}
          scale={[0.4, 0.019, 0.54]}
          userData={{ name: "Galvanised_Grid_Shelf_1046" }}
        />
        <mesh
          geometry={nodes.Galvanised_Grid_Shelf_1047.geometry}
          material={materials["Mesh Metal.001"]}
          position={[-1.879, 0.33, 0]}
          scale={[0.4, 0.019, 0.54]}
          userData={{ name: "Galvanised_Grid_Shelf_1047" }}
        />
        <mesh
          geometry={nodes.Galvanised_Grid_Shelf_1048.geometry}
          material={materials["Mesh Metal.001"]}
          position={[-3.532, 1.429, 0]}
          scale={[0.4, 0.019, 0.54]}
          userData={{ name: "Galvanised_Grid_Shelf_1048" }}
        />
        <mesh
          geometry={nodes.Galvanised_Grid_Shelf_1049.geometry}
          material={materials["Mesh Metal.001"]}
          position={[-2.707, 1.429, 0]}
          scale={[0.4, 0.019, 0.54]}
          userData={{ name: "Galvanised_Grid_Shelf_1049" }}
        />
        <mesh
          geometry={nodes.Galvanised_Grid_Shelf_1050.geometry}
          material={materials["Mesh Metal.001"]}
          position={[-1.879, 1.429, 0]}
          scale={[0.4, 0.019, 0.54]}
          userData={{ name: "Galvanised_Grid_Shelf_1050" }}
        />
        <mesh
          geometry={nodes.Galvanised_Grid_Shelf_1051.geometry}
          material={materials["Mesh Metal.001"]}
          position={[-3.532, 2.529, 0]}
          scale={[0.4, 0.019, 0.54]}
          userData={{ name: "Galvanised_Grid_Shelf_1051" }}
        />
        <mesh
          geometry={nodes.Galvanised_Grid_Shelf_1052.geometry}
          material={materials["Mesh Metal.001"]}
          position={[-2.707, 2.529, 0]}
          scale={[0.4, 0.019, 0.54]}
          userData={{ name: "Galvanised_Grid_Shelf_1052" }}
        />
        <mesh
          geometry={nodes.Galvanised_Grid_Shelf_1053.geometry}
          material={materials["Mesh Metal.001"]}
          position={[-1.879, 2.529, 0]}
          scale={[0.4, 0.019, 0.54]}
          userData={{ name: "Galvanised_Grid_Shelf_1053" }}
        />
        <mesh
          geometry={nodes.Shelf_Supports009.geometry}
          material={materials["Orange Metal.001"]}
          position={[0, 0.305, 0.002]}
          rotation={[0, 1.571, 0]}
          scale={[1, 1, 2.419]}
          userData={{ name: "Shelf_Supports009" }}
        >
          <mesh
            geometry={nodes.Galvanised_Grid_Shelf_1027.geometry}
            material={materials["Mesh Metal.001"]}
            position={[0.002, 0.026, -0.341]}
            rotation={[0, -1.571, 0]}
            scale={[0.165, 0.019, 0.54]}
            userData={{ name: "Galvanised_Grid_Shelf_1027" }}
          />
          <mesh
            geometry={nodes.Wire_Mesh_Shelf_1027.geometry}
            material={materials["Mesh Metal.001"]}
            position={[0.002, 0.041, -0.341]}
            rotation={[0, -1.571, 0]}
            scale={[0.413, 1, 1]}
            userData={{ name: "Wire_Mesh_Shelf_1027" }}
          />
          <mesh
            geometry={nodes.Chipboard_Shelf009.geometry}
            material={materials["Material.006"]}
            position={[0.002, 0.07, 0]}
            rotation={[0, -1.571, 0]}
            scale={[0.517, 0.019, 0.54]}
            userData={{ name: "Chipboard_Shelf009" }}
          />
        </mesh>
        <mesh
          geometry={nodes.Shelf_Supports010.geometry}
          material={materials["Orange Metal.001"]}
          position={[0, 1.403, 0.002]}
          rotation={[0, 1.571, 0]}
          scale={[1, 1, 2.419]}
          userData={{ name: "Shelf_Supports010" }}
        >
          <mesh
            geometry={nodes.Chipboard_Shelf010.geometry}
            material={materials["Material.006"]}
            position={[0.002, 0.07, 0]}
            rotation={[0, -1.571, 0]}
            scale={[0.517, 0.019, 0.54]}
            userData={{ name: "Chipboard_Shelf010" }}
          />
        </mesh>
        <mesh
          geometry={nodes.Shelf_Supports011.geometry}
          material={materials["Orange Metal.001"]}
          position={[0, 2.503, 0.002]}
          rotation={[0, 1.571, 0]}
          scale={[1, 1, 2.419]}
          userData={{ name: "Shelf_Supports011" }}
        >
          <mesh
            geometry={nodes.Chipboard_Shelf011.geometry}
            material={materials["Material.006"]}
            position={[0.002, 0.07, 0]}
            rotation={[0, -1.571, 0]}
            scale={[0.517, 0.019, 0.54]}
            userData={{ name: "Chipboard_Shelf011" }}
          />
        </mesh>
        <mesh
          geometry={nodes.Shelf_Supports012.geometry}
          material={materials["Orange Metal.001"]}
          position={[2.699, 0.305, 0.002]}
          rotation={[0, 1.571, 0]}
          scale={[1, 1, 2.419]}
          userData={{ name: "Shelf_Supports012" }}
        >
          <mesh
            geometry={nodes.Chipboard_Shelf012.geometry}
            material={materials["Material.006"]}
            position={[0.002, 0.07, 0]}
            rotation={[0, -1.571, 0]}
            scale={[0.517, 0.019, 0.54]}
            userData={{ name: "Chipboard_Shelf012" }}
          />
        </mesh>
        <mesh
          geometry={nodes.Shelf_Supports013.geometry}
          material={materials["Orange Metal.001"]}
          position={[2.699, 1.403, 0.002]}
          rotation={[0, 1.571, 0]}
          scale={[1, 1, 2.419]}
          userData={{ name: "Shelf_Supports013" }}
        >
          <mesh
            geometry={nodes.Chipboard_Shelf013.geometry}
            material={materials["Material.006"]}
            position={[0.002, 0.07, 0]}
            rotation={[0, -1.571, 0]}
            scale={[0.517, 0.019, 0.54]}
            userData={{ name: "Chipboard_Shelf013" }}
          />
        </mesh>
        <mesh
          geometry={nodes.Shelf_Supports014.geometry}
          material={materials["Orange Metal.001"]}
          position={[2.699, 2.503, 0.002]}
          rotation={[0, 1.571, 0]}
          scale={[1, 1, 2.419]}
          userData={{ name: "Shelf_Supports014" }}
        >
          <mesh
            geometry={nodes.Chipboard_Shelf014.geometry}
            material={materials["Material.006"]}
            position={[0.002, 0.07, 0]}
            rotation={[0, -1.571, 0]}
            scale={[0.517, 0.019, 0.54]}
            userData={{ name: "Chipboard_Shelf014" }}
          />
        </mesh>
        <mesh
          geometry={nodes.Shelf_Supports015.geometry}
          material={materials["Orange Metal.001"]}
          position={[-2.707, 0.305, 0.002]}
          rotation={[0, 1.571, 0]}
          scale={[1, 1, 2.419]}
          userData={{ name: "Shelf_Supports015" }}
        >
          <mesh
            geometry={nodes.Chipboard_Shelf015.geometry}
            material={materials["Material.006"]}
            position={[0.002, 0.07, 0]}
            rotation={[0, -1.571, 0]}
            scale={[0.517, 0.019, 0.54]}
            userData={{ name: "Chipboard_Shelf015" }}
          />
        </mesh>
        <mesh
          geometry={nodes.Shelf_Supports016.geometry}
          material={materials["Orange Metal.001"]}
          position={[-2.707, 1.403, 0.002]}
          rotation={[0, 1.571, 0]}
          scale={[1, 1, 2.419]}
          userData={{ name: "Shelf_Supports016" }}
        >
          <mesh
            geometry={nodes.Chipboard_Shelf016.geometry}
            material={materials["Material.006"]}
            position={[0.002, 0.07, 0]}
            rotation={[0, -1.571, 0]}
            scale={[0.517, 0.019, 0.54]}
            userData={{ name: "Chipboard_Shelf016" }}
          />
        </mesh>
        <mesh
          geometry={nodes.Shelf_Supports017.geometry}
          material={materials["Orange Metal.001"]}
          position={[-2.707, 2.503, 0.002]}
          rotation={[0, 1.571, 0]}
          scale={[1, 1, 2.419]}
          userData={{ name: "Shelf_Supports017" }}
        >
          <mesh
            geometry={nodes.Chipboard_Shelf017.geometry}
            material={materials["Material.006"]}
            position={[0.002, 0.07, 0]}
            rotation={[0, -1.571, 0]}
            scale={[0.517, 0.019, 0.54]}
            userData={{ name: "Chipboard_Shelf017" }}
          />
        </mesh>
        <group position={[0, 1.515, 0]}>
          <mesh
            geometry={nodes.Cube015_APPLIED001.geometry}
            material={materials["Blue Metal.001"]}
            userData={{ name: "Cube015_APPLIED001" }}
          />
          <mesh
            geometry={nodes.Cube015_APPLIED001_1.geometry}
            material={materials["Plain Metal.001"]}
            userData={{ name: "Cube015_APPLIED001_1" }}
          />
        </group>
        <group position={[2.699, 1.515, 0]}>
          <mesh
            geometry={nodes.Cube015_APPLIED001.geometry}
            material={materials["Blue Metal.001"]}
            userData={{ name: "Cube015_APPLIED001" }}
          />
          <mesh
            geometry={nodes.Cube015_APPLIED001_1.geometry}
            material={materials["Plain Metal.001"]}
            userData={{ name: "Cube015_APPLIED001_1" }}
          />
        </group>
        <group position={[-2.707, 1.515, 0]}>
          <mesh
            geometry={nodes.Cube015_APPLIED001.geometry}
            material={materials["Blue Metal.001"]}
            userData={{ name: "Cube015_APPLIED001" }}
          />
          <mesh
            geometry={nodes.Cube015_APPLIED001_1.geometry}
            material={materials["Plain Metal.001"]}
            userData={{ name: "Cube015_APPLIED001_1" }}
          />
        </group>
        <mesh
          geometry={nodes.Wire_Mesh_Shelf_1028.geometry}
          material={materials["Mesh Metal.001"]}
          position={[0, 0.346, 0]}
          userData={{ name: "Wire_Mesh_Shelf_1028" }}
        />
        <mesh
          geometry={nodes.Wire_Mesh_Shelf_1029.geometry}
          material={materials["Mesh Metal.001"]}
          position={[0.828, 0.346, 0]}
          userData={{ name: "Wire_Mesh_Shelf_1029" }}
        />
        <mesh
          geometry={nodes.Wire_Mesh_Shelf_1030.geometry}
          material={materials["Mesh Metal.001"]}
          position={[-0.825, 1.444, 0]}
          userData={{ name: "Wire_Mesh_Shelf_1030" }}
        />
        <mesh
          geometry={nodes.Wire_Mesh_Shelf_1031.geometry}
          material={materials["Mesh Metal.001"]}
          position={[0, 1.444, 0]}
          userData={{ name: "Wire_Mesh_Shelf_1031" }}
        />
        <mesh
          geometry={nodes.Wire_Mesh_Shelf_1032.geometry}
          material={materials["Mesh Metal.001"]}
          position={[0.828, 1.444, 0]}
          userData={{ name: "Wire_Mesh_Shelf_1032" }}
        />
        <mesh
          geometry={nodes.Wire_Mesh_Shelf_1033.geometry}
          material={materials["Mesh Metal.001"]}
          position={[-0.825, 2.544, 0]}
          userData={{ name: "Wire_Mesh_Shelf_1033" }}
        />
        <mesh
          geometry={nodes.Wire_Mesh_Shelf_1034.geometry}
          material={materials["Mesh Metal.001"]}
          position={[0, 2.544, 0]}
          userData={{ name: "Wire_Mesh_Shelf_1034" }}
        />
        <mesh
          geometry={nodes.Wire_Mesh_Shelf_1035.geometry}
          material={materials["Mesh Metal.001"]}
          position={[0.828, 2.544, 0]}
          userData={{ name: "Wire_Mesh_Shelf_1035" }}
        />
        <mesh
          geometry={nodes.Wire_Mesh_Shelf_1036.geometry}
          material={materials["Mesh Metal.001"]}
          position={[1.874, 0.346, 0]}
          userData={{ name: "Wire_Mesh_Shelf_1036" }}
        />
        <mesh
          geometry={nodes.Wire_Mesh_Shelf_1037.geometry}
          material={materials["Mesh Metal.001"]}
          position={[2.699, 0.346, 0]}
          userData={{ name: "Wire_Mesh_Shelf_1037" }}
        />
        <mesh
          geometry={nodes.Wire_Mesh_Shelf_1038.geometry}
          material={materials["Mesh Metal.001"]}
          position={[3.527, 0.346, 0]}
          userData={{ name: "Wire_Mesh_Shelf_1038" }}
        />
        <mesh
          geometry={nodes.Wire_Mesh_Shelf_1039.geometry}
          material={materials["Mesh Metal.001"]}
          position={[1.874, 1.444, 0]}
          userData={{ name: "Wire_Mesh_Shelf_1039" }}
        />
        <mesh
          geometry={nodes.Wire_Mesh_Shelf_1040.geometry}
          material={materials["Mesh Metal.001"]}
          position={[2.699, 1.444, 0]}
          userData={{ name: "Wire_Mesh_Shelf_1040" }}
        />
        <mesh
          geometry={nodes.Wire_Mesh_Shelf_1041.geometry}
          material={materials["Mesh Metal.001"]}
          position={[3.527, 1.444, 0]}
          userData={{ name: "Wire_Mesh_Shelf_1041" }}
        />
        <mesh
          geometry={nodes.Wire_Mesh_Shelf_1042.geometry}
          material={materials["Mesh Metal.001"]}
          position={[1.874, 2.544, 0]}
          userData={{ name: "Wire_Mesh_Shelf_1042" }}
        />
        <mesh
          geometry={nodes.Wire_Mesh_Shelf_1043.geometry}
          material={materials["Mesh Metal.001"]}
          position={[2.699, 2.544, 0]}
          userData={{ name: "Wire_Mesh_Shelf_1043" }}
        />
        <mesh
          geometry={nodes.Wire_Mesh_Shelf_1044.geometry}
          material={materials["Mesh Metal.001"]}
          position={[3.527, 2.544, 0]}
          userData={{ name: "Wire_Mesh_Shelf_1044" }}
        />
        <mesh
          geometry={nodes.Wire_Mesh_Shelf_1045.geometry}
          material={materials["Mesh Metal.001"]}
          position={[-3.532, 0.346, 0]}
          userData={{ name: "Wire_Mesh_Shelf_1045" }}
        />
        <mesh
          geometry={nodes.Wire_Mesh_Shelf_1046.geometry}
          material={materials["Mesh Metal.001"]}
          position={[-2.707, 0.346, 0]}
          userData={{ name: "Wire_Mesh_Shelf_1046" }}
        />
        <mesh
          geometry={nodes.Wire_Mesh_Shelf_1047.geometry}
          material={materials["Mesh Metal.001"]}
          position={[-1.879, 0.346, 0]}
          userData={{ name: "Wire_Mesh_Shelf_1047" }}
        />
        <mesh
          geometry={nodes.Wire_Mesh_Shelf_1048.geometry}
          material={materials["Mesh Metal.001"]}
          position={[-3.532, 1.444, 0]}
          userData={{ name: "Wire_Mesh_Shelf_1048" }}
        />
        <mesh
          geometry={nodes.Wire_Mesh_Shelf_1049.geometry}
          material={materials["Mesh Metal.001"]}
          position={[-2.707, 1.444, 0]}
          userData={{ name: "Wire_Mesh_Shelf_1049" }}
        />
        <mesh
          geometry={nodes.Wire_Mesh_Shelf_1050.geometry}
          material={materials["Mesh Metal.001"]}
          position={[-1.879, 1.444, 0]}
          userData={{ name: "Wire_Mesh_Shelf_1050" }}
        />
        <mesh
          geometry={nodes.Wire_Mesh_Shelf_1051.geometry}
          material={materials["Mesh Metal.001"]}
          position={[-3.532, 2.544, 0]}
          userData={{ name: "Wire_Mesh_Shelf_1051" }}
        />
        <mesh
          geometry={nodes.Wire_Mesh_Shelf_1052.geometry}
          material={materials["Mesh Metal.001"]}
          position={[-2.707, 2.544, 0]}
          userData={{ name: "Wire_Mesh_Shelf_1052" }}
        />
        <mesh
          geometry={nodes.Wire_Mesh_Shelf_1053.geometry}
          material={materials["Mesh Metal.001"]}
          position={[-1.879, 2.544, 0]}
          userData={{ name: "Wire_Mesh_Shelf_1053" }}
        />
        {showPlaceholder && (
          <group name="PalletPlaceholders">
            <RackPlaceholders
              levelHeight={levelHeight}
              unitScaleX={unitScaleX}
              unitScaleZ={unitScaleZ}
              placeholderStart={placeholderStart}
            />
          </group>
        )}

        {rackPlaceholderNodes && (
          <group name="PalletPlaceholderNodes">
            <RackPlaceholderNodes
              unitScaleX={unitScaleX}
              placeholderStart={placeholderStart}
            />
          </group>
        )}
      </group>
    </group>
  );
}

useGLTF.preload("/ref-palletrack.glb");

export default PalletRack;
