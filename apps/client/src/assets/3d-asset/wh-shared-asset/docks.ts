/**
 * General front/back door standard for every 24 x 60 m warehouse.
 *
 * Front elevation (the dock face), viewed from outside the front:
 *
 *   |<---------------- 90% dock zone (21.6 m) -------------->|<-- 10% -->|
 *   |  [ dock 1 ]    [ dock 2 ]    [ dock 3 ]               | [ people ] |
 *  -12                    -7.75         -1.2          5.35  9.6   10.8  12
 *
 * The interior floor plans put this face on their -Z wall. The exterior scene
 * is rotated 180° so its sheds' dock faces also point to world -Z, with local
 * X negated so the world door positions match the interiors.
 *
 * The back wall carries a single emergency exit directly opposite the front
 * personnel door, so the green pedestrian line runs straight through the
 * building from front door to emergency exit.
 *
 * These constants are shared by the interior WH01/02/03 plans and by the
 * exterior shed shells so gates and doors line up inside and out.
 */

/** Clear width of one dock (roller) door (m). 3 doors fill the 90% zone. */
export const DOCK_WIDTH = 4.6;

/** Centre X of each dock door across the left 90% of the frontage. */
export const DOCK_CENTERS = [-7.75, -1.2, 5.35];

/** Centre X of the regular personnel door in the right 10% zone. */
export const FRONT_PERSONNEL_X = 10.8;

/** Centre X of the emergency personnel door on the back wall — directly
 *  opposite the front door so the green walkway is one straight line. */
export const BACK_PERSONNEL_X = FRONT_PERSONNEL_X;

/** Clear width of a personnel door (m). */
export const PERSONNEL_WIDTH = 1.0;

/** Right edge of the 90% dock zone / start of the 10% personnel zone (m). */
export const DOCK_ZONE_END = 9.6;
