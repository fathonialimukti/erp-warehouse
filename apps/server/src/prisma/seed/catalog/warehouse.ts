import type { DbClient } from "../../../lib/prisma.js";
import { WAREHOUSE_CAPACITY } from "../config.js";

/**
 * Warehouse master rows. `totalCapacity` is read from `WAREHOUSE_CAPACITY` so the
 * master row, the storage-location plan (`steps/02-master.ts`) and the plan
 * invariant test all share one dimension source — changing rack counts there is
 * enough.
 */
export const WAREHOUSE_SEED = [
  {
    code: "WH01",
    name: "Raw Material Hub",
    address: "Eemhavenweg 40, 3089 KA Rotterdam",
  },
  {
    code: "WH02",
    name: "Production Buffer Warehouse",
    address: "Eemhavenweg 142, 3089 KA Rotterdam",
  },
  {
    code: "WH03",
    name: "Finished Goods Distribution Center",
    address: "De Werf 3, 3089 KA Rotterdam",
  },
].map((row) => ({
  ...row,
  // non-null: every seeded code above has a WAREHOUSE_CAPACITY entry
  totalCapacity: WAREHOUSE_CAPACITY[row.code]!,
}));

/** Idempotent: refreshes `address` and `totalCapacity` when the code already exists. */
export async function ensureWarehouses(
  db: DbClient,
): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  for (const row of WAREHOUSE_SEED) {
    const existing = await db.warehouse.findUnique({
      where: { code: row.code },
      select: { id: true },
    });
    if (existing) {
      await db.warehouse.update({
        where: { id: existing.id },
        data: { address: row.address, totalCapacity: row.totalCapacity },
      });
      out[row.code] = existing.id;
    } else {
      const created = await db.warehouse.create({
        data: { ...row, objectId: row.code },
      });
      out[row.code] = created.id;
    }
  }
  return out;
}
