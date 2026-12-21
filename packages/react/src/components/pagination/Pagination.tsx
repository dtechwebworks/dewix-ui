import {
  forwardRef,
  useCallback,
  useMemo,
  useState,
  type KeyboardEvent as ReactKeyboardEvent
} from "react";
import { extractStyleProps, resolveStyleProps } from "../../styles/styling.utils.js";
import { cn } from "../../utils/cn.js";
import { Select } from "../select/Select.js";
import {
  PAGINATION_BUTTON_BASE_CLASSES,
  PAGINATION_ELLIPSIS_CLASSES,
  PAGINATION_INFO_CLASSES,
  PAGINATION_LIST_CLASSES,
  PAGINATION_NAV_CLASSES,
  PAGINATION_ROW_CLASSES,
  PAGINATION_SIZE_CLASSES,
  PAGINATION_VARIANT_CLASSES
} from "./Pagination.styles.js";
import type {
  PaginationInfoDetails,
  PaginationProps
} from "./Pagination.types.js";

type PaginationToken = number | "start-ellipsis" | "end-ellipsis";

function range(start: number, end: number): number[] {
  if (end < start) return [];
  const length = end - start + 1;
  return Array.from({ length }, (_, i) => start + i);
}

function buildPaginationRange(
  totalPages: number,
  currentPage: number,
  siblingCount: number,
  boundaryCount: number,
  showEllipsis: boolean
): PaginationToken[] {
  if (totalPages <= 0) return [];

  if (!showEllipsis) {
    return range(1, totalPages);
  }

  const totalNumbers = siblingCount * 2 + 3 + boundaryCount * 2;
  if (totalPages <= totalNumbers) {
    return range(1, totalPages);
  }

  const startPages = range(1, Math.min(boundaryCount, totalPages));
  const endPages = range(
    Math.max(totalPages - boundaryCount + 1, boundaryCount + 1),
    totalPages
  );

  const siblingsStart = Math.max(
    Math.min(
      currentPage - siblingCount,
      totalPages - boundaryCount - siblingCount * 2 - 1
    ),
    boundaryCount + 2
  );

  const siblingsEnd = Math.min(
    Math.max(
      currentPage + siblingCount,
      boundaryCount + siblingCount * 2 + 2
    ),
    endPages.length > 0 ? endPages[0]! - 2 : totalPages - 1
  );

  const tokens: PaginationToken[] = [...startPages];

  if (siblingsStart > boundaryCount + 2) {
    tokens.push("start-ellipsis");
  } else if (boundaryCount + 1 < totalPages - boundaryCount) {
    tokens.push(boundaryCount + 1);
  }

  tokens.push(...range(siblingsStart, siblingsEnd));

  if (siblingsEnd < totalPages - boundaryCount - 1) {
    tokens.push("end-ellipsis");
  } else if (totalPages - boundaryCount > boundaryCount) {
    tokens.push(totalPages - boundaryCount);
  }

  tokens.push(...endPages);

  // Deduplicate numeric pages while preserving order
  const seen = new Set<PaginationToken>();
  return tokens.filter((t) => {
    if (seen.has(t)) return false;
    seen.add(t);
    return true;
  });
}

export const Pagination = forwardRef<HTMLElement, PaginationProps>(
  function Pagination(
    {
      total,
      page: controlledPage,
      defaultPage = 1,
      onPageChange,
      pageSize: controlledPageSize,
      defaultPageSize = 10,
      onPageSizeChange,
      pageSizeOptions,
      showPageSize,
      variant = "default",
      size = "md",
      mode = "full",
      siblingCount = 1,
      boundaryCount = 1,
      showFirstLast = false,
      showPreviousNext = true,
      showPageNumbers,
      showEllipsis = true,
      showInfo = false,
      infoPosition = "start",
      renderInfo,
      showQuickJumper = false,
      quickJumperLabel = "Go to",
      previousIcon,
      nextIcon,
      firstIcon,
      lastIcon,
      renderPageButton,
      disabled = false,
      loading = false,
      readOnly = false,
      gap,
      ariaLabel = "Pagination",
      activePageClassName,
      activePageStyle,
      inactivePageClassName,
      inactivePageStyle,
      navButtonClassName,
      navButtonStyle,
      ellipsisClassName,
      ellipsisStyle,
      infoClassName,
      infoStyle,
      pageSizeClassName,
      pageSizeStyle,
      className,
      style,
      ...rest
    },
    ref
  ) {
    const [uncontrolledPage, setUncontrolledPage] = useState(defaultPage);
    const [uncontrolledPageSize, setUncontrolledPageSize] =
      useState(defaultPageSize);
    const [jumpInput, setJumpInput] = useState("");

    const isPageControlled = controlledPage !== undefined;
    const isSizeControlled = controlledPageSize !== undefined;

    const safeTotal = Number.isFinite(total) ? Math.max(0, Math.floor(total)) : 0;
    const rawPageSize = isSizeControlled
      ? controlledPageSize
      : uncontrolledPageSize;
    const currentPageSize =
      Number.isFinite(rawPageSize) && rawPageSize > 0
        ? Math.floor(rawPageSize)
        : 10;

    const totalPages =
      safeTotal === 0 ? 0 : Math.max(1, Math.ceil(safeTotal / currentPageSize));

    const rawPage = isPageControlled ? controlledPage : uncontrolledPage;
    const currentPage =
      totalPages === 0
        ? 0
        : Math.min(totalPages, Math.max(1, Math.floor(rawPage || 1)));

    const isBlocked = disabled || loading || readOnly;

    const goToPage = useCallback(
      (target: number) => {
        if (isBlocked || totalPages === 0) return;
        const clamped = Math.min(totalPages, Math.max(1, Math.floor(target)));
        if (clamped === currentPage) return;
        if (!isPageControlled) {
          setUncontrolledPage(clamped);
        }
        onPageChange?.(clamped);
      },
      [currentPage, isBlocked, isPageControlled, onPageChange, totalPages]
    );

    const handlePageSizeChange = useCallback(
      (nextSizeStr: string) => {
        if (isBlocked) return;
        const nextSize = Number(nextSizeStr);
        if (!Number.isFinite(nextSize) || nextSize <= 0) return;
        if (nextSize === currentPageSize) return;

        if (!isSizeControlled) {
          setUncontrolledPageSize(nextSize);
        }
        onPageSizeChange?.(nextSize);

        const nextTotalPages =
          safeTotal === 0 ? 0 : Math.max(1, Math.ceil(safeTotal / nextSize));
        if (nextTotalPages > 0 && currentPage > nextTotalPages) {
          if (!isPageControlled) {
            setUncontrolledPage(nextTotalPages);
          }
          onPageChange?.(nextTotalPages);
        }
      },
      [
        currentPage,
        currentPageSize,
        isBlocked,
        isPageControlled,
        isSizeControlled,
        onPageChange,
        onPageSizeChange,
        safeTotal
      ]
    );

    const effectiveShowNumbers =
      showPageNumbers ?? (mode !== "simple" && mode !== "minimal");
    const effectiveSibling = mode === "compact" ? 0 : Math.max(0, siblingCount);
    const effectiveBoundary =
      mode === "compact" ? 1 : Math.max(0, boundaryCount);

    const tokens = useMemo(
      () =>
        effectiveShowNumbers
          ? buildPaginationRange(
              totalPages,
              currentPage,
              effectiveSibling,
              effectiveBoundary,
              showEllipsis
            )
          : [],
      [
        currentPage,
        effectiveBoundary,
        effectiveShowNumbers,
        effectiveSibling,
        showEllipsis,
        totalPages
      ]
    );

    const { styleProps, restProps } = extractStyleProps(
      rest as Record<string, unknown>
    );
    const navStyle = resolveStyleProps(styleProps, style);

    const variantStyles = PAGINATION_VARIANT_CLASSES[variant];
    const sizeClass = PAGINATION_SIZE_CLASSES[size];

    const startItem =
      safeTotal === 0 ? 0 : (currentPage - 1) * currentPageSize + 1;
    const endItem =
      safeTotal === 0 ? 0 : Math.min(safeTotal, currentPage * currentPageSize);

    const infoDetails: PaginationInfoDetails = {
      page: currentPage,
      pageSize: currentPageSize,
      total: safeTotal,
      totalPages,
      start: startItem,
      end: endItem
    };

    const infoNode = showInfo ? (
      <span
        data-pagination-info="true"
        style={infoStyle}
        className={cn(PAGINATION_INFO_CLASSES, infoClassName)}
      >
        {renderInfo
          ? renderInfo(infoDetails)
          : safeTotal === 0
            ? "Showing 0 of 0"
            : `Showing ${startItem}–${endItem} of ${safeTotal}`}
      </span>
    ) : null;

    const shouldShowPageSizeSelector =
      showPageSize ?? (Array.isArray(pageSizeOptions) && pageSizeOptions.length > 0);

    const pageSizeNode =
      shouldShowPageSizeSelector && pageSizeOptions && pageSizeOptions.length > 0 ? (
        <div style={pageSizeStyle} className={cn("w-28", pageSizeClassName)}>
          <Select
            aria-label="Items per page"
            size={size}
            disabled={disabled || loading}
            value={String(currentPageSize)}
            onChange={(val) => handlePageSizeChange(String(val))}
            options={pageSizeOptions.map((opt) => ({
              label: `${opt} / page`,
              value: String(opt)
            }))}
            fullWidth
          />
        </div>
      ) : null;

    const handleQuickJumpSubmit = () => {
      const parsed = Number(jumpInput.trim());
      if (Number.isFinite(parsed) && jumpInput.trim().length > 0) {
        goToPage(parsed);
      }
      setJumpInput("");
    };

    const handleQuickJumpKeyDown = (
      event: ReactKeyboardEvent<HTMLInputElement>
    ) => {
      if (event.key === "Enter") {
        event.preventDefault();
        handleQuickJumpSubmit();
      }
    };

    const quickJumperNode = showQuickJumper ? (
      <label className="inline-flex items-center gap-1.5 text-dewix-xs text-text-muted">
        <span>{quickJumperLabel}</span>
        <input
          type="number"
          min={1}
          max={Math.max(1, totalPages)}
          aria-label="Jump to page"
          disabled={isBlocked || totalPages === 0}
          value={jumpInput}
          onChange={(e) => setJumpInput(e.currentTarget.value)}
          onKeyDown={handleQuickJumpKeyDown}
          onBlur={handleQuickJumpSubmit}
          className="w-14 h-7 rounded-dewix-sm border border-[length:var(--dewix-border-width-thin)] border-border bg-background px-2 text-dewix-xs text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-50"
        />
      </label>
    ) : null;

    const isFirstDisabled = isBlocked || totalPages === 0 || currentPage <= 1;
    const isLastDisabled =
      isBlocked || totalPages === 0 || currentPage >= totalPages;

    const controlsList = (
      <ol
        style={gap !== undefined ? { gap } : undefined}
        className={PAGINATION_LIST_CLASSES}
      >
        {showFirstLast && (
          <li>
            <button
              type="button"
              aria-label="First page"
              disabled={isFirstDisabled}
              onClick={() => goToPage(1)}
              style={navButtonStyle}
              className={cn(
                PAGINATION_BUTTON_BASE_CLASSES,
                sizeClass,
                variantStyles.radius,
                variantStyles.inactive,
                navButtonClassName
              )}
            >
              {firstIcon ?? "«"}
            </button>
          </li>
        )}

        {showPreviousNext && (
          <li>
            <button
              type="button"
              aria-label="Previous page"
              disabled={isFirstDisabled}
              onClick={() => goToPage(currentPage - 1)}
              style={navButtonStyle}
              className={cn(
                PAGINATION_BUTTON_BASE_CLASSES,
                sizeClass,
                variantStyles.radius,
                variantStyles.inactive,
                navButtonClassName
              )}
            >
              {previousIcon ?? "‹"}
            </button>
          </li>
        )}

        {mode === "simple" && (
          <li className="px-2 text-dewix-sm text-text-muted tabular-nums">
            {totalPages === 0
              ? "Page 0 of 0"
              : `Page ${currentPage} of ${totalPages}`}
          </li>
        )}

        {tokens.map((token) => {
          if (token === "start-ellipsis" || token === "end-ellipsis") {
            return (
              <li
                key={token}
                aria-hidden="true"
                style={ellipsisStyle}
                className={cn(PAGINATION_ELLIPSIS_CLASSES, ellipsisClassName)}
              >
                …
              </li>
            );
          }

          const isActive = token === currentPage;
          return (
            <li key={token}>
              <button
                type="button"
                aria-label={`Page ${token}`}
                aria-current={isActive ? "page" : undefined}
                disabled={disabled || loading}
                onClick={() => goToPage(token)}
                style={isActive ? activePageStyle : inactivePageStyle}
                className={cn(
                  PAGINATION_BUTTON_BASE_CLASSES,
                  sizeClass,
                  variantStyles.radius,
                  isActive ? variantStyles.active : variantStyles.inactive,
                  isActive ? activePageClassName : inactivePageClassName
                )}
              >
                {renderPageButton
                  ? renderPageButton(token, isActive, disabled || loading)
                  : token}
              </button>
            </li>
          );
        })}

        {showPreviousNext && (
          <li>
            <button
              type="button"
              aria-label="Next page"
              disabled={isLastDisabled}
              onClick={() => goToPage(currentPage + 1)}
              style={navButtonStyle}
              className={cn(
                PAGINATION_BUTTON_BASE_CLASSES,
                sizeClass,
                variantStyles.radius,
                variantStyles.inactive,
                navButtonClassName
              )}
            >
              {nextIcon ?? "›"}
            </button>
          </li>
        )}

        {showFirstLast && (
          <li>
            <button
              type="button"
              aria-label="Last page"
              disabled={isLastDisabled}
              onClick={() => goToPage(totalPages)}
              style={navButtonStyle}
              className={cn(
                PAGINATION_BUTTON_BASE_CLASSES,
                sizeClass,
                variantStyles.radius,
                variantStyles.inactive,
                navButtonClassName
              )}
            >
              {lastIcon ?? "»"}
            </button>
          </li>
        )}
      </ol>
    );

    return (
      <nav
        ref={ref}
        aria-label={ariaLabel}
        aria-busy={loading ? "true" : undefined}
        data-variant={variant}
        data-size={size}
        data-mode={mode}
        style={navStyle}
        className={cn(PAGINATION_NAV_CLASSES, className)}
        {...restProps}
      >
        {infoNode && infoPosition === "top" && <div>{infoNode}</div>}

        <div className={PAGINATION_ROW_CLASSES}>
          {infoNode && infoPosition === "start" && infoNode}
          {controlsList}
          {infoNode && infoPosition === "end" && infoNode}
          {pageSizeNode}
          {quickJumperNode}
        </div>

        {infoNode && infoPosition === "bottom" && <div>{infoNode}</div>}
      </nav>
    );
  }
);

Pagination.displayName = "Pagination";
