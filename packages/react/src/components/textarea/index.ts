import { withTheme } from "../../theme/withTheme.js";
import { Textarea as TextareaBase } from "./Textarea.js";
export const Textarea = withTheme(TextareaBase, "Textarea");
export type {
  TextareaProps,
  TextareaResize,
  TextareaSize
} from "./Textarea.types.js";
