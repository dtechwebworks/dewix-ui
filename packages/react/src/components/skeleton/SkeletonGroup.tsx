import { forwardRef, useMemo } from "react";
import { cn } from "../../utils/cn.js";
import { SkeletonGroupContext } from "./Skeleton.js";
import type { SkeletonGroupProps } from "./Skeleton.types.js";

export const SkeletonGroup = forwardRef<HTMLDivElement, SkeletonGroupProps>(
  function SkeletonGroup(
    {
      children,
      label,
      direction = "column",
      gap = 12,
      align,
      justify,
      wrap = false,
      animation,
      animationDuration,
      className,
      style,
      ...rest
    },
    ref
  ) {
    const ctxValue = useMemo(
      () =>
        animation !== undefined || animationDuration !== undefined
          ? { animation, animationDuration }
          : null,
      [animation, animationDuration]
    );

    const content = (
      <div
        ref={ref}
        role={label ? "status" : undefined}
        aria-label={label}
        aria-busy={label ? "true" : undefined}
        style={{
          display: "flex",
          flexDirection: direction,
          gap: typeof gap === "number" ? `${gap}px` : gap,
          ...(align !== undefined ? { alignItems: align } : {}),
          ...(justify !== undefined ? { justifyContent: justify } : {}),
          ...(wrap ? { flexWrap: "wrap" } : {}),
          ...style
        }}
        className={cn("w-full", className)}
        {...rest}
      >
        {children}
      </div>
    );

    if (!ctxValue) {
      return content;
    }

    return (
      <SkeletonGroupContext.Provider value={ctxValue}>
        {content}
      </SkeletonGroupContext.Provider>
    );
  }
);

SkeletonGroup.displayName = "SkeletonGroup";
