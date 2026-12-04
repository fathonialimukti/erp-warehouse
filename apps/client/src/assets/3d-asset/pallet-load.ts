import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import type { RefObject } from "react";
import * as THREE from "three";
import type { ThreeEvent } from "@react-three/fiber";
import type { PalletTransform } from "./Pallet";

/**
 * Shared plumbing for the `*OnPallet` load components.
 *
 * Every load follows the same contract:
 *   - `transforms` places one load on each pallet
 *   - child parts are written pallet-major into InstancedMeshes
 *   - `palletColors` tints the main body, while hover brightens every part
 *
 * Keeping the matrix/colour/pointer code here means the six loads stay in sync
 * and fixes (cursor cleanup, first-frame matrices, per-pallet mapping) only
 * need to be made once.
 */

export const DEFAULT_PALLET_TRANSFORMS: PalletTransform[] = [
  { position: [0, 0, 0] },
];

export type PalletMeshRef = RefObject<THREE.InstancedMesh | null>;

export type ColorMesh = {
  ref: PalletMeshRef;
  /** Instances belonging to one pallet, in pallet-major order. */
  perPallet: number;
  /** Apply `palletColors` as a base tint to this mesh. Defaults to true. */
  tint?: boolean;
};

export type PlaceFn = (
  x: number,
  y: number,
  z: number,
  localRotationY?: number,
) => THREE.Object3D;

export interface PalletFrame {
  /** Index into the `transforms` array. */
  index: number;
  /** Pallet transform, ready to write into an InstancedMesh. */
  matrix: THREE.Matrix4;
  /** Place a child in pallet-local space; returns a shared dummy Object3D. */
  place: PlaceFn;
}

const _pos = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _scale = new THREE.Vector3(1, 1, 1);
const _mat = new THREE.Matrix4();
const _euler = new THREE.Euler();
const _localPos = new THREE.Vector3();
const _localQuat = new THREE.Quaternion();
const _dummy = new THREE.Object3D();

/**
 * Run `build` once per pallet with a local-space `place()` helper. The frame
 * and dummy are reused between calls, so write the matrix immediately.
 */
export function forEachPallet(
  transforms: PalletTransform[],
  build: (frame: PalletFrame) => void,
): void {
  transforms.forEach(({ position: [px, py, pz], rotation }, index) => {
    const [rx, ry, rz] = rotation ?? [0, 0, 0];
    _euler.set(rx, ry, rz, "XYZ");
    _quat.setFromEuler(_euler);
    _pos.set(px, py, pz);
    _mat.compose(_pos, _quat, _scale);

    const place: PlaceFn = (lx, ly, lz, localRotationY = 0) => {
      _localPos.set(lx, ly, lz).applyMatrix4(_mat);
      _dummy.position.copy(_localPos);
      if (localRotationY !== 0) {
        _localQuat.setFromEuler(_euler.set(0, localRotationY, 0));
        _dummy.quaternion.copy(_quat).multiply(_localQuat);
      } else {
        _dummy.quaternion.copy(_quat);
      }
      _dummy.updateMatrix();
      return _dummy;
    };

    build({ index, matrix: _mat, place });
  });
}

/**
 * Build every instance matrix in a layout effect (before first paint), then
 * flag the buffers and refresh raycast bounds.
 */
export function usePalletMatrices(
  transforms: PalletTransform[],
  meshes: PalletMeshRef[],
  build: (frame: PalletFrame) => void,
): void {
  const buildRef = useRef(build);
  buildRef.current = build;
  const meshesRef = useRef(meshes);
  meshesRef.current = meshes;

  useLayoutEffect(() => {
    forEachPallet(transforms, buildRef.current);
    for (const ref of meshesRef.current) {
      const mesh = ref.current;
      if (!mesh) continue;
      mesh.instanceMatrix.needsUpdate = true;
      mesh.computeBoundingSphere();
    }
  }, [transforms]);
}

export interface PalletInteractionOptions {
  meshes: ColorMesh[];
  totalPallets: number;
  palletColors?: (string | null)[];
  hoverBrightness?: number;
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
}

/**
 * Per-pallet tinting, hover brightening and pointer mapping. Attach the
 * handlers to each instanced mesh with that mesh's `perPallet` count.
 */
export function usePalletInteraction(options: PalletInteractionOptions) {
  const optionsRef = useRef(options);
  optionsRef.current = options;
  const previousHover = useRef<number | null>(null);
  const color = useRef(new THREE.Color()).current;

  const paint = (palletIndex: number, brighten: boolean) => {
    const { meshes, palletColors, hoverBrightness = 1.25 } = optionsRef.current;
    for (const { ref, perPallet, tint = true } of meshes) {
      const mesh = ref.current;
      if (!mesh) continue;

      const base = tint
        ? (palletColors?.[palletIndex] ?? "#ffffff")
        : "#ffffff";
      color.set(base);
      if (brighten) color.multiplyScalar(hoverBrightness);

      const first = palletIndex * perPallet;
      const last = Math.min(first + perPallet, mesh.count);
      for (let i = first; i < last; i++) mesh.setColorAt(i, color);
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
  };

  // Seed every instance with its base colour so hover can restore it.
  useLayoutEffect(() => {
    const { meshes, totalPallets, palletColors } = optionsRef.current;
    for (const { ref, perPallet, tint = true } of meshes) {
      const mesh = ref.current;
      if (!mesh) continue;
      for (let palletIndex = 0; palletIndex < totalPallets; palletIndex++) {
        const base = tint
          ? (palletColors?.[palletIndex] ?? "#ffffff")
          : "#ffffff";
        color.set(base);
        const first = palletIndex * perPallet;
        const last = Math.min(first + perPallet, mesh.count);
        for (let i = first; i < last; i++) mesh.setColorAt(i, color);
      }
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
    previousHover.current = null;
  }, [options.totalPallets, options.palletColors]);

  // Never leave the page cursor stuck as a pointer after switching models.
  useEffect(() => {
    return () => {
      document.body.style.cursor = "default";
    };
  }, []);

  const handlers = (perPallet: number) => {
    const palletOf = (instanceId: number) => Math.floor(instanceId / perPallet);

    const enter = (palletIndex: number) => {
      if (previousHover.current !== palletIndex) {
        if (previousHover.current !== null) {
          paint(previousHover.current, false);
        }
        paint(palletIndex, true);
        previousHover.current = palletIndex;
      }
      document.body.style.cursor = "pointer";
      optionsRef.current.onHover?.(palletIndex);
    };

    const leave = () => {
      if (previousHover.current !== null) {
        paint(previousHover.current, false);
        previousHover.current = null;
      }
      document.body.style.cursor = "default";
      optionsRef.current.onHover?.(null);
    };

    return {
      onClick: (event: ThreeEvent<MouseEvent>) => {
        event.stopPropagation();
        if (event.instanceId === undefined) return;
        optionsRef.current.onClick?.(
          palletOf(event.instanceId),
          event.point,
          event.nativeEvent.clientX,
          event.nativeEvent.clientY,
        );
      },
      onContextMenu: (event: ThreeEvent<MouseEvent>) => {
        event.stopPropagation();
        if (event.instanceId === undefined) return;
        optionsRef.current.onContextMenu?.(
          palletOf(event.instanceId),
          event.point,
          event.nativeEvent.clientX,
          event.nativeEvent.clientY,
        );
      },
      onPointerOver: (event: ThreeEvent<PointerEvent>) => {
        event.stopPropagation();
        if (event.instanceId === undefined) return;
        enter(palletOf(event.instanceId));
      },
      onPointerOut: (event: ThreeEvent<PointerEvent>) => {
        event.stopPropagation();
        leave();
      },
    };
  };

  return { handlers };
}

/** `positions` was the original Brick-only API; keep it as a thin alias. */
export function useResolvedTransforms(
  transforms?: PalletTransform[],
  positions?: [number, number, number][],
): PalletTransform[] {
  return useMemo(() => {
    if (transforms) return transforms;
    if (positions) return positions.map((position) => ({ position }));
    return DEFAULT_PALLET_TRANSFORMS;
  }, [transforms, positions]);
}

// --- shared canvas texture / material helpers -------------------------------

const canvasTextures = new Map<string, THREE.CanvasTexture>();

/** One canvas texture per key, shared by every instance of the load. */
export function getCanvasTexture(
  key: string,
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, width: number, height: number) => void,
): THREE.CanvasTexture {
  let texture = canvasTextures.get(key);
  if (!texture) {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error(`Canvas 2D context unavailable for "${key}"`);
    draw(ctx, width, height);
    texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    canvasTextures.set(key, texture);
  }
  return texture;
}

/** Deterministic PRNG so labels / barcode noise look the same on every load. */
export function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value ^= value + Math.imul(value ^ (value >>> 7), 61 | value);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}
