import { WhSharedAsset } from "./wh-shared-asset";
import type {
  PropSpec,
  WhLayoutPlaceholderProps,
} from "./wh-shared-asset/types";

/**
 * WH03 — racetrack plan (warm palette). A back-to-back rack pair hugs each long
 * wall around a wide central cross-dock aisle, the office sits in the
 * back-right corner, and receiving / shipping staging close both gable ends.
 * Standard 24 x 60 slab: 3 docks across the left 90%, personnel door in the
 * right 10%, emergency exit straight across at the back.
 */

export type WH03Props = WhLayoutPlaceholderProps;

export const propSchema: PropSpec[] = [
  { key: "showPlaceholder", type: "boolean", value: false },
  { key: "lighting", type: "boolean", value: true },
];

export function Model(props: WH03Props) {
  return (
    <WhSharedAsset
      design="C"
      width={24}
      length={60}
      showPlaceholder={props.showPlaceholder ?? false}
      rackPlaceholderNodes={props.rackPlaceholderNodes ?? false}
      lighting={props.lighting ?? true}
    />
  );
}

export default Model;
