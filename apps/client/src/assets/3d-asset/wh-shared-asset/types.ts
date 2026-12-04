/** Shared types for the procedural warehouse kit (WH01 / WH02 / WH03). */

export type Vec3 = [number, number, number];

/** Axis-aligned floor rectangle in world X/Z. */
export interface Rect {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
}

/** One straight rack row. `at` is the row's centre line — world X for a
 *  Z-running row, world Z for an X-running row — and `from`/`to` are its
 *  extents along the run axis. */
export interface RackRun {
  at: number;
  from: number;
  to: number;
  /** Row direction. Defaults to 'z' (down the warehouse length). */
  axis?: "x" | "z";
}

/** A painted floor staging area (receiving / shipping / sort). */
export interface StageRect {
  rect: Rect;
  color: string;
  /** Painted lane count across the short axis. */
  lanes?: number;
  /** Force the lane stripes to run along X or Z. Defaults to the long axis. */
  laneAxis?: "x" | "z";
}

export type DesignId = "A" | "B" | "C";

/**
 * Props shared by the ERP floor-plan wrappers (WH01/WH02/WH03).
 * `rackPlaceholderNodes` feeds the storage-location → slot pipeline.
 */
export interface WhLayoutPlaceholderProps {
  /** Emit invisible `pallet_placeholder.NNN` nodes at every rack slot. */
  rackPlaceholderNodes?: boolean;
  /** Show visible pallet placeholders on every rack shelf (GLB variant). */
  showPlaceholder?: boolean;
  /** Mount the high-bay lighting rig (emissive fixtures + point lights). */
  lighting?: boolean;
}

export interface WhAssetProps extends WhLayoutPlaceholderProps {
  /** Which floor design to render. */
  design?: DesignId;
  /** Interior width along X (m). */
  width?: number;
  /** Interior length along Z (m). */
  length?: number;
  lines?: boolean;
  racking?: boolean;
  support?: boolean;
  equipment?: boolean;
  safety?: boolean;
  people?: boolean;
}

/** Prop schema the preview app reads to auto-populate the Props panel. */
export interface PropSpec {
  key: string;
  type: "string" | "number" | "boolean";
  value: string | number | boolean;
}

/** Everything a design needs to draw itself. */
export interface WhLayout {
  width: number;
  length: number;
  rackRuns: RackRun[];
  docks: Rect[];
  /** Personnel doors on the front (-Z) wall, in line with the dock gates. */
  sideDoors?: Rect[];
  /** Emergency personnel doors on the back (+Z) wall. */
  backDoors?: Rect[];
  stages: StageRect[];
  support: Rect;
}
