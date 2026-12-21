import { withTheme } from "../../theme/withTheme.js";
import { Select as SelectBase } from "./Select.js";
export const Select = withTheme(SelectBase, "Select");
export type {
  MultiSelectProps,
  SelectAlign,
  SelectAppearance,
  SelectBaseProps,
  SelectDropdownWidth,
  SelectOption,
  SelectOptionGroup,
  SelectOptionItem,
  SelectOptionRenderState,
  SelectPlacement,
  SelectProps,
  SelectRef,
  SelectSize,
  SelectVariant,
  SingleSelectProps
} from "./Select.types.js";
