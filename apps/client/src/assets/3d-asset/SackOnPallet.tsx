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

// ─── Sack dimensions (50 kg grain sack) ──────────────────────────────────────
const SACK_W = 0.58;
const SACK_H = 0.14;
const SACK_D = 0.38;
const SACK_BULGE = 0.032;

const SACK_COLS = 2;
const SACK_ROWS = 3;
const SACK_LAYERS = 4;
const SACKS_PER_LAYER = SACK_COLS * SACK_ROWS; // 6
const SACKS_PER_PALLET = SACKS_PER_LAYER * SACK_LAYERS; // 24

const KNOT_RADIUS = 0.03;

// ─── Build sack geometry with vertex-level bulge ──────────────────────────────
// Six/eight segments are enough for a soft burlap sack; the original
// 8×4×6 grid spent ~10k triangles on a 24-sack pallet.
function buildSackGeometry(
  w: number,
  h: number,
  d: number,
  bulge: number,
  segsW = 6,
  segsH = 3,
  segsD = 4,
): THREE.BufferGeometry {
  const geometry = new THREE.BoxGeometry(w, h, d, segsW, segsH, segsD);
  const position = geometry.attributes.position as THREE.BufferAttribute;

  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i);
    const y = position.getY(i);
    const z = position.getZ(i);

    const nx = x / (w / 2);
    const ny = y / (h / 2);
    const nz = z / (d / 2);

    const falloffX = Math.max(0, 1 - nx * nx);
    const falloffZ = Math.max(0, 1 - nz * nz);
    const falloffY = Math.max(0, 1 - ny * ny);

    const isTopBottom = Math.abs(ny) > 0.85;
    const isSide = Math.abs(nx) > 0.85 || Math.abs(nz) > 0.85;

    if (isTopBottom) {
      const belly = bulge * falloffX * falloffZ;
      position.setY(i, y + Math.sign(ny) * belly);
    } else if (isSide) {
      if (Math.abs(nx) > 0.85) {
        const bow = bulge * 0.55 * falloffZ * falloffY;
        position.setX(i, x + Math.sign(nx) * bow);
      }
      if (Math.abs(nz) > 0.85) {
        const bow = bulge * 0.55 * falloffX * falloffY;
        position.setZ(i, z + Math.sign(nz) * bow);
      }
    } else {
      const pull = bulge * 0.18 * falloffX * falloffZ * falloffY;
      position.setY(i, y + Math.sign(ny || 1) * pull);
    }
  }

  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
}

// ─── Shared geometry ─────────────────────────────────────────────────────────
const sackGeo = buildSackGeometry(SACK_W, SACK_H, SACK_D, SACK_BULGE);
const knotGeo = new THREE.SphereGeometry(KNOT_RADIUS, 6, 4);
knotGeo.scale(1, 0.65, 0.65);

// ─── Woven burlap texture ────────────────────────────────────────────────────
const sackTexture = getCanvasTexture("sack", 512, 512, (ctx) => {
  const rand = seededRandom(0x5ac0);
  ctx.fillStyle = "#c8a96e";
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = "#b8954e";
  ctx.lineWidth = 3;
  for (let y = 0; y < 512; y += 8) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  ctx.strokeStyle = "#a07840";
  ctx.lineWidth = 2;
  for (let x = 0; x < 512; x += 8) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }

  ctx.strokeStyle = "rgba(80,50,10,0.18)";
  ctx.lineWidth = 1.5;
  for (let y = 4; y < 512; y += 16) {
    for (let x = 0; x < 512; x += 16) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 8, y);
      ctx.stroke();
    }
  }
  for (let x = 4; x < 512; x += 16) {
    for (let y = 0; y < 512; y += 16) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 8);
      ctx.stroke();
    }
  }

  const vignette = ctx.createRadialGradient(256, 256, 80, 256, 256, 310);
  vignette.addColorStop(0, "rgba(0,0,0,0)");
  vignette.addColorStop(1, "rgba(0,0,0,0.22)");
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, 512, 512);

  ctx.fillStyle = "rgba(255,252,240,0.92)";
  ctx.fillRect(110, 140, 292, 232);

  ctx.strokeStyle = "#5c7a2e";
  ctx.lineWidth = 4;
  ctx.strokeRect(110, 140, 292, 232);

  ctx.fillStyle = "#5c7a2e";
  ctx.fillRect(110, 140, 292, 38);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 18px Arial";
  ctx.textAlign = "center";
  ctx.fillText("PREMIUM GRAIN", 256, 167);

  ctx.fillStyle = "#2e4a10";
  ctx.font = "bold 30px Arial";
  ctx.fillText("RICE", 256, 222);

  ctx.font = "13px monospace";
  ctx.fillStyle = "#3a3a2a";
  ctx.fillText("Long Grain · Grade A", 256, 248);
  ctx.fillText("NET WT: 50 KG", 256, 270);
  ctx.fillText("KEEP DRY · KEEP COOL", 256, 292);

  ctx.strokeStyle = "#8a6c20";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(256, 308);
  ctx.lineTo(256, 340);
  ctx.stroke();
  [-12, -6, 0, 6, 12].forEach((dx, i) => {
    const baseY = 308 - (i % 2 === 0 ? 6 : 0);
    ctx.beginPath();
    ctx.ellipse(256 + dx, baseY, 5, 9, dx < 0 ? -0.4 : 0.4, 0, Math.PI * 2);
    ctx.stroke();
  });

  ctx.fillStyle = "#111";
  for (let i = 0; i < 22; i++) {
    const width = rand() * 3 + 2;
    ctx.fillRect(132 + i * 9, 346, width, 20);
  }
  ctx.font = "10px monospace";
  ctx.fillStyle = "#333";
  ctx.fillText("8901234567890", 256, 372);

  ctx.textAlign = "left";
});

// ─── Shared materials ────────────────────────────────────────────────────────
const sackMaterial = new THREE.MeshStandardMaterial({
  map: sackTexture,
  roughness: 0.92,
  metalness: 0,
});

const knotMaterial = new THREE.MeshStandardMaterial({
  color: "#7a5c28",
  roughness: 0.95,
  metalness: 0,
});

// ─── Interface ────────────────────────────────────────────────────────────────
export interface SackProps {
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

// ─── Item: grain sacks (load only, sits on top of a <Pallet />) ───────────────
export function Sack({
  transforms = DEFAULT_PALLET_TRANSFORMS,
  onClick,
  onContextMenu,
  onHover,
  palletColors,
}: SackProps) {
  const totalPallets = transforms.length;
  const totalSacks = totalPallets * SACKS_PER_PALLET;
  const totalKnots = totalPallets * SACKS_PER_LAYER * 2;

  const sackRef = useRef<THREE.InstancedMesh>(null);
  const knotRef = useRef<THREE.InstancedMesh>(null);

  usePalletMatrices(transforms, [sackRef, knotRef], ({ index, place }) => {
    let sackCursor = 0;
    let knotCursor = 0;
    const sackBase = index * SACKS_PER_PALLET;
    const knotBase = index * SACKS_PER_LAYER * 2;

    for (let layer = 0; layer < SACK_LAYERS; layer++) {
      const isTopLayer = layer === SACK_LAYERS - 1;
      const isRotated = layer % 2 !== 0;
      const rotY = isRotated ? Math.PI / 2 : 0;

      const cols = isRotated ? SACK_ROWS : SACK_COLS;
      const rows = isRotated ? SACK_COLS : SACK_ROWS;
      const spacingX = isRotated ? SACK_D : SACK_W;
      const spacingZ = isRotated ? SACK_W : SACK_D;

      const startX = -(cols * spacingX) / 2 + spacingX / 2;
      const startZ = -(rows * spacingZ) / 2 + spacingZ / 2;

      const compression = layer * 0.008;
      const sackY = PALLET_HEIGHT + SACK_H / 2 + layer * (SACK_H - compression);

      for (let col = 0; col < cols; col++) {
        for (let row = 0; row < rows; row++) {
          const x = startX + col * spacingX;
          const z = startZ + row * spacingZ;

          // Deterministic jitter — stable across renders, looks hand-placed.
          const jitterX = (((col * 3 + row * 7 + layer * 11) % 7) - 3) * 0.004;
          const jitterZ = (((col * 5 + row * 3 + layer * 7) % 7) - 3) * 0.004;

          sackRef.current?.setMatrixAt(
            sackBase + sackCursor++,
            place(x + jitterX, sackY, z + jitterZ, rotY).matrix,
          );

          if (!isTopLayer) continue;

          const knotOffset = spacingX / 2 - 0.02;
          const knotOffsetX = isRotated ? 0 : knotOffset;
          const knotOffsetZ = isRotated ? knotOffset : 0;
          const knotY = sackY + SACK_H * 0.28;

          knotRef.current?.setMatrixAt(
            knotBase + knotCursor++,
            place(
              x + jitterX - knotOffsetX,
              knotY,
              z + jitterZ - knotOffsetZ,
              rotY,
            ).matrix,
          );
          knotRef.current?.setMatrixAt(
            knotBase + knotCursor++,
            place(
              x + jitterX + knotOffsetX,
              knotY,
              z + jitterZ + knotOffsetZ,
              rotY,
            ).matrix,
          );
        }
      }
    }
  });

  const { handlers } = usePalletInteraction({
    meshes: [
      { ref: sackRef, perPallet: SACKS_PER_PALLET },
      { ref: knotRef, perPallet: SACKS_PER_LAYER * 2, tint: false },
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
        ref={sackRef}
        args={[sackGeo, undefined, totalSacks]}
        material={sackMaterial}
        castShadow
        receiveShadow
        dispose={null}
        {...handlers(SACKS_PER_PALLET)}
      />

      <instancedMesh
        ref={knotRef}
        args={[knotGeo, undefined, totalKnots]}
        material={knotMaterial}
        castShadow
        dispose={null}
        {...handlers(SACKS_PER_LAYER * 2)}
      />
    </group>
  );
}

// ─── Composed: pallet + sacks ─────────────────────────────────────────────────
export type SackOnPalletProps = SackProps;

export function SackOnPallet(props: SackOnPalletProps) {
  const transforms = props.transforms ?? DEFAULT_PALLET_TRANSFORMS;
  return (
    <group>
      <Pallet transforms={transforms} />
      <Sack {...props} transforms={transforms} />
    </group>
  );
}
