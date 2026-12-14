import { Suspense, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { Environment, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { useQuery } from "@tanstack/react-query";
import { useReducedMotion } from "framer-motion";
import { Model as WH01Model } from "../../assets/3d-asset/WH01";
import { CartonOnPallet } from "../../assets/3d-asset/CartonOnPallet";
import { CrateOnPallet } from "../../assets/3d-asset/CrateOnPallet";
import { DrumOnPallet } from "../../assets/3d-asset/DrumOnPallet";
import { IBCOnPallet } from "../../assets/3d-asset/IBCOnPallet";
import { SackOnPallet } from "../../assets/3d-asset/SackOnPallet";
import { BrickOnPallet } from "../../assets/3d-asset/BrickOnPallet";
import { resolvePalletObjectId } from "../../components/PalletObjectViewer";
import { trpcClient } from "../../lib/trpc";

/** BrickOnPallet takes flat positions instead of the transforms API — adapter for instanced groups. */
function BrickOnPalletGroup({
  transforms,
}: {
  transforms?: {
    position: [number, number, number];
    rotation?: [number, number, number];
  }[];
}) {
  return <BrickOnPallet positions={transforms?.map((t) => t.position)} />;
}

const OBJECT_COMPONENT_MAP: Record<
  string,
  React.ComponentType<{
    transforms?: {
      position: [number, number, number];
      rotation?: [number, number, number];
    }[];
  }>
> = {
  CartonOnPallet,
  CrateOnPallet,
  DrumOnPallet,
  IBCOnPallet,
  SackOnPallet,
  BrickOnPallet: BrickOnPalletGroup,
};

function normalizeName(name: string) {
  return name.toLowerCase().replace(/[\s-]+/g, "_");
}

/** Extracts canonical placeholder name, e.g. pallet_placeholder001 → pallet_placeholder.001 */
function extractAnyPlaceholderName(rawName: string): string | null {
  const normalized = normalizeName(rawName);
  const match = normalized.match(/^(.+_placeholder).*?(\d{1,3})(?!.*\d)/);
  if (!match) return null;
  return `${match[1]}.${match[2].padStart(3, "0")}`;
}

/** DB ID WH01/RACK/0062 → pallet_placeholder.062 */
const TYPE_TO_PLACEHOLDER: Record<string, string> = {
  rack: "pallet",
  floor: "floor",
};

function locationIdToPlaceholderName(locationId: string): string | null {
  const fromGLB = extractAnyPlaceholderName(locationId);
  if (fromGLB) return fromGLB;
  const dbMatch = locationId.match(/^[^/]+\/([^/]+)\/(\d+)$/i);
  if (!dbMatch) return null;
  const rawType = dbMatch[1].toLowerCase();
  const prefix = TYPE_TO_PLACEHOLDER[rawType] ?? rawType;
  const num = parseInt(dbMatch[2], 10);
  return `${prefix}_placeholder.${String(num).padStart(3, "0")}`;
}

const LANDING_SCALE = 1.2;

type PlaceholderTransform = {
  position: [number, number, number];
  rotation: [number, number, number];
};

type PlaceholderMap = Map<string, PlaceholderTransform>;

/**
 * Collects every `*_placeholder.*` node under `root` into one map keyed by the
 * canonical name (`pallet_placeholder.001`, ...). The root is traversed through
 * world matrices because the procedural kit nests slots under rotated rack rows.
 */
function collectPlaceholderTransforms(root: THREE.Object3D): PlaceholderMap {
  const map: PlaceholderMap = new Map();
  const pos = new THREE.Vector3();
  const quat = new THREE.Quaternion();
  const scale = new THREE.Vector3();
  const euler = new THREE.Euler();
  root.updateMatrixWorld(true);
  root.traverse((obj) => {
    const canonical = extractAnyPlaceholderName(obj.name);
    if (!canonical || map.has(canonical)) return;
    obj.matrixWorld.decompose(pos, quat, scale);
    euler.setFromQuaternion(quat, "XYZ");
    map.set(canonical, {
      position: [pos.x, pos.y, pos.z],
      rotation: [euler.x, euler.y, euler.z],
    });
  });
  return map;
}

/**
 * Procedural WH01 floor plan (24 x 60, design A). The group carries
 * LANDING_SCALE, so the collected world matrices are already in hero space and
 * the live pallets render as unscaled siblings of this group.
 */
function ProceduralWarehouse({
  onPlaceholders,
}: {
  onPlaceholders: (map: PlaceholderMap) => void;
}) {
  const groupRef = useRef<THREE.Group>(null);

  // Runs inside the Canvas, after the procedural rack slots have committed.
  useLayoutEffect(() => {
    const root = groupRef.current;
    if (!root) return;
    onPlaceholders(collectPlaceholderTransforms(root));
  }, [onPlaceholders]);

  return (
    <group ref={groupRef} scale={[LANDING_SCALE, LANDING_SCALE, LANDING_SCALE]}>
      {/* Emits the invisible `pallet_placeholder.NNN` nodes the DB rows map onto */}
      <WH01Model rackPlaceholderNodes />
    </group>
  );
}

export function LandingHeroScene() {
  // The hero's only animation is the slow orbit. Reduced motion keeps the
  // same framing but renders on demand instead of pinning the frame loop.
  const reduceMotion = useReducedMotion();

  // Fetch live WH01 data from the server (public endpoint, no auth required)
  const { data: sceneData } = useQuery({
    queryKey: ["landingScene"],
    queryFn: () => trpcClient.landing.getScene.query(),
    staleTime: 60_000,
  });

  const [placeholderMap, setPlaceholderMap] = useState<PlaceholderMap>(
    () => new Map(),
  );

  // Build per-objectId groups of transforms for instanced rendering
  const palletGroups = useMemo(() => {
    const map = new Map<
      string,
      {
        position: [number, number, number];
        rotation: [number, number, number];
      }[]
    >();
    const sourceRows = sceneData?.locations ?? [];
    for (const row of sourceRows) {
      if (!row.pallet) continue;
      const placeholderName = locationIdToPlaceholderName(row.id);
      if (!placeholderName) continue;
      const transform = placeholderMap.get(placeholderName);
      if (!transform) continue;
      const objectId = resolvePalletObjectId(
        row.pallet.sku?.objectId,
        row.pallet.sku?.packageName,
      );
      if (!map.has(objectId)) map.set(objectId, []);
      map.get(objectId)!.push(transform);
    }
    return Array.from(map.entries());
  }, [sceneData?.locations, placeholderMap]);

  return (
    <Canvas
      camera={{ position: [22, 16, 22], fov: 45 }}
      frameloop={reduceMotion ? "demand" : "always"}
      gl={{ antialias: true, alpha: true }}
      dpr={[1, 2]}
      style={{ background: "transparent", width: "100%", height: "100%" }}
    >
      <ambientLight intensity={0.6} />
      <directionalLight position={[15, 20, 10]} intensity={1.0} />
      <directionalLight
        position={[-8, 8, -12]}
        intensity={0.4}
        color="#93c5fd"
      />
      <Suspense fallback={null}>
        {/* Environment map for the metallic racking; the kit's own high-bay
            point lights sit on top (WH01 mounts them by default). */}
        <Environment files="/hdri/potsdamer_platz_1k.hdr" />
        <ProceduralWarehouse onPlaceholders={setPlaceholderMap} />
        {/* Live pallets: one instanced-mesh per pallet type, as siblings of scaled group */}
        {palletGroups.map(([objectId, transforms]) => {
          const Component = OBJECT_COMPONENT_MAP[objectId] ?? CartonOnPallet;
          return <Component key={objectId} transforms={transforms} />;
        })}
      </Suspense>
      <OrbitControls
        target={[0, 1.5, 0]}
        autoRotate={!reduceMotion}
        autoRotateSpeed={0.6}
        enableZoom={false}
        enablePan={false}
        minPolarAngle={Math.PI / 5}
        maxPolarAngle={Math.PI / 2.4}
      />
    </Canvas>
  );
}
