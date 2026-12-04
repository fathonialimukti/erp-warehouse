import { useRef } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Pallet, PALLET_HEIGHT, PALLET_SIZE } from "./Pallet";
import type { PalletTransform } from "./Pallet";
import {
  DEFAULT_PALLET_TRANSFORMS,
  getCanvasTexture,
  seededRandom,
  usePalletInteraction,
  usePalletMatrices,
} from "./pallet-load";

export type { PalletTransform };

// ─── 200L steel drum dimensions ──────────────────────────────────────────────
const DRUM_RADIUS = 0.286; // 572 mm diameter
const DRUM_HEIGHT = 0.883;
const DRUM_SEGMENTS = 16;
const DRUM_BODY_SEGS = 3;

const LID_RADIUS = DRUM_RADIUS - 0.008;
const LID_HEIGHT = 0.018;

const CHIME_RADIUS = DRUM_RADIUS + 0.006;
const CHIME_HEIGHT = 0.028;

const RIB_RADIUS = DRUM_RADIUS + 0.01;
const RIB_HEIGHT = 0.022;

const BUNG_RADIUS = 0.028;
const BUNG_HEIGHT = 0.018;

// ─── Layout: 2 × 2 on a 1.2 × 1.2 pallet ────────────────────────────────────
const DRUM_COLS = 2;
const DRUM_ROWS = 2;
const DRUMS_PER_PALLET = DRUM_COLS * DRUM_ROWS; // 4
const DRUM_SPACING_X = PALLET_SIZE / DRUM_COLS; // 0.6 m centre-to-centre
const DRUM_SPACING_Z = PALLET_SIZE / DRUM_ROWS;

// ─── Shared geometry ─────────────────────────────────────────────────────────
const drumBodyGeo = new THREE.CylinderGeometry(
  DRUM_RADIUS * 0.97,
  DRUM_RADIUS,
  DRUM_HEIGHT,
  DRUM_SEGMENTS,
  DRUM_BODY_SEGS,
);

/**
 * Lid + both chimes + both ribs + bung, merged into one geometry relative to
 * the drum base. The five trims used to be five separate instanced meshes.
 */
function buildTrimGeometry(): THREE.BufferGeometry {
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

  add(
    new THREE.CylinderGeometry(
      LID_RADIUS,
      LID_RADIUS,
      LID_HEIGHT,
      DRUM_SEGMENTS,
    ),
    0,
    DRUM_HEIGHT + LID_HEIGHT / 2,
    0,
  );

  add(
    new THREE.CylinderGeometry(
      CHIME_RADIUS,
      CHIME_RADIUS,
      CHIME_HEIGHT,
      DRUM_SEGMENTS,
    ),
    0,
    CHIME_HEIGHT / 2,
    0,
  );
  add(
    new THREE.CylinderGeometry(
      CHIME_RADIUS,
      CHIME_RADIUS,
      CHIME_HEIGHT,
      DRUM_SEGMENTS,
    ),
    0,
    DRUM_HEIGHT - CHIME_HEIGHT / 2,
    0,
  );

  add(
    new THREE.CylinderGeometry(
      RIB_RADIUS,
      RIB_RADIUS,
      RIB_HEIGHT,
      DRUM_SEGMENTS,
    ),
    0,
    DRUM_HEIGHT * 0.33,
    0,
  );
  add(
    new THREE.CylinderGeometry(
      RIB_RADIUS,
      RIB_RADIUS,
      RIB_HEIGHT,
      DRUM_SEGMENTS,
    ),
    0,
    DRUM_HEIGHT * 0.66,
    0,
  );

  add(
    new THREE.CylinderGeometry(BUNG_RADIUS, BUNG_RADIUS, BUNG_HEIGHT, 8),
    DRUM_RADIUS * 0.45,
    DRUM_HEIGHT + LID_HEIGHT + BUNG_HEIGHT / 2,
    DRUM_RADIUS * 0.1,
  );

  return mergeGeometries(parts, false) ?? new THREE.BufferGeometry();
}

const drumTrimGeo = buildTrimGeometry();

// ─── Drum label texture ──────────────────────────────────────────────────────
const drumTexture = getCanvasTexture("drum", 512, 256, (ctx) => {
  const rand = seededRandom(0xd2f0);
  const gradient = ctx.createLinearGradient(0, 0, 512, 0);
  gradient.addColorStop(0, "#4a4a4a");
  gradient.addColorStop(0.15, "#6e6e6e");
  gradient.addColorStop(0.5, "#555555");
  gradient.addColorStop(0.85, "#6e6e6e");
  gradient.addColorStop(1, "#4a4a4a");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 512, 256);

  ctx.strokeStyle = "rgba(255,255,255,0.04)";
  ctx.lineWidth = 1;
  for (let i = 0; i < 60; i++) {
    const x = rand() * 512;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }

  ctx.fillStyle = "#f5f0e8";
  ctx.fillRect(96, 30, 320, 196);

  ctx.strokeStyle = "#cc2200";
  ctx.lineWidth = 4;
  ctx.strokeRect(96, 30, 320, 196);

  ctx.fillStyle = "#cc2200";
  ctx.fillRect(96, 30, 320, 28);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 16px Arial";
  ctx.textAlign = "center";
  ctx.fillText("⚠  FLAMMABLE  ⚠", 256, 50);

  ctx.fillStyle = "#1a1a1a";
  ctx.font = "bold 32px Arial";
  ctx.fillText("INDUSTRIAL", 256, 108);
  ctx.fillText("OIL", 256, 145);

  ctx.font = "13px monospace";
  ctx.fillStyle = "#333";
  ctx.fillText("200 L / NET 180 KG", 256, 172);
  ctx.fillText("UN3082  PGIII", 256, 190);

  ctx.fillStyle = "#1a1a1a";
  for (let i = 0; i < 22; i++) {
    const width = rand() * 3 + 2;
    ctx.fillRect(130 + i * 10, 200, width, 20);
  }

  ctx.textAlign = "left";
});

// ─── Shared materials ────────────────────────────────────────────────────────
const drumBodyMaterial = new THREE.MeshStandardMaterial({
  map: drumTexture,
  roughness: 0.35,
  metalness: 0.75,
});

const drumTrimMaterial = new THREE.MeshStandardMaterial({
  color: "#5f5f5f",
  roughness: 0.22,
  metalness: 0.92,
});

// ─── Interface ────────────────────────────────────────────────────────────────
export interface DrumProps {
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

// ─── Item: steel drums (load only, sits on top of a <Pallet />) ───────────────
export function Drum({
  transforms = DEFAULT_PALLET_TRANSFORMS,
  onClick,
  onContextMenu,
  onHover,
  palletColors,
}: DrumProps) {
  const totalPallets = transforms.length;
  const totalDrums = totalPallets * DRUMS_PER_PALLET;

  const drumBodyRef = useRef<THREE.InstancedMesh>(null);
  const drumTrimRef = useRef<THREE.InstancedMesh>(null);

  usePalletMatrices(
    transforms,
    [drumBodyRef, drumTrimRef],
    ({ index, place }) => {
      let cursor = 0;
      const base = index * DRUMS_PER_PALLET;
      const startX = (-(DRUM_COLS - 1) * DRUM_SPACING_X) / 2;
      const startZ = (-(DRUM_ROWS - 1) * DRUM_SPACING_Z) / 2;

      for (let col = 0; col < DRUM_COLS; col++) {
        for (let row = 0; row < DRUM_ROWS; row++) {
          const x = startX + col * DRUM_SPACING_X;
          const z = startZ + row * DRUM_SPACING_Z;

          drumBodyRef.current?.setMatrixAt(
            base + cursor,
            place(x, PALLET_HEIGHT + DRUM_HEIGHT / 2, z).matrix,
          );
          drumTrimRef.current?.setMatrixAt(
            base + cursor,
            place(x, PALLET_HEIGHT, z).matrix,
          );
          cursor++;
        }
      }
    },
  );

  const { handlers } = usePalletInteraction({
    meshes: [
      { ref: drumBodyRef, perPallet: DRUMS_PER_PALLET },
      { ref: drumTrimRef, perPallet: DRUMS_PER_PALLET, tint: false },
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
        ref={drumBodyRef}
        args={[drumBodyGeo, undefined, totalDrums]}
        material={drumBodyMaterial}
        castShadow
        receiveShadow
        dispose={null}
        {...handlers(DRUMS_PER_PALLET)}
      />

      {/* Lid + chimes + ribs + bung in one merged trim mesh */}
      <instancedMesh
        ref={drumTrimRef}
        args={[drumTrimGeo, undefined, totalDrums]}
        material={drumTrimMaterial}
        castShadow
        receiveShadow
        dispose={null}
        {...handlers(DRUMS_PER_PALLET)}
      />
    </group>
  );
}

// ─── Composed: pallet + drums ─────────────────────────────────────────────────
export type DrumOnPalletProps = DrumProps;

export function DrumOnPallet(props: DrumOnPalletProps) {
  const transforms = props.transforms ?? DEFAULT_PALLET_TRANSFORMS;
  return (
    <group>
      <Pallet transforms={transforms} />
      <Drum {...props} transforms={transforms} />
    </group>
  );
}
