import { useMemo } from "react";
import { Boxes, type BoxDef } from "./instancing";
import { usePalette } from "./palette";
import type { Rect } from "./types";

export interface Room {
  rect: Rect;
  color: string;
}

type Edge = { ax: number; az: number; bx: number; bz: number };

function rectEdges(r: Rect): Edge[] {
  return [
    { ax: r.x0, az: r.z0, bx: r.x1, bz: r.z0 },
    { ax: r.x1, az: r.z0, bx: r.x1, bz: r.z1 },
    { ax: r.x1, az: r.z1, bx: r.x0, bz: r.z1 },
    { ax: r.x0, az: r.z1, bx: r.x0, bz: r.z0 },
  ];
}

const key = (e: Edge) => {
  const a = `${e.ax.toFixed(2)},${e.az.toFixed(2)}`;
  const b = `${e.bx.toFixed(2)},${e.bz.toFixed(2)}`;
  return a < b ? `${a}|${b}` : `${b}|${a}`;
};

/**
 * Single-floor support block: office, tool compartment, welfare/break room and
 * WC in a 2x2 arrangement off a central corridor. Interior partition walls are
 * drawn (thin, 2.6 m) so the rooms read as rooms; the warehouse envelope itself
 * stays wall-free.
 */
export function SupportBlock({
  rooms,
  height = 2.6,
}: {
  rooms: Room[];
  height?: number;
}) {
  const C = usePalette();
  const walls = useMemo(() => {
    const seen = new Set<string>();
    const out: BoxDef[] = [];
    const t = 0.08;
    for (const room of rooms) {
      for (const e of rectEdges(room.rect)) {
        const k = key(e);
        if (seen.has(k)) continue;
        seen.add(k);
        const mx = (e.ax + e.bx) / 2;
        const mz = (e.az + e.bz) / 2;
        const len = Math.hypot(e.bx - e.ax, e.bz - e.az);
        const alongX = Math.abs(e.bx - e.ax) > Math.abs(e.bz - e.az);
        out.push({
          p: [mx, height / 2, mz],
          s: alongX ? [len, height, t] : [t, height, len],
          c: C.white,
        });
      }
    }
    return out;
  }, [rooms, height, C.white]);

  return (
    <group>
      {/* room floor tints */}
      {rooms.map((r, i) => (
        <mesh
          key={`floor-${i}`}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[
            (r.rect.x0 + r.rect.x1) / 2,
            0.017,
            (r.rect.z0 + r.rect.z1) / 2,
          ]}
          receiveShadow
        >
          <planeGeometry
            args={[r.rect.x1 - r.rect.x0, r.rect.z1 - r.rect.z0]}
          />
          <meshStandardMaterial color={r.color} roughness={0.9} />
        </mesh>
      ))}
      {/* MARK: partition walls — add/remove rooms here to reshape the block */}
      <Boxes items={walls} castShadow receiveShadow />
    </group>
  );
}
