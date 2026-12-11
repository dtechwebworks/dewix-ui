import {
  createContext,
  forwardRef,
  useContext,
  type CSSProperties
} from "react";
import { extractStyleProps, resolveStyleProps } from "../../styles/styling.utils.js";
import { cn } from "../../utils/cn.js";
import {
  SKELETON_BASE_CLASSES,
  SKELETON_VARIANT_CLASSES
} from "./Skeleton.styles.js";
import type { SkeletonAnimation, SkeletonProps } from "./Skeleton.types.js";

export interface SkeletonGroupContextValue {
  animation?: SkeletonAnimation;
  animationDuration?: string | number;
}

export const SkeletonGroupContext =
  createContext<SkeletonGroupContextValue | null>(null);

function prefersReducedMotion(): boolean {
  if (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function"
  ) {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }
  return false;
}

function resolveAnimationDuration(
  duration: string | number | undefined
): string {
  if (duration === undefined) return "1.5s";
  return typeof duration === "number" ? `${duration}ms` : duration;
}

function getAnimationStyle(
  animation: SkeletonAnimation,
  duration: string | number | undefined
): CSSProperties {
  if (animation === "none" || prefersReducedMotion()) {
    return {};
  }
  const dur = resolveAnimationDuration(duration);
  if (animation === "wave") {
    return {
      backgroundImage:
        "linear-gradient(90deg, transparent 25%, rgba(255, 255, 255, 0.35) 50%, transparent 75%)",
      backgroundSize: "200% 100%",
      animation: `dewix-skeleton-wave ${dur} linear infinite`
    };
  }
  return {
    animation: `dewix-skeleton-pulse ${dur} ease-in-out infinite`
  };
}

export const Skeleton = forwardRef<HTMLDivElement, SkeletonProps>(
  function Skeleton(
    {
      variant = "text",
      animation: propAnimation,
      animationDuration: propDuration,
      aspectRatio,
      lines = 1,
      lastLineWidth = "75%",
      lineGap = 8,
      className,
      style,
      ...rest
    },
    ref
  ) {
    const groupCtx = useContext(SkeletonGroupContext);
    const animation = propAnimation ?? groupCtx?.animation ?? "pulse";
    const animationDuration = propDuration ?? groupCtx?.animationDuration;

    const { styleProps, restProps } = extractStyleProps(
      rest as Record<string, unknown>
    );
    const { color, ...safeStyleProps } = styleProps;

    const baseResolvedStyle = resolveStyleProps(
      {
        ...safeStyleProps,
        ...(color !== undefined && safeStyleProps.background === undefined
          ? { background: color }
          : {})
      },
      {
        ...(aspectRatio !== undefined ? { aspectRatio } : {}),
        ...getAnimationStyle(animation, animationDuration),
        ...style
      }
    );

    if (variant === "text" && lines > 1) {
      const count = Math.max(1, Math.floor(lines));
      return (
        <div
          ref={ref}
          aria-hidden="true"
          data-skeleton-group-lines="true"
          style={{
            display: "flex",
            flexDirection: "column",
            gap: typeof lineGap === "number" ? `${lineGap}px` : lineGap,
            width: safeStyleProps.width ?? "100%"
          }}
          {...restProps}
        >
          {Array.from({ length: count }, (_, idx) => {
            const isLast = idx === count - 1;
            return (
              <div
                key={idx}
                data-variant={variant}
                data-animation={animation}
                data-skeleton-animated={
                  animation !== "none" ? "true" : undefined
                }
                style={{
                  ...baseResolvedStyle,
                  ...(isLast ? { width: lastLineWidth } : {})
                }}
                className={cn(
                  SKELETON_BASE_CLASSES,
                  SKELETON_VARIANT_CLASSES.text,
                  className
                )}
              />
            );
          })}
        </div>
      );
    }

    return (
      <div
        ref={ref}
        aria-hidden="true"
        data-variant={variant}
        data-animation={animation}
        data-skeleton-animated={animation !== "none" ? "true" : undefined}
        style={baseResolvedStyle}
        className={cn(
          SKELETON_BASE_CLASSES,
          SKELETON_VARIANT_CLASSES[variant],
          className
        )}
        {...restProps}
      />
    );
  }
);

Skeleton.displayName = "Skeleton";
