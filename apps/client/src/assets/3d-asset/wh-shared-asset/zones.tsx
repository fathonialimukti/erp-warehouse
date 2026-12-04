import { useMemo } from "react";
import { Boxes, Cylinders, type BoxDef } from "./instancing";
import { usePalette } from "./palette";
import type { Rect, StageRect } from "./types";

/** A dock door position: leveler plate + bumpers + a yellow threshold line. */
export function Dock({ rect }: { rect: Rect }) {
  const C = usePalette();
  const { boxes, cyls } = useMemo(() => {
    const boxes: BoxDef[] = [];
    const cyls: BoxDef[] = [];
    const cx = (rect.x0 + rect.x1) / 2;
    const cz = (rect.z0 + rect.z1) / 2;
    const w = rect.x1 - rect.x0;
    const d = rect.z1 - rect.z0;
    // MARK: dock leveler plate
    boxes.push({ p: [cx, 0.05, cz], s: [w, 0.1, d], c: C.dark });
    // MARK: yellow threshold line on the warehouse side (inner edge of the dock)
    boxes.push({ p: [cx, 0.11, cz + d / 2], s: [w, 0.02, 0.12], c: C.yellow });
    // MARK: dock bumpers
    for (const dx of [-w / 2 + 0.2, w / 2 - 0.2])
      cyls.push({ p: [cx + dx, 0.5, cz], s: [0.16, 1, 0.16], c: C.dark });
    return { boxes, cyls };
  }, [rect, C.dark, C.yellow]);

  return (
    <group>
      <Boxes items={boxes} />
      <Cylinders items={cyls} castShadow />
    </group>
  );
}

/** A painted floor staging area with optional parking-lane stripes. */
export function Stage({ rect, color, lanes = 0, laneAxis }: StageRect) {
  const C = usePalette();
  const w = rect.x1 - rect.x0;
  const d = rect.z1 - rect.z0;
  const cx = (rect.x0 + rect.x1) / 2;
  const cz = (rect.z0 + rect.z1) / 2;
  const y = 0.015;

  const stripes = useMemo(() => {
    const out: BoxDef[] = [];
    if (lanes <= 0) return out;
    // `z` = lanes run toward the racks (parallel to the rack rows); `x` = across.
    const axis = laneAxis ?? (d >= w ? "z" : "x");
    if (axis === "z") {
      for (let i = 1; i < lanes; i++) {
        const x = rect.x0 + (w * i) / lanes;
        out.push({
          p: [x, y + 0.001, cz],
          s: [0.1, 0.02, d - 0.4],
          c: C.white,
        });
      }
    } else {
      for (let i = 1; i < lanes; i++) {
        const z = rect.z0 + (d * i) / lanes;
        out.push({
          p: [cx, y + 0.001, z],
          s: [w - 0.4, 0.02, 0.1],
          c: C.white,
        });
      }
    }
    return out;
  }, [rect, lanes, laneAxis, w, d, cx, cz, C.white]);

  return (
    <group>
      {/* MARK: painted staging floor */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[cx, y, cz]}
        receiveShadow
      >
        <planeGeometry args={[w, d]} />
        <meshStandardMaterial
          color={color}
          roughness={0.9}
          transparent
          opacity={0.5}
        />
      </mesh>
      <Boxes items={stripes} roughness={0.9} />
    </group>
  );
}

/**
 * A personnel door on a gable wall (front or back): a floor threshold plate,
 * two jamb posts and a header, so it reads as a doorway even with no wall.
 * Standard leaf size 1.0 m W x 2.1 m H.
 */
export function SideDoor({ rect }: { rect: Rect }) {
  const C = usePalette();
  const { boxes } = useMemo(() => {
    const boxes: BoxDef[] = [];
    const cx = (rect.x0 + rect.x1) / 2;
    const cz = (rect.z0 + rect.z1) / 2;
    const w = rect.x1 - rect.x0; // opening width along X (front wall runs along X)
    const h = 2.1;
    const t = 0.08;
    // MARK: personnel door threshold plate
    boxes.push({ p: [cx, 0.03, cz], s: [w, 0.06, 0.3], c: C.dark });
    // jambs
    for (const dx of [-w / 2, w / 2])
      boxes.push({ p: [cx + dx, h / 2, cz], s: [t, h, t], c: C.steel });
    // header
    boxes.push({ p: [cx, h, cz], s: [w + t, t, t], c: C.steel });
    return { boxes };
  }, [rect, C.dark, C.steel]);

  return <Boxes items={boxes} castShadow />;
}
