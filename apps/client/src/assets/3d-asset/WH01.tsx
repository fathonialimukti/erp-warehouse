import { WhSharedAsset } from "./wh-shared-asset";
import type {
  PropSpec,
  WhLayoutPlaceholderProps,
} from "./wh-shared-asset/types";

/**
 * WH01 — U-shape plan (original GLB palette: dark-grey floor, safety yellow,
 * orange-red beams). Three back-to-back rack pairs down the -X side, receiving
 * lanes at the front, office / welfare block across the +Z gable, 3 docks.
 * The reference layout (24 x 60 slab).
 */

export type WH01Props = WhLayoutPlaceholderProps;

/** Props panel schema (data-driven). Fields start unset so they never override
 *  the component's own defaults until the user edits them. */
export const propSchema: PropSpec[] = [
  { key: "showPlaceholder", type: "boolean", value: false },
  { key: "lighting", type: "boolean", value: true },
];

export function Model(props: WH01Props) {
  return (
    <WhSharedAsset
      design="A"
      width={24}
      length={60}
      showPlaceholder={props.showPlaceholder ?? false}
      rackPlaceholderNodes={props.rackPlaceholderNodes ?? false}
      lighting={props.lighting ?? true}
    />
  );
}

export default Model;
