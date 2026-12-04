import { createContext, useContext, type ReactNode } from "react";

/**
 * Colour palette for the procedural warehouse kit. The base values come from the
 * original WH01 GLB (dark-grey floor, safety yellow, orange-red beams, rust,
 * blue-black uprights, light-grey steel). Each warehouse gets its own variant so
 * the three share one layout but read differently.
 */
export interface Palette {
  /** Concrete slab. */
  concrete: string;
  /** Receiving staging + aisle guide lines + dock threshold. */
  yellow: string;
  /** Shipping staging. */
  orange: string;
  /** Pedestrian walkway (the "human road"). */
  green: string;
  /** Lane stripes, room walls, walkway dashes. */
  white: string;
  /** Dock plates, bumpers, door threshold, lamp shades, rack uprights. */
  dark: string;
  /** Door jambs, rack beams / decking. */
  steel: string;
  /** Rack load beams (accent). */
  accent: string;
  /** Four light floor tints for office / tool / welfare / WC. */
  rooms: [string, string, string, string];
}

/** WH01 — the original GLB palette (dark grey + safety yellow + orange-red). */
export const WH01_PALETTE: Palette = {
  concrete: "#3a3a3a",
  yellow: "#ffcc00",
  orange: "#fd1e0a",
  green: "#2f7d4f",
  white: "#f4f6f8",
  dark: "#050719",
  steel: "#bfbfbf",
  accent: "#b64421",
  rooms: ["#8a8f98", "#c9a227", "#7d8a6a", "#8a7d8f"],
};

/** WH02 — cooler variant: blue accent instead of orange-red. */
export const WH02_PALETTE: Palette = {
  concrete: "#33373d",
  yellow: "#f2c200",
  orange: "#1f63ad",
  green: "#2e8b57",
  white: "#eef2f6",
  dark: "#0a0f1e",
  steel: "#b8bec6",
  accent: "#164a80",
  rooms: ["#8791a0", "#c9b227", "#6a8a80", "#7d7d8f"],
};

/** WH03 — warm variant: amber / rust. */
export const WH03_PALETTE: Palette = {
  concrete: "#3a3733",
  yellow: "#ffcc00",
  orange: "#e8720c",
  green: "#3a7d44",
  white: "#f7f3ec",
  dark: "#1a1207",
  steel: "#c2b8a8",
  accent: "#b64421",
  rooms: ["#9a8f80", "#c9a227", "#8a7d6a", "#8f7d7d"],
};

export const PALETTES = {
  WH01: WH01_PALETTE,
  WH02: WH02_PALETTE,
  WH03: WH03_PALETTE,
} as const;

const PaletteContext = createContext<Palette>(WH01_PALETTE);

export function PaletteProvider({
  palette,
  children,
}: {
  palette: Palette;
  children: ReactNode;
}) {
  return (
    <PaletteContext.Provider value={palette}>
      {children}
    </PaletteContext.Provider>
  );
}

/** Read the active palette from context (defaults to WH01). */
export function usePalette(): Palette {
  return useContext(PaletteContext);
}
