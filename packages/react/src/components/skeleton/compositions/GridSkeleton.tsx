import { forwardRef } from "react";
import { cn } from "../../../utils/cn.js";
import { Skeleton } from "../Skeleton.js";
import type { GridSkeletonProps } from "../Skeleton.types.js";
import { CardSkeleton } from "./CardSkeleton.js";

export const GridSkeleton = forwardRef<HTMLDivElement, GridSkeletonProps>(
  function GridSkeleton(
    {
      count = 6,
      columns = 3,
      variant = "card",
      gap = 16,
      aspectRatio = "16 / 9",
      animation,
      animationDuration,
      className,
      style
    },
    ref
  ) {
    const safeCount = Math.max(1, Math.floor(count));
    const safeCols = Math.max(1, Math.floor(columns));

    return (
      <div
        ref={ref}
        aria-hidden="true"
        data-skeleton-composition="grid"
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(auto-fill, minmax(min(100%, calc((100% - ${(safeCols - 1) * 16}px) / ${safeCols})), 1fr))`,
          gap: typeof gap === "number" ? `${gap}px` : gap,
          ...style
        }}
        className={cn("w-full", className)}
      >
        {Array.from({ length: safeCount }, (_, idx) => {
          if (variant === "card") {
            return (
              <CardSkeleton
                key={idx}
                animation={animation}
                animationDuration={animationDuration}
              />
            );
          }
          if (variant === "avatar") {
            return (
              <div key={idx} className="flex justify-center">
                <Skeleton
                  variant="avatar"
                  width={64}
                  height={64}
                  animation={animation}
                  animationDuration={animationDuration}
                />
              </div>
            );
          }
          return (
            <Skeleton
              key={idx}
              variant={variant === "image" ? "rounded" : "rectangular"}
              height="auto"
              aspectRatio={aspectRatio}
              animation={animation}
              animationDuration={animationDuration}
            />
          );
        })}
      </div>
    );
  }
);
GridSkeleton.displayName = "GridSkeleton";
