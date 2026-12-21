import { forwardRef } from "react";
import { cn } from "../../../utils/cn.js";
import { Skeleton } from "../Skeleton.js";
import type { ListSkeletonProps } from "../Skeleton.types.js";

export const ListSkeleton = forwardRef<HTMLDivElement, ListSkeletonProps>(
  function ListSkeleton(
    {
      count = 4,
      leading = "avatar",
      description = true,
      trailing = false,
      gap = 12,
      animation,
      animationDuration,
      className,
      style
    },
    ref
  ) {
    const safeCount = Math.max(1, Math.floor(count));

    return (
      <div
        ref={ref}
        aria-hidden="true"
        data-skeleton-composition="list"
        style={{
          display: "flex",
          flexDirection: "column",
          gap: typeof gap === "number" ? `${gap}px` : gap,
          ...style
        }}
        className={cn("w-full", className)}
      >
        {Array.from({ length: safeCount }, (_, idx) => (
          <div
            key={idx}
            data-list-item="true"
            className="flex items-center gap-3 w-full"
          >
            {leading === "avatar" && (
              <Skeleton
                variant="avatar"
                width={40}
                height={40}
                animation={animation}
                animationDuration={animationDuration}
              />
            )}
            {leading === "thumbnail" && (
              <Skeleton
                variant="rounded"
                width={48}
                height={48}
                animation={animation}
                animationDuration={animationDuration}
              />
            )}
            <div className="flex flex-1 flex-col gap-1.5 min-w-0">
              <Skeleton
                variant="text"
                width="55%"
                height={16}
                animation={animation}
                animationDuration={animationDuration}
              />
              {description && (
                <Skeleton
                  variant="text"
                  width="80%"
                  height={13}
                  animation={animation}
                  animationDuration={animationDuration}
                />
              )}
            </div>
            {trailing && (
              <Skeleton
                variant="rounded"
                width={56}
                height={24}
                animation={animation}
                animationDuration={animationDuration}
              />
            )}
          </div>
        ))}
      </div>
    );
  }
);
ListSkeleton.displayName = "ListSkeleton";
