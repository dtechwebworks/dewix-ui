import { withTheme } from "../../theme/withTheme.js";
import { Badge as BadgeBase } from "./Badge.js";
export const Badge = withTheme(BadgeBase, "Badge");
export type {
  BadgeColorScheme,
  BadgeProps,
  BadgeRadius,
  BadgeSize,
  BadgeStatus,
  BadgeVariant
} from "./Badge.types.js";
