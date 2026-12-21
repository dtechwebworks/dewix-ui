import { forwardRef, useId, type CSSProperties } from "react";
import { extractStyleProps, resolveStyleProps } from "../../styles/styling.utils.js";
import { cn } from "../../utils/cn.js";
import {
  PROGRESS_CARD_SURFACE_CLASSES,
  PROGRESS_CIRCULAR_SIZE_PX,
  PROGRESS_DASHBOARD_SURFACE_CLASSES,
  PROGRESS_DESCRIPTION_CLASSES,
  PROGRESS_DISABLED_CLASSES,
  PROGRESS_INLINE_ROOT_CLASSES,
  PROGRESS_LABEL_ROW_CLASSES,
  PROGRESS_LINEAR_SIZE_HEIGHT_PX,
  PROGRESS_LINEAR_TRACK_BASE_CLASSES,
  PROGRESS_POPUP_POSITION_CLASSES,
  PROGRESS_POPUP_SURFACE_CLASSES,
  PROGRESS_ROOT_CLASSES,
  PROGRESS_TITLE_CLASSES,
  PROGRESS_VALUE_TEXT_CLASSES
} from "./Progress.styles.js";
import type {
  ProgressLayout,
  ProgressProps,
  ProgressRadius,
  ProgressSize,
  ProgressValuePosition
} from "./Progress.types.js";

function resolveRadiusValue(
  radius: ProgressRadius | CSSProperties["borderRadius"] | undefined
): CSSProperties["borderRadius"] {
  if (radius === undefined || radius === "full") return "9999px";
  if (radius === "none") return "0px";
  if (radius === "sm") return "var(--dewix-radius-sm, 4px)";
  if (radius === "md") return "var(--dewix-radius-md, 8px)";
  if (radius === "lg") return "var(--dewix-radius-lg, 12px)";
  return radius;
}

function prefersReducedMotion(): boolean {
  if (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function"
  ) {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }
  return false;
}

const STRIPE_IMAGE =
  "linear-gradient(45deg, rgba(255, 255, 255, 0.22) 25%, transparent 25%, transparent 50%, rgba(255, 255, 255, 0.22) 50%, rgba(255, 255, 255, 0.22) 75%, transparent 75%, transparent)";

export const Progress = forwardRef<HTMLDivElement, ProgressProps>(
  function Progress(
    {
      value = 0,
      min = 0,
      max = 100,
      variant = "linear",
      appearance = "default",
      layout = "default",
      size = "md",
      thickness,
      indeterminate = false,
      disabled = false,
      radius = "full",
      trackColor,
      indicatorColor,
      gradient,
      striped = false,
      animationDuration = 300,
      gap = 6,
      label,
      title,
      description,
      titlePosition = "top",
      descriptionPosition = "top",
      showValue = false,
      valuePosition,
      valueLabel,
      renderValue,
      startContent,
      endContent,
      footer,
      segments,
      card = false,
      cardPadding,
      cardRadius,
      cardBorder,
      cardShadow,
      cardWidth,
      popupPosition = "bottom-right",
      popupTitle,
      popupDescription,
      dismissible = false,
      onDismiss,
      children,
      className,
      style,
      id,
      ...rest
    },
    ref
  ) {
    const generatedId = useId();
    const progressId = id ?? generatedId;
    const labelId = `${progressId}-label`;
    const titleId = `${progressId}-title`;
    const gradientId = `${progressId}-grad`;

    const resolvedLayout: ProgressLayout =
      layout === "default" && card ? "card" : layout;

    const safeMin = Number.isFinite(min) ? min : 0;
    const safeMax = Number.isFinite(max) && max > safeMin ? max : safeMin + 100;
    const rawVal = Number.isFinite(value) ? value : safeMin;
    const clampedValue = Math.min(safeMax, Math.max(safeMin, rawVal));
    const percentage = ((clampedValue - safeMin) / (safeMax - safeMin)) * 100;

    const { styleProps, restProps } = extractStyleProps(
      rest as Record<string, unknown>
    );
    const {
      color,
      background,
      borderColor,
      borderWidth,
      height,
      ...rootStyleProps
    } = styleProps;

    const resolvedIndicatorColor = String(
      indicatorColor ?? color ?? "var(--dewix-color-primary, #000000)"
    );
    const resolvedTrackColor = String(
      trackColor ?? background ?? "var(--dewix-color-surface, #f8fafc)"
    );
    const resolvedRadius = resolveRadiusValue(radius);
    const reduced = prefersReducedMotion();
    const effectiveDuration = reduced ? 0 : Math.max(0, animationDuration);

    const formattedValue = indeterminate
      ? null
      : valueLabel !== undefined
        ? valueLabel
        : renderValue
          ? renderValue(percentage, clampedValue)
          : showValue
            ? `${Math.round(percentage)}%`
            : null;

    const resolvedValuePosition: ProgressValuePosition =
      valuePosition ??
      (formattedValue === null
        ? "hidden"
        : variant === "circular" && !label && !title
          ? "center"
          : "top");

    const effectiveTitle =
      resolvedLayout === "popup" ? (popupTitle ?? title) : title;
    const effectiveDescription =
      resolvedLayout === "popup"
        ? (popupDescription ?? description)
        : description;

    const cardStyles: CSSProperties =
      resolvedLayout === "card"
        ? {
            ...(cardPadding !== undefined ? { padding: cardPadding } : {}),
            ...(cardRadius !== undefined ? { borderRadius: cardRadius } : {}),
            ...(cardBorder !== undefined ? { border: cardBorder } : {}),
            ...(cardShadow !== undefined ? { boxShadow: cardShadow } : {}),
            ...(cardWidth !== undefined ? { width: cardWidth } : {})
          }
        : {};

    const rootMergedStyle = resolveStyleProps(rootStyleProps, {
      gap: typeof gap === "number" ? `${gap}px` : gap,
      ...cardStyles,
      ...style
    });

    const isStriped =
      striped || appearance === "striped" || appearance === "animated";
    const isAnimatedStripes = appearance === "animated" && !reduced;
    const isGradient = appearance === "gradient";

    const labelledBy = label
      ? labelId
      : effectiveTitle
        ? titleId
        : (restProps["aria-labelledby"] as string | undefined);

    const ariaLabel = !labelledBy
      ? ((restProps["aria-label"] as string | undefined) ?? "Progress")
      : (restProps["aria-label"] as string | undefined);

    const sizeKey: ProgressSize = typeof size === "string" ? size : "md";

    const valueNode =
      formattedValue !== null && resolvedValuePosition !== "hidden" ? (
        <span
          data-progress-value="true"
          className={cn(
            PROGRESS_VALUE_TEXT_CLASSES,
            resolvedLayout === "dashboard" &&
              "text-dewix-lg font-semibold text-text"
          )}
        >
          {formattedValue}
        </span>
      ) : null;

    const titleNode = effectiveTitle ? (
      <span id={titleId} className={PROGRESS_TITLE_CLASSES}>
        {effectiveTitle}
      </span>
    ) : null;

    const descNode = effectiveDescription ? (
      <span className={PROGRESS_DESCRIPTION_CLASSES}>{effectiveDescription}</span>
    ) : null;

    const renderCircular = () => {
      const preset = PROGRESS_CIRCULAR_SIZE_PX[sizeKey];
      const diameter =
        typeof size === "number" ? Math.max(16, size) : preset.diameter;
      const strokeWidth =
        thickness ??
        (typeof size === "number"
          ? Math.max(2, Math.round(diameter / 10))
          : preset.thickness);
      const r = Math.max(1, (diameter - strokeWidth) / 2);
      const circumference = 2 * Math.PI * r;
      const dashOffset = indeterminate
        ? circumference * 0.72
        : circumference * (1 - percentage / 100);

      const centerContent =
        children !== undefined
          ? children
          : titlePosition === "overlay" && titleNode
            ? titleNode
            : resolvedValuePosition === "center"
              ? valueNode
              : null;

      return (
        <div
          className="relative inline-flex items-center justify-center shrink-0"
          style={{ width: diameter, height: diameter }}
        >
          <svg
            width={diameter}
            height={diameter}
            viewBox={`0 0 ${diameter} ${diameter}`}
            aria-hidden="true"
            data-progress-animated={indeterminate ? "true" : undefined}
            className={cn(
              indeterminate
                ? "animate-spin motion-reduce:animate-none"
                : "-rotate-90"
            )}
          >
            {isGradient && (
              <defs>
                <linearGradient
                  id={gradientId}
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="100%"
                >
                  <stop offset="0%" stopColor={resolvedIndicatorColor} />
                  <stop
                    offset="100%"
                    stopColor="var(--dewix-color-accent, #0ea5e9)"
                  />
                </linearGradient>
              </defs>
            )}
            <circle
              cx={diameter / 2}
              cy={diameter / 2}
              r={r}
              fill="none"
              stroke={resolvedTrackColor}
              strokeWidth={strokeWidth}
            />
            <circle
              cx={diameter / 2}
              cy={diameter / 2}
              r={r}
              fill="none"
              stroke={
                isGradient ? `url(#${gradientId})` : resolvedIndicatorColor
              }
              strokeWidth={strokeWidth}
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              strokeLinecap="round"
              style={{
                transition:
                  !indeterminate && effectiveDuration > 0
                    ? `stroke-dashoffset ${effectiveDuration}ms ease-out`
                    : undefined
              }}
            />
          </svg>
          {centerContent !== null && (
            <span className="absolute inset-0 flex items-center justify-center text-dewix-xs font-semibold text-text tabular-nums text-center px-1">
              {centerContent}
            </span>
          )}
        </div>
      );
    };

    const renderLinear = () => {
      const hasCenterOverlay =
        (titlePosition === "overlay" && Boolean(titleNode)) ||
        (resolvedValuePosition === "center" && Boolean(valueNode));

      const trackHeight =
        height !== undefined
          ? height
          : hasCenterOverlay
            ? Math.max(22, PROGRESS_LINEAR_SIZE_HEIGHT_PX[sizeKey])
            : PROGRESS_LINEAR_SIZE_HEIGHT_PX[sizeKey];

      const indicatorBg = isGradient
        ? (gradient ??
          `linear-gradient(90deg, ${resolvedIndicatorColor}, var(--dewix-color-accent, #0ea5e9))`)
        : resolvedIndicatorColor;

      const hasStackedSegments =
        resolvedLayout === "stacked" && segments && segments.length > 0;

      return (
        <div
          data-progress-track="true"
          style={{
            height: trackHeight,
            borderRadius: resolvedRadius,
            background: resolvedTrackColor,
            borderColor,
            borderWidth
          }}
          className={cn(
            PROGRESS_LINEAR_TRACK_BASE_CLASSES,
            hasStackedSegments && "flex"
          )}
        >
          {hasStackedSegments ? (
            segments.map((seg, idx) => {
              const segPct = Math.min(
                100,
                Math.max(0, ((seg.value - safeMin) / (safeMax - safeMin)) * 100)
              );
              return (
                <div
                  key={idx}
                  data-progress-segment="true"
                  style={{
                    height: "100%",
                    width: `${segPct}%`,
                    background: seg.color ?? resolvedIndicatorColor,
                    transition:
                      effectiveDuration > 0
                        ? `width ${effectiveDuration}ms ease-out`
                        : undefined
                  }}
                />
              );
            })
          ) : (
            <div
              data-progress-indicator="true"
              data-progress-animated={
                indeterminate || isAnimatedStripes ? "true" : undefined
              }
              style={{
                height: "100%",
                width: indeterminate ? "40%" : `${percentage}%`,
                borderRadius: resolvedRadius,
                background: indicatorBg,
                ...(isStriped
                  ? {
                      backgroundImage: STRIPE_IMAGE,
                      backgroundSize: "1rem 1rem"
                    }
                  : {}),
                ...(indeterminate
                  ? {
                      animation: reduced
                        ? undefined
                        : "dewix-progress-indeterminate 1.4s ease-in-out infinite"
                    }
                  : isAnimatedStripes
                    ? {
                        animation: "dewix-progress-stripes 1s linear infinite"
                      }
                    : {}),
                transition:
                  !indeterminate && effectiveDuration > 0
                    ? `width ${effectiveDuration}ms ease-out`
                    : undefined
              }}
            />
          )}

          {hasCenterOverlay && (
            <span className="absolute inset-0 flex items-center justify-center gap-1.5 px-2 text-dewix-xs font-semibold text-text pointer-events-none">
              {titlePosition === "overlay" && titleNode}
              {resolvedValuePosition === "center" && valueNode}
            </span>
          )}
        </div>
      );
    };

    const topHasHeader =
      Boolean(label) ||
      (Boolean(titleNode) &&
        (titlePosition === "top" || titlePosition === "inline")) ||
      (Boolean(descNode) &&
        (descriptionPosition === "top" || descriptionPosition === "inline")) ||
      resolvedValuePosition === "top" ||
      (dismissible && resolvedLayout === "popup");

    const bottomHasFooterRow =
      (Boolean(titleNode) && titlePosition === "bottom") ||
      (Boolean(descNode) && descriptionPosition === "bottom") ||
      resolvedValuePosition === "bottom";

    return (
      <div
        ref={ref}
        id={progressId}
        role="progressbar"
        aria-valuemin={safeMin}
        aria-valuemax={safeMax}
        aria-valuenow={indeterminate ? undefined : clampedValue}
        aria-disabled={disabled || undefined}
        aria-labelledby={labelledBy}
        aria-label={ariaLabel}
        data-variant={variant}
        data-appearance={appearance}
        data-layout={resolvedLayout}
        data-popup-position={
          resolvedLayout === "popup" ? popupPosition : undefined
        }
        data-indeterminate={indeterminate ? "true" : undefined}
        style={rootMergedStyle}
        className={cn(
          PROGRESS_ROOT_CLASSES,
          variant === "circular" &&
            resolvedLayout === "default" &&
            "w-fit items-center",
          resolvedLayout === "card" && PROGRESS_CARD_SURFACE_CLASSES,
          resolvedLayout === "popup" &&
            cn(
              PROGRESS_POPUP_SURFACE_CLASSES,
              PROGRESS_POPUP_POSITION_CLASSES[popupPosition]
            ),
          resolvedLayout === "dashboard" && PROGRESS_DASHBOARD_SURFACE_CLASSES,
          resolvedLayout === "inline" && PROGRESS_INLINE_ROOT_CLASSES,
          disabled && PROGRESS_DISABLED_CLASSES,
          className
        )}
        {...restProps}
      >
        {topHasHeader && (
          <div className={PROGRESS_LABEL_ROW_CLASSES}>
            <div className="flex flex-col min-w-0">
              {label && <span id={labelId}>{label}</span>}
              {titleNode &&
                (titlePosition === "top" || titlePosition === "inline") &&
                titleNode}
              {descNode &&
                (descriptionPosition === "top" ||
                  descriptionPosition === "inline") &&
                descNode}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {resolvedValuePosition === "top" && valueNode}
              {dismissible && (
                <button
                  type="button"
                  aria-label="Dismiss progress"
                  onClick={() => onDismiss?.()}
                  className="inline-flex h-6 w-6 items-center justify-center rounded-dewix-sm text-text-muted hover:text-text hover:bg-surface cursor-pointer"
                >
                  <svg
                    viewBox="0 0 16 16"
                    fill="none"
                    aria-hidden="true"
                    className="h-3.5 w-3.5"
                  >
                    <path
                      d="M4 4l8 8M12 4l-8 8"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                    />
                  </svg>
                </button>
              )}
            </div>
          </div>
        )}

        <div
          className={cn(
            "flex items-center gap-2.5",
            resolvedLayout === "inline" ? "w-auto" : "w-full",
            variant === "circular" &&
              resolvedLayout !== "inline" &&
              "justify-center"
          )}
        >
          {startContent}
          {titleNode && titlePosition === "left" && titleNode}
          {descNode && descriptionPosition === "left" && descNode}
          {resolvedValuePosition === "start" && valueNode}

          {variant === "circular" ? renderCircular() : renderLinear()}

          {resolvedValuePosition === "end" && valueNode}
          {titleNode && titlePosition === "right" && titleNode}
          {descNode && descriptionPosition === "right" && descNode}
          {endContent}
        </div>

        {bottomHasFooterRow && (
          <div className={PROGRESS_LABEL_ROW_CLASSES}>
            <div className="flex flex-col min-w-0">
              {titleNode && titlePosition === "bottom" && titleNode}
              {descNode && descriptionPosition === "bottom" && descNode}
            </div>
            {resolvedValuePosition === "bottom" && valueNode}
          </div>
        )}

        {resolvedLayout === "stacked" &&
          segments &&
          segments.some((s) => s.label !== undefined) && (
            <div className="flex flex-wrap items-center gap-3 pt-1 text-dewix-xs text-text-muted">
              {segments.map(
                (seg, idx) =>
                  seg.label !== undefined && (
                    <span key={idx} className="inline-flex items-center gap-1.5">
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 rounded-full"
                        style={{
                          background: seg.color ?? resolvedIndicatorColor
                        }}
                      />
                      <span>{seg.label}</span>
                    </span>
                  )
              )}
            </div>
          )}

        {footer && <div className="pt-2 border-t border-border mt-1">{footer}</div>}
      </div>
    );
  }
);

Progress.displayName = "Progress";
