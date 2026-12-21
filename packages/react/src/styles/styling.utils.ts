import type { CSSProperties } from "react";
import type { DewixStyleProps } from "./styling.types.js";

const STYLE_PROP_KEYS = [
  "color",
  "background",
  "borderColor",
  "borderWidth",
  "borderStyle",
  "radius",
  "padding",
  "margin",
  "fontSize",
  "fontWeight",
  "lineHeight",
  "letterSpacing",
  "width",
  "height",
  "minWidth",
  "maxWidth",
  "minHeight",
  "maxHeight",
  "shadow",
  "opacity"
] as const;

export function resolveStyleProps(
  props: DewixStyleProps,
  consumerStyle?: CSSProperties
): CSSProperties | undefined {
  const resolved: CSSProperties = {};
  let hasAny = false;

  if (props.color !== undefined) {
    resolved.color = props.color;
    hasAny = true;
  }
  if (props.background !== undefined) {
    resolved.background = props.background;
    hasAny = true;
  }
  if (props.borderColor !== undefined) {
    resolved.borderColor = props.borderColor;
    hasAny = true;
  }
  if (props.borderWidth !== undefined) {
    resolved.borderWidth = props.borderWidth;
    hasAny = true;
  }
  if (props.borderStyle !== undefined) {
    resolved.borderStyle = props.borderStyle;
    hasAny = true;
  }
  if (props.radius !== undefined) {
    resolved.borderRadius = props.radius;
    hasAny = true;
  }
  if (props.padding !== undefined) {
    resolved.padding = props.padding;
    hasAny = true;
  }
  if (props.margin !== undefined) {
    resolved.margin = props.margin;
    hasAny = true;
  }
  if (props.fontSize !== undefined) {
    resolved.fontSize = props.fontSize;
    hasAny = true;
  }
  if (props.fontWeight !== undefined) {
    resolved.fontWeight = props.fontWeight;
    hasAny = true;
  }
  if (props.lineHeight !== undefined) {
    resolved.lineHeight = props.lineHeight;
    hasAny = true;
  }
  if (props.letterSpacing !== undefined) {
    resolved.letterSpacing = props.letterSpacing;
    hasAny = true;
  }
  if (props.width !== undefined) {
    resolved.width = props.width;
    hasAny = true;
  }
  if (props.height !== undefined) {
    resolved.height = props.height;
    hasAny = true;
  }
  if (props.minWidth !== undefined) {
    resolved.minWidth = props.minWidth;
    hasAny = true;
  }
  if (props.maxWidth !== undefined) {
    resolved.maxWidth = props.maxWidth;
    hasAny = true;
  }
  if (props.minHeight !== undefined) {
    resolved.minHeight = props.minHeight;
    hasAny = true;
  }
  if (props.maxHeight !== undefined) {
    resolved.maxHeight = props.maxHeight;
    hasAny = true;
  }
  if (props.shadow !== undefined) {
    resolved.boxShadow = props.shadow;
    hasAny = true;
  }
  if (props.opacity !== undefined) {
    resolved.opacity = props.opacity;
    hasAny = true;
  }

  if (!hasAny && !consumerStyle) {
    return undefined;
  }

  if (!consumerStyle) {
    return resolved;
  }

  return { ...resolved, ...consumerStyle };
}

export function extractStyleProps<T extends Record<string, unknown>>(
  props: T
): {
  styleProps: DewixStyleProps;
  restProps: Omit<T, keyof DewixStyleProps>;
} {
  const styleProps: DewixStyleProps = {};
  const restProps: Record<string, unknown> = {};
  const keySet = new Set<string>(STYLE_PROP_KEYS);

  for (const [key, val] of Object.entries(props)) {
    if (keySet.has(key)) {
      (styleProps as Record<string, unknown>)[key] = val;
    } else {
      restProps[key] = val;
    }
  }

  return {
    styleProps,
    restProps: restProps as Omit<T, keyof DewixStyleProps>
  };
}
