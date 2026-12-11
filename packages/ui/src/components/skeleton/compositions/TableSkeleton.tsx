import { forwardRef } from "react";
import { cn } from "../../../utils/cn.js";
import { Skeleton } from "../Skeleton.js";
import type { TableSkeletonProps } from "../Skeleton.types.js";

export const TableSkeleton = forwardRef<HTMLDivElement, TableSkeletonProps>(
  function TableSkeleton(
    {
      rows = 5,
      columns = 4,
      header = true,
      columnWidths,
      checkbox = false,
      actions = false,
      striped = false,
      animation,
      animationDuration,
      className,
      style
    },
    ref
  ) {
    const safeRows = Math.max(1, Math.floor(rows));
    const safeCols = Math.max(1, Math.floor(columns));

    return (
      <div
        ref={ref}
        aria-hidden="true"
        data-skeleton-composition="table"
        style={style}
        className={cn(
          "w-full overflow-x-auto rounded-dewix-md border border-[length:var(--dewix-border-width-thin)] border-border bg-background",
          className
        )}
      >
        <div className="min-w-full divide-y divide-border">
          {header && (
            <div
              data-table-header="true"
              className="flex items-center gap-3 bg-surface px-4 py-3"
            >
              {checkbox && (
                <Skeleton
                  variant="rounded"
                  width={16}
                  height={16}
                  animation={animation}
                  animationDuration={animationDuration}
                />
              )}
              {Array.from({ length: safeCols }, (_, colIdx) => (
                <div
                  key={colIdx}
                  className="flex-1 min-w-[4rem]"
                  style={
                    columnWidths?.[colIdx] !== undefined
                      ? { flex: "0 0 auto", width: columnWidths[colIdx] }
                      : undefined
                  }
                >
                  <Skeleton
                    variant="text"
                    width="70%"
                    height={14}
                    animation={animation}
                    animationDuration={animationDuration}
                  />
                </div>
              ))}
              {actions && (
                <Skeleton
                  variant="text"
                  width={48}
                  height={14}
                  animation={animation}
                  animationDuration={animationDuration}
                />
              )}
            </div>
          )}

          {Array.from({ length: safeRows }, (_, rowIdx) => (
            <div
              key={rowIdx}
              data-table-row="true"
              className={cn(
                "flex items-center gap-3 px-4 py-3",
                striped && rowIdx % 2 === 1 && "bg-surface/40"
              )}
            >
              {checkbox && (
                <Skeleton
                  variant="rounded"
                  width={16}
                  height={16}
                  animation={animation}
                  animationDuration={animationDuration}
                />
              )}
              {Array.from({ length: safeCols }, (_, colIdx) => (
                <div
                  key={colIdx}
                  className="flex-1 min-w-[4rem]"
                  style={
                    columnWidths?.[colIdx] !== undefined
                      ? { flex: "0 0 auto", width: columnWidths[colIdx] }
                      : undefined
                  }
                >
                  <Skeleton
                    variant="text"
                    width={colIdx === 0 ? "85%" : "65%"}
                    height={14}
                    animation={animation}
                    animationDuration={animationDuration}
                  />
                </div>
              ))}
              {actions && (
                <Skeleton
                  variant="rounded"
                  width={48}
                  height={24}
                  animation={animation}
                  animationDuration={animationDuration}
                />
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }
);
TableSkeleton.displayName = "TableSkeleton";
