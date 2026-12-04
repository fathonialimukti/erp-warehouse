import { useRef } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Pallet, PALLET_HEIGHT } from "./Pallet";
import type { PalletTransform } from "./Pallet";
import {
  DEFAULT_PALLET_TRANSFORMS,
  getCanvasTexture,
  seededRandom,
  usePalletInteraction,
  usePalletMatrices,
} from "./pallet-load";

export type { PalletTransform };

// ─── IBC real-world dimensions (1000 L standard) ─────────────────────────────
const IBC_W = 1.16;
const IBC_D = 0.96;
const IBC_H = 1.16;

const CAGE_WIRE_R = 0.007;

const BTL_W = IBC_W - 0.045;
const BTL_D = IBC_D - 0.045;
const BTL_H = IBC_H - 0.055;

const PORT_RADIUS = 0.072;
const PORT_HEIGHT = 0.045;

const VALVE_RADIUS = 0.048;
const VALVE_LENGTH = 0.12;

const POST_W = 0.025;
const POST_D = 0.025;

const H_RAILS = 5;
const V_WIRES_SIDE = 6;
const V_WIRES_FRONT = 5;

const BASE_Y = PALLET_HEIGHT;
const CAGE_CY = BASE_Y + IBC_H / 2;
const TOP_Y = BASE_Y + IBC_H;

// ─── Geometry builders (one IBC, relative to the pallet origin) ──────────────
function box(
  width: number,
  height: number,
  depth: number,
  x: number,
  y: number,
  z: number,
): THREE.BufferGeometry {
  const geometry = new THREE.BoxGeometry(width, height, depth);
  geometry.translate(x, y, z);
  return geometry;
}

function cylinder(
  radiusTop: number,
  radiusBottom: number,
  height: number,
  segments: number,
  x: number,
  y: number,
  z: number,
  rotateX = 0,
): THREE.BufferGeometry {
  const geometry = new THREE.CylinderGeometry(
    radiusTop,
    radiusBottom,
    height,
    segments,
  );
  if (rotateX !== 0) geometry.rotateX(rotateX);
  geometry.translate(x, y, z);
  return geometry;
}

function buildCageGeometries(): {
  heavy: THREE.BufferGeometry;
  cage: THREE.BufferGeometry;
  red: THREE.BufferGeometry;
} {
  const heavy: THREE.BufferGeometry[] = [];
  const cage: THREE.BufferGeometry[] = [];
  const red: THREE.BufferGeometry[] = [];

  // Base frame rails (heavier steel under the bottle).
  heavy.push(box(IBC_W, 0.022, 0.022, 0, BASE_Y + 0.011, -IBC_D / 2 + 0.011));
  heavy.push(box(IBC_W, 0.022, 0.022, 0, BASE_Y + 0.011, IBC_D / 2 - 0.011));
  heavy.push(box(0.022, 0.022, IBC_D, -IBC_W / 2 + 0.011, BASE_Y + 0.011, 0));
  heavy.push(box(0.022, 0.022, IBC_D, IBC_W / 2 - 0.011, BASE_Y + 0.011, 0));

  // Corner posts.
  const cx = IBC_W / 2 - POST_W / 2;
  const cz = IBC_D / 2 - POST_D / 2;
  for (const x of [-cx, cx]) {
    for (const z of [-cz, cz]) {
      heavy.push(box(POST_W, IBC_H, POST_D, x, CAGE_CY, z));
    }
  }

  // Horizontal rails.
  for (let r = 0; r < H_RAILS; r++) {
    const y = BASE_Y + (r + 1) * (IBC_H / (H_RAILS + 1));
    cage.push(box(IBC_W, CAGE_WIRE_R * 2, CAGE_WIRE_R * 2, 0, y, -IBC_D / 2));
    cage.push(box(IBC_W, CAGE_WIRE_R * 2, CAGE_WIRE_R * 2, 0, y, IBC_D / 2));
    cage.push(box(CAGE_WIRE_R * 2, CAGE_WIRE_R * 2, IBC_D, -IBC_W / 2, y, 0));
    cage.push(box(CAGE_WIRE_R * 2, CAGE_WIRE_R * 2, IBC_D, IBC_W / 2, y, 0));
  }

  // Vertical wires — long faces.
  for (let v = 0; v < V_WIRES_SIDE; v++) {
    const x = -IBC_W / 2 + (v + 1) * (IBC_W / (V_WIRES_SIDE + 1));
    cage.push(
      box(CAGE_WIRE_R * 2, IBC_H, CAGE_WIRE_R * 2, x, CAGE_CY, -IBC_D / 2),
    );
    cage.push(
      box(CAGE_WIRE_R * 2, IBC_H, CAGE_WIRE_R * 2, x, CAGE_CY, IBC_D / 2),
    );
  }

  // Vertical wires — short faces.
  for (let v = 0; v < V_WIRES_FRONT; v++) {
    const z = -IBC_D / 2 + (v + 1) * (IBC_D / (V_WIRES_FRONT + 1));
    cage.push(
      box(CAGE_WIRE_R * 2, IBC_H, CAGE_WIRE_R * 2, -IBC_W / 2, CAGE_CY, z),
    );
    cage.push(
      box(CAGE_WIRE_R * 2, IBC_H, CAGE_WIRE_R * 2, IBC_W / 2, CAGE_CY, z),
    );
  }

  // Top frame.
  heavy.push(
    box(IBC_W, CAGE_WIRE_R * 2.5, CAGE_WIRE_R * 2.5, 0, TOP_Y, -IBC_D / 2),
  );
  heavy.push(
    box(IBC_W, CAGE_WIRE_R * 2.5, CAGE_WIRE_R * 2.5, 0, TOP_Y, IBC_D / 2),
  );
  heavy.push(
    box(CAGE_WIRE_R * 2.5, CAGE_WIRE_R * 2.5, IBC_D, -IBC_W / 2, TOP_Y, 0),
  );
  heavy.push(
    box(CAGE_WIRE_R * 2.5, CAGE_WIRE_R * 2.5, IBC_D, IBC_W / 2, TOP_Y, 0),
  );

  // Fill port + cap.
  heavy.push(
    cylinder(
      PORT_RADIUS,
      PORT_RADIUS * 0.9,
      PORT_HEIGHT,
      12,
      IBC_W * 0.18,
      TOP_Y + PORT_HEIGHT / 2,
      -IBC_D * 0.18,
    ),
  );
  red.push(
    cylinder(
      PORT_RADIUS * 1.15,
      PORT_RADIUS * 1.15,
      PORT_HEIGHT * 0.4,
      12,
      IBC_W * 0.18,
      TOP_Y + PORT_HEIGHT + 0.005,
      -IBC_D * 0.18,
    ),
  );

  // Bottom outlet valve, pointing forward along -Z.
  heavy.push(
    cylinder(
      VALVE_RADIUS,
      VALVE_RADIUS,
      VALVE_LENGTH,
      10,
      0,
      BASE_Y + 0.12,
      -IBC_D / 2 - VALVE_LENGTH / 2,
      Math.PI / 2,
    ),
  );
  red.push(
    box(0.12, 0.018, 0.018, 0, BASE_Y + 0.12, -IBC_D / 2 - VALVE_LENGTH * 0.6),
  );

  return {
    heavy: mergeGeometries(heavy, false) ?? new THREE.BufferGeometry(),
    cage: mergeGeometries(cage, false) ?? new THREE.BufferGeometry(),
    red: mergeGeometries(red, false) ?? new THREE.BufferGeometry(),
  };
}

const cageGeometries = buildCageGeometries();

const bottleGeo = new THREE.BoxGeometry(BTL_W, BTL_H, BTL_D);
bottleGeo.translate(0, BASE_Y + BTL_H / 2 + 0.01, 0);

// ─── HDPE bottle label texture ───────────────────────────────────────────────
const bottleTexture = getCanvasTexture("ibc", 512, 512, (ctx) => {
  const rand = seededRandom(0x1bc0);
  ctx.fillStyle = "#c8dce8";
  ctx.fillRect(0, 0, 512, 512);

  ctx.fillStyle = "rgba(255,255,255,0.18)";
  for (let i = 0; i < 8; i++) {
    ctx.fillRect(0, i * 64, 512, 30);
  }

  ctx.fillStyle = "#f0f4f8";
  ctx.fillRect(60, 80, 392, 340);

  ctx.strokeStyle = "#e65c00";
  ctx.lineWidth = 6;
  ctx.strokeRect(60, 80, 392, 340);

  ctx.fillStyle = "#e65c00";
  ctx.fillRect(60, 80, 392, 44);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 22px Arial";
  ctx.textAlign = "center";
  ctx.fillText("INTERMEDIATE BULK CONTAINER", 256, 110);

  ctx.save();
  ctx.translate(256, 195);
  ctx.rotate(Math.PI / 4);
  ctx.strokeStyle = "#cc0000";
  ctx.lineWidth = 4;
  ctx.strokeRect(-38, -38, 76, 76);
  ctx.restore();
  ctx.fillStyle = "#cc0000";
  ctx.font = "bold 36px Arial";
  ctx.textAlign = "center";
  ctx.fillText("!", 256, 207);

  ctx.fillStyle = "#1a1a2e";
  ctx.font = "bold 20px Arial";
  ctx.fillText("CHEMICAL GRADE", 256, 258);
  ctx.font = "15px monospace";
  ctx.fillStyle = "#333";
  ctx.fillText("1000 L  /  UN1263", 256, 284);
  ctx.fillText("GROSS: 1080 KG", 256, 306);
  ctx.fillText("MAX STACK: 2", 256, 328);

  ctx.fillStyle = "#111";
  for (let i = 0; i < 28; i++) {
    const width = rand() * 3 + 2;
    ctx.fillRect(110 + i * 10, 342, width, 28);
  }
  ctx.font = "11px monospace";
  ctx.fillStyle = "#222";
  ctx.fillText("4006381333931", 256, 384);

  ctx.textAlign = "left";
});

// ─── Shared materials ────────────────────────────────────────────────────────
const bottleMaterial = new THREE.MeshStandardMaterial({
  map: bottleTexture,
  color: "#b8d4e8",
  roughness: 0.15,
  metalness: 0,
  transparent: true,
  opacity: 0.78,
});

const heavyMaterial = new THREE.MeshStandardMaterial({
  color: "#4b5563",
  roughness: 0.25,
  metalness: 0.95,
});

const cageMaterial = new THREE.MeshStandardMaterial({
  color: "#6b7280",
  roughness: 0.3,
  metalness: 0.92,
});

const redMaterial = new THREE.MeshStandardMaterial({
  color: "#dc2626",
  roughness: 0.5,
  metalness: 0.3,
});

// ─── Interface ────────────────────────────────────────────────────────────────
export interface IBCProps {
  transforms?: PalletTransform[];
  onClick?: (
    palletIndex: number,
    point: THREE.Vector3,
    screenX: number,
    screenY: number,
  ) => void;
  onContextMenu?: (
    palletIndex: number,
    point: THREE.Vector3,
    screenX: number,
    screenY: number,
  ) => void;
  onHover?: (palletIndex: number | null) => void;
  /** Optional per-pallet base colors aligned to `transforms`. */
  palletColors?: (string | null)[];
}

// ─── Item: IBC totes (load only, sits on top of a <Pallet />) ─────────────────
export function IBC({
  transforms = DEFAULT_PALLET_TRANSFORMS,
  onClick,
  onContextMenu,
  onHover,
  palletColors,
}: IBCProps) {
  const totalPallets = transforms.length;

  const bottleRef = useRef<THREE.InstancedMesh>(null);
  const heavyRef = useRef<THREE.InstancedMesh>(null);
  const cageRef = useRef<THREE.InstancedMesh>(null);
  const redRef = useRef<THREE.InstancedMesh>(null);

  usePalletMatrices(
    transforms,
    [bottleRef, heavyRef, cageRef, redRef],
    ({ index, matrix }) => {
      // The merged geometries are already in pallet-local space.
      bottleRef.current?.setMatrixAt(index, matrix);
      heavyRef.current?.setMatrixAt(index, matrix);
      cageRef.current?.setMatrixAt(index, matrix);
      redRef.current?.setMatrixAt(index, matrix);
    },
  );

  const { handlers } = usePalletInteraction({
    meshes: [
      { ref: bottleRef, perPallet: 1 },
      { ref: heavyRef, perPallet: 1, tint: false },
      { ref: cageRef, perPallet: 1, tint: false },
      { ref: redRef, perPallet: 1, tint: false },
    ],
    totalPallets,
    palletColors,
    onClick,
    onContextMenu,
    onHover,
  });

  return (
    <group>
      <instancedMesh
        ref={bottleRef}
        args={[bottleGeo, undefined, totalPallets]}
        material={bottleMaterial}
        castShadow
        receiveShadow
        dispose={null}
        {...handlers(1)}
      />

      <instancedMesh
        ref={heavyRef}
        args={[cageGeometries.heavy, undefined, totalPallets]}
        material={heavyMaterial}
        castShadow
        receiveShadow
        dispose={null}
        {...handlers(1)}
      />

      <instancedMesh
        ref={cageRef}
        args={[cageGeometries.cage, undefined, totalPallets]}
        material={cageMaterial}
        castShadow
        receiveShadow
        dispose={null}
        {...handlers(1)}
      />

      <instancedMesh
        ref={redRef}
        args={[cageGeometries.red, undefined, totalPallets]}
        material={redMaterial}
        castShadow
        dispose={null}
        {...handlers(1)}
      />
    </group>
  );
}

// ─── Composed: pallet + IBC totes ─────────────────────────────────────────────
export type IBCOnPalletProps = IBCProps;

export function IBCOnPallet(props: IBCOnPalletProps) {
  const transforms = props.transforms ?? DEFAULT_PALLET_TRANSFORMS;
  return (
    <group>
      <Pallet transforms={transforms} />
      <IBC {...props} transforms={transforms} />
    </group>
  );
}
