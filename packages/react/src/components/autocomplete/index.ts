import { withTheme } from "../../theme/withTheme.js";
import { Autocomplete as AutocompleteBase } from "./Autocomplete.js";
export const Autocomplete = withTheme(AutocompleteBase, "Autocomplete");
export type {
  AutocompleteAlign,
  AutocompleteMatchMode,
  AutocompletePlacement,
  AutocompleteProps,
  AutocompleteSize,
  AutocompleteStyleProps,
  AutocompleteSuggestion,
  AutocompleteSuggestionItem,
  AutocompleteVariant,
} from "./Autocomplete.types.js";
