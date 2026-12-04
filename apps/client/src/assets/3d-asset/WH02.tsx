import { WhSharedAsset } from "./wh-shared-asset";
import type {
  PropSpec,
  WhLayoutPlaceholderProps,
} from "./wh-shared-asset/types";

/**
 * WH02 — cross-flow plan (blue palette). Racking runs ACROSS the width in the
 * front/middle of the slab, an office block sits in the back-left corner, and
 * both gable ends carry staging floors (yellow receiving at the front, orange
 * shipping at the back). Standard 24 x 60 slab: 3 docks across the left 90%,
 * personnel door in the right 10%, emergency exit straight across at the back.
 */

export type WH02Props = WhLayoutPlaceholderProps;

export const propSchema: PropSpec[] = [
  { key: "showPlaceholder", type: "boolean", value: false },
  { key: "lighting", type: "boolean", value: true },
];

export function Model(props: WH02Props) {
  return (
    <WhSharedAsset
      design="B"
      width={24}
      length={60}
      showPlaceholder={props.showPlaceholder ?? false}
      rackPlaceholderNodes={props.rackPlaceholderNodes ?? false}
      lighting={props.lighting ?? true}
    />
  );
}

export default Model;
