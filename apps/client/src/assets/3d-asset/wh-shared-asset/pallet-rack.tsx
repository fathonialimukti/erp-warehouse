import { PalletRackRow } from "./rack-instanced";

export { PalletRack } from "../PalletRack";
export { PLACEHOLDERS_PER_UNIT } from "../PalletRack";

/**
 * Rack rows for the shared warehouse kit.
 *
 * The optimized `PalletRack` GLB unit (3 bays, chipboard + wire shelves) is
 * scaled to a standard 3.0 m bay and tiled along each rack run.
 */

export interface RackRowProps {
  /** Row centre line: world X for a Z-running row, world Z for an X-running row. */
  at: number;
  /** Start of the row along its run axis (world Z or world X). */
  from: number;
  /** End of the row along its run axis. */
  to: number;
  /** Direction the row runs. Defaults to 'z' (down the warehouse length). */
  axis?: "x" | "z";
  /** Clear width of one compartment / bay (m). Sized for two 1.2 m pallets. */
  bayWidth?: number;
  levels?: number;
  levelHeight?: number;
  depth?: number;
  /** Show a pallet placeholder on every shelf. */
  showPlaceholder?: boolean;
  /** Emit invisible `pallet_placeholder.NNN` nodes for the ERP pipeline. */
  rackPlaceholderNodes?: boolean;
  /** First number for Blender-style placeholder names. */
  placeholderStart?: number;
}

/** Native (unscaled) width of one PalletRack GLB unit, measured from the GLB. */
const GLB_RACK_WIDTH = 8.3;
/** Bays contained in one GLB unit. */
const GLB_UNIT_BAYS = 3;
/** Native depth of the GLB unit (1.2 m). */
const GLB_RACK_DEPTH = 1.2;
/** Rack depth (m). Matches the 1.2 m pallet footprint. */
const TARGET_DEPTH = 1.2;

/** Place a row: Z-running rows are rotated 90° so the rack width follows Z. */
function rowPlacement(at: number, from: number, to: number, axis: "x" | "z") {
  const mid = (from + to) / 2;
  const position: [number, number, number] =
    axis === "x" ? [mid, 0, at] : [at, 0, mid];
  return { position, rotationY: axis === "x" ? 0 : Math.PI / 2 };
}

/** Number of 9 m GLB units used to tile a rack row. */
export function glbUnitsInRow(span: number, bayWidth = 3.0) {
  return Math.max(1, Math.round(span / (bayWidth * GLB_UNIT_BAYS)));
}

/** One rack row tiled from the PalletRack GLB unit. */
export function RackRow({
  at,
  from,
  to,
  axis = "z",
  bayWidth = 3.0,
  levelHeight = 1.9,
  showPlaceholder,
  rackPlaceholderNodes,
  placeholderStart = 0,
}: RackRowProps) {
  const span = Math.abs(to - from);
  // one GLB unit covers `GLB_UNIT_BAYS` bays; scale it so each bay == bayWidth.
  const scaledUnitWidth = bayWidth * GLB_UNIT_BAYS;
  const scaleX = scaledUnitWidth / GLB_RACK_WIDTH;
  // whole units, centred as a block (full bay width, no distortion)
  const count = glbUnitsInRow(span, bayWidth);
  const { position, rotationY } = rowPlacement(at, from, to, axis);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <PalletRackRow
        count={count}
        spacing={scaledUnitWidth}
        showPlaceholder={showPlaceholder}
        rackPlaceholderNodes={rackPlaceholderNodes}
        placeholderStart={placeholderStart}
        levelHeight={levelHeight}
        unitScaleX={scaleX}
        unitScaleZ={TARGET_DEPTH / GLB_RACK_DEPTH}
      />
    </group>
  );
}
