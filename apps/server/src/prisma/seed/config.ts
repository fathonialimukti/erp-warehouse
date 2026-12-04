export const CAMPUS = {
  company: "Nexus Electronics BV",
  campusName: "Rotterdam Eemhaven Campus",
  addressBase: "Eemhavenweg 40, 3089 KA Rotterdam",
  country: "NL",
};

export const WAREHOUSE_CAPACITY: Record<string, number> = {
  WH01: 324, // Raw Material Hub (rack slots)
  WH02: 216, // Production Buffer (returns/quality/e-waste)
  WH03: 288, // Finished Goods DC
};

export const SEED_KEYS = {
  plan: "nexus.plan.v1",
  receipt: "nexus.receipt.v1",
  shipment: "nexus.shipment.v1",
  internal: "nexus.internal.v1",
} as const;
