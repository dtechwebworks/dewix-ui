import { withTheme } from "../../theme/withTheme.js";
import { Avatar as AvatarBase } from "./Avatar.js";
import { AvatarGroup as AvatarGroupBase } from "./AvatarGroup.js";
export { getAvatarInitials } from "./Avatar.js";
export const Avatar = withTheme(AvatarBase, "Avatar");
export const AvatarGroup = withTheme(AvatarGroupBase, "AvatarGroup");
export type {
  AvatarColorScheme,
  AvatarProps,
  AvatarRef,
  AvatarShape,
  AvatarSize
} from "./Avatar.types.js";
export type {
  AvatarGroupProps,
  AvatarGroupSpacing
} from "./AvatarGroup.types.js";
