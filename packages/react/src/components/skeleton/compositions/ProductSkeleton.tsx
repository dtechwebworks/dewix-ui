import { forwardRef } from "react";
import { cn } from "../../../utils/cn.js";
import { Skeleton } from "../Skeleton.js";
import { SKELETON_CARD_CONTAINER_CLASSES } from "../Skeleton.styles.js";
import type { ProductSkeletonProps } from "../Skeleton.types.js";

export const ProductSkeleton = forwardRef<HTMLDivElement, ProductSkeletonProps>(
  function ProductSkeleton(
    {
      imagePosition = "top",
      previousPrice = false,
      rating = true,
      action = true,
      animation,
      animationDuration,
      className,
      style
    },
    ref
  ) {
    const isHorizontal = imagePosition === "left";

    return (
      <div
        ref={ref}
        aria-hidden="true"
        data-skeleton-composition="product"
        style={style}
        className={cn(
          SKELETON_CARD_CONTAINER_CLASSES,
          "gap-3",
          isHorizontal && "flex-row items-start",
          className
        )}
      >
        <Skeleton
          variant="rounded"
          width={isHorizontal ? 120 : "100%"}
          height={isHorizontal ? 120 : 180}
          animation={animation}
          animationDuration={animationDuration}
        />
        <div className="flex flex-1 flex-col gap-2 min-w-0">
          <Skeleton
            variant="text"
            width="80%"
            height={18}
            animation={animation}
            animationDuration={animationDuration}
          />
          {rating && (
            <Skeleton
              variant="text"
              width={96}
              height={14}
              animation={animation}
              animationDuration={animationDuration}
            />
          )}
          <div className="flex items-center gap-2">
            <Skeleton
              variant="text"
              width={64}
              height={20}
              animation={animation}
              animationDuration={animationDuration}
            />
            {previousPrice && (
              <Skeleton
                variant="text"
                width={48}
                height={14}
                animation={animation}
                animationDuration={animationDuration}
              />
            )}
          </div>
          {action && (
            <Skeleton
              variant="rounded"
              width="100%"
              height={36}
              animation={animation}
              animationDuration={animationDuration}
              className="mt-1"
            />
          )}
        </div>
      </div>
    );
  }
);
ProductSkeleton.displayName = "ProductSkeleton";
