import { useRef } from "react";
import * as THREE from "three";
import { Pallet, PALLET_HEIGHT } from "./Pallet";
import type { PalletTransform } from "./Pallet";
import {
  getCanvasTexture,
  seededRandom,
  usePalletInteraction,
  usePalletMatrices,
  useResolvedTransforms,
} from "./pallet-load";

export type { PalletTransform };

// ─── Cinder block layout — 3 × 6 × 5 on a 1.2 m pallet ──────────────────────
const BLOCK_W = 0.38;
const BLOCK_H = 0.19;
const BLOCK_D = 0.19;
const COLS = 3;
const ROWS = 6;
const LAYERS = 5;
const SPACING_X = 0.4;
const SPACING_Z = 0.2;
const LAYER_PITCH = 0.2;
/** Running-bond offset, small enough to stay inside the 1.2 m footprint. */
const BOND_OFFSET = 0.01;
const BLOCKS_PER_PALLET = COLS * ROWS * LAYERS; // 90

// ─── Shared geometry / texture / material ────────────────────────────────────
const blockGeo = new THREE.BoxGeometry(BLOCK_W, BLOCK_H, BLOCK_D);

const concreteTexture = getCanvasTexture(
  "brick-concrete",
  256,
  256,
  (ctx, size) => {
    const rand = seededRandom(0xb21c);
    ctx.fillStyle = "#888888";
    ctx.fillRect(0, 0, size, size);

    // Salt-and-pepper grit.
    for (let i = 0; i < 5000; i++) {
      const tone = Math.floor(rand() * 50 + 100);
      ctx.fillStyle = `rgb(${tone},${tone},${tone})`;
      ctx.fillRect(rand() * size, rand() * size, 1, 1);
    }
  },
);

const blockMaterial = new THREE.MeshStandardMaterial({
  map: concreteTexture,
  color: "#999999",
  roughness: 0.9,
});

export interface BrickProps {
  transforms?: PalletTransform[];
  /** Legacy alias for `transforms`. */
  positions?: [number, number, number][];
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

// ─── Item: cinder blocks (load only, sits on top of a <Pallet />) ────────────
export function Brick(props: BrickProps) {
  const {
    positions,
    transforms: transformsProp,
    onClick,
    onContextMenu,
    onHover,
    palletColors,
  } = props;
  const transforms = useResolvedTransforms(transformsProp, positions);
  const totalPallets = transforms.length;
  const totalBlocks = totalPallets * BLOCKS_PER_PALLET;
  const blockRef = useRef<THREE.InstancedMesh>(null);

  usePalletMatrices(transforms, [blockRef], ({ index, place }) => {
    let cursor = 0;

    for (let layer = 0; layer < LAYERS; layer++) {
      const isEvenLayer = layer % 2 === 0;
      const bond = isEvenLayer ? 0 : BOND_OFFSET;

      for (let col = 0; col < COLS; col++) {
        for (let row = 0; row < ROWS; row++) {
          const bx = (col - (COLS - 1) / 2) * SPACING_X + bond;
          const bz = (row - (ROWS - 1) / 2) * SPACING_Z;
          const by = PALLET_HEIGHT + BLOCK_H / 2 + layer * LAYER_PITCH;

          // Deterministic 180° flips keep the concrete grain from repeating.
          const flip =
            ((col * 3 + row * 7 + layer * 11) & 1) === 0 ? 0 : Math.PI;

          blockRef.current?.setMatrixAt(
            index * BLOCKS_PER_PALLET + cursor++,
            place(bx, by, bz, flip).matrix,
          );
        }
      }
    }
  });

  const { handlers } = usePalletInteraction({
    meshes: [{ ref: blockRef, perPallet: BLOCKS_PER_PALLET }],
    totalPallets,
    palletColors,
    onClick,
    onContextMenu,
    onHover,
  });

  return (
    <group>
      <instancedMesh
        ref={blockRef}
        args={[blockGeo, undefined, totalBlocks]}
        material={blockMaterial}
        castShadow
        receiveShadow
        dispose={null}
        {...handlers(BLOCKS_PER_PALLET)}
      />
    </group>
  );
}

// ─── Composed: pallet + cinder blocks ────────────────────────────────────────
export type BrickOnPalletProps = BrickProps;

export function BrickOnPallet(props: BrickOnPalletProps) {
  const { positions, transforms: transformsProp, ...rest } = props;
  const transforms = useResolvedTransforms(transformsProp, positions);

  return (
    <group>
      <Pallet transforms={transforms} />
      <Brick transforms={transforms} {...rest} />
    </group>
  );
}
