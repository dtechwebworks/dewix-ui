import { withTheme } from "../../theme/withTheme.js";
import { Button as ButtonBase } from "./Button.js";
export const Button = withTheme(ButtonBase, "Button");
export type { ButtonProps, ButtonSize, ButtonVariant } from "./Button.types.js";
