import { forwardRef } from "react";
import { cn } from "../../../utils/cn.js";
import { Skeleton } from "../Skeleton.js";
import type { ProfileSkeletonProps } from "../Skeleton.types.js";

export const ProfileSkeleton = forwardRef<HTMLDivElement, ProfileSkeletonProps>(
  function ProfileSkeleton(
    {
      avatar = true,
      avatarPosition = "left",
      avatarSize = 48,
      title = true,
      description = true,
      metadata = false,
      actions = false,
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
        data-skeleton-composition="profile"
        style={style}
        className={cn(
          "flex gap-3",
          avatarPosition === "top" && "flex-col items-start",
          avatarPosition === "left" && "flex-row items-center",
          avatarPosition === "right" && "flex-row-reverse items-center",
          className
        )}
      >
        {avatar && (
          <Skeleton
            variant="avatar"
            width={avatarSize}
            height={avatarSize}
            animation={animation}
            animationDuration={animationDuration}
          />
        )}
        <div className="flex flex-1 flex-col gap-1.5 min-w-0">
          {title && (
            <Skeleton
              variant="text"
              width="45%"
              height={18}
              animation={animation}
              animationDuration={animationDuration}
            />
          )}
          {description && (
            <Skeleton
              variant="text"
              width="70%"
              height={14}
              animation={animation}
              animationDuration={animationDuration}
            />
          )}
          {metadata && (
            <div className="flex items-center gap-3 pt-1">
              <Skeleton
                variant="text"
                width={64}
                height={12}
                animation={animation}
                animationDuration={animationDuration}
              />
              <Skeleton
                variant="text"
                width={64}
                height={12}
                animation={animation}
                animationDuration={animationDuration}
              />
            </div>
          )}
        </div>
        {actions && (
          <Skeleton
            variant="rounded"
            width={84}
            height={32}
            animation={animation}
            animationDuration={animationDuration}
          />
        )}
      </div>
    );
  }
);
ProfileSkeleton.displayName = "ProfileSkeleton";
