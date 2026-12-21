import {
  autoPlacement,
  autoUpdate,
  flip,
  FloatingFocusManager,
  offset as floatingOffset,
  shift,
  useDismiss,
  useFloating,
  useInteractions,
  type Placement
} from "@floating-ui/react";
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
  type MouseEvent,
  type PointerEvent,
} from "react";
import {
  extractStyleProps,
  resolveStyleProps,
} from "../../styles/styling.utils.js";
import { cn } from "../../utils/cn.js";
import {
  clampStep,
  formatDisplayTime,
  formatNormalizedTime,
  generateHourOptions,
  generateMinuteOrSecondOptions,
  getCurrentParsedTime,
  pad2,
  parseTimeString,
  to12HourParts,
  to24Hour,
  type ParsedTime,
  type TimePeriod,
} from "./time-utils.js";
import {
  timePickerDialClasses,
  timePickerDialNumberClasses,
  timePickerErrorClasses,
  timePickerHelperClasses,
  timePickerInlineClasses,
  timePickerLabelClasses,
  timePickerPeriodButtonClasses,
  timePickerPopoverClasses,
  timePickerRootClasses,
  timePickerSegmentClasses,
  timePickerSegmentCompactClasses,
  timePickerTriggerBaseClasses,
  timePickerTriggerSizeClasses,
  timePickerTriggerVariantClasses,
} from "./TimePicker.styles.js";
import type {
  TimePickerAlign,
  TimePickerPlacement,
  TimePickerProps,
} from "./TimePicker.types.js";
import { ThemedPortal } from "../../theme/ThemedPortal.js";

type DialView = "hours" | "minutes" | "seconds";

const DIAL_SIZE = 232;
const DIAL_CENTER = DIAL_SIZE / 2; // 116
const OUTER_RADIUS = 88;
const INNER_RADIUS = 56;
const INNER_RING_THRESHOLD = 72;

const PORTAL_THEME_VARS = [
  "--dewix-color-background",
  "--dewix-color-surface",
  "--dewix-color-surface-hover",
  "--dewix-color-text",
  "--dewix-color-text-muted",
  "--dewix-color-border",
  "--dewix-color-primary",
  "--dewix-color-primary-foreground",
  "--dewix-color-danger",
  "--dewix-color-error",
  "--dewix-radius-sm",
  "--dewix-radius-md",
  "--dewix-radius-lg",
  "--dewix-shadow-md",
  "--dewix-font-sans",
  "--dewix-z-popover",
] as const;

function readScopedThemeVars(
  element: HTMLElement | null
): Record<string, string> {
  if (!element || typeof window === "undefined") {
    return {};
  }
  const computed = window.getComputedStyle(element);
  const vars: Record<string, string> = {};
  for (const key of PORTAL_THEME_VARS) {
    let val = "";
    let node: HTMLElement | null = element;
    while (node && !val) {
      val = node.style.getPropertyValue(key).trim();
      node = node.parentElement;
    }
    if (!val) {
      val = computed.getPropertyValue(key).trim();
    }
    if (val) {
      vars[key] = val;
    }
  }
  return vars;
}

function resolveFloatingPlacement(
  placement: TimePickerPlacement,
  align: TimePickerAlign
): Placement | undefined {
  if (placement === "auto") return undefined;
  if (align === "center") return placement;
  return `${placement}-${align}` as Placement;
}

function ClockIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={cn("h-4 w-4 shrink-0 opacity-70", className)}
      viewBox="0 0 20 20"
      fill="none"
    >
      <circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M10 6v4l2.5 1.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ClearIcon() {
  return (
    <svg aria-hidden="true" className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="none">
      <path
        d="M6 6l8 8M14 6l-8 8"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

function snapToAvailable(target: number, options: number[]): number {
  if (options.length === 0) return target;
  let best = options[0] ?? target;
  let bestDiff = Math.abs(best - target);
  for (const opt of options) {
    const diff = Math.abs(opt - target);
    if (diff < bestDiff) {
      best = opt;
      bestDiff = diff;
    }
  }
  return best;
}

function dialPosition(indexOn12: number, radius: number) {
  const angleRad = (indexOn12 / 12) * 2 * Math.PI - Math.PI / 2;
  return {
    left: DIAL_CENTER + radius * Math.cos(angleRad),
    top: DIAL_CENTER + radius * Math.sin(angleRad),
  };
}

export const TimePicker = forwardRef<HTMLDivElement, TimePickerProps>(
  function TimePicker(props, forwardedRef) {
    const {
      value: controlledValue,
      defaultValue = null,
      onChange,
      format = "24h",
      showSeconds = false,
      formatDisplay,
      hourStep = 1,
      minuteStep = 1,
      secondStep = 1,
      variant = "default",
      size = "md",
      fullWidth = false,
      label,
      helperText,
      error,
      placeholder,
      name,
      required = false,
      disabled = false,
      readOnly = false,
      clearable = true,
      showNowButton = true,
      open: controlledOpen,
      defaultOpen = false,
      onOpenChange,
      inline = false,
      placement = "bottom",
      align = "start",
      offset = 6,
      triggerClassName,
      popupClassName,
      popupStyle,
      gap,
      className,
      style,
      id: providedId,
      ...restProps
    } = props;

    const { styleProps, restProps: divRestProps } = extractStyleProps(
      restProps as Record<string, unknown>
    );

    const generatedId = useId();
    const baseId = providedId ?? `dewix-timepicker-${generatedId}`;
    const labelId = `${baseId}-label`;
    const helperId = `${baseId}-helper`;
    const errorId = `${baseId}-error`;
    const popupId = `${baseId}-popup`;

    const hasError = Boolean(error);
    const errorMessage = typeof error === "boolean" ? undefined : error;

    // Controlled / uncontrolled value
    const isValueControlled = controlledValue !== undefined;
    const [uncontrolledValue, setUncontrolledValue] = useState<string | null>(
      () => {
        const parsed = parseTimeString(defaultValue);
        return parsed ? formatNormalizedTime(parsed, showSeconds) : null;
      }
    );

    const rawValue = isValueControlled ? controlledValue : uncontrolledValue;
    const parsedTime: ParsedTime | null = useMemo(
      () => parseTimeString(rawValue),
      [rawValue]
    );

    // Controlled / uncontrolled open state
    const isOpenControlled = controlledOpen !== undefined;
    const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
    const isOpen =
      !inline && !disabled && (isOpenControlled ? controlledOpen : uncontrolledOpen);

    const [activeView, setActiveView] = useState<DialView>("hours");
    const isDraggingDialRef = useRef(false);
    const dialRef = useRef<HTMLDivElement | null>(null);

    const setOpenState = useCallback(
      (nextOpen: boolean) => {
        if (disabled && nextOpen) return;
        if (!isOpenControlled) {
          setUncontrolledOpen(nextOpen);
        }
        if (nextOpen) {
          setActiveView("hours");
        }
        onOpenChange?.(nextOpen);
      },
      [disabled, isOpenControlled, onOpenChange]
    );

    // Portal theme propagation
    const rootRef = useRef<HTMLDivElement | null>(null);
    const [portalThemeVars, setPortalThemeVars] = useState<Record<string, string>>(
      {}
    );

    const setMergedRootRef = useCallback(
      (node: HTMLDivElement | null) => {
        rootRef.current = node;
        if (typeof forwardedRef === "function") {
          forwardedRef(node);
        } else if (forwardedRef) {
          forwardedRef.current = node;
        }
      },
      [forwardedRef]
    );

    useEffect(() => {
      if (isOpen) {
        setPortalThemeVars(readScopedThemeVars(rootRef.current));
      }
    }, [isOpen]);

    // Floating UI
    const resolvedPlacement = resolveFloatingPlacement(placement, align);
    const { refs, floatingStyles, context } = useFloating({
      open: isOpen,
      onOpenChange: setOpenState,
      placement: resolvedPlacement,
      whileElementsMounted: autoUpdate,
      middleware: [
        floatingOffset(offset),
        placement === "auto" ? autoPlacement() : flip({ padding: 8 }),
        shift({ padding: 8 }),
      ],
    });

    const dismiss = useDismiss(context, {
      enabled: isOpen,
      outsidePress: true,
      escapeKey: true,
    });
    const { getReferenceProps, getFloatingProps } = useInteractions([dismiss]);

    // Options
    const hourOptions = useMemo(
      () => generateHourOptions(format, hourStep),
      [format, hourStep]
    );
    const minuteOptions = useMemo(
      () => generateMinuteOrSecondOptions(minuteStep),
      [minuteStep]
    );
    const secondOptions = useMemo(
      () => (showSeconds ? generateMinuteOrSecondOptions(secondStep) : []),
      [showSeconds, secondStep]
    );

    const current12h = parsedTime
      ? to12HourParts(parsedTime.hours)
      : { hour12: 12, period: "AM" as TimePeriod };

    const commitParsedTime = useCallback(
      (next: ParsedTime | null) => {
        if (disabled || readOnly) return;
        const normalized = next ? formatNormalizedTime(next, showSeconds) : null;
        if (!isValueControlled) {
          setUncontrolledValue(normalized);
        }
        onChange?.(normalized);
      },
      [disabled, readOnly, showSeconds, isValueControlled, onChange]
    );

    const selectHourValue = useCallback(
      (hourVal: number, autoAdvance: boolean) => {
        if (disabled || readOnly) return;
        const baseMinutes = parsedTime?.minutes ?? 0;
        const baseSeconds = parsedTime?.seconds ?? 0;
        const hours24 =
          format === "12h" ? to24Hour(hourVal, current12h.period) : hourVal;
        commitParsedTime({
          hours: hours24,
          minutes: baseMinutes,
          seconds: baseSeconds,
        });
        if (autoAdvance) {
          setActiveView("minutes");
        }
      },
      [disabled, readOnly, parsedTime, format, current12h.period, commitParsedTime]
    );

    const selectMinuteValue = useCallback(
      (minuteVal: number, autoAdvance: boolean) => {
        if (disabled || readOnly) return;
        const baseHours = parsedTime?.hours ?? 0;
        const baseSeconds = parsedTime?.seconds ?? 0;
        commitParsedTime({
          hours: baseHours,
          minutes: minuteVal,
          seconds: baseSeconds,
        });
        if (autoAdvance && showSeconds) {
          setActiveView("seconds");
        }
      },
      [disabled, readOnly, parsedTime, commitParsedTime, showSeconds]
    );

    const selectSecondValue = useCallback(
      (secondVal: number) => {
        if (disabled || readOnly) return;
        const baseHours = parsedTime?.hours ?? 0;
        const baseMinutes = parsedTime?.minutes ?? 0;
        commitParsedTime({
          hours: baseHours,
          minutes: baseMinutes,
          seconds: secondVal,
        });
      },
      [disabled, readOnly, parsedTime, commitParsedTime]
    );

    const handleSelectPeriod = (period: TimePeriod) => {
      if (disabled || readOnly) return;
      const baseMinutes = parsedTime?.minutes ?? 0;
      const baseSeconds = parsedTime?.seconds ?? 0;
      const hours24 = to24Hour(current12h.hour12, period);
      commitParsedTime({
        hours: hours24,
        minutes: baseMinutes,
        seconds: baseSeconds,
      });
    };

    const handleNowClick = () => {
      if (disabled || readOnly) return;
      commitParsedTime(getCurrentParsedTime());
    };

    const handleClear = (e?: MouseEvent) => {
      e?.stopPropagation();
      commitParsedTime(null);
    };

    // Pointer interaction on clock dial
    const updateFromDialPointer = useCallback(
      (clientX: number, clientY: number, isRelease: boolean) => {
        if (disabled || readOnly || !dialRef.current) return;
        const rect = dialRef.current.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;

        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const dx = clientX - centerX;
        const dy = clientY - centerY;
        const deg = ((Math.atan2(dy, dx) * 180) / Math.PI + 90 + 360) % 360;

        if (activeView === "hours") {
          const sector = Math.round(deg / 30) % 12;
          if (format === "12h") {
            const rawHour = sector === 0 ? 12 : sector;
            const snapped = snapToAvailable(rawHour, hourOptions);
            selectHourValue(snapped, isRelease);
          } else {
            const dist = Math.hypot(dx, dy);
            const isInner = dist < INNER_RING_THRESHOLD;
            const rawHour = isInner
              ? sector === 0
                ? 0
                : sector + 12
              : sector === 0
                ? 12
                : sector;
            const snapped = snapToAvailable(rawHour, hourOptions);
            selectHourValue(snapped, isRelease);
          }
          return;
        }

        if (activeView === "minutes") {
          const rawMin = Math.round(deg / 6) % 60;
          const snapped = snapToAvailable(rawMin, minuteOptions);
          selectMinuteValue(snapped, isRelease);
          return;
        }

        const rawSec = Math.round(deg / 6) % 60;
        const snapped = snapToAvailable(rawSec, secondOptions);
        selectSecondValue(snapped);
      },
      [
        disabled,
        readOnly,
        activeView,
        format,
        hourOptions,
        minuteOptions,
        secondOptions,
        selectHourValue,
        selectMinuteValue,
        selectSecondValue,
      ]
    );

    const handleDialPointerDown = (e: PointerEvent<HTMLDivElement>) => {
      if (disabled || readOnly) return;
      // Ignore if user clicked directly on a dial option button (button handles its own click)
      if ((e.target as HTMLElement).closest('button[role="option"]')) return;
      isDraggingDialRef.current = true;
      e.currentTarget.setPointerCapture?.(e.pointerId);
      updateFromDialPointer(e.clientX, e.clientY, false);
    };

    const handleDialPointerMove = (e: PointerEvent<HTMLDivElement>) => {
      if (!isDraggingDialRef.current) return;
      updateFromDialPointer(e.clientX, e.clientY, false);
    };

    const handleDialPointerUp = (e: PointerEvent<HTMLDivElement>) => {
      if (!isDraggingDialRef.current) return;
      isDraggingDialRef.current = false;
      updateFromDialPointer(e.clientX, e.clientY, true);
    };

    // Keyboard navigation on segments & dial options
    const handleSegmentKeyDown = (
      segment: DialView,
      e: KeyboardEvent<HTMLButtonElement>
    ) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        if (segment === "hours") setActiveView("minutes");
        else if (segment === "minutes" && showSeconds) setActiveView("seconds");
        return;
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        if (segment === "seconds") setActiveView("minutes");
        else if (segment === "minutes") setActiveView("hours");
        return;
      }
      if (disabled || readOnly) return;

      if (e.key === "ArrowUp" || e.key === "ArrowDown") {
        e.preventDefault();
        const delta = e.key === "ArrowUp" ? 1 : -1;
        if (segment === "hours") {
          const step = clampStep(hourStep, format === "12h" ? 12 : 24);
          const current =
            format === "12h"
              ? current12h.hour12
              : (parsedTime?.hours ?? 0);
          if (format === "12h") {
            const next12 = ((current - 1 + delta * step + 12) % 12) + 1;
            selectHourValue(next12, false);
          } else {
            const next24 = (current + delta * step + 24) % 24;
            selectHourValue(next24, false);
          }
        } else if (segment === "minutes") {
          const step = clampStep(minuteStep, 60);
          const nextMin = ((parsedTime?.minutes ?? 0) + delta * step + 60) % 60;
          selectMinuteValue(nextMin, false);
        } else {
          const step = clampStep(secondStep, 60);
          const nextSec = ((parsedTime?.seconds ?? 0) + delta * step + 60) % 60;
          selectSecondValue(nextSec);
        }
      }
    };

    const handleDialListKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
      const options = Array.from(
        e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="option"]')
      );
      if (options.length === 0) return;

      const activeEl = document.activeElement as HTMLButtonElement | null;
      const idx = activeEl ? options.indexOf(activeEl) : -1;

      if (e.key === "ArrowDown" || e.key === "ArrowRight") {
        e.preventDefault();
        options[idx < 0 ? 0 : (idx + 1) % options.length]?.focus();
      } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
        e.preventDefault();
        options[idx <= 0 ? options.length - 1 : idx - 1]?.focus();
      } else if (e.key === "Home") {
        e.preventDefault();
        options[0]?.focus();
      } else if (e.key === "End") {
        e.preventDefault();
        options[options.length - 1]?.focus();
      }
    };

    const displayText = useMemo(() => {
      if (!parsedTime) return "";
      if (formatDisplay) {
        return formatDisplay(formatNormalizedTime(parsedTime, showSeconds));
      }
      return formatDisplayTime(parsedTime, format, showSeconds);
    }, [parsedTime, formatDisplay, showSeconds, format]);

    const triggerPlaceholder =
      placeholder ??
      (format === "12h" ? "hh:mm AM" : showSeconds ? "HH:mm:ss" : "HH:mm");

    const describedBy =
      [errorMessage ? errorId : null, !errorMessage && helperText ? helperId : null]
        .filter(Boolean)
        .join(" ") || undefined;

    const resolvedStyle = resolveStyleProps(
      styleProps,
      gap !== undefined ? { gap, ...style } : style
    );

    // Compute hand angle & length for current view
    const { handDeg, handRadius } = useMemo(() => {
      if (activeView === "hours") {
        if (format === "12h") {
          const h = parsedTime ? current12h.hour12 : 12;
          return {
            handDeg: (h % 12) * 30,
            handRadius: OUTER_RADIUS,
          };
        }
        const h24 = parsedTime ? parsedTime.hours : 0;
        const isInner = h24 === 0 || h24 > 12;
        return {
          handDeg: (h24 % 12) * 30,
          handRadius: isInner ? INNER_RADIUS : OUTER_RADIUS,
        };
      }
      const val =
        activeView === "minutes"
          ? (parsedTime?.minutes ?? 0)
          : (parsedTime?.seconds ?? 0);
      return {
        handDeg: val * 6,
        handRadius: OUTER_RADIUS,
      };
    }, [activeView, format, parsedTime, current12h.hour12]);

    // Dial items to render
    const dialItems = useMemo(() => {
      if (activeView === "hours") {
        if (format === "12h") {
          return hourOptions.map((h) => {
            const indexOn12 = h === 12 ? 0 : h;
            return {
              value: h,
              label: String(h),
              pos: dialPosition(indexOn12, OUTER_RADIUS),
              isInner: false,
            };
          });
        }
        return hourOptions.map((h24) => {
          const isInner = h24 === 0 || h24 > 12;
          const indexOn12 = h24 % 12;
          return {
            value: h24,
            label: h24 === 0 ? "00" : String(h24),
            pos: dialPosition(indexOn12, isInner ? INNER_RADIUS : OUTER_RADIUS),
            isInner,
          };
        });
      }

      // Minutes or Seconds: show 12 radial ticks (00, 05, 10 ... 55) filtered by step compatibility
      const opts = activeView === "minutes" ? minuteOptions : secondOptions;
      const ticks: {
        value: number;
        label: string;
        pos: { left: number; top: number };
        isInner: boolean;
      }[] = [];
      for (let i = 0; i < 12; i++) {
        const val = i * 5;
        if (opts.includes(val) || opts.length > 12) {
          ticks.push({
            value: val,
            label: pad2(val),
            pos: dialPosition(i, OUTER_RADIUS),
            isInner: false,
          });
        }
      }
      // If a coarse step (e.g. minuteStep=20 -> [0, 20, 40]) doesn't align with 5-min ticks, render exact options
      if (ticks.length < Math.min(opts.length, 6)) {
        return opts.map((val) => ({
          value: val,
          label: pad2(val),
          pos: dialPosition(val / 5, OUTER_RADIUS),
          isInner: false,
        }));
      }
      return ticks;
    }, [activeView, format, hourOptions, minuteOptions, secondOptions]);

    const segmentClass = showSeconds
      ? timePickerSegmentCompactClasses
      : timePickerSegmentClasses;

    const shownHour = parsedTime
      ? pad2(format === "12h" ? current12h.hour12 : parsedTime.hours)
      : "--";
    const shownMinute = parsedTime ? pad2(parsedTime.minutes) : "--";
    const shownSecond = parsedTime ? pad2(parsedTime.seconds) : "--";

    const renderPickerPanel = () => (
      <div
        id={popupId}
        role="group"
        aria-label="Time picker"
        className={cn(
          inline ? timePickerInlineClasses : timePickerPopoverClasses,
          popupClassName
        )}
        style={{
          ...(!inline ? portalThemeVars : {}),
          ...popupStyle,
        }}
      >
        <div className="mb-3 text-xs font-medium text-[color:var(--dewix-color-text-muted,#6b7280)]">
          Select time
        </div>

        {/* Digital Header Display */}
        <div className="mb-4 flex items-center justify-center gap-1.5">
          <button
            type="button"
            aria-label="Select hours"
            aria-pressed={activeView === "hours"}
            onClick={() => setActiveView("hours")}
            onKeyDown={(e) => handleSegmentKeyDown("hours", e)}
            className={cn(
              segmentClass,
              activeView === "hours"
                ? "bg-[color:color-mix(in_srgb,var(--dewix-color-primary,#2563eb)_18%,transparent)] text-[color:var(--dewix-color-primary,#2563eb)] ring-1 ring-[color:color-mix(in_srgb,var(--dewix-color-primary,#2563eb)_35%,transparent)]"
                : "bg-[color:var(--dewix-color-surface,#f3f4f6)] text-[color:var(--dewix-color-text,#111827)] hover:bg-[color:var(--dewix-color-surface-hover,#e5e7eb)]"
            )}
          >
            {shownHour}
          </button>

          <span
            aria-hidden="true"
            className="text-2xl font-semibold text-[color:var(--dewix-color-text,#111827)]"
          >
            :
          </span>

          <button
            type="button"
            aria-label="Select minutes"
            aria-pressed={activeView === "minutes"}
            onClick={() => setActiveView("minutes")}
            onKeyDown={(e) => handleSegmentKeyDown("minutes", e)}
            className={cn(
              segmentClass,
              activeView === "minutes"
                ? "bg-[color:color-mix(in_srgb,var(--dewix-color-primary,#2563eb)_18%,transparent)] text-[color:var(--dewix-color-primary,#2563eb)] ring-1 ring-[color:color-mix(in_srgb,var(--dewix-color-primary,#2563eb)_35%,transparent)]"
                : "bg-[color:var(--dewix-color-surface,#f3f4f6)] text-[color:var(--dewix-color-text,#111827)] hover:bg-[color:var(--dewix-color-surface-hover,#e5e7eb)]"
            )}
          >
            {shownMinute}
          </button>

          {showSeconds && (
            <>
              <span
                aria-hidden="true"
                className="text-2xl font-semibold text-[color:var(--dewix-color-text,#111827)]"
              >
                :
              </span>
              <button
                type="button"
                aria-label="Select seconds"
                aria-pressed={activeView === "seconds"}
                onClick={() => setActiveView("seconds")}
                onKeyDown={(e) => handleSegmentKeyDown("seconds", e)}
                className={cn(
                  segmentClass,
                  activeView === "seconds"
                    ? "bg-[color:color-mix(in_srgb,var(--dewix-color-primary,#2563eb)_18%,transparent)] text-[color:var(--dewix-color-primary,#2563eb)] ring-1 ring-[color:color-mix(in_srgb,var(--dewix-color-primary,#2563eb)_35%,transparent)]"
                    : "bg-[color:var(--dewix-color-surface,#f3f4f6)] text-[color:var(--dewix-color-text,#111827)] hover:bg-[color:var(--dewix-color-surface-hover,#e5e7eb)]"
                )}
              >
                {shownSecond}
              </button>
            </>
          )}

          {format === "12h" && (
            <div
              role="listbox"
              aria-label="AM/PM"
              className="ml-1.5 flex flex-col gap-0.5"
            >
              {(["AM", "PM"] as const).map((period, idx) => {
                const isSelected =
                  parsedTime !== null
                    ? current12h.period === period
                    : period === "AM";
                return (
                  <button
                    key={period}
                    type="button"
                    role="option"
                    aria-selected={parsedTime !== null && current12h.period === period}
                    disabled={disabled || readOnly}
                    onClick={() => handleSelectPeriod(period)}
                    className={cn(
                      timePickerPeriodButtonClasses,
                      idx === 0 ? "rounded-t-full rounded-b-md" : "rounded-b-full rounded-t-md",
                      isSelected
                        ? "bg-[color:color-mix(in_srgb,var(--dewix-color-primary,#2563eb)_20%,transparent)] border-[color:var(--dewix-color-primary,#2563eb)] text-[color:var(--dewix-color-primary,#2563eb)] font-semibold"
                        : "bg-transparent text-[color:var(--dewix-color-text-muted,#6b7280)] hover:bg-[color:var(--dewix-color-surface,#f3f4f6)]",
                      (disabled || readOnly) && "opacity-50 cursor-not-allowed"
                    )}
                  >
                    {period}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Circular Analog Clock Dial */}
        <div
          ref={dialRef}
          role="listbox"
          aria-label={
            activeView === "hours"
              ? "Hours"
              : activeView === "minutes"
                ? "Minutes"
                : "Seconds"
          }
          onPointerDown={handleDialPointerDown}
          onPointerMove={handleDialPointerMove}
          onPointerUp={handleDialPointerUp}
          onKeyDown={handleDialListKeyDown}
          className={timePickerDialClasses}
          style={{ width: `${DIAL_SIZE}px`, height: `${DIAL_SIZE}px` }}
        >
          {/* Center dot */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[color:var(--dewix-color-primary,#2563eb)]"
          />

          {/* Clock hand */}
          {parsedTime !== null && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 w-0.5 origin-bottom bg-[color:var(--dewix-color-primary,#2563eb)] transition-transform duration-150"
              style={{
                height: `${handRadius}px`,
                transform: `translate(-50%, -100%) rotate(${handDeg}deg)`,
              }}
            >
              <div className="absolute left-1/2 top-0 h-9 w-9 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[color:var(--dewix-color-primary,#2563eb)] opacity-25" />
            </div>
          )}

          {/* Dial numbers */}
          {dialItems.map((item) => {
            const isSelected =
              parsedTime !== null &&
              (activeView === "hours"
                ? format === "12h"
                  ? current12h.hour12 === item.value
                  : parsedTime.hours === item.value
                : activeView === "minutes"
                  ? parsedTime.minutes === item.value
                  : parsedTime.seconds === item.value);

            return (
              <button
                key={item.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                disabled={disabled || readOnly}
                onClick={() => {
                  if (activeView === "hours") {
                    selectHourValue(item.value, true);
                  } else if (activeView === "minutes") {
                    selectMinuteValue(item.value, true);
                  } else {
                    selectSecondValue(item.value);
                  }
                }}
                style={{
                  left: `${item.pos.left}px`,
                  top: `${item.pos.top}px`,
                }}
                className={cn(
                  timePickerDialNumberClasses,
                  item.isInner && "h-7 w-7 text-xs",
                  isSelected
                    ? "bg-[color:var(--dewix-color-primary,#2563eb)] text-[color:var(--dewix-color-primary-foreground,#ffffff)] font-semibold shadow-sm"
                    : "text-[color:var(--dewix-color-text,#111827)] hover:bg-[color:var(--dewix-color-surface-hover,#e5e7eb)]",
                  (disabled || readOnly) && "opacity-50 cursor-not-allowed"
                )}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Footer Actions */}
        {(showNowButton || (clearable && parsedTime && !readOnly && !disabled)) && (
          <div className="mt-3 flex items-center justify-between border-t border-[color:var(--dewix-color-border,#e5e7eb)] pt-2">
            {showNowButton ? (
              <button
                type="button"
                disabled={disabled || readOnly}
                onClick={handleNowClick}
                className="rounded px-2 py-1 text-xs font-medium text-[color:var(--dewix-color-primary,#2563eb)] hover:bg-[color:var(--dewix-color-surface,#f3f4f6)] disabled:opacity-40 cursor-pointer"
              >
                Now
              </button>
            ) : (
              <span />
            )}
            {clearable && parsedTime && !readOnly && !disabled && (
              <button
                type="button"
                onClick={() => handleClear()}
                className="rounded px-2 py-1 text-xs font-medium text-[color:var(--dewix-color-text-muted,#6b7280)] hover:bg-[color:var(--dewix-color-surface,#f3f4f6)] cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
        )}

        <span className="sr-only" aria-live="polite">
          {displayText ? `Selected time: ${displayText}` : ""}
        </span>
      </div>
    );

    return (
      <div
        ref={setMergedRootRef}
        className={cn(
          timePickerRootClasses,
          fullWidth && "w-full",
          className
        )}
        style={resolvedStyle as CSSProperties}
        {...divRestProps}
      >
        {label && (
          <label
            id={labelId}
            htmlFor={!inline ? `${baseId}-trigger` : undefined}
            className={timePickerLabelClasses}
          >
            <span>{label}</span>
            {required && (
              <span
                aria-hidden="true"
                className="text-[color:var(--dewix-color-danger,#dc2626)]"
              >
                *
              </span>
            )}
          </label>
        )}

        {inline ? (
          renderPickerPanel()
        ) : (
          <>
            <div
              ref={refs.setReference}
              className={cn(
                timePickerTriggerBaseClasses,
                timePickerTriggerVariantClasses[variant],
                timePickerTriggerSizeClasses[size],
                fullWidth ? "w-full" : "min-w-[180px]",
                hasError &&
                  "border-[color:var(--dewix-color-danger,#dc2626)] focus-visible:ring-[var(--dewix-color-danger,#dc2626)]",
                disabled && "opacity-50 cursor-not-allowed pointer-events-none",
                triggerClassName
              )}
              {...getReferenceProps()}
            >
              <button
                id={`${baseId}-trigger`}
                type="button"
                disabled={disabled}
                aria-haspopup="dialog"
                aria-expanded={isOpen}
                aria-controls={isOpen ? popupId : undefined}
                aria-labelledby={label ? labelId : undefined}
                aria-required={required || undefined}
                aria-invalid={hasError || undefined}
                aria-describedby={describedBy}
                onClick={() => setOpenState(!isOpen)}
                className={cn(
                  "flex flex-1 items-center gap-2 text-left bg-transparent outline-none cursor-pointer truncate tabular-nums",
                  !displayText &&
                    "text-[color:var(--dewix-color-text-muted,#6b7280)]"
                )}
              >
                <span className="truncate">
                  {displayText || triggerPlaceholder}
                </span>
              </button>

              <div className="flex items-center gap-1 shrink-0">
                {clearable && parsedTime && !disabled && !readOnly && (
                  <button
                    type="button"
                    aria-label="Clear time"
                    onClick={handleClear}
                    className="inline-flex h-5 w-5 items-center justify-center rounded text-[color:var(--dewix-color-text-muted,#6b7280)] hover:bg-[color:var(--dewix-color-surface,#f3f4f6)] hover:text-[color:var(--dewix-color-text,#111827)] cursor-pointer"
                  >
                    <ClearIcon />
                  </button>
                )}
                <button
                  type="button"
                  tabIndex={-1}
                  aria-label="Open time picker"
                  disabled={disabled}
                  onClick={() => setOpenState(!isOpen)}
                  className="inline-flex items-center justify-center text-[color:var(--dewix-color-text-muted,#6b7280)] cursor-pointer"
                >
                  <ClockIcon />
                </button>
              </div>
            </div>

            {isOpen && (
              <ThemedPortal>
                <FloatingFocusManager context={context} modal={false}>
                  <div
                    ref={refs.setFloating}
                    style={{
                      ...floatingStyles,
                      zIndex: "var(--dewix-z-popover, 50)",
                    }}
                    {...getFloatingProps()}
                  >
                    {renderPickerPanel()}
                  </div>
                </FloatingFocusManager>
              </ThemedPortal>
            )}
          </>
        )}

        {name && (
          <input
            type="hidden"
            name={name}
            value={parsedTime ? formatNormalizedTime(parsedTime, showSeconds) : ""}
          />
        )}

        {errorMessage ? (
          <div id={errorId} role="alert" className={timePickerErrorClasses}>
            {errorMessage}
          </div>
        ) : helperText ? (
          <div id={helperId} className={timePickerHelperClasses}>
            {helperText}
          </div>
        ) : null}
      </div>
    );
  }
);
