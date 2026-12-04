import { useMemo } from "react";
import { Boxes, type BoxDef } from "./instancing";
import { usePalette } from "./palette";
import { FRONT_PERSONNEL_X } from "./docks";
import type { RackRun } from "./types";

/** Concrete floor slab — the only "structure" (no walls, no roof). */
export function FloorSlab({
  width,
  length,
}: {
  width: number;
  length: number;
}) {
  const C = usePalette();
  return (
    <mesh
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, -0.03, 0]}
      receiveShadow
    >
      <planeGeometry args={[width, length]} />
      <meshStandardMaterial
        color={C.concrete}
        roughness={0.95}
        metalness={0.02}
      />
    </mesh>
  );
}

/**
 * Painted floor graphics: yellow aisle guide lines flanking every rack run and a
 * green pedestrian walkway in line with the front personnel door (and therefore
 * the back emergency exit), so the "human road" runs straight through the
 * building. The walkway sits above the staging paint so the two never z-fight.
 */
export function FloorLines({
  width,
  length,
  rackRuns,
  rackDepth = 1.5,
}: {
  width: number;
  length: number;
  rackRuns: RackRun[];
  rackDepth?: number;
}) {
  const C = usePalette();
  const y = 0.012;
  const walkY = 0.02; // above the stage paint (0.015) so it never overlaps visually
  const hw = width / 2;
  const hl = length / 2;
  // straight line from the front personnel door to the back emergency exit,
  // clamped so the 1.4 m walkway always stays inside the slab
  const walkX = Math.min(FRONT_PERSONNEL_X, hw - 0.7);

  const lines = useMemo(() => {
    const out: BoxDef[] = [];
    // Group back-to-back rows (close centres) and paint only the two OUTER
    // lines of each pair, so no line runs underneath the racking. Z-running
    // and X-running rows are grouped separately.
    for (const axis of ["z", "x"] as const) {
      const runs = rackRuns.filter((r) => (r.axis ?? "z") === axis);
      if (runs.length === 0) continue;
      const sorted = [...runs].sort((a, b) => a.at - b.at);
      const groups: { min: number; max: number; lo: number; hi: number }[] = [];
      for (const run of sorted) {
        const g = groups[groups.length - 1];
        if (g && run.at - g.max <= rackDepth + 0.4) {
          g.max = Math.max(g.max, run.at);
          g.lo = Math.min(g.lo, run.from);
          g.hi = Math.max(g.hi, run.to);
        } else {
          groups.push({ min: run.at, max: run.at, lo: run.from, hi: run.to });
        }
      }
      const gap = 0.1;
      for (const g of groups) {
        const mid = (g.lo + g.hi) / 2;
        const len = Math.abs(g.hi - g.lo);
        for (const c of [
          g.min - rackDepth / 2 - gap,
          g.max + rackDepth / 2 + gap,
        ]) {
          if (axis === "z")
            out.push({ p: [c, y, mid], s: [0.1, 0.02, len], c: C.yellow });
          else out.push({ p: [mid, y, c], s: [len, 0.02, 0.1], c: C.yellow });
        }
      }
    }
    return out;
  }, [rackRuns, rackDepth, C.yellow]);

  return (
    <group>
      {/* MARK: aisle guide lines — one pair per rack run */}
      <Boxes items={lines} roughness={0.85} />
      {/* MARK: pedestrian walkway near +X edge (leads to the door + rooms) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[walkX, walkY, 0]}>
        <planeGeometry args={[1.4, length - 1]} />
        <meshStandardMaterial color={C.green} roughness={0.85} />
      </mesh>
      {/* MARK: dashed centre line down the walkway */}
      {Array.from({ length: Math.floor(length / 2) }, (_, i) => (
        <mesh
          key={`dash-${i}`}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[walkX, walkY + 0.001, -hl + 1 + i * 2]}
        >
          <planeGeometry args={[0.08, 0.6]} />
          <meshStandardMaterial color={C.white} roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
}
