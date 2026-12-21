import { forwardRef } from "react";
import { cn } from "../../../utils/cn.js";
import { Skeleton } from "../Skeleton.js";
import type { ArticleSkeletonProps } from "../Skeleton.types.js";

export const ArticleSkeleton = forwardRef<HTMLDivElement, ArticleSkeletonProps>(
  function ArticleSkeleton(
    {
      coverImage = true,
      title = true,
      subtitle = true,
      author = true,
      lines = 4,
      related = false,
      animation,
      animationDuration,
      className,
      style
    },
    ref
  ) {
    return (
      <div
        ref={ref}
        aria-hidden="true"
        data-skeleton-composition="article"
        style={style}
        className={cn("flex flex-col gap-4 w-full", className)}
      >
        {coverImage && (
          <Skeleton
            variant="rounded"
            height={220}
            animation={animation}
            animationDuration={animationDuration}
          />
        )}
        <div className="flex flex-col gap-2">
          {title && (
            <Skeleton
              variant="text"
              width="75%"
              height={28}
              animation={animation}
              animationDuration={animationDuration}
            />
          )}
          {subtitle && (
            <Skeleton
              variant="text"
              width="55%"
              height={18}
              animation={animation}
              animationDuration={animationDuration}
            />
          )}
        </div>
        {author && (
          <div className="flex items-center gap-3">
            <Skeleton
              variant="avatar"
              width={36}
              height={36}
              animation={animation}
              animationDuration={animationDuration}
            />
            <div className="flex flex-col gap-1.5 flex-1">
              <Skeleton
                variant="text"
                width={120}
                height={14}
                animation={animation}
                animationDuration={animationDuration}
              />
              <Skeleton
                variant="text"
                width={80}
                height={12}
                animation={animation}
                animationDuration={animationDuration}
              />
            </div>
          </div>
        )}
        <Skeleton
          variant="text"
          lines={lines}
          animation={animation}
          animationDuration={animationDuration}
        />
        {related && (
          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-border">
            <Skeleton
              variant="rounded"
              height={64}
              animation={animation}
              animationDuration={animationDuration}
            />
            <Skeleton
              variant="rounded"
              height={64}
              animation={animation}
              animationDuration={animationDuration}
            />
          </div>
        )}
      </div>
    );
  }
);
ArticleSkeleton.displayName = "ArticleSkeleton";
