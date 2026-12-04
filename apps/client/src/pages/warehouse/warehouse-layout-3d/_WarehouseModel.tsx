import * as THREE from "three";

/**
 * Shared pallet interaction payload for the 3D warehouse layout.
 *
 * The warehouse models themselves are procedural (`assets/3d-asset/WH0x`
 * via `warehouse-layout-registry.ts`) — no GLB is loaded by this page.
 */
export type PalletInteractionInfo = {
  palletId: string;
  palletNumber: string | null;
  lokasiId: string;
  storageLocationId: string | null;
  inboundTransactionItemId: string | null;
  inboundTransactionId: string | null;
  palletTypeName: string | null;
  skuName: string | null;
  point: THREE.Vector3;
  screenX: number;
  screenY: number;
  daysSinceMovement?: number | null;
  agingCategory?: string;
};

/** Aging category → hex color, shared by the 3D scene, legend, and detail modal. */
export const AGING_CATEGORY_COLORS: Record<string, string> = {
  active: "#22c55e",
  slow_moving: "#facc15",
  dead_stock: "#ef4444",
  no_data: "#94a3b8",
};

/** Resolve an aging category to its hex color (falls back to no_data). */
export function agingCategoryColor(
  category: string | undefined | null,
): string {
  if (!category) return AGING_CATEGORY_COLORS.no_data;
  return AGING_CATEGORY_COLORS[category] ?? AGING_CATEGORY_COLORS.no_data;
}
