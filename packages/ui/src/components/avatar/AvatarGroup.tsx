import {
  Children,
  cloneElement,
  forwardRef,
  isValidElement,
  type ReactElement
} from "react";
import { extractStyleProps, resolveStyleProps } from "../../styles/styling.utils.js";
import { cn } from "../../utils/cn.js";
import { Avatar } from "./Avatar.js";
import {
  AVATAR_BASE_CLASSES,
  AVATAR_GROUP_BASE_CLASSES,
  AVATAR_GROUP_ITEM_RING_CLASSES,
  AVATAR_GROUP_OVERFLOW_CLASSES,
  AVATAR_GROUP_SPACING_CLASSES,
  AVATAR_SHAPE_CLASSES,
  AVATAR_SIZE_CLASSES
} from "./Avatar.styles.js";
import type { AvatarProps } from "./Avatar.types.js";
import type { AvatarGroupProps } from "./AvatarGroup.types.js";

/**
 * Groups multiple `Avatar` elements with optional overflow `+N` indicator and shared size/shape.
 */
export const AvatarGroup = forwardRef<HTMLDivElement, AvatarGroupProps>(
  function AvatarGroup(
    {
      max,
      size = "md",
      shape = "circle",
      spacing = "overlap",
      className,
      style,
      children,
      "aria-label": ariaLabel,
      ...rest
    },
    ref
  ) {
    const items = Children.toArray(children);
    const normalizedMax =
      typeof max === "number" && Number.isFinite(max) && max >= 0
        ? Math.floor(max)
        : undefined;

    const visibleItems =
      normalizedMax !== undefined ? items.slice(0, normalizedMax) : items;
    const overflowCount =
      normalizedMax !== undefined
        ? Math.max(0, items.length - normalizedMax)
        : 0;

    const { styleProps, restProps } = extractStyleProps(rest);
    const mergedStyle = resolveStyleProps(styleProps, style);

    return (
      <div
        ref={ref}
        role="group"
        aria-label={ariaLabel ?? "Avatar group"}
        style={mergedStyle}
        className={cn(
          AVATAR_GROUP_BASE_CLASSES,
          AVATAR_GROUP_SPACING_CLASSES[spacing],
          className
        )}
        {...restProps}
      >
        {visibleItems.map((child, index) => {
          if (isValidElement<AvatarProps>(child) && child.type === Avatar) {
            return cloneElement(child as ReactElement<AvatarProps>, {
              key: child.key ?? index,
              size: child.props.size ?? size,
              shape: child.props.shape ?? shape,
              className: cn(
                spacing === "overlap" && AVATAR_GROUP_ITEM_RING_CLASSES,
                child.props.className
              )
            });
          }

          return (
            <span
              key={isValidElement(child) && child.key ? child.key : index}
              className={cn(
                "inline-flex",
                spacing === "overlap" && AVATAR_GROUP_ITEM_RING_CLASSES,
                AVATAR_SHAPE_CLASSES[shape]
              )}
            >
              {child}
            </span>
          );
        })}

        {overflowCount > 0 && (
          <span
            aria-label={`${overflowCount} more`}
            className={cn(
              AVATAR_BASE_CLASSES,
              AVATAR_SIZE_CLASSES[size],
              AVATAR_SHAPE_CLASSES[shape],
              AVATAR_GROUP_OVERFLOW_CLASSES
            )}
          >
            +{overflowCount}
          </span>
        )}
      </div>
    );
  }
);

AvatarGroup.displayName = "AvatarGroup";
