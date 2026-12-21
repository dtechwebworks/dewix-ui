import { withTheme } from "../../theme/withTheme.js";
import { Input as InputBase } from "./Input.js";
export const Input = withTheme(InputBase, "Input");
export { validateInputValue } from "./Input.validation.js";
export type {
  InputProps,
  InputSize,
  InputType,
  InputValidationRules,
  ValidationRule
} from "./Input.types.js";
