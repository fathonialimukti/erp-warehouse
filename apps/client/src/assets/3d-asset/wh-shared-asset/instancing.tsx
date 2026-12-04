import { Instances, Instance } from "@react-three/drei";
import type { Vec3 } from "./types";

/** A single box instance definition. */
export interface BoxDef {
  p: Vec3;
  s: Vec3;
  r?: Vec3;
  c?: string;
}

/** Instanced unit-box batch (one draw call). */
export function Boxes({
  items,
  metalness = 0.15,
  roughness = 0.7,
  castShadow = false,
  receiveShadow = false,
}: {
  items: BoxDef[];
  metalness?: number;
  roughness?: number;
  castShadow?: boolean;
  receiveShadow?: boolean;
}) {
  if (items.length === 0) return null;
  return (
    <Instances
      limit={items.length}
      range={items.length}
      castShadow={castShadow}
      receiveShadow={receiveShadow}
    >
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial metalness={metalness} roughness={roughness} />
      {items.map((d, i) => (
        <Instance
          key={i}
          position={d.p}
          scale={d.s}
          rotation={d.r}
          color={d.c}
        />
      ))}
    </Instances>
  );
}

/** Instanced unit-cylinder batch (one draw call). */
export function Cylinders({
  items,
  metalness = 0.25,
  roughness = 0.6,
  castShadow = false,
}: {
  items: BoxDef[];
  metalness?: number;
  roughness?: number;
  castShadow?: boolean;
}) {
  if (items.length === 0) return null;
  return (
    <Instances
      limit={items.length}
      range={items.length}
      castShadow={castShadow}
    >
      <cylinderGeometry args={[0.5, 0.5, 1, 12]} />
      <meshStandardMaterial metalness={metalness} roughness={roughness} />
      {items.map((d, i) => (
        <Instance
          key={i}
          position={d.p}
          scale={d.s}
          rotation={d.r}
          color={d.c}
        />
      ))}
    </Instances>
  );
}
