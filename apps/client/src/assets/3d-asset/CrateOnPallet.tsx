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

// ─── Crate layout ─────────────────────────────────────────────────────────────
const CRATE_W = 0.3;
const CRATE_H = 0.42;
const CRATE_D = 0.4;
const CRATE_GAP = 0.005;
const COLS = 4;
const ROWS = 2;
const LAYERS = 3;
const CRATES_PER_PALLET = COLS * ROWS * LAYERS; // 24

// Open-top crate dimensions (5 boxes merged into one shell).
const CRATE_OUTER_W = CRATE_W - CRATE_GAP;
const CRATE_OUTER_H = CRATE_H - CRATE_GAP;
const CRATE_OUTER_D = CRATE_D - CRATE_GAP;
const CRATE_WALL = 0.012;

// ─── Bottles — top crate layer only ──────────────────────────────────────────
// 4 × 5 = 20 per crate, 8 visible crates on the top layer = 160 per pallet.
const BTL_COLS = 4;
const BTL_ROWS = 5;
const BTL_PER_CRATE = BTL_COLS * BTL_ROWS; // 20
const VISIBLE_CRATES = COLS * ROWS; // 8
const BTL_PER_PALLET = VISIBLE_CRATES * BTL_PER_CRATE; // 160
const BTL_SPACING = 0.068;
const BTL_HEIGHT = 0.32;

const NECK_R = 0.011;
const CAP_R = 0.013;
const NECK_H = 0.04;
const CAP_H = 0.01;
const NECKCAP_H = NECK_H + CAP_H;

// ─── Open-top crate shell ────────────────────────────────────────────────────
function buildOpenCrateGeometry(
  width: number,
  height: number,
  depth: number,
  wall: number,
): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const add = (
    geometry: THREE.BufferGeometry,
    x: number,
    y: number,
    z: number,
  ) => {
    geometry.translate(x, y, z);
    parts.push(geometry);
  };

  // Floor + four walls, no lid: the top layer needs to show its bottles.
  add(new THREE.BoxGeometry(width, wall, depth), 0, -height / 2 + wall / 2, 0);
  add(new THREE.BoxGeometry(wall, height, depth), -width / 2 + wall / 2, 0, 0);
  add(new THREE.BoxGeometry(wall, height, depth), width / 2 - wall / 2, 0, 0);
  add(
    new THREE.BoxGeometry(width - wall * 2, height, wall),
    0,
    0,
    -depth / 2 + wall / 2,
  );
  add(
    new THREE.BoxGeometry(width - wall * 2, height, wall),
    0,
    0,
    depth / 2 - wall / 2,
  );

  return (
    mergeGeometries(parts, false) ?? new THREE.BoxGeometry(width, height, depth)
  );
}

const crateGeo = buildOpenCrateGeometry(
  CRATE_OUTER_W,
  CRATE_OUTER_H,
  CRATE_OUTER_D,
  CRATE_WALL,
);

// ─── Bottle geometry (bottom-origin LatheGeometry) ───────────────────────────
const bottleProfile = [
  new THREE.Vector2(0.024, 0),
  new THREE.Vector2(0.03, 0.015),
  new THREE.Vector2(0.03, 0.22),
  new THREE.Vector2(0.02, 0.255),
  new THREE.Vector2(0.011, 0.295),
  new THREE.Vector2(0.011, BTL_HEIGHT),
];
const bottleGeo = new THREE.LatheGeometry(bottleProfile, 6);
const neckCapGeo = new THREE.CylinderGeometry(CAP_R, NECK_R, NECKCAP_H, 6);

// ─── Crate label texture ─────────────────────────────────────────────────────
const crateTexture = getCanvasTexture("crate", 256, 256, (ctx, size) => {
  const rand = seededRandom(0xc4a7);
  ctx.fillStyle = "#b22222";
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = "#8b1111";
  ctx.lineWidth = 3;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(0, 50 * i + 5);
    ctx.lineTo(size, 50 * i + 5);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(50 * i + 5, 0);
    ctx.lineTo(50 * i + 5, size);
    ctx.stroke();
  }

  ctx.strokeStyle = "#6a0f0f";
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, 236, 236);

  ctx.fillStyle = "#fff8f0";
  ctx.font = "bold 28px Arial";
  ctx.fillText("BEER", 85, 90);
  ctx.font = "16px monospace";
  ctx.fillStyle = "#ffe0b2";
  ctx.fillText("24 × 330ml", 62, 130);
  ctx.fillText("SKU: BR-330-R", 45, 158);

  ctx.fillStyle = "#ffffff";
  for (let i = 0; i < 18; i++) {
    const width = rand() * 5 + 2;
    ctx.fillRect(52 + i * 9, 178, width, 40);
  }
});

// ─── Shared materials ────────────────────────────────────────────────────────
const crateMaterial = new THREE.MeshStandardMaterial({
  map: crateTexture,
  roughness: 0.65,
  metalness: 0.05,
});

// Opaque glass reads the same at this scale and avoids 160 transparent sorts.
const bottleMaterial = new THREE.MeshStandardMaterial({
  color: "#2e4d2e",
  roughness: 0.12,
  metalness: 0.05,
});

const neckCapMaterial = new THREE.MeshStandardMaterial({
  color: "#aaaaaa",
  roughness: 0.3,
  metalness: 0.8,
});

// ─── Interface ────────────────────────────────────────────────────────────────
export interface CrateProps {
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

// ─── Item: crates + bottles (load only, sits on top of a <Pallet />) ─────────
export function Crate({
  transforms = DEFAULT_PALLET_TRANSFORMS,
  onClick,
  onContextMenu,
  onHover,
  palletColors,
}: CrateProps) {
  const totalPallets = transforms.length;
  const totalCrates = totalPallets * CRATES_PER_PALLET;
  const totalBottles = totalPallets * BTL_PER_PALLET;

  const crateRef = useRef<THREE.InstancedMesh>(null);
  const bottleRef = useRef<THREE.InstancedMesh>(null);
  const neckCapRef = useRef<THREE.InstancedMesh>(null);

  usePalletMatrices(
    transforms,
    [crateRef, bottleRef, neckCapRef],
    ({ index, place }) => {
      let crateCursor = 0;
      let bottleCursor = 0;
      const crateBase = index * CRATES_PER_PALLET;
      const bottleBase = index * BTL_PER_PALLET;

      const startX = -(COLS * CRATE_W) / 2 + CRATE_W / 2;
      const startZ = -(ROWS * CRATE_D) / 2 + CRATE_D / 2;

      for (let layer = 0; layer < LAYERS; layer++) {
        const isTopLayer = layer === LAYERS - 1;
        const crateY = PALLET_HEIGHT + CRATE_H / 2 + layer * CRATE_H;
        const crateBottom = PALLET_HEIGHT + layer * CRATE_H + CRATE_GAP / 2;
        const bottleBaseY = crateBottom + CRATE_WALL + 0.002;

        for (let col = 0; col < COLS; col++) {
          for (let row = 0; row < ROWS; row++) {
            const x = startX + col * CRATE_W;
            const z = startZ + row * CRATE_D;

            crateRef.current?.setMatrixAt(
              crateBase + crateCursor++,
              place(x, crateY, z).matrix,
            );

            if (!isTopLayer) continue;

            const bStartX = x - ((BTL_COLS - 1) * BTL_SPACING) / 2;
            const bStartZ = z - ((BTL_ROWS - 1) * BTL_SPACING) / 2;

            for (let bxi = 0; bxi < BTL_COLS; bxi++) {
              for (let bzi = 0; bzi < BTL_ROWS; bzi++) {
                const bx = bStartX + bxi * BTL_SPACING;
                const bz = bStartZ + bzi * BTL_SPACING;

                // LatheGeometry's origin is the bottle base, not its centre.
                bottleRef.current?.setMatrixAt(
                  bottleBase + bottleCursor,
                  place(bx, bottleBaseY, bz).matrix,
                );
                neckCapRef.current?.setMatrixAt(
                  bottleBase + bottleCursor,
                  place(bx, bottleBaseY + BTL_HEIGHT + NECKCAP_H / 2, bz)
                    .matrix,
                );
                bottleCursor++;
              }
            }
          }
        }
      }
    },
  );

  const { handlers } = usePalletInteraction({
    meshes: [
      { ref: crateRef, perPallet: CRATES_PER_PALLET },
      { ref: bottleRef, perPallet: BTL_PER_PALLET, tint: false },
      { ref: neckCapRef, perPallet: BTL_PER_PALLET, tint: false },
    ],
    totalPallets,
    palletColors,
    onClick,
    onContextMenu,
    onHover,
  });

  return (
    <group>
      {/* OPEN CRATE SHELLS — top layer shows the bottles inside */}
      <instancedMesh
        ref={crateRef}
        args={[crateGeo, undefined, totalCrates]}
        material={crateMaterial}
        castShadow
        receiveShadow
        dispose={null}
        {...handlers(CRATES_PER_PALLET)}
      />

      {/* BOTTLE BODIES — top layer only */}
      <instancedMesh
        ref={bottleRef}
        args={[bottleGeo, undefined, totalBottles]}
        material={bottleMaterial}
        castShadow
        receiveShadow
        dispose={null}
        {...handlers(BTL_PER_PALLET)}
      />

      {/* MERGED NECK + CAP */}
      <instancedMesh
        ref={neckCapRef}
        args={[neckCapGeo, undefined, totalBottles]}
        material={neckCapMaterial}
        castShadow
        dispose={null}
        {...handlers(BTL_PER_PALLET)}
      />
    </group>
  );
}

// ─── Composed: pallet + crates ────────────────────────────────────────────────
export type CrateOnPalletProps = CrateProps;

export function CrateOnPallet(props: CrateOnPalletProps) {
  const transforms = props.transforms ?? DEFAULT_PALLET_TRANSFORMS;
  return (
    <group>
      <Pallet transforms={transforms} />
      <Crate {...props} transforms={transforms} />
    </group>
  );
}
