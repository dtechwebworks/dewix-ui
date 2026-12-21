import { forwardRef } from "react";
import { cn } from "../../../utils/cn.js";
import { Skeleton } from "../Skeleton.js";
import { SKELETON_CARD_CONTAINER_CLASSES } from "../Skeleton.styles.js";
import type { CardSkeletonProps } from "../Skeleton.types.js";

export const CardSkeleton = forwardRef<HTMLDivElement, CardSkeletonProps>(
  function CardSkeleton(
    {
      image = true,
      imagePosition = "top",
      imageHeight = 160,
      title = true,
      description = true,
      lines = 2,
      footer = false,
      actions = false,
      padding,
      gap = 12,
      width,
      radius,
      animation,
      animationDuration,
      className,
      style
    },
    ref
  ) {
    const isHorizontal = imagePosition === "left" || imagePosition === "right";

    const imageNode = image && (
      <Skeleton
        variant="rounded"
        animation={animation}
        animationDuration={animationDuration}
        height={isHorizontal ? 100 : imageHeight}
        width={isHorizontal ? 120 : "100%"}
      />
    );

    return (
      <div
        ref={ref}
        aria-hidden="true"
        data-skeleton-composition="card"
        style={{
          gap: typeof gap === "number" ? `${gap}px` : gap,
          ...(padding !== undefined ? { padding } : {}),
          ...(width !== undefined ? { width } : {}),
          ...(radius !== undefined ? { borderRadius: radius } : {}),
          ...style
        }}
        className={cn(SKELETON_CARD_CONTAINER_CLASSES, className)}
      >
        <div
          className={cn(
            "flex gap-3",
            imagePosition === "left" && "flex-row items-start",
            imagePosition === "right" && "flex-row-reverse items-start",
            imagePosition === "top" && "flex-col"
          )}
        >
          {imageNode}
          <div className="flex flex-1 flex-col gap-2 min-w-0">
            {title && (
              <Skeleton
                variant="text"
                width="60%"
                height={20}
                animation={animation}
                animationDuration={animationDuration}
              />
            )}
            {description && (
              <Skeleton
                variant="text"
                lines={lines}
                animation={animation}
                animationDuration={animationDuration}
              />
            )}
          </div>
        </div>

        {(footer || actions) && (
          <div className="flex items-center justify-between gap-2 pt-2 border-t border-border">
            {footer ? (
              <Skeleton
                variant="text"
                width="35%"
                height={14}
                animation={animation}
                animationDuration={animationDuration}
              />
            ) : (
              <span />
            )}
            {actions && (
              <div className="flex items-center gap-2">
                <Skeleton
                  variant="rounded"
                  width={72}
                  height={32}
                  animation={animation}
                  animationDuration={animationDuration}
                />
                <Skeleton
                  variant="rounded"
                  width={72}
                  height={32}
                  animation={animation}
                  animationDuration={animationDuration}
                />
              </div>
            )}
          </div>
        )}
      </div>
    );
  }
);
CardSkeleton.displayName = "CardSkeleton";
