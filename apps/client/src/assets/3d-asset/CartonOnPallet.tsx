import { useRef } from "react";
import * as THREE from "three";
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

// ─── Carton layout — 4 wide × 3 deep × 4 high ────────────────────────────────
// Each carton: 0.3 w × 0.35 h × 0.4 d (fits 4×3 = 12 per layer on 1.2 m pallet)
const CTN_W = 0.3;
const CTN_H = 0.35;
const CTN_D = 0.4;
const CTN_GAP = 0.004;
const CTN_COLS = 4; // X — 4 × 0.3 = 1.2 m
const CTN_ROWS = 3; // Z — 3 × 0.4 = 1.2 m
const CTN_LYRS = 4; // Y — 4 × 0.35 = 1.4 m above pallet top
const CARTONS_PER_PALLET = CTN_COLS * CTN_ROWS * CTN_LYRS; // 48

// ─── Shared geometry / texture / material ────────────────────────────────────
const cartonGeo = new THREE.BoxGeometry(
  CTN_W - CTN_GAP,
  CTN_H - CTN_GAP,
  CTN_D - CTN_GAP,
);

const TAPE_W = 0.06;
const TAPE_H = 0.002;
const TAPE_LIFT = 0.0025;
const tapeGeo = new THREE.BoxGeometry(TAPE_W, TAPE_H, CTN_D - 0.02);

const cartonTexture = getCanvasTexture("carton", 256, 256, (ctx, size) => {
  const rand = seededRandom(0xca47);
  ctx.fillStyle = "#d2b48c";
  ctx.fillRect(0, 0, size, size);

  // Corrugation.
  ctx.strokeStyle = "#b8956a";
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 32; i++) {
    ctx.beginPath();
    ctx.moveTo(0, i * 8 + 2);
    ctx.lineTo(size, i * 8 + 2);
    ctx.stroke();
  }

  ctx.strokeStyle = "#5d4037";
  ctx.lineWidth = 5;
  ctx.strokeRect(12, 12, 232, 232);

  ctx.strokeStyle = "#795548";
  ctx.lineWidth = 2;
  ctx.strokeRect(20, 20, 216, 216);

  ctx.fillStyle = "#3e2723";
  ctx.font = "bold 26px Arial";
  ctx.fillText("FRAGILE", 58, 78);

  ctx.font = "15px monospace";
  ctx.fillStyle = "#4e342e";
  ctx.fillText("SKU: 8842-ASSET", 38, 120);
  ctx.fillText("QTY: 24 PCS", 55, 148);
  ctx.fillText("NET: 12.5 KG", 52, 174);

  ctx.fillStyle = "#3e2723";
  ctx.font = "bold 30px Arial";
  ctx.fillText("↑ THIS SIDE UP ↑", 18, 218);

  ctx.fillStyle = "#1a1a1a";
  for (let i = 0; i < 20; i++) {
    const width = rand() * 4 + 2;
    ctx.fillRect(48 + i * 8, 228, width, 22);
  }
});

const cartonMaterial = new THREE.MeshStandardMaterial({
  map: cartonTexture,
  roughness: 0.85,
  metalness: 0,
});

// Opaque tape: one less transparent pass and no sorting against the carton top.
const tapeMaterial = new THREE.MeshStandardMaterial({
  color: "#e8dfc8",
  roughness: 0.4,
  metalness: 0.02,
});

// ─── Interface ────────────────────────────────────────────────────────────────
export interface CartonProps {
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

// ─── Item: cartons (load only, sits on top of a <Pallet />) ──────────────────
export function Carton({
  transforms = DEFAULT_PALLET_TRANSFORMS,
  onClick,
  onContextMenu,
  onHover,
  palletColors,
}: CartonProps) {
  const totalPallets = transforms.length;
  const totalCartons = totalPallets * CARTONS_PER_PALLET;
  const cartonRef = useRef<THREE.InstancedMesh>(null);
  const tapeRef = useRef<THREE.InstancedMesh>(null);

  usePalletMatrices(transforms, [cartonRef, tapeRef], ({ index, place }) => {
    let cursor = 0;
    const base = index * CARTONS_PER_PALLET;
    // Centre the 4×3 footprint exactly on the 1.2×1.2 pallet.
    const startX = -(CTN_COLS * CTN_W) / 2 + CTN_W / 2;
    const startZ = -(CTN_ROWS * CTN_D) / 2 + CTN_D / 2;

    for (let layer = 0; layer < CTN_LYRS; layer++) {
      const y = PALLET_HEIGHT + CTN_H / 2 + layer * CTN_H;

      for (let col = 0; col < CTN_COLS; col++) {
        for (let row = 0; row < CTN_ROWS; row++) {
          const x = startX + col * CTN_W;
          const z = startZ + row * CTN_D;

          cartonRef.current?.setMatrixAt(base + cursor, place(x, y, z).matrix);
          tapeRef.current?.setMatrixAt(
            base + cursor,
            place(x, y + CTN_H / 2 + TAPE_LIFT, z).matrix,
          );
          cursor++;
        }
      }
    }
  });

  const { handlers } = usePalletInteraction({
    meshes: [
      { ref: cartonRef, perPallet: CARTONS_PER_PALLET },
      { ref: tapeRef, perPallet: CARTONS_PER_PALLET, tint: false },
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
        ref={cartonRef}
        args={[cartonGeo, undefined, totalCartons]}
        material={cartonMaterial}
        castShadow
        receiveShadow
        dispose={null}
        {...handlers(CARTONS_PER_PALLET)}
      />

      <instancedMesh
        ref={tapeRef}
        args={[tapeGeo, undefined, totalCartons]}
        material={tapeMaterial}
        dispose={null}
        {...handlers(CARTONS_PER_PALLET)}
      />
    </group>
  );
}

// ─── Composed: pallet + cartons ───────────────────────────────────────────────
export type CartonOnPalletProps = CartonProps;

export function CartonOnPallet(props: CartonOnPalletProps) {
  const transforms = props.transforms ?? DEFAULT_PALLET_TRANSFORMS;
  return (
    <group>
      <Pallet transforms={transforms} />
      <Carton {...props} transforms={transforms} />
    </group>
  );
}
