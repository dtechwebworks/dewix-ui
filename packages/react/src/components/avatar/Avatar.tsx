import { forwardRef, useEffect, useState, type Ref } from "react";
import { extractStyleProps, resolveStyleProps } from "../../styles/styling.utils.js";
import { cn } from "../../utils/cn.js";
import {
  AVATAR_BASE_CLASSES,
  AVATAR_COLOR_SCHEME_CLASSES,
  AVATAR_ICON_SIZE_CLASSES,
  AVATAR_IMAGE_CLASSES,
  AVATAR_INTERACTIVE_CLASSES,
  AVATAR_SHAPE_CLASSES,
  AVATAR_SIZE_CLASSES
} from "./Avatar.styles.js";
import type { AvatarProps, AvatarRef } from "./Avatar.types.js";

/**
 * Generates uppercase initials from a name, handling Unicode code points safely.
 */
export function getAvatarInitials(name?: string): string {
  if (!name) return "";
  const trimmed = name.trim();
  if (!trimmed) return "";

  const parts = trimmed.split(/\s+/);
  if (parts.length >= 2) {
    const firstChar = [...parts[0]!][0] ?? "";
    const lastChar = [...parts[parts.length - 1]!][0] ?? "";
    return `${firstChar}${lastChar}`.toLocaleUpperCase();
  }

  return [...parts[0]!].slice(0, 2).join("").toLocaleUpperCase();
}

function DefaultAvatarIcon({ className }: { className: string }) {
  return (
    <svg
      aria-hidden="true"
      className={cn("text-text-muted", className)}
      viewBox="0 0 24 24"
      fill="none"
    >
      <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="1.75" />
      <path
        d="M5 20a7 7 0 0114 0"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Theme-aware `Avatar` component with image loading fallback, Unicode-safe initials, and optional button semantics.
 */
export const Avatar = forwardRef<AvatarRef, AvatarProps>(function Avatar(
  {
    src,
    alt,
    name,
    fallback,
    size = "md",
    shape = "circle",
    colorScheme = "neutral",
    loading,
    onClick,
    className,
    style,
    ...rest
  },
  ref
) {
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setImageFailed(false);
  }, [src]);

  const hasValidSrc = typeof src === "string" && src.trim().length > 0;
  const showImage = hasValidSrc && !imageFailed;
  const initials = getAvatarInitials(name);
  const accessibleName = alt ?? (name?.trim() || undefined);

  const sharedClasses = cn(
    AVATAR_BASE_CLASSES,
    AVATAR_SIZE_CLASSES[size],
    AVATAR_SHAPE_CLASSES[shape],
    !showImage && AVATAR_COLOR_SCHEME_CLASSES[colorScheme],
    onClick && AVATAR_INTERACTIVE_CLASSES,
    className
  );

  const content = showImage ? (
    <img
      src={src}
      alt={accessibleName ?? ""}
      loading={loading}
      onError={() => setImageFailed(true)}
      className={AVATAR_IMAGE_CLASSES}
    />
  ) : initials ? (
    <span aria-hidden={accessibleName ? "true" : undefined}>{initials}</span>
  ) : fallback !== undefined ? (
    fallback
  ) : (
    <DefaultAvatarIcon className={AVATAR_ICON_SIZE_CLASSES[size]} />
  );

  const { styleProps, restProps } = extractStyleProps(rest);
  const mergedStyle = resolveStyleProps(styleProps, style);

  if (onClick) {
    return (
      <button
        ref={ref as Ref<HTMLButtonElement>}
        type="button"
        onClick={onClick}
        aria-label={restProps["aria-label"] ?? accessibleName ?? "Avatar"}
        className={sharedClasses}
        style={mergedStyle}
        {...restProps}
      >
        {content}
      </button>
    );
  }

  const resolvedFallbackLabel = !showImage
    ? (restProps["aria-label"] ?? accessibleName)
    : restProps["aria-label"];

  return (
    <span
      ref={ref as Ref<HTMLSpanElement>}
      role={!showImage && resolvedFallbackLabel ? (restProps.role ?? "img") : restProps.role}
      aria-label={resolvedFallbackLabel}
      className={sharedClasses}
      style={mergedStyle}
      {...restProps}
    >
      {content}
    </span>
  );
});

Avatar.displayName = "Avatar";
