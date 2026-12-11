import { forwardRef, type CSSProperties } from "react";
import { extractStyleProps, resolveStyleProps } from "../../styles/styling.utils.js";
import { cn } from "../../utils/cn.js";
import {
  SEPARATOR_HORIZONTAL_BASE_CLASSES,
  SEPARATOR_LABEL_CONTAINER_CLASSES,
  SEPARATOR_LABEL_TEXT_CLASSES,
  SEPARATOR_VERTICAL_BASE_CLASSES
} from "./Separator.styles.js";
import type { SeparatorProps } from "./Separator.types.js";

function toCssLength(
  val: string | number | undefined
): string | undefined {
  if (val === undefined) return undefined;
  return typeof val === "number" ? `${val}px` : val;
}

export const Separator = forwardRef<HTMLDivElement, SeparatorProps>(
  function Separator(
    {
      orientation = "horizontal",
      variant = "solid",
      thickness,
      length,
      spacing,
      label,
      labelPosition = "center",
      labelGap = 12,
      icon,
      decorative = true,
      inset = false,
      className,
      style,
      ...rest
    },
    ref
  ) {
    const { styleProps, restProps } = extractStyleProps(
      rest as Record<string, unknown>
    );

    const {
      color,
      background,
      borderColor,
      borderWidth,
      width,
      height,
      ...otherStyleProps
    } = styleProps;

    const isHorizontal = orientation === "horizontal";
    const resolvedThickness =
      toCssLength(thickness ?? borderWidth) ??
      (variant === "double" ? "3px" : "1px");
    const resolvedLineColor = String(
      borderColor ?? color ?? "var(--dewix-color-border, #e2e8f0)"
    );

    const a11yProps = decorative
      ? { "aria-hidden": true as const }
      : {
          role: "separator" as const,
          "aria-orientation": orientation
        };

    const buildLineStyle = (): CSSProperties => {
      if (variant === "gradient") {
        return isHorizontal
          ? {
              height: resolvedThickness,
              background:
                background ??
                `linear-gradient(90deg, transparent, ${resolvedLineColor}, transparent)`
            }
          : {
              width: resolvedThickness,
              background:
                background ??
                `linear-gradient(180deg, transparent, ${resolvedLineColor}, transparent)`
            };
      }

      return isHorizontal
        ? {
            borderTopStyle: variant,
            borderTopWidth: resolvedThickness,
            borderTopColor: resolvedLineColor,
            height: 0
          }
        : {
            borderLeftStyle: variant,
            borderLeftWidth: resolvedThickness,
            borderLeftColor: resolvedLineColor,
            width: 0
          };
    };

    const hasLabelOrIcon =
      isHorizontal && (label !== undefined || icon !== undefined);

    if (hasLabelOrIcon) {
      const containerStyle = resolveStyleProps(otherStyleProps, {
        gap: typeof labelGap === "number" ? `${labelGap}px` : labelGap,
        ...(spacing !== undefined ? { margin: spacing } : {}),
        ...(length !== undefined || width !== undefined
          ? { width: width ?? length }
          : {}),
        ...(height !== undefined ? { height } : {}),
        ...style
      });

      const lineStyle = buildLineStyle();

      return (
        <div
          ref={ref}
          data-orientation={orientation}
          data-variant={variant}
          data-inset={inset ? "true" : undefined}
          {...a11yProps}
          style={containerStyle}
          className={cn(
            SEPARATOR_LABEL_CONTAINER_CLASSES,
            inset && "px-4",
            className
          )}
          {...restProps}
        >
          <span
            aria-hidden="true"
            style={lineStyle}
            className={labelPosition === "start" ? "w-4 shrink-0" : "flex-1"}
          />
          <span
            className={SEPARATOR_LABEL_TEXT_CLASSES}
            style={color !== undefined ? { color } : undefined}
          >
            {icon && (
              <span className="inline-flex shrink-0 items-center" aria-hidden="true">
                {icon}
              </span>
            )}
            {label && <span>{label}</span>}
          </span>
          <span
            aria-hidden="true"
            style={lineStyle}
            className={labelPosition === "end" ? "w-4 shrink-0" : "flex-1"}
          />
        </div>
      );
    }

    const baseLineStyle = buildLineStyle();
    const resolvedWidth = isHorizontal ? (width ?? length) : (width ?? baseLineStyle.width);
    const resolvedHeight = isHorizontal ? (height ?? baseLineStyle.height) : (height ?? length);

    const mergedStyle = resolveStyleProps(
      {
        ...otherStyleProps,
        ...(background !== undefined && variant !== "gradient"
          ? { background }
          : {})
      },
      {
        ...baseLineStyle,
        ...(spacing !== undefined ? { margin: spacing } : {}),
        ...(resolvedWidth !== undefined ? { width: resolvedWidth } : {}),
        ...(resolvedHeight !== undefined ? { height: resolvedHeight } : {}),
        ...style
      }
    );

    return (
      <div
        ref={ref}
        data-orientation={orientation}
        data-variant={variant}
        data-inset={inset ? "true" : undefined}
        {...a11yProps}
        style={mergedStyle}
        className={cn(
          isHorizontal
            ? SEPARATOR_HORIZONTAL_BASE_CLASSES
            : SEPARATOR_VERTICAL_BASE_CLASSES,
          inset && (isHorizontal ? "mx-4 w-auto" : "my-2"),
          className
        )}
        {...restProps}
      />
    );
  }
);

Separator.displayName = "Separator";
