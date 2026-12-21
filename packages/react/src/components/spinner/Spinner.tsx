import { forwardRef, useId, type CSSProperties } from "react";
import { extractStyleProps, resolveStyleProps } from "../../styles/styling.utils.js";
import { cn } from "../../utils/cn.js";
import {
  SPINNER_LABEL_CLASSES,
  SPINNER_LABEL_POSITION_CLASSES,
  SPINNER_OVERLAY_BASE_CLASSES,
  SPINNER_ROOT_CLASSES,
  SPINNER_SIZE_PX
} from "./Spinner.styles.js";
import type {
  SpinnerOverlayProps,
  SpinnerProps,
  SpinnerSize
} from "./Spinner.types.js";

function prefersReducedMotion(): boolean {
  if (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function"
  ) {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }
  return false;
}

function resolveSpeed(speed: string | number | undefined): string {
  if (speed === undefined) return "0.75s";
  return typeof speed === "number" ? `${speed}ms` : speed;
}

function resolveDimension(
  size: SpinnerSize | number | string,
  widthProp?: CSSProperties["width"],
  heightProp?: CSSProperties["height"]
): {
  dim: string;
  numericPx: number;
  thickness: number;
  dot: number;
} {
  const preset =
    typeof size === "string" && size in SPINNER_SIZE_PX
      ? SPINNER_SIZE_PX[size as SpinnerSize]
      : SPINNER_SIZE_PX.md;

  if (typeof size === "number") {
    return {
      dim: `${size}px`,
      numericPx: size,
      thickness: Math.max(2, Math.round(size / 8)),
      dot: Math.max(3, Math.round(size / 4))
    };
  }

  if (typeof size === "string" && !(size in SPINNER_SIZE_PX)) {
    return {
      dim: size,
      numericPx: preset.px,
      thickness: preset.thickness,
      dot: preset.dot
    };
  }

  const w = widthProp !== undefined ? widthProp : preset.px;
  const h = heightProp !== undefined ? heightProp : preset.px;
  const numericPx = typeof w === "number" ? w : typeof h === "number" ? h : preset.px;

  return {
    dim: typeof w === "number" ? `${w}px` : String(w),
    numericPx,
    thickness: preset.thickness,
    dot: preset.dot
  };
}

export const Spinner = forwardRef<HTMLDivElement, SpinnerProps>(function Spinner(
  {
    variant = "circular",
    size = "md",
    thickness,
    speed,
    dotSize,
    gap = 4,
    trackColor,
    label,
    labelPosition = "bottom",
    labelGap = 8,
    className,
    style,
    id,
    ...rest
  },
  ref
) {
  const generatedId = useId();
  const spinnerId = id ?? generatedId;
  const labelId = `${spinnerId}-label`;

  const { styleProps, restProps } = extractStyleProps(
    rest as Record<string, unknown>
  );
  const { color, width, height, ...containerStyleProps } = styleProps;

  const indicatorColor = String(color ?? "var(--dewix-color-primary, #000000)");
  const resolvedTrackColor = String(
    trackColor ?? "var(--dewix-color-border, #e2e8f0)"
  );

  const dims = resolveDimension(size, width, height);
  const strokeWidth = thickness ?? dims.thickness;
  const dotPx = dotSize ?? dims.dot;
  const durationCss = resolveSpeed(speed);
  const reduced = prefersReducedMotion();
  const gapCss = typeof gap === "number" ? `${gap}px` : gap;

  const rootStyle = resolveStyleProps(containerStyleProps, {
    gap: typeof labelGap === "number" ? `${labelGap}px` : labelGap,
    ...style
  });

  const renderIndicator = () => {
    switch (variant) {
      case "dots":
        return (
          <span
            aria-hidden="true"
            className="inline-flex items-center justify-center"
            style={{ gap: gapCss, height: dims.dim }}
          >
            {[0, 1, 2].map((idx) => (
              <span
                key={idx}
                data-spinner-animated="true"
                style={{
                  width: dotPx,
                  height: dotPx,
                  borderRadius: "9999px",
                  backgroundColor: indicatorColor,
                  animation: reduced
                    ? undefined
                    : `dewix-spinner-bounce ${durationCss} ease-in-out infinite`,
                  animationDelay: reduced ? undefined : `${(idx - 2) * 0.16}s`
                }}
              />
            ))}
          </span>
        );

      case "bars": {
        const barWidth = Math.max(2, Math.round(dims.numericPx / 7));
        return (
          <span
            aria-hidden="true"
            className="inline-flex items-center justify-center"
            style={{ gap: gapCss, height: dims.dim }}
          >
            {[0, 1, 2, 3].map((idx) => (
              <span
                key={idx}
                data-spinner-animated="true"
                style={{
                  width: barWidth,
                  height: "100%",
                  borderRadius: "9999px",
                  backgroundColor: indicatorColor,
                  animation: reduced
                    ? undefined
                    : `dewix-spinner-bars ${durationCss} ease-in-out infinite`,
                  animationDelay: reduced ? undefined : `${(idx - 3) * 0.1}s`
                }}
              />
            ))}
          </span>
        );
      }

      case "ring":
        return (
          <span
            aria-hidden="true"
            data-spinner-animated="true"
            style={{
              width: dims.dim,
              height: dims.dim,
              borderRadius: "9999px",
              borderStyle: "solid",
              borderWidth: strokeWidth,
              borderColor: resolvedTrackColor,
              borderTopColor: indicatorColor,
              animation: reduced
                ? undefined
                : `dewix-spinner-spin ${durationCss} linear infinite`
            }}
          />
        );

      case "dual-ring": {
        const innerPx = Math.max(8, Math.round(dims.numericPx * 0.6));
        return (
          <span
            aria-hidden="true"
            className="relative inline-flex items-center justify-center"
            style={{ width: dims.dim, height: dims.dim }}
          >
            <span
              data-spinner-animated="true"
              style={{
                position: "absolute",
                inset: 0,
                borderRadius: "9999px",
                borderStyle: "solid",
                borderWidth: strokeWidth,
                borderColor: "transparent",
                borderTopColor: indicatorColor,
                borderBottomColor: indicatorColor,
                animation: reduced
                  ? undefined
                  : `dewix-spinner-spin ${durationCss} linear infinite`
              }}
            />
            <span
              data-spinner-animated="true"
              style={{
                width: innerPx,
                height: innerPx,
                borderRadius: "9999px",
                borderStyle: "solid",
                borderWidth: Math.max(1.5, strokeWidth - 0.5),
                borderColor: "transparent",
                borderLeftColor: indicatorColor,
                borderRightColor: indicatorColor,
                animation: reduced
                  ? undefined
                  : `dewix-spinner-spin-reverse ${durationCss} linear infinite`
              }}
            />
          </span>
        );
      }

      case "pulse":
        return (
          <span
            aria-hidden="true"
            data-spinner-animated="true"
            style={{
              width: dims.dim,
              height: dims.dim,
              borderRadius: "9999px",
              backgroundColor: indicatorColor,
              animation: reduced
                ? undefined
                : `dewix-spinner-pulse ${durationCss} ease-in-out infinite`
            }}
          />
        );

      case "orbit":
        return (
          <span
            aria-hidden="true"
            data-spinner-animated="true"
            className="relative inline-block"
            style={{
              width: dims.dim,
              height: dims.dim,
              borderRadius: "9999px",
              borderStyle: "solid",
              borderWidth: Math.max(1.5, strokeWidth - 1),
              borderColor: resolvedTrackColor,
              animation: reduced
                ? undefined
                : `dewix-spinner-spin ${durationCss} linear infinite`
            }}
          >
            <span
              style={{
                position: "absolute",
                top: -Math.ceil(dotPx / 2),
                left: "50%",
                transform: "translateX(-50%)",
                width: dotPx,
                height: dotPx,
                borderRadius: "9999px",
                backgroundColor: indicatorColor
              }}
            />
          </span>
        );

      case "circular":
      default: {
        const viewSize = 24;
        const r = (viewSize - strokeWidth) / 2;
        const circumference = 2 * Math.PI * r;
        return (
          <svg
            aria-hidden="true"
            width={dims.dim}
            height={dims.dim}
            viewBox={`0 0 ${viewSize} ${viewSize}`}
            fill="none"
            data-spinner-animated="true"
            style={{
              animation: reduced
                ? undefined
                : `dewix-spinner-spin ${durationCss} linear infinite`
            }}
          >
            <circle
              cx={viewSize / 2}
              cy={viewSize / 2}
              r={r}
              stroke={resolvedTrackColor}
              strokeWidth={strokeWidth}
              opacity={0.4}
            />
            <circle
              cx={viewSize / 2}
              cy={viewSize / 2}
              r={r}
              stroke={indicatorColor}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={circumference * 0.7}
            />
          </svg>
        );
      }
    }
  };

  return (
    <div
      ref={ref}
      id={spinnerId}
      role="status"
      aria-live="polite"
      aria-labelledby={label ? labelId : (restProps["aria-labelledby"] as string | undefined)}
      aria-label={
        !label && !restProps["aria-labelledby"]
          ? ((restProps["aria-label"] as string | undefined) ?? "Loading")
          : (restProps["aria-label"] as string | undefined)
      }
      data-variant={variant}
      data-size={typeof size === "string" ? size : "custom"}
      style={rootStyle}
      className={cn(
        SPINNER_ROOT_CLASSES,
        SPINNER_LABEL_POSITION_CLASSES[labelPosition],
        className
      )}
      {...restProps}
    >
      {renderIndicator()}
      {label && (
        <span id={labelId} className={SPINNER_LABEL_CLASSES}>
          {label}
        </span>
      )}
    </div>
  );
});

Spinner.displayName = "Spinner";

export const SpinnerOverlay = forwardRef<HTMLDivElement, SpinnerOverlayProps>(
  function SpinnerOverlay(
    {
      open = true,
      children,
      label,
      position = "absolute",
      backdrop = true,
      backdropColor,
      backdropOpacity,
      blur = false,
      align = "center",
      justify = "center",
      zIndex,
      className,
      style,
      ...rest
    },
    ref
  ) {
    const { styleProps, restProps } = extractStyleProps(
      rest as Record<string, unknown>
    );

    if (!open) {
      return null;
    }

    const backdropBg = backdrop
      ? backdropColor ??
        (backdropOpacity !== undefined
          ? `rgba(0, 0, 0, ${Math.max(0, Math.min(1, backdropOpacity))})`
          : "rgba(0, 0, 0, 0.35)")
      : "transparent";

    const mergedStyle = resolveStyleProps(styleProps, {
      alignItems: align,
      justifyContent: justify,
      background: backdropBg,
      ...(zIndex !== undefined ? { zIndex } : {}),
      ...style
    });

    return (
      <div
        ref={ref}
        data-spinner-overlay="true"
        data-position={position}
        style={mergedStyle}
        className={cn(
          SPINNER_OVERLAY_BASE_CLASSES,
          position === "fixed" ? "fixed" : "absolute",
          blur && "backdrop-blur-sm",
          !backdrop && "pointer-events-none",
          className
        )}
        {...restProps}
      >
        <div className="pointer-events-auto">
          {children ?? <Spinner label={label} />}
        </div>
      </div>
    );
  }
);

SpinnerOverlay.displayName = "SpinnerOverlay";
