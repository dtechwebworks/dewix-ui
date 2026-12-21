import { withTheme } from "../../theme/withTheme.js";
import { Combobox as ComboboxBase } from "./Combobox.js";
export const Combobox = withTheme(ComboboxBase, "Combobox");
export type {
  ComboboxAlign,
  ComboboxBaseProps,
  ComboboxOption,
  ComboboxPlacement,
  ComboboxProps,
  ComboboxSize,
  ComboboxStyleProps,
  ComboboxVariant,
  MultipleComboboxProps,
  SingleComboboxProps,
} from "./Combobox.types.js";
