import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import {
  extractStyleProps,
  resolveStyleProps,
} from "../../styles/styling.utils.js";
import { cn } from "../../utils/cn.js";
import {
  clampSliderValue,
  normalizeRangePair,
  percentToValue,
  resolveMarks,
  snapToStep,
  valueToPercent,
} from "./slider-utils.js";
import {
  sliderErrorClasses,
  sliderHelperClasses,
  sliderLabelClasses,
  sliderRootClasses,
  sliderThumbBaseClasses,
  sliderThumbSizeClasses,
  sliderTooltipClasses,
  sliderTrackBaseClasses,
  sliderTrackSizeHorizontal,
  sliderTrackSizeVertical,
  sliderTrackVariantClasses,
} from "./Slider.styles.js";
import type { SliderProps } from "./Slider.types.js";

export const Slider = forwardRef<HTMLDivElement, SliderProps>(
  function Slider(props, forwardedRef) {
    const {
      range = false,
      min = 0,
      max = 100,
      step = 1,
      largeStep,
      orientation = "horizontal",
      dir = "ltr",
      variant = "default",
      size = "md",
      fullWidth = true,
      trackThickness,
      thumbSize,
      trackRadius,
      trackColor,
      activeTrackColor,
      thumbColor,
      marks,
      showTicks = false,
      showMinMax = false,
      tooltip = "auto",
      renderTooltip,
      formatValue,
      label,
      helperText,
      error,
      thumbLabels,
      name,
      disabled = false,
      readOnly = false,
      required = false,
      gap,
      className,
      style,
      id: providedId,
      value: _value,
      defaultValue: _defaultValue,
      onChange: _onChange,
      onChangeEnd: _onChangeEnd,
      ...restProps
    } = props;

    const minDistance = props.range ? (props.minDistance ?? 0) : 0;
    const allowCross = props.range ? (props.allowCross ?? false) : false;

    const { styleProps, restProps: divRestProps } = extractStyleProps(
      restProps as Record<string, unknown>
    );
    delete (divRestProps as Record<string, unknown>).minDistance;
    delete (divRestProps as Record<string, unknown>).allowCross;

    const generatedId = useId();
    const baseId = providedId ?? `dewix-slider-${generatedId}`;
    const labelId = `${baseId}-label`;
    const helperId = `${baseId}-helper`;
    const errorId = `${baseId}-error`;

    const hasError = Boolean(error);
    const errorMessage = typeof error === "boolean" ? undefined : error;

    // Controlled / uncontrolled state
    const isControlled = props.value !== undefined;
    const [uncontrolledSingle, setUncontrolledSingle] = useState<number>(() =>
      !props.range && props.defaultValue !== undefined
        ? snapToStep(props.defaultValue, min, max, step)
        : min
    );
    const [uncontrolledRange, setUncontrolledRange] = useState<[number, number]>(
      () =>
        props.range && Array.isArray(props.defaultValue)
          ? normalizeRangePair(
              props.defaultValue,
              min,
              max,
              step,
              minDistance,
              allowCross
            )
          : [min, max]
    );

    const singleValue = !props.range
      ? snapToStep(
          isControlled && typeof props.value === "number"
            ? props.value
            : uncontrolledSingle,
          min,
          max,
          step
        )
      : min;

    const rangeValue: [number, number] = props.range
      ? normalizeRangePair(
          isControlled && Array.isArray(props.value)
            ? props.value
            : uncontrolledRange,
          min,
          max,
          step,
          minDistance,
          allowCross
        )
      : [min, max];

    const isVertical = orientation === "vertical";
    const isRtl = !isVertical && dir === "rtl";

    const trackRef = useRef<HTMLDivElement | null>(null);
    const [activeDragThumb, setActiveDragThumb] = useState<number | null>(null);
    const [hoveredThumb, setHoveredThumb] = useState<number | null>(null);
    const [focusedThumb, setFocusedThumb] = useState<number | null>(null);

    const commitValue = useCallback(
      (next: number | [number, number], isEnd: boolean) => {
        if (disabled || readOnly) return;
        if (props.range) {
          const pair = next as [number, number];
          if (!isControlled) setUncontrolledRange(pair);
          props.onChange?.(pair);
          if (isEnd) props.onChangeEnd?.(pair);
        } else {
          const val = next as number;
          if (!isControlled) setUncontrolledSingle(val);
          props.onChange?.(val);
          if (isEnd) props.onChangeEnd?.(val);
        }
      },
      [disabled, readOnly, isControlled, props]
    );

    const updateThumbAtValue = useCallback(
      (thumbIndex: number, targetVal: number, isEnd: boolean) => {
        if (!range) {
          const snapped = snapToStep(targetVal, min, max, step);
          commitValue(snapped, isEnd);
          return;
        }

        const snapped = snapToStep(targetVal, min, max, step);
        let [a, b] = rangeValue;
        if (thumbIndex === 0) {
          a = allowCross
            ? snapped
            : clampSliderValue(snapped, min, b - minDistance);
        } else {
          b = allowCross
            ? snapped
            : clampSliderValue(snapped, a + minDistance, max);
        }
        commitValue([a, b], isEnd);
      },
      [range, min, max, step, rangeValue, allowCross, minDistance, commitValue]
    );

    const clientPointToValue = useCallback(
      (clientX: number, clientY: number): number => {
        const el = trackRef.current;
        if (!el) return min;
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 && rect.height === 0) return min;

        let ratio: number;
        if (isVertical) {
          ratio = rect.height > 0 ? 1 - (clientY - rect.top) / rect.height : 0;
        } else {
          const raw = rect.width > 0 ? (clientX - rect.left) / rect.width : 0;
          ratio = isRtl ? 1 - raw : raw;
        }
        return percentToValue(ratio, min, max, step);
      },
      [isVertical, isRtl, min, max, step]
    );

    // Keep latest refs for window pointermove/pointerup listeners
    const dragThumbRef = useRef<number | null>(null);
    const latestUpdateRef = useRef(updateThumbAtValue);
    latestUpdateRef.current = updateThumbAtValue;
    const latestClientToValRef = useRef(clientPointToValue);
    latestClientToValRef.current = clientPointToValue;

    useEffect(() => {
      if (activeDragThumb === null || typeof window === "undefined") return;

      const handleMove = (e: globalThis.PointerEvent) => {
        if (dragThumbRef.current === null) return;
        const val = latestClientToValRef.current(e.clientX, e.clientY);
        latestUpdateRef.current(dragThumbRef.current, val, false);
      };

      const handleUp = (e: globalThis.PointerEvent) => {
        if (dragThumbRef.current === null) return;
        const val = latestClientToValRef.current(e.clientX, e.clientY);
        latestUpdateRef.current(dragThumbRef.current, val, true);
        dragThumbRef.current = null;
        setActiveDragThumb(null);
      };

      window.addEventListener("pointermove", handleMove);
      window.addEventListener("pointerup", handleUp);
      window.addEventListener("pointercancel", handleUp);
      return () => {
        window.removeEventListener("pointermove", handleMove);
        window.removeEventListener("pointerup", handleUp);
        window.removeEventListener("pointercancel", handleUp);
      };
    }, [activeDragThumb]);

    const handleTrackPointerDown = (e: PointerEvent<HTMLDivElement>) => {
      if (disabled || readOnly) return;
      e.preventDefault();

      const thumbAttr = (e.target as HTMLElement)
        .closest("[data-thumb-index]")
        ?.getAttribute("data-thumb-index");

      const clickedVal = clientPointToValue(e.clientX, e.clientY);
      let targetThumb = 0;

      if (range) {
        if (thumbAttr === "0" || thumbAttr === "1") {
          targetThumb = Number(thumbAttr);
        } else {
          const dist0 = Math.abs(clickedVal - rangeValue[0]);
          const dist1 = Math.abs(clickedVal - rangeValue[1]);
          targetThumb = dist0 <= dist1 ? 0 : 1;
        }
      }

      dragThumbRef.current = targetThumb;
      setActiveDragThumb(targetThumb);

      // Focus thumb on pointer interaction
      const thumbEl = trackRef.current?.querySelector<HTMLElement>(
        `[data-thumb-index="${targetThumb}"]`
      );
      thumbEl?.focus();

      if (thumbAttr == null) {
        updateThumbAtValue(targetThumb, clickedVal, false);
      }
    };

    const handleThumbKeyDown = (
      thumbIndex: number,
      e: KeyboardEvent<HTMLDivElement>
    ) => {
      if (disabled || readOnly) return;
      const current = range ? rangeValue[thumbIndex]! : singleValue;
      const bigStep = largeStep ?? step * 10;
      const rtlSign = isRtl ? -1 : 1;

      let nextVal: number | null = null;
      switch (e.key) {
        case "ArrowRight":
          nextVal = current + step * rtlSign;
          break;
        case "ArrowLeft":
          nextVal = current - step * rtlSign;
          break;
        case "ArrowUp":
          nextVal = current + step;
          break;
        case "ArrowDown":
          nextVal = current - step;
          break;
        case "PageUp":
          nextVal = current + bigStep;
          break;
        case "PageDown":
          nextVal = current - bigStep;
          break;
        case "Home":
          nextVal = min;
          break;
        case "End":
          nextVal = max;
          break;
        default:
          return;
      }

      e.preventDefault();
      updateThumbAtValue(thumbIndex, nextVal, true);
    };

    const resolvedMarks = useMemo(
      () => resolveMarks(marks, min, max, step),
      [marks, min, max, step]
    );

    const activeStartPct = range
      ? Math.min(
          valueToPercent(rangeValue[0], min, max),
          valueToPercent(rangeValue[1], min, max)
        )
      : 0;
    const activeEndPct = range
      ? Math.max(
          valueToPercent(rangeValue[0], min, max),
          valueToPercent(rangeValue[1], min, max)
        )
      : valueToPercent(singleValue, min, max);

    const fillStyle: CSSProperties = isVertical
      ? {
          bottom: `${activeStartPct}%`,
          height: `${Math.max(0, activeEndPct - activeStartPct)}%`,
          left: 0,
          right: 0,
          background: activeTrackColor,
        }
      : isRtl
        ? {
            right: `${activeStartPct}%`,
            width: `${Math.max(0, activeEndPct - activeStartPct)}%`,
            top: 0,
            bottom: 0,
            background: activeTrackColor,
          }
        : {
            left: `${activeStartPct}%`,
            width: `${Math.max(0, activeEndPct - activeStartPct)}%`,
            top: 0,
            bottom: 0,
            background: activeTrackColor,
          };

    const thumbs = range ? [rangeValue[0], rangeValue[1]] : [singleValue];
    const describedBy =
      [errorMessage ? errorId : null, !errorMessage && helperText ? helperId : null]
        .filter(Boolean)
        .join(" ") || undefined;

    const resolvedStyle = resolveStyleProps(
      styleProps,
      gap !== undefined ? { gap, ...style } : style
    );

    const formatDisplay = (v: number) => (formatValue ? formatValue(v) : String(v));

    return (
      <div
        ref={forwardedRef}
        dir={dir}
        className={cn(
          sliderRootClasses,
          fullWidth && !isVertical && "w-full",
          disabled && "opacity-50 pointer-events-none",
          className
        )}
        style={resolvedStyle as CSSProperties}
        {...divRestProps}
      >
        {label && (
          <div id={labelId} className={sliderLabelClasses}>
            <span>{label}</span>
            {required && (
              <span
                aria-hidden="true"
                className="text-[color:var(--dewix-color-danger,#dc2626)]"
              >
                *
              </span>
            )}
          </div>
        )}

        <div
          className={cn(
            "relative flex items-center",
            isVertical ? "h-48 flex-col justify-center px-4" : "w-full py-2",
            resolvedMarks.length > 0 && !isVertical && "pb-6"
          )}
        >
          <div
            ref={trackRef}
            onPointerDown={handleTrackPointerDown}
            className={cn(
              sliderTrackBaseClasses,
              sliderTrackVariantClasses[variant],
              isVertical
                ? cn("h-full", sliderTrackSizeVertical[size])
                : cn("w-full", sliderTrackSizeHorizontal[size]),
              !disabled && !readOnly && "cursor-pointer"
            )}
            style={{
              ...(trackThickness
                ? isVertical
                  ? { width: trackThickness }
                  : { height: trackThickness }
                : {}),
              ...(trackRadius ? { borderRadius: trackRadius } : {}),
              ...(trackColor ? { background: trackColor } : {}),
            }}
          >
            {/* Active track fill */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute rounded-full bg-[color:var(--dewix-color-primary,#2563eb)]"
              style={{
                ...(trackRadius ? { borderRadius: trackRadius } : {}),
                ...fillStyle,
              }}
            />

            {/* Marks & Ticks */}
            {resolvedMarks.map((mark) => {
              const pct = valueToPercent(mark.value, min, max);
              const isMarkActive =
                pct >= activeStartPct && pct <= activeEndPct;
              const posStyle: CSSProperties = isVertical
                ? { bottom: `${pct}%`, left: "50%" }
                : isRtl
                  ? { right: `${pct}%`, top: "50%" }
                  : { left: `${pct}%`, top: "50%" };

              return (
                <div
                  key={mark.value}
                  aria-hidden="true"
                  className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
                  style={posStyle}
                >
                  {showTicks && (
                    <div
                      className={cn(
                        "h-1.5 w-1.5 rounded-full",
                        isMarkActive
                          ? "bg-[color:var(--dewix-color-primary-foreground,#ffffff)]"
                          : "bg-[color:var(--dewix-color-text-muted,#9ca3af)]"
                      )}
                    />
                  )}
                  {mark.label !== undefined && (
                    <span
                      className={cn(
                        "absolute whitespace-nowrap text-[11px]",
                        isVertical
                          ? "left-4 top-1/2 -translate-y-1/2"
                          : "top-3.5 left-1/2 -translate-x-1/2",
                        isMarkActive
                          ? "font-medium text-[color:var(--dewix-color-text,#111827)]"
                          : "text-[color:var(--dewix-color-text-muted,#6b7280)]"
                      )}
                    >
                      {mark.label}
                    </span>
                  )}
                </div>
              );
            })}

            {/* Thumbs */}
            {thumbs.map((thumbVal, idx) => {
              const pct = valueToPercent(thumbVal, min, max);
              const thumbPos: CSSProperties = isVertical
                ? { bottom: `${pct}%`, left: "50%", transform: "translate(-50%, 50%)" }
                : isRtl
                  ? { right: `${pct}%`, top: "50%", transform: "translate(50%, -50%)" }
                  : { left: `${pct}%`, top: "50%", transform: "translate(-50%, -50%)" };

              const showTooltipNow =
                tooltip === "always" ||
                (tooltip === "auto" &&
                  (activeDragThumb === idx ||
                    hoveredThumb === idx ||
                    focusedThumb === idx));

              const defaultThumbAriaLabel = range
                ? thumbLabels?.[idx] ??
                  `${typeof label === "string" ? label : "Slider"} ${idx === 0 ? "minimum" : "maximum"}`
                : typeof label === "string"
                  ? label
                  : "Slider";

              const thumbMin =
                range && idx === 1 && !allowCross
                  ? rangeValue[0] + minDistance
                  : min;
              const thumbMax =
                range && idx === 0 && !allowCross
                  ? rangeValue[1] - minDistance
                  : max;

              return (
                <div
                  key={idx}
                  role="slider"
                  data-thumb-index={idx}
                  tabIndex={disabled ? -1 : 0}
                  aria-label={defaultThumbAriaLabel}
                  aria-valuemin={thumbMin}
                  aria-valuemax={thumbMax}
                  aria-valuenow={thumbVal}
                  aria-valuetext={formatValue ? formatValue(thumbVal) : undefined}
                  aria-orientation={orientation}
                  aria-disabled={disabled || undefined}
                  aria-readonly={readOnly || undefined}
                  aria-describedby={describedBy}
                  onMouseEnter={() => setHoveredThumb(idx)}
                  onMouseLeave={() => setHoveredThumb((prev) => (prev === idx ? null : prev))}
                  onFocus={() => setFocusedThumb(idx)}
                  onBlur={() => setFocusedThumb((prev) => (prev === idx ? null : prev))}
                  onKeyDown={(e) => handleThumbKeyDown(idx, e)}
                  className={cn(
                    sliderThumbBaseClasses,
                    sliderThumbSizeClasses[size],
                    !disabled && !readOnly && "hover:scale-110 cursor-grab active:cursor-grabbing"
                  )}
                  style={{
                    ...thumbPos,
                    ...(thumbSize ? { width: thumbSize, height: thumbSize } : {}),
                    ...(thumbColor
                      ? { borderColor: thumbColor, background: thumbColor }
                      : {}),
                  }}
                >
                  {showTooltipNow && (
                    <div className={sliderTooltipClasses}>
                      {renderTooltip
                        ? renderTooltip(thumbVal, idx)
                        : formatDisplay(thumbVal)}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {showMinMax && !isVertical && (
          <div className="flex justify-between text-xs text-[color:var(--dewix-color-text-muted,#6b7280)]">
            <span>{formatDisplay(min)}</span>
            <span>{formatDisplay(max)}</span>
          </div>
        )}

        {/* Form integration */}
        {name &&
          (range ? (
            <>
              <input
                type="hidden"
                name={`${name}[0]`}
                value={rangeValue[0]}
                disabled={disabled}
              />
              <input
                type="hidden"
                name={`${name}[1]`}
                value={rangeValue[1]}
                disabled={disabled}
              />
            </>
          ) : (
            <input
              type="hidden"
              name={name}
              value={singleValue}
              disabled={disabled}
            />
          ))}

        {errorMessage ? (
          <div id={errorId} role="alert" className={sliderErrorClasses}>
            {errorMessage}
          </div>
        ) : helperText ? (
          <div id={helperId} className={sliderHelperClasses}>
            {helperText}
          </div>
        ) : null}
      </div>
    );
  }
);
