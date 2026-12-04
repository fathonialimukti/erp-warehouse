import { useRef } from "react";
import * as THREE from "three";
import { DEFAULT_PALLET_TRANSFORMS, usePalletMatrices } from "./pallet-load";

// ─── Pallet spec — 1.2 × 1.2 × 0.15 m ───────────────────────────────────────
export const PALLET_SIZE = 1.2;
export const PALLET_HEIGHT = 0.15;
export const STRINGER_OFFSETS = [-0.56, 0, 0.56] as const; // 3 longitudinal stringers
export const SLAT_COUNT = 7;
export const SLAT_SPACING = (PALLET_SIZE - 0.12) / (SLAT_COUNT - 1);

// ─── Shared transform type ────────────────────────────────────────────────────
export type PalletTransform = {
  position: [number, number, number];
  rotation?: [number, number, number];
};

// ─── Shared geometries (module-level, created once) ───────────────────────────
const stringerGeo = new THREE.BoxGeometry(0.08, 0.12, PALLET_SIZE);
const slatGeo = new THREE.BoxGeometry(PALLET_SIZE, 0.03, 0.12);

// One material per colour, shared by stringers + slats + every pallet using it.
const materialCache = new Map<string, THREE.MeshStandardMaterial>();
function getPalletMaterial(color: string): THREE.MeshStandardMaterial {
  let material = materialCache.get(color);
  if (!material) {
    material = new THREE.MeshStandardMaterial({ color, roughness: 0.6 });
    materialCache.set(color, material);
  }
  return material;
}

export interface PalletProps {
  /** One entry per pallet. */
  transforms?: PalletTransform[];
  /** Pallet timber colour. Defaults to the standard yellow. */
  color?: string;
}

/**
 * Reusable wooden pallet (3 stringers + 7 slats), instanced across
 * `transforms`. Renders the pallet only — the load on top is a separate
 * component (Carton, Crate, Drum, IBC, Sack, Brick, …).
 */
export function Pallet({
  transforms = DEFAULT_PALLET_TRANSFORMS,
  color = "#fcd303",
}: PalletProps) {
  const totalPallets = transforms.length;
  const stringerRef = useRef<THREE.InstancedMesh>(null);
  const slatRef = useRef<THREE.InstancedMesh>(null);
  const material = getPalletMaterial(color);

  usePalletMatrices(transforms, [stringerRef, slatRef], ({ index, place }) => {
    STRINGER_OFFSETS.forEach((offsetX, i) => {
      stringerRef.current?.setMatrixAt(
        index * STRINGER_OFFSETS.length + i,
        place(offsetX, 0.06, 0).matrix,
      );
    });

    for (let i = 0; i < SLAT_COUNT; i++) {
      slatRef.current?.setMatrixAt(
        index * SLAT_COUNT + i,
        place(0, 0.12 + 0.015, -0.54 + i * SLAT_SPACING).matrix,
      );
    }
  });

  return (
    <group>
      {/* STRINGERS */}
      <instancedMesh
        ref={stringerRef}
        args={[stringerGeo, undefined, totalPallets * STRINGER_OFFSETS.length]}
        material={material}
        receiveShadow
        castShadow
        dispose={null}
      />

      {/* SLATS */}
      <instancedMesh
        ref={slatRef}
        args={[slatGeo, undefined, totalPallets * SLAT_COUNT]}
        material={material}
        receiveShadow
        castShadow
        dispose={null}
      />
    </group>
  );
}
