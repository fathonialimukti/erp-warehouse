import type { ComponentType } from "react";
import WH01Model from "./WH01";
import WH02Model from "./WH02";
import WH03Model from "./WH03";
import type { WhLayoutPlaceholderProps } from "./wh-shared-asset/types";

/**
 * Floor-plan models for the 3D warehouse layout page.
 *
 * Each objectId resolves to a 24 x 60 m floor plan (design A/B/C) using the
 * optimized GLB rack kit. The models emit invisible `pallet_placeholder.NNN`
 * nodes so the existing placeholder → storage-location pipeline keeps working:
 *   DB `WHxx/RACK/NNNN` → `pallet_placeholder.NNN`
 *
 * The plans are rack-only — no `floor_placeholder.*` nodes are generated.
 */
export interface WarehouseLayoutEntry {
  /** Stable id used to remount the scene when the warehouse changes. */
  objectId: string;
  /** Procedural floor-plan model for this warehouse. */
  Model: ComponentType<WhLayoutPlaceholderProps>;
}

const REGISTRY: Record<string, WarehouseLayoutEntry> = {
  WH01: {
    objectId: "WH01",
    Model: WH01Model,
  },
  WH02: {
    objectId: "WH02",
    Model: WH02Model,
  },
  WH03: {
    objectId: "WH03",
    Model: WH03Model,
  },
};

const FALLBACK_LAYOUT = REGISTRY["WH01"] as WarehouseLayoutEntry;

/**
 * Returns the layout entry for the given warehouse objectId.
 * Falls back to WH01 if the objectId is not registered.
 */
export function resolveWarehouseLayout(
  objectId?: string | null,
): WarehouseLayoutEntry {
  if (!objectId) return FALLBACK_LAYOUT;
  return REGISTRY[objectId] ?? FALLBACK_LAYOUT;
}
