import { useMemo } from "react";
import { Instances, Instance } from "@react-three/drei";
import { Boxes, type BoxDef } from "./instancing";
import { usePalette } from "./palette";
import type { Vec3 } from "./types";

/**
 * High-bay lamps — the ONLY top ornament (no roof, no trusses, no walls).
 * Each fixture is an emissive disc in a dark shade on a thin drop rod, plus a
 * handful of real point lights for actual illumination.
 */
export function HighBayLights({
  width,
  length,
}: {
  width: number;
  length: number;
}) {
  const C = usePalette();
  const { shades, discs, rods, lights } = useMemo(() => {
    const shades: BoxDef[] = [];
    const discs: BoxDef[] = [];
    const rods: BoxDef[] = [];
    const lights: Vec3[] = [];
    const xs = [-width / 2 + 3, 0, width / 2 - 3];
    for (const x of xs) {
      for (let z = -length / 2 + 3; z <= length / 2 - 3; z += 6) {
        // MARK: high-bay lamp — move/duplicate to re-space the lighting grid
        shades.push({ p: [x, 6.0, z], s: [0.9, 0.25, 0.9], c: C.dark });
        discs.push({ p: [x, 5.85, z], s: [0.7, 0.06, 0.7], c: "#fff2c4" });
        rods.push({ p: [x, 6.6, z], s: [0.04, 1.0, 0.04], c: C.dark });
      }
    }
    for (const x of [-width / 2 + 3, width / 2 - 3]) {
      for (let z = -length / 2 + 6; z <= length / 2 - 6; z += 12)
        lights.push([x, 5.6, z]);
    }
    return { shades, discs, rods, lights };
  }, [width, length, C.dark]);

  return (
    <group>
      <Boxes items={rods} metalness={0.4} roughness={0.5} />
      <Boxes items={shades} metalness={0.4} roughness={0.5} />
      <Instances limit={discs.length} range={discs.length}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          color="#fff2c4"
          emissive="#ffe9a8"
          emissiveIntensity={3}
        />
        {discs.map((d, i) => (
          <Instance key={i} position={d.p} scale={d.s} color={d.c} />
        ))}
      </Instances>
      {lights.map((p, i) => (
        <pointLight
          key={i}
          position={p}
          intensity={16}
          distance={16}
          decay={2}
          color="#ffe6b0"
        />
      ))}
    </group>
  );
}
