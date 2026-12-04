import { useMemo } from "react";
import { FloorSlab, FloorLines } from "./floor";
import { RackRow, glbUnitsInRow, PLACEHOLDERS_PER_UNIT } from "./pallet-rack";
import { Dock, Stage, SideDoor } from "./zones";
import { SupportBlock, type Room } from "./support";
import { HighBayLights } from "./lighting";
import { PaletteProvider, PALETTES, type Palette } from "./palette";
import {
  BACK_PERSONNEL_X,
  DOCK_CENTERS,
  DOCK_WIDTH,
  FRONT_PERSONNEL_X,
  PERSONNEL_WIDTH,
} from "./docks";
import type {
  DesignId,
  RackRun,
  Rect,
  StageRect,
  WhAssetProps,
  WhLayout,
} from "./types";

export * from "./types";
export { PalletRack, RackRow } from "./pallet-rack";
export { SupportBlock } from "./support";
export { HighBayLights } from "./lighting";
export {
  PaletteProvider,
  PALETTES,
  WH01_PALETTE,
  WH02_PALETTE,
  WH03_PALETTE,
  usePalette,
} from "./palette";
export type { Palette } from "./palette";

/**
 * Lay out an office / welfare block as four rooms off a central 1.5 m corridor
 * running along the block's long axis. Rooms are sized from the block itself
 * (min ~3 m deep), so an 8-10 m deep block gets usable 15-25 m² rooms instead
 * of a row of shallow slices.
 */
function makeRooms(rect: Rect, tints: readonly string[]): Room[] {
  const w = rect.x1 - rect.x0;
  const d = rect.z1 - rect.z0;
  const corr = 1.5;
  const rooms: Room[] = [];
  let i = 0;

  if (w >= d) {
    // corridor runs along X, centred in Z; two rooms on each side
    const cz0 = rect.z0 + (d - corr) / 2;
    const cz1 = cz0 + corr;
    const xm = (rect.x0 + rect.x1) / 2;
    for (const [x0, x1] of [
      [rect.x0, xm],
      [xm, rect.x1],
    ]) {
      rooms.push({ rect: { x0, x1, z0: rect.z0, z1: cz0 }, color: tints[i++] });
      rooms.push({ rect: { x0, x1, z0: cz1, z1: rect.z1 }, color: tints[i++] });
    }
  } else {
    // corridor runs along Z, centred in X; two rooms on each side
    const cx0 = rect.x0 + (w - corr) / 2;
    const cx1 = cx0 + corr;
    const zm = (rect.z0 + rect.z1) / 2;
    for (const [z0, z1] of [
      [rect.z0, zm],
      [zm, rect.z1],
    ]) {
      rooms.push({ rect: { x0: rect.x0, x1: cx0, z0, z1 }, color: tints[i++] });
      rooms.push({ rect: { x0: cx1, x1: rect.x1, z0, z1 }, color: tints[i++] });
    }
  }
  return rooms;
}

/** Rack depth (m) — must match TARGET_DEPTH in pallet-rack.tsx (1.2 m pallet). */
const RACK_DEPTH = 1.2;

/** Centre-to-centre spacing of a back-to-back pair. */
const PAIR_HALF = RACK_DEPTH / 2 + 0.03;

/** A back-to-back rack pair running along Z, centred on world X `c`. */
function zPair(c: number, from: number, to: number): RackRun[] {
  return [c - PAIR_HALF, c + PAIR_HALF].map((at) => ({
    at,
    from,
    to,
    axis: "z" as const,
  }));
}

/** A back-to-back rack pair running along X, centred on world Z `c`. */
function xPair(c: number, from: number, to: number): RackRun[] {
  return [c - PAIR_HALF, c + PAIR_HALF].map((at) => ({
    at,
    from,
    to,
    axis: "x" as const,
  }));
}

/** Dock + personnel door floor plates for a design's front (-Z) wall and the
 *  emergency door on the back (+Z) wall. The same standard drives the exterior
 *  shed shells, so inside and outside line up. */
function frontDoors(hl: number, gable: number) {
  const docks: Rect[] = DOCK_CENTERS.map((cx) => ({
    x0: cx - DOCK_WIDTH / 2,
    x1: cx + DOCK_WIDTH / 2,
    z0: -hl,
    z1: -hl + gable,
  }));
  const sideDoors: Rect[] = [
    {
      x0: FRONT_PERSONNEL_X - PERSONNEL_WIDTH / 2,
      x1: FRONT_PERSONNEL_X + PERSONNEL_WIDTH / 2,
      z0: -hl,
      z1: -hl + gable,
    },
  ];
  const backDoors: Rect[] = [
    {
      x0: BACK_PERSONNEL_X - PERSONNEL_WIDTH / 2,
      x1: BACK_PERSONNEL_X + PERSONNEL_WIDTH / 2,
      z0: hl - gable,
      z1: hl,
    },
  ];
  return { docks, sideDoors, backDoors };
}

/**
 * WH01 — U-shape: three back-to-back rack pairs down the -X side, receiving
 * lanes at the front, office / welfare block across the right side of the +Z
 * gable with a clear walkway strip to the back emergency door, 3 docks.
 */
function buildLayoutA(width: number, length: number, C: Palette): WhLayout {
  const hw = width / 2;
  const hl = length / 2;
  const gable = 0.8; // dock plate depth at the gable
  const { docks, sideDoors, backDoors } = frontDoors(hl, gable);

  // Rack pairs on the -X side. The run is 27 m so the 3 tiled GLB units
  // (9 m each) fit exactly from -6.5 to 20.5.
  const rackRuns: RackRun[] = [1.85, -3.45, -8.75].flatMap((c) =>
    zPair(c, -6.5, 20.5),
  );
  const stages: StageRect[] = [
    // staging stops at -8.5, leaving a 2 m aisle before the racks (-6.5);
    // lane stripes run along Z toward the racks (temporary pallet bays).
    {
      rect: { x0: -hw + 1, x1: hw - 1.7, z0: -hl + gable, z1: -8.5 },
      color: C.yellow,
      lanes: 6,
      laneAxis: "z",
    },
  ];
  // office block across the right side of the +Z gable, held 1.8 m off the +X
  // wall so the walkway runs straight past it to the back emergency door;
  // 16.2 x 8 m (~130 m2, ~9% of the floor) with a central corridor
  const support: Rect = { x0: -6, x1: hw - 1.8, z0: hl - 8, z1: hl };
  return {
    width,
    length,
    rackRuns,
    docks,
    sideDoors,
    backDoors,
    stages,
    support,
  };
}

/**
 * WH02 — Cross-flow: racking runs ACROSS the width (X) in the front/middle of
 * the slab, an office block sits in the back-left corner, and both gable ends
 * carry staging floors (yellow receiving at the front, orange shipping at the
 * back). 3 docks, with the back emergency exit on the right-hand walkway.
 */
function buildLayoutB(width: number, length: number, C: Palette): WhLayout {
  const hw = width / 2;
  const hl = length / 2;
  const gable = 0.8;
  const { docks, sideDoors, backDoors } = frontDoors(hl, gable);

  // three horizontal pairs in the front/middle, 18 m wide (2 GLB units)
  const rackRuns: RackRun[] = [-12, -4, 4].flatMap((c) => xPair(c, -9, 9));
  const stages: StageRect[] = [
    {
      rect: { x0: -hw + 1, x1: hw - 1, z0: -hl + gable, z1: -17 },
      color: C.yellow,
      lanes: 8,
      laneAxis: "z",
    },
    {
      rect: { x0: -hw + 1, x1: hw - 1, z0: 11, z1: 19.5 },
      color: C.orange,
      lanes: 8,
      laneAxis: "z",
    },
  ];
  // office block in the back-left corner, clear of the right-hand walkway that
  // links the front personnel door to the back emergency exit; 12 x 9.5 m
  // (~114 m2, ~8% of the floor) with a central corridor
  const support: Rect = { x0: -hw, x1: 0, z0: hl - 9.5, z1: hl };
  return {
    width,
    length,
    rackRuns,
    docks,
    sideDoors,
    backDoors,
    stages,
    support,
  };
}

/**
 * WH03 — Racetrack: a back-to-back rack pair hugs each long wall, leaving a
 * wide central cross-dock aisle. The office sits in the back-right corner,
 * receiving fills the front and shipping sits back-left; the back emergency
 * exit lands at the end of the right-hand green walkway. 3 docks.
 */
function buildLayoutC(width: number, length: number, C: Palette): WhLayout {
  const hw = width / 2;
  const hl = length / 2;
  const gable = 0.8;
  const { docks, sideDoors, backDoors } = frontDoors(hl, gable);

  // one pair down each side wall, 36 m long (4 GLB units exactly)
  const rackRuns: RackRun[] = [-7.5, 7.5].flatMap((c) => zPair(c, -16, 20));
  const stages: StageRect[] = [
    {
      rect: { x0: -hw + 1, x1: hw - 1, z0: -hl + gable, z1: -23.5 },
      color: C.yellow,
      lanes: 6,
      laneAxis: "z",
    },
    {
      rect: { x0: -hw + 2, x1: -2, z0: 23.5, z1: hl - gable },
      color: C.orange,
      lanes: 4,
      laneAxis: "z",
    },
  ];
  // office block in the back-right corner, held off the +X wall so the walkway
  // reaches the back emergency door; 11.2 x 9.5 m (~106 m2, ~7% of the floor)
  // with a central corridor; the back-left corner carries the shipping floor
  const support: Rect = { x0: -1, x1: hw - 1.8, z0: hl - 9.5, z1: hl };
  return {
    width,
    length,
    rackRuns,
    docks,
    sideDoors,
    backDoors,
    stages,
    support,
  };
}

function buildLayout(
  design: DesignId,
  width: number,
  length: number,
  C: Palette,
): WhLayout {
  if (design === "B") return buildLayoutB(width, length, C);
  if (design === "C") return buildLayoutC(width, length, C);
  return buildLayoutA(width, length, C);
}

/**
 * WhSharedAsset — the shared warehouse floor-plan kit.
 * No walls, no roof, no props: just the slab, painted floors, optimized GLB
 * racking, docks, doors and support rooms. Each design gets its own plan
 * (U-shape / cross-flow / racetrack) and colour palette so they never read
 * as the same warehouse.
 */
export function WhSharedAsset(props: WhAssetProps) {
  const {
    design = "A",
    width = 24,
    length = 60,
    lines = true,
    racking = true,
    support = true,
    showPlaceholder = false,
    rackPlaceholderNodes = false,
    lighting = false,
  } = props;

  const palette =
    design === "B"
      ? PALETTES.WH02
      : design === "C"
        ? PALETTES.WH03
        : PALETTES.WH01;
  const layout = useMemo(
    () => buildLayout(design, width, length, palette),
    [design, width, length, palette],
  );
  const rooms = useMemo(
    () => (support ? makeRooms(layout.support, palette.rooms) : []),
    [support, layout.support, palette.rooms],
  );
  // Sequential Blender-style placeholder numbers per model: each row starts
  // where the previous row's tiled units ended.
  const numberedRuns = useMemo(() => {
    let cursor = 0;
    return layout.rackRuns.map((run) => {
      const start = cursor;
      cursor +=
        glbUnitsInRow(Math.abs(run.to - run.from)) * PLACEHOLDERS_PER_UNIT;
      return { run, start };
    });
  }, [layout.rackRuns]);

  return (
    <PaletteProvider palette={palette}>
      <group>
        {/* A — floor slab (the only structure) */}
        <FloorSlab width={width} length={length} />

        {/* painted staging floors (receiving = yellow) */}
        {lines &&
          layout.stages.map((s, i) => <Stage key={`stage-${i}`} {...s} />)}

        {/* docks + front personnel door + back emergency exit */}
        {layout.docks.map((d, i) => (
          <Dock key={`dock-${i}`} rect={d} />
        ))}
        {layout.sideDoors?.map((d, i) => (
          <SideDoor key={`side-${i}`} rect={d} />
        ))}
        {layout.backDoors?.map((d, i) => (
          <SideDoor key={`back-${i}`} rect={d} />
        ))}

        {/* aisle guide lines + pedestrian walkway (drawn above the stage paint) */}
        {lines && layout.rackRuns.length > 0 && (
          <FloorLines
            width={width}
            length={length}
            rackRuns={layout.rackRuns}
            rackDepth={RACK_DEPTH}
          />
        )}

        {/* empty racking; placeholder numbering continues across rows */}
        {racking &&
          numberedRuns.map(({ run: r, start }, i) => (
            <RackRow
              key={`rack-${i}`}
              at={r.at}
              from={r.from}
              to={r.to}
              axis={r.axis}
              showPlaceholder={showPlaceholder}
              rackPlaceholderNodes={rackPlaceholderNodes}
              placeholderStart={start}
            />
          ))}

        {/* support block (office / tool / welfare / WC) opening onto the walkway */}
        {support && <SupportBlock rooms={rooms} />}

        {/* high-bay lighting grid — same 24 x 60 extent as the slab */}
        {lighting && <HighBayLights width={width} length={length} />}
      </group>
    </PaletteProvider>
  );
}
