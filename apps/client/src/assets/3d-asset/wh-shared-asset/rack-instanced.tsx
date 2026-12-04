import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useGLTF } from "@react-three/drei";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import {
  PLACEHOLDERS_PER_UNIT,
  RackPlaceholderNodes,
  RackPlaceholders,
  type PalletRackProps,
} from "../PalletRack";

/**
 * Fast warehouse rack row.
 *
 * The source GLB is a display mesh: one 9 m unit carries ~70 separate meshes and
 * ~557k triangles, almost all of it in four repeated shelf / frame parts. A
 * warehouse with 18 tiled units therefore costs ~1.3k draw calls and 10M tris.
 *
 * Here the unit is baked once into one merged geometry per material, the four
 * ultra-dense parts are replaced by metre-accurate low-poly proxies, and every
 * tiled unit is drawn through a single InstancedMesh. The result is 5 draw
 * calls per row instead of ~70 per unit, with the same silhouettes and colours.
 *
 * `PalletRack` itself is left untouched for close-up single-unit previews.
 */

const RACK_GLB = "/ref-palletrack.glb";

/** Raw (unscaled) vertical pitch between shelves in the GLB. */
const RAW_LEVEL_PITCH = 1.1;

/** Dense shelf decks: rebuilt as a sparse grating. */
const DECK_PART = /^(?:Wire_Mesh_Shelf|Galvanised_Grid_Shelf)/;
/** Blue end frame: rebuilt from posts + rails + one brace. */
const END_FRAME_PART = /^Cube015_APPLIED001$/;

interface RackPart {
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
}

const partsCache = new WeakMap<THREE.Object3D, RackPart[]>();

function makeBox(w: number, h: number, d: number): THREE.BoxGeometry {
  return new THREE.BoxGeometry(
    Math.max(w, 0.001),
    Math.max(h, 0.001),
    Math.max(d, 0.001),
  );
}

/**
 * Sparse grating that preserves the open wire/grid look without thousands of
 * modelled wires. A perimeter frame plus a handful of cross bars reads the same
 * at warehouse distance.
 */
function gratingProxy(
  source: THREE.BufferGeometry,
  matrix: THREE.Matrix4,
): THREE.BufferGeometry[] {
  source.computeBoundingBox();
  const bounds = source.boundingBox;
  if (!bounds) return [];
  const size = bounds.getSize(new THREE.Vector3());
  const center = bounds.getCenter(new THREE.Vector3());
  const w = Math.max(size.x, 0.001);
  const h = Math.max(size.y, 0.004);
  const d = Math.max(size.z, 0.001);
  const bar = Math.max(Math.min(w, d) * 0.025, 0.008);

  const parts: THREE.BufferGeometry[] = [];
  const addBar = (bw: number, bd: number, x: number, z: number) => {
    const geometry = makeBox(bw, h, bd);
    geometry.translate(x, 0, z);
    parts.push(geometry);
  };

  // perimeter
  addBar(w, bar, 0, d / 2 - bar / 2);
  addBar(w, bar, 0, -d / 2 + bar / 2);
  addBar(bar, d, w / 2 - bar / 2, 0);
  addBar(bar, d, -w / 2 + bar / 2, 0);

  // cross bars along X
  const nx = Math.max(3, Math.round(d / 0.18));
  for (let i = 1; i < nx; i++) addBar(w, bar, 0, -d / 2 + (i * d) / nx);
  // cross bars along Z
  const nz = Math.max(2, Math.round(w / 0.25));
  for (let i = 1; i < nz; i++) addBar(bar, d, -w / 2 + (i * w) / nz, 0);

  for (const geometry of parts) {
    geometry.translate(center.x, center.y, center.z);
    geometry.applyMatrix4(matrix);
  }
  return parts;
}

/** Low-poly stand-in for the ornate blue end frame. */
function frameProxy(
  source: THREE.BufferGeometry,
  matrix: THREE.Matrix4,
): THREE.BufferGeometry[] {
  source.computeBoundingBox();
  const bounds = source.boundingBox;
  if (!bounds) return [];
  const size = bounds.getSize(new THREE.Vector3());
  const center = bounds.getCenter(new THREE.Vector3());
  const w = Math.max(size.x, 0.001);
  const h = Math.max(size.y, 0.001);
  const d = Math.max(size.z, 0.001);
  // Slim uprights, matching the reference frame. The original silver bracing
  // (kept below) supplies the diagonals; adding blue rails/diagonals here makes
  // the frame look like scaffolding.
  const post = Math.max(w * 0.025, 0.02);
  const depth = Math.max(d * 0.08, 0.02);
  const postX = w / 2 - post / 2;
  const postZ = d / 2 - depth / 2;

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

  // four uprights (front and back) which hold the silver bracing
  for (const x of [-postX, postX]) {
    for (const z of [-postZ, postZ]) {
      add(makeBox(post, h, depth), x, 0, z);
      // small foot plate
      add(
        makeBox(post * 2.2, h * 0.014, depth * 1.8),
        x,
        -h / 2 + h * 0.007,
        z,
      );
    }
  }

  for (const geometry of parts) {
    geometry.translate(center.x, center.y, center.z);
    geometry.applyMatrix4(matrix);
  }
  return parts;
}

/**
 * mergeGeometries needs matching attribute sets and index state. Everything is
 * normalised to indexed position/normal/uv before merging.
 */
function normalizeGeometry(geometry: THREE.BufferGeometry) {
  for (const name of Object.keys(geometry.attributes)) {
    if (name !== "position" && name !== "normal" && name !== "uv") {
      geometry.deleteAttribute(name);
    }
  }
  const position = geometry.getAttribute("position");
  if (!position) return;
  if (!geometry.getAttribute("normal")) geometry.computeVertexNormals();
  if (!geometry.getAttribute("uv")) {
    geometry.setAttribute(
      "uv",
      new THREE.BufferAttribute(new Float32Array(position.count * 2), 2),
    );
  }
  if (!geometry.index) {
    const index = new Uint32Array(position.count);
    for (let i = 0; i < index.length; i++) index[i] = i;
    geometry.setIndex(new THREE.BufferAttribute(index, 1));
  }
  geometry.clearGroups();
}

/** Bake one rack unit into one merged geometry per material. */
function buildParts(scene: THREE.Object3D): RackPart[] {
  const cached = partsCache.get(scene);
  if (cached) return cached;

  scene.updateMatrixWorld(true);
  // The GLB wraps the unit in a parent node with its own offset/scale
  // (`pallet_rack002`: -2,0,9 and y=1.4). The gltfjsx preview replaces that
  // wrapper with its own centred, level-height-scaled group, so bake every mesh
  // relative to the wrapper — not to the scene root.
  const wrapper = scene.children[0] ?? scene;
  const toUnit = new THREE.Matrix4().copy(wrapper.matrixWorld).invert();
  const unitMatrix = new THREE.Matrix4();

  const buckets = new Map<
    string,
    { material: THREE.Material; geometries: THREE.BufferGeometry[] }
  >();

  const push = (
    material: THREE.Material,
    geometry: THREE.BufferGeometry | null,
  ) => {
    if (!geometry) return;
    normalizeGeometry(geometry);
    const bucket = buckets.get(material.uuid);
    if (bucket) bucket.geometries.push(geometry);
    else buckets.set(material.uuid, { material, geometries: [geometry] });
  };

  scene.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (!mesh.isMesh || !mesh.geometry) return;
    const material = Array.isArray(mesh.material)
      ? mesh.material[0]
      : mesh.material;
    if (!material) return;
    const name = mesh.name || mesh.geometry.name || "";
    unitMatrix.multiplyMatrices(toUnit, mesh.matrixWorld);

    if (END_FRAME_PART.test(name)) {
      for (const geometry of frameProxy(mesh.geometry, unitMatrix)) {
        push(material, geometry);
      }
    } else if (DECK_PART.test(name)) {
      for (const geometry of gratingProxy(mesh.geometry, unitMatrix)) {
        push(material, geometry);
      }
    } else {
      // Structural parts (uprights, orange step beams, chipboard decks) keep
      // their original geometry — merging already collapses them into a few
      // draw calls, and their silhouette matters more than their triangle cost.
      const geometry = mesh.geometry.clone();
      geometry.applyMatrix4(unitMatrix);
      push(material, geometry);
    }
  });

  const parts: RackPart[] = [];
  for (const { material, geometries } of buckets.values()) {
    const merged = mergeGeometries(geometries, false);
    for (const geometry of geometries) geometry.dispose();
    if (merged) parts.push({ geometry: merged, material });
  }

  partsCache.set(scene, parts);
  return parts;
}

function InstancedPart({
  part,
  matrices,
}: {
  part: RackPart;
  matrices: THREE.Matrix4[];
}) {
  const ref = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    matrices.forEach((matrix, index) => mesh.setMatrixAt(index, matrix));
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [matrices]);

  return (
    <instancedMesh
      ref={ref}
      args={[part.geometry, part.material, matrices.length]}
      dispose={null}
    />
  );
}

export interface PalletRackRowProps extends Pick<
  PalletRackProps,
  | "levelHeight"
  | "unitScaleX"
  | "unitScaleZ"
  | "showPlaceholder"
  | "rackPlaceholderNodes"
  | "placeholderStart"
> {
  /** Number of tiled GLB units in the row. */
  count: number;
  /** Spacing between unit origins, in world metres (pre-row-rotation). */
  spacing: number;
}

/** One row of tiled rack units, instanced from a merged rack unit. */
export function PalletRackRow({
  count,
  spacing,
  levelHeight = 1.9,
  unitScaleX = 1,
  unitScaleZ = 1,
  showPlaceholder = false,
  rackPlaceholderNodes = false,
  placeholderStart = 0,
}: PalletRackRowProps) {
  const { scene } = useGLTF(RACK_GLB) as unknown as { scene: THREE.Object3D };
  const parts = useMemo(() => buildParts(scene), [scene]);

  const matrices = useMemo(() => {
    const scaleY = levelHeight / RAW_LEVEL_PITCH;
    const scale = new THREE.Vector3(unitScaleX, scaleY, unitScaleZ);
    const quaternion = new THREE.Quaternion();
    return Array.from({ length: count }, (_, index) => {
      const x = (index - (count - 1) / 2) * spacing;
      return new THREE.Matrix4().compose(
        new THREE.Vector3(x, 0, 0),
        quaternion,
        scale,
      );
    });
  }, [count, spacing, levelHeight, unitScaleX, unitScaleZ]);

  return (
    <group>
      {parts.map((part) => (
        <InstancedPart
          key={part.material.uuid}
          part={part}
          matrices={matrices}
        />
      ))}
      {showPlaceholder &&
        matrices.map((matrix, index) => {
          const position = new THREE.Vector3();
          const quaternion = new THREE.Quaternion();
          const scale = new THREE.Vector3();
          matrix.decompose(position, quaternion, scale);
          return (
            <group key={index} position={position} scale={scale}>
              <RackPlaceholders
                levelHeight={levelHeight}
                unitScaleX={unitScaleX}
                unitScaleZ={unitScaleZ}
                placeholderStart={
                  placeholderStart + index * PLACEHOLDERS_PER_UNIT
                }
                pulse={index === 0}
              />
            </group>
          );
        })}

      {rackPlaceholderNodes && (
        <group name="PalletPlaceholderNodes">
          {matrices.map((matrix, index) => {
            const position = new THREE.Vector3();
            const quaternion = new THREE.Quaternion();
            const scale = new THREE.Vector3();
            matrix.decompose(position, quaternion, scale);
            return (
              <group key={index} position={position} scale={scale}>
                <RackPlaceholderNodes
                  unitScaleX={unitScaleX}
                  placeholderStart={
                    placeholderStart + index * PLACEHOLDERS_PER_UNIT
                  }
                />
              </group>
            );
          })}
        </group>
      )}
    </group>
  );
}
