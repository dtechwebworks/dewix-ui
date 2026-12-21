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
  type ChangeEvent,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import {
  extractStyleProps,
  resolveStyleProps,
} from "../../styles/styling.utils.js";
import { cn } from "../../utils/cn.js";
import {
  addDays,
  addMonths,
  addYears,
  cloneDate,
  compareDays,
  dateKey,
  formatAccessibleDate,
  formatDateValue,
  formatMonthYear,
  getCalendarWeeks,
  getISOWeekNumber,
  getMonthNames,
  getWeekdayLabels,
  isAfterDay,
  isBeforeDay,
  isBetweenDays,
  isSameDay,
  isSameMonth,
  isValidDate,
  parseDateInput,
  startOfDay,
  startOfMonth,
} from "./date-utils.js";
import {
  datePickerDayBaseClasses,
  datePickerErrorClasses,
  datePickerHelperClasses,
  datePickerInlineClasses,
  datePickerLabelClasses,
  datePickerNavButtonClasses,
  datePickerPopoverClasses,
  datePickerRootClasses,
  datePickerTriggerBaseClasses,
  datePickerTriggerSizeClasses,
  datePickerTriggerVariantClasses,
} from "./DatePicker.styles.js";
import type {
  DatePickerAlign,
  DatePickerPlacement,
  DatePickerProps,
  DateRange,
} from "./DatePicker.types.js";
import { ThemedPortal } from "../../theme/ThemedPortal.js";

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
  placement: DatePickerPlacement,
  align: DatePickerAlign
): Placement | undefined {
  if (placement === "auto") return undefined;
  if (align === "center") return placement;
  return `${placement}-${align}` as Placement;
}

function CalendarIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={cn("h-4 w-4 shrink-0 opacity-70", className)}
      viewBox="0 0 20 20"
      fill="none"
    >
      <rect
        x="3"
        y="4"
        width="14"
        height="13"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M3 8h14M7 2.5v3M13 2.5v3"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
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

function ChevronLeftIcon() {
  return (
    <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 20 20" fill="none">
      <path
        d="M12.5 15l-5-5 5-5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ChevronRightIcon() {
  return (
    <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 20 20" fill="none">
      <path
        d="M7.5 15l5-5-5-5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ChevronsLeftIcon() {
  return (
    <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 20 20" fill="none">
      <path
        d="M11 14l-4-4 4-4M15 14l-4-4 4-4"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ChevronsRightIcon() {
  return (
    <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 20 20" fill="none">
      <path
        d="M5 14l4-4-4-4M9 14l4-4-4-4"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function getInitialReferenceDate(props: DatePickerProps): Date {
  if (props.mode === "range") {
    const val = props.value ?? props.defaultValue;
    if (val && isValidDate(val.start)) return startOfMonth(val.start);
    if (val && isValidDate(val.end)) return startOfMonth(val.end);
  } else if (props.mode === "multiple") {
    const val = props.value ?? props.defaultValue;
    if (val && val.length > 0 && isValidDate(val[0])) {
      return startOfMonth(val[0]);
    }
  } else {
    const val = props.value ?? props.defaultValue;
    if (isValidDate(val)) return startOfMonth(val);
  }
  return startOfMonth(new Date());
}

export const DatePicker = forwardRef<HTMLDivElement, DatePickerProps>(
  function DatePicker(props, forwardedRef) {
    const {
      mode = "single",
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
      allowManualInput = false,
      open: controlledOpen,
      defaultOpen = false,
      onOpenChange,
      inline = false,
      placement = "bottom",
      align = "start",
      offset = 6,
      closeOnSelect,
      numberOfMonths = 1,
      month: controlledMonth,
      defaultMonth,
      onMonthChange,
      minDate,
      maxDate,
      disabledDates,
      disabledRanges,
      isDateDisabled,
      highlightedDates,
      firstDayOfWeek = 0,
      showOutsideDays = true,
      showWeekNumbers = false,
      showTodayButton = true,
      showMonthYearPickers = false,
      locale,
      formatOptions,
      formatDate,
      renderDay,
      renderHeader,
      triggerClassName,
      calendarClassName,
      calendarStyle,
      className,
      style,
      id: providedId,
      value: _value,
      defaultValue: _defaultValue,
      onChange: _onChange,
      ...restProps
    } = props;

    const { styleProps, restProps: divRestProps } = extractStyleProps(
      restProps as Record<string, unknown>
    );

    const generatedId = useId();
    const baseId = providedId ?? `dewix-datepicker-${generatedId}`;
    const labelId = `${baseId}-label`;
    const helperId = `${baseId}-helper`;
    const errorId = `${baseId}-error`;
    const calendarId = `${baseId}-calendar`;

    const hasError = Boolean(error);
    const errorMessage =
      typeof error === "boolean" ? undefined : error;

    // Controlled / uncontrolled value state per mode
    const isValueControlled = props.value !== undefined;
    const [uncontrolledSingle, setUncontrolledSingle] = useState<Date | null>(
      () =>
        props.mode !== "range" &&
        props.mode !== "multiple" &&
        isValidDate(props.defaultValue)
          ? cloneDate(props.defaultValue)
          : null
    );
    const [uncontrolledRange, setUncontrolledRange] = useState<DateRange | null>(
      () => {
        if (props.mode === "range" && props.defaultValue) {
          return {
            start: isValidDate(props.defaultValue.start)
              ? cloneDate(props.defaultValue.start)
              : null,
            end: isValidDate(props.defaultValue.end)
              ? cloneDate(props.defaultValue.end)
              : null,
          };
        }
        return null;
      }
    );
    const [uncontrolledMultiple, setUncontrolledMultiple] = useState<Date[]>(
      () =>
        props.mode === "multiple" && Array.isArray(props.defaultValue)
          ? props.defaultValue.filter(isValidDate).map(cloneDate)
          : []
    );

    const singleValue: Date | null =
      mode === "single"
        ? isValueControlled
          ? isValidDate(props.value)
            ? cloneDate(props.value)
            : null
          : uncontrolledSingle
        : null;

    const rangeValue: DateRange | null =
      props.mode === "range"
        ? isValueControlled
          ? props.value
            ? {
                start: isValidDate(props.value.start)
                  ? cloneDate(props.value.start)
                  : null,
                end: isValidDate(props.value.end)
                  ? cloneDate(props.value.end)
                  : null,
              }
            : null
          : uncontrolledRange
        : null;

    const multipleValue: Date[] =
      mode === "multiple"
        ? isValueControlled
          ? Array.isArray(props.value)
            ? props.value.filter(isValidDate).map(cloneDate)
            : []
          : uncontrolledMultiple
        : [];

    // Open state
    const isOpenControlled = controlledOpen !== undefined;
    const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
    const isOpen = !inline && !disabled && (isOpenControlled ? controlledOpen : uncontrolledOpen);

    const setOpenState = useCallback(
      (nextOpen: boolean) => {
        if (disabled && nextOpen) return;
        if (!isOpenControlled) {
          setUncontrolledOpen(nextOpen);
        }
        onOpenChange?.(nextOpen);
      },
      [disabled, isOpenControlled, onOpenChange]
    );

    // Visible month state
    const isMonthControlled = controlledMonth !== undefined;
    const [uncontrolledMonth, setUncontrolledMonth] = useState<Date>(() =>
      isValidDate(defaultMonth)
        ? startOfMonth(defaultMonth)
        : getInitialReferenceDate(props)
    );
    const viewMonth = isMonthControlled && isValidDate(controlledMonth)
      ? startOfMonth(controlledMonth)
      : uncontrolledMonth;

    const setViewMonth = useCallback(
      (next: Date) => {
        const normalized = startOfMonth(next);
        if (!isMonthControlled) {
          setUncontrolledMonth(normalized);
        }
        onMonthChange?.(normalized);
      },
      [isMonthControlled, onMonthChange]
    );

    // Focused date for keyboard navigation
    const [focusedDate, setFocusedDate] = useState<Date>(() => {
      if (mode === "single" && singleValue) return singleValue;
      if (mode === "range" && rangeValue?.start) return rangeValue.start;
      if (mode === "multiple" && multipleValue[0]) return multipleValue[0];
      const today = startOfDay(new Date());
      return isSameMonth(today, viewMonth) ? today : viewMonth;
    });

    const [hoveredRangeDate, setHoveredRangeDate] = useState<Date | null>(null);

    // Container & portal theme propagation
    const rootRef = useRef<HTMLDivElement | null>(null);
    const calendarContainerRef = useRef<HTMLDivElement | null>(null);
    const [portalThemeVars, setPortalThemeVars] = useState<Record<string, string>>({});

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

    // Floating UI setup
    const resolvedPlacement = resolveFloatingPlacement(placement, align);
    const { refs, floatingStyles, context } = useFloating({
      open: isOpen,
      onOpenChange: setOpenState,
      placement: resolvedPlacement,
      whileElementsMounted: autoUpdate,
      middleware: [
        floatingOffset(offset),
        placement === "auto"
          ? autoPlacement()
          : flip({ padding: 8 }),
        shift({ padding: 8 }),
      ],
    });

    const dismiss = useDismiss(context, {
      enabled: isOpen,
      outsidePress: true,
      escapeKey: true,
    });
    const { getReferenceProps, getFloatingProps } = useInteractions([dismiss]);

    // Date status helpers
    const highlightedSet = useMemo(() => {
      const set = new Set<string>();
      if (highlightedDates) {
        for (const d of highlightedDates) {
          if (isValidDate(d)) set.add(dateKey(d));
        }
      }
      return set;
    }, [highlightedDates]);

    const disabledSet = useMemo(() => {
      const set = new Set<string>();
      if (disabledDates) {
        for (const d of disabledDates) {
          if (isValidDate(d)) set.add(dateKey(d));
        }
      }
      return set;
    }, [disabledDates]);

    const isDayDisabled = useCallback(
      (date: Date): boolean => {
        if (disabled) return true;
        if (minDate && isValidDate(minDate) && isBeforeDay(date, minDate)) {
          return true;
        }
        if (maxDate && isValidDate(maxDate) && isAfterDay(date, maxDate)) {
          return true;
        }
        if (disabledSet.has(dateKey(date))) {
          return true;
        }
        if (disabledRanges) {
          for (const r of disabledRanges) {
            if (
              r &&
              isValidDate(r.start) &&
              isValidDate(r.end) &&
              isBetweenDays(date, r.start, r.end)
            ) {
              return true;
            }
          }
        }
        if (isDateDisabled?.(cloneDate(date))) {
          return true;
        }
        return false;
      },
      [disabled, minDate, maxDate, disabledSet, disabledRanges, isDateDisabled]
    );

    // Selection handlers
    const commitSingle = useCallback(
      (next: Date | null) => {
        const cloned = next ? cloneDate(next) : null;
        if (!isValueControlled) {
          setUncontrolledSingle(cloned);
        }
        if (props.mode !== "range" && props.mode !== "multiple") {
          props.onChange?.(cloned);
        }
      },
      [isValueControlled, props]
    );

    const commitRange = useCallback(
      (next: DateRange | null) => {
        const cloned = next
          ? {
              start: next.start ? cloneDate(next.start) : null,
              end: next.end ? cloneDate(next.end) : null,
            }
          : null;
        if (!isValueControlled) {
          setUncontrolledRange(cloned);
        }
        if (props.mode === "range") {
          props.onChange?.(cloned);
        }
      },
      [isValueControlled, props]
    );

    const commitMultiple = useCallback(
      (next: Date[]) => {
        const cloned = next.map(cloneDate);
        if (!isValueControlled) {
          setUncontrolledMultiple(cloned);
        }
        if (props.mode === "multiple") {
          props.onChange?.(cloned);
        }
      },
      [isValueControlled, props]
    );

    const handleSelectDay = useCallback(
      (day: Date) => {
        if (readOnly || isDayDisabled(day)) return;
        const picked = cloneDate(day);
        setFocusedDate(picked);

        if (mode === "single") {
          isTypingRef.current = false;
          commitSingle(picked);
          const shouldClose = closeOnSelect ?? true;
          if (shouldClose && !inline) {
            setOpenState(false);
          }
          return;
        }

        if (mode === "range") {
          if (
            !rangeValue ||
            !rangeValue.start ||
            (rangeValue.start && rangeValue.end)
          ) {
            commitRange({ start: picked, end: null });
          } else {
            const start = rangeValue.start;
            const nextRange: DateRange =
              compareDays(picked, start) < 0
                ? { start: picked, end: start }
                : { start, end: picked };
            commitRange(nextRange);
            const shouldClose = closeOnSelect ?? true;
            if (shouldClose && !inline) {
              setOpenState(false);
            }
          }
          return;
        }

        // multiple
        const exists = multipleValue.some((d) => isSameDay(d, picked));
        const nextDates = exists
          ? multipleValue.filter((d) => !isSameDay(d, picked))
          : [...multipleValue, picked].sort(compareDays);
        commitMultiple(nextDates);
        if (closeOnSelect && !inline) {
          setOpenState(false);
        }
      },
      [
        readOnly,
        isDayDisabled,
        mode,
        commitSingle,
        closeOnSelect,
        inline,
        setOpenState,
        rangeValue,
        commitRange,
        multipleValue,
        commitMultiple,
      ]
    );

    const handleClear = useCallback(
      (e?: MouseEvent) => {
        e?.stopPropagation();
        if (disabled || readOnly) return;
        if (mode === "single") commitSingle(null);
        else if (mode === "range") commitRange(null);
        else commitMultiple([]);
      },
      [disabled, readOnly, mode, commitSingle, commitRange, commitMultiple]
    );

    const handleTodayClick = useCallback(() => {
      const today = startOfDay(new Date());
      setViewMonth(today);
      setFocusedDate(today);
      if (!readOnly && !isDayDisabled(today)) {
        handleSelectDay(today);
      }
    }, [setViewMonth, readOnly, isDayDisabled, handleSelectDay]);

    // Manual input support (single mode)
    const formatDisplayDate = useCallback(
      (d: Date): string => {
        if (formatDate) return formatDate(cloneDate(d));
        return formatDateValue(d, locale, formatOptions);
      },
      [formatDate, locale, formatOptions]
    );

    const displayText = useMemo(() => {
      if (mode === "single") {
        return singleValue ? formatDisplayDate(singleValue) : "";
      }
      if (mode === "range") {
        if (!rangeValue || (!rangeValue.start && !rangeValue.end)) return "";
        const s = rangeValue.start ? formatDisplayDate(rangeValue.start) : "...";
        const e = rangeValue.end ? formatDisplayDate(rangeValue.end) : "...";
        return `${s} – ${e}`;
      }
      if (multipleValue.length === 0) return "";
      if (multipleValue.length <= 2) {
        return multipleValue.map(formatDisplayDate).join(", ");
      }
      return `${multipleValue.length} dates selected`;
    }, [mode, singleValue, rangeValue, multipleValue, formatDisplayDate]);

    const isTypingRef = useRef(false);
    const [manualText, setManualText] = useState(displayText);
    useEffect(() => {
      if (!isTypingRef.current) {
        setManualText(displayText);
      }
    }, [displayText]);

    const handleManualInputChange = (e: ChangeEvent<HTMLInputElement>) => {
      const val = e.target.value;
      isTypingRef.current = true;
      setManualText(val);
      if (!val.trim()) {
        if (!readOnly && !disabled) commitSingle(null);
        return;
      }
      const parsed = parseDateInput(val);
      if (parsed && !isDayDisabled(parsed) && !readOnly && !disabled) {
        commitSingle(parsed);
        setViewMonth(parsed);
        setFocusedDate(parsed);
      }
    };

    const handleManualInputKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter") {
        e.preventDefault();
        isTypingRef.current = false;
        const trimmed = manualText.trim();
        if (!trimmed) {
          if (!readOnly && !disabled) commitSingle(null);
          setManualText("");
          setOpenState(false);
          return;
        }
        const parsed = parseDateInput(trimmed);
        if (parsed && !isDayDisabled(parsed) && !readOnly && !disabled) {
          commitSingle(parsed);
          setViewMonth(parsed);
          setFocusedDate(parsed);
          setManualText(formatDisplayDate(parsed));
          setOpenState(false);
        } else {
          setManualText(displayText);
        }
      } else if (e.key === "Escape") {
        isTypingRef.current = false;
        setManualText(displayText);
        setOpenState(false);
      }
    };

    const hasSelection =
      mode === "single"
        ? Boolean(singleValue)
        : mode === "range"
          ? Boolean(rangeValue?.start || rangeValue?.end)
          : multipleValue.length > 0;

    // Keyboard navigation inside grid
    const moveFocusTo = useCallback(
      (target: Date) => {
        const next = cloneDate(target);
        setFocusedDate(next);
        // Ensure target month is visible among the displayed months
        const firstVisible = viewMonth;
        const lastVisible = addMonths(viewMonth, Math.max(1, numberOfMonths) - 1);
        if (
          compareDays(startOfMonth(next), firstVisible) < 0 ||
          compareDays(startOfMonth(next), lastVisible) > 0
        ) {
          setViewMonth(startOfMonth(next));
        }
        requestAnimationFrame(() => {
          const btn = calendarContainerRef.current?.querySelector<HTMLButtonElement>(
            `button[data-date="${dateKey(next)}"]`
          );
          btn?.focus();
        });
      },
      [viewMonth, numberOfMonths, setViewMonth]
    );

    const handleGridKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
      let next: Date | null = null;
      switch (e.key) {
        case "ArrowLeft":
          next = addDays(focusedDate, -1);
          break;
        case "ArrowRight":
          next = addDays(focusedDate, 1);
          break;
        case "ArrowUp":
          next = addDays(focusedDate, -7);
          break;
        case "ArrowDown":
          next = addDays(focusedDate, 7);
          break;
        case "Home": {
          const offsetFromStart =
            (focusedDate.getDay() - firstDayOfWeek + 7) % 7;
          next = addDays(focusedDate, -offsetFromStart);
          break;
        }
        case "End": {
          const offsetFromStart =
            (focusedDate.getDay() - firstDayOfWeek + 7) % 7;
          next = addDays(focusedDate, 6 - offsetFromStart);
          break;
        }
        case "PageUp":
          next = e.shiftKey
            ? addYears(focusedDate, -1)
            : addMonths(focusedDate, -1);
          break;
        case "PageDown":
          next = e.shiftKey
            ? addYears(focusedDate, 1)
            : addMonths(focusedDate, 1);
          break;
        case "Enter":
        case " ":
          e.preventDefault();
          handleSelectDay(focusedDate);
          return;
        default:
          return;
      }

      if (next) {
        e.preventDefault();
        moveFocusTo(next);
      }
    };

    const weekdayLabels = useMemo(
      () => getWeekdayLabels(locale, firstDayOfWeek),
      [locale, firstDayOfWeek]
    );
    const monthNames = useMemo(() => getMonthNames(locale, "long"), [locale]);
    const today = startOfDay(new Date());
    const monthCount = Math.max(1, numberOfMonths);

    const yearOptions = useMemo(() => {
      const baseYear = viewMonth.getFullYear();
      const minY = minDate ? minDate.getFullYear() : baseYear - 50;
      const maxY = maxDate ? maxDate.getFullYear() : baseYear + 50;
      const list: number[] = [];
      for (let y = minY; y <= maxY; y++) list.push(y);
      return list;
    }, [viewMonth, minDate, maxDate]);

    const resolvedStyle = resolveStyleProps(styleProps, style);

    const renderCalendarBody = () => (
      <div
        ref={calendarContainerRef}
        id={calendarId}
        role="application"
        aria-label="Calendar"
        className={cn(
          inline ? datePickerInlineClasses : datePickerPopoverClasses,
          calendarClassName
        )}
        style={{
          ...(!inline ? portalThemeVars : {}),
          ...calendarStyle,
        }}
        onKeyDown={handleGridKeyDown}
      >
        <div
          className={cn(
            "flex gap-4",
            monthCount > 1 ? "flex-col sm:flex-row" : "flex-col"
          )}
        >
          {Array.from({ length: monthCount }, (_, monthIdx) => {
            const currentMonthDate = addMonths(viewMonth, monthIdx);
            const y = currentMonthDate.getFullYear();
            const m = currentMonthDate.getMonth();
            const weeks = getCalendarWeeks(y, m, firstDayOfWeek);
            const showPrev = monthIdx === 0;
            const showNext = monthIdx === monthCount - 1;

            return (
              <div key={`${y}-${m}`} className="flex flex-col gap-2">
                {renderHeader ? (
                  renderHeader({
                    monthDate: currentMonthDate,
                    monthIndex: monthIdx,
                    locale,
                    onPrevMonth: () => setViewMonth(addMonths(viewMonth, -1)),
                    onNextMonth: () => setViewMonth(addMonths(viewMonth, 1)),
                    onPrevYear: () => setViewMonth(addYears(viewMonth, -1)),
                    onNextYear: () => setViewMonth(addYears(viewMonth, 1)),
                  })
                ) : (
                  <div className="flex items-center justify-between gap-1 px-0.5">
                    <div className="flex items-center gap-0.5">
                      {showPrev && (
                        <>
                          <button
                            type="button"
                            aria-label="Previous year"
                            className={datePickerNavButtonClasses}
                            onClick={() => setViewMonth(addYears(viewMonth, -1))}
                          >
                            <ChevronsLeftIcon />
                          </button>
                          <button
                            type="button"
                            aria-label="Previous month"
                            className={datePickerNavButtonClasses}
                            onClick={() => setViewMonth(addMonths(viewMonth, -1))}
                          >
                            <ChevronLeftIcon />
                          </button>
                        </>
                      )}
                    </div>

                    {showMonthYearPickers && monthIdx === 0 ? (
                      <div className="flex items-center gap-1">
                        <select
                          aria-label="Select month"
                          value={m}
                          onChange={(e) =>
                            setViewMonth(new Date(y, Number(e.target.value), 1))
                          }
                          className="rounded border border-[color:var(--dewix-color-border,#d1d5db)] bg-[color:var(--dewix-color-background,#ffffff)] px-1.5 py-0.5 text-xs font-medium text-[color:var(--dewix-color-text,#111827)]"
                        >
                          {monthNames.map((nameLabel, idx) => (
                            <option key={nameLabel} value={idx}>
                              {nameLabel}
                            </option>
                          ))}
                        </select>
                        <select
                          aria-label="Select year"
                          value={y}
                          onChange={(e) =>
                            setViewMonth(new Date(Number(e.target.value), m, 1))
                          }
                          className="rounded border border-[color:var(--dewix-color-border,#d1d5db)] bg-[color:var(--dewix-color-background,#ffffff)] px-1.5 py-0.5 text-xs font-medium text-[color:var(--dewix-color-text,#111827)]"
                        >
                          {yearOptions.map((yr) => (
                            <option key={yr} value={yr}>
                              {yr}
                            </option>
                          ))}
                        </select>
                      </div>
                    ) : (
                      <div
                        className="text-sm font-semibold text-[color:var(--dewix-color-text,#111827)]"
                        aria-live="polite"
                      >
                        {formatMonthYear(y, m, locale)}
                      </div>
                    )}

                    <div className="flex items-center gap-0.5">
                      {showNext && (
                        <>
                          <button
                            type="button"
                            aria-label="Next month"
                            className={datePickerNavButtonClasses}
                            onClick={() => setViewMonth(addMonths(viewMonth, 1))}
                          >
                            <ChevronRightIcon />
                          </button>
                          <button
                            type="button"
                            aria-label="Next year"
                            className={datePickerNavButtonClasses}
                            onClick={() => setViewMonth(addYears(viewMonth, 1))}
                          >
                            <ChevronsRightIcon />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                )}

                <table
                  role="grid"
                  aria-label={formatMonthYear(y, m, locale)}
                  className="border-collapse"
                >
                  <thead>
                    <tr role="row">
                      {showWeekNumbers && (
                        <th
                          role="columnheader"
                          scope="col"
                          aria-label="Week"
                          className="h-8 w-7 text-center text-[11px] font-medium text-[color:var(--dewix-color-text-muted,#6b7280)]"
                        >
                          Wk
                        </th>
                      )}
                      {weekdayLabels.map((wd) => (
                        <th
                          key={wd.long}
                          role="columnheader"
                          scope="col"
                          aria-label={wd.long}
                          className="h-8 w-8 text-center text-xs font-medium text-[color:var(--dewix-color-text-muted,#6b7280)]"
                        >
                          {wd.short}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {weeks.map((week, weekIdx) => {
                      const firstDayInWeek = week[0];
                      const weekNum = firstDayInWeek
                        ? getISOWeekNumber(firstDayInWeek)
                        : null;
                      return (
                        <tr key={weekIdx} role="row">
                          {showWeekNumbers && (
                            <td className="h-8 w-7 text-center text-[11px] text-[color:var(--dewix-color-text-muted,#6b7280)]">
                              {weekNum}
                            </td>
                          )}
                          {week.map((day) => {
                            const isOutside = !isSameMonth(day, currentMonthDate);
                            if (isOutside && !showOutsideDays) {
                              return (
                                <td
                                  key={dateKey(day)}
                                  role="gridcell"
                                  className="h-8 w-8 p-0"
                                />
                              );
                            }

                            const isDayOff = isDayDisabled(day);
                            const isToday = isSameDay(day, today);
                            const isHighlighted = highlightedSet.has(dateKey(day));

                            let isSelected = false;
                            let isRangeStart = false;
                            let isRangeEnd = false;
                            let isInRange = false;

                            if (mode === "single") {
                              isSelected = isSameDay(day, singleValue);
                            } else if (mode === "range") {
                              isRangeStart = isSameDay(day, rangeValue?.start);
                              isRangeEnd = isSameDay(day, rangeValue?.end);
                              isSelected = isRangeStart || isRangeEnd;
                              if (rangeValue?.start && rangeValue?.end) {
                                isInRange =
                                  isBetweenDays(day, rangeValue.start, rangeValue.end) &&
                                  !isSelected;
                              } else if (
                                rangeValue?.start &&
                                !rangeValue.end &&
                                hoveredRangeDate
                              ) {
                                isInRange =
                                  isBetweenDays(day, rangeValue.start, hoveredRangeDate) &&
                                  !isRangeStart;
                              }
                            } else {
                              isSelected = multipleValue.some((d) => isSameDay(d, day));
                            }

                            const isTabTarget = isSameDay(day, focusedDate);

                            return (
                              <td
                                key={dateKey(day)}
                                role="gridcell"
                                aria-selected={isSelected}
                                aria-disabled={isDayOff || undefined}
                                className="p-0.5 text-center"
                              >
                                <button
                                  type="button"
                                  data-date={dateKey(day)}
                                  tabIndex={isTabTarget ? 0 : -1}
                                  disabled={isDayOff}
                                  aria-label={formatAccessibleDate(day, locale)}
                                  aria-pressed={isSelected}
                                  aria-current={isToday ? "date" : undefined}
                                  onClick={() => handleSelectDay(day)}
                                  onMouseEnter={() => {
                                    if (mode === "range" && rangeValue?.start && !rangeValue.end) {
                                      setHoveredRangeDate(day);
                                    }
                                  }}
                                  onMouseLeave={() => {
                                    if (mode === "range") {
                                      setHoveredRangeDate(null);
                                    }
                                  }}
                                  className={cn(
                                    datePickerDayBaseClasses,
                                    isSelected &&
                                      "bg-[color:var(--dewix-color-primary,#2563eb)] text-[color:var(--dewix-color-primary-foreground,#ffffff)] font-semibold hover:opacity-90",
                                    !isSelected &&
                                      isInRange &&
                                      "bg-[color:color-mix(in_srgb,var(--dewix-color-primary,#2563eb)_15%,transparent)] text-[color:var(--dewix-color-text,#111827)]",
                                    !isSelected &&
                                      !isInRange &&
                                      !isDayOff &&
                                      "hover:bg-[color:var(--dewix-color-surface,#f3f4f6)] cursor-pointer",
                                    isOutside && !isSelected && "opacity-40",
                                    isToday &&
                                      !isSelected &&
                                      "border border-[color:var(--dewix-color-primary,#2563eb)] font-semibold",
                                    isHighlighted &&
                                      !isSelected &&
                                      "underline decoration-[color:var(--dewix-color-primary,#2563eb)] decoration-2 underline-offset-2",
                                    isDayOff && "opacity-35 cursor-not-allowed pointer-events-none"
                                  )}
                                >
                                  {renderDay
                                    ? renderDay({
                                        date: cloneDate(day),
                                        isSelected,
                                        isRangeStart,
                                        isRangeEnd,
                                        isInRange,
                                        isToday,
                                        isOutsideMonth: isOutside,
                                        isDisabled: isDayOff,
                                        isHighlighted,
                                      })
                                    : day.getDate()}
                                </button>
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            );
          })}
        </div>

        {(showTodayButton || (clearable && hasSelection && !readOnly && !disabled)) && (
          <div className="mt-2 flex items-center justify-between border-t border-[color:var(--dewix-color-border,#e5e7eb)] pt-2">
            {showTodayButton ? (
              <button
                type="button"
                className="rounded px-2 py-1 text-xs font-medium text-[color:var(--dewix-color-primary,#2563eb)] hover:bg-[color:var(--dewix-color-surface,#f3f4f6)] cursor-pointer"
                onClick={handleTodayClick}
              >
                Today
              </button>
            ) : (
              <span />
            )}
            {clearable && hasSelection && !readOnly && !disabled && (
              <button
                type="button"
                className="rounded px-2 py-1 text-xs font-medium text-[color:var(--dewix-color-text-muted,#6b7280)] hover:bg-[color:var(--dewix-color-surface,#f3f4f6)] cursor-pointer"
                onClick={() => handleClear()}
              >
                Clear
              </button>
            )}
          </div>
        )}
      </div>
    );

    const describedBy =
      [errorMessage ? errorId : null, !errorMessage && helperText ? helperId : null]
        .filter(Boolean)
        .join(" ") || undefined;

    const triggerPlaceholder =
      placeholder ??
      (mode === "range"
        ? "Select date range"
        : mode === "multiple"
          ? "Select dates"
          : "Select date");

    // Hidden form inputs
    const renderHiddenInputs = () => {
      if (!name) return null;
      if (mode === "single") {
        return (
          <input
            type="hidden"
            name={name}
            value={singleValue ? dateKey(singleValue) : ""}
          />
        );
      }
      if (mode === "range") {
        return (
          <>
            <input
              type="hidden"
              name={`${name}.start`}
              value={rangeValue?.start ? dateKey(rangeValue.start) : ""}
            />
            <input
              type="hidden"
              name={`${name}.end`}
              value={rangeValue?.end ? dateKey(rangeValue.end) : ""}
            />
          </>
        );
      }
      return multipleValue.map((d) => (
        <input key={dateKey(d)} type="hidden" name={name} value={dateKey(d)} />
      ));
    };

    return (
      <div
        ref={setMergedRootRef}
        className={cn(
          datePickerRootClasses,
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
            className={datePickerLabelClasses}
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
          renderCalendarBody()
        ) : (
          <>
            <div
              ref={refs.setReference}
              className={cn(
                datePickerTriggerBaseClasses,
                datePickerTriggerVariantClasses[variant],
                datePickerTriggerSizeClasses[size],
                fullWidth ? "w-full" : "min-w-[220px]",
                hasError &&
                  "border-[color:var(--dewix-color-danger,#dc2626)] focus-visible:ring-[var(--dewix-color-danger,#dc2626)]",
                disabled && "opacity-50 cursor-not-allowed pointer-events-none",
                triggerClassName
              )}
              {...getReferenceProps()}
            >
              {allowManualInput && mode === "single" ? (
                <input
                  id={`${baseId}-trigger`}
                  type="text"
                  value={manualText}
                  placeholder={triggerPlaceholder}
                  disabled={disabled}
                  readOnly={readOnly}
                  required={required}
                  aria-labelledby={label ? labelId : undefined}
                  aria-invalid={hasError || undefined}
                  aria-describedby={describedBy}
                  aria-expanded={isOpen}
                  aria-controls={isOpen ? calendarId : undefined}
                  onChange={handleManualInputChange}
                  onKeyDown={handleManualInputKeyDown}
                  onClick={() => {
                    if (!disabled && !isOpen) setOpenState(true);
                  }}
                  onBlur={() => {
                    isTypingRef.current = false;
                    setManualText(displayText);
                  }}
                  className="w-full bg-transparent text-inherit outline-none placeholder:text-[color:var(--dewix-color-text-muted,#6b7280)]"
                />
              ) : (
                <button
                  id={`${baseId}-trigger`}
                  type="button"
                  disabled={disabled}
                  aria-haspopup="dialog"
                  aria-expanded={isOpen}
                  aria-controls={isOpen ? calendarId : undefined}
                  aria-labelledby={label ? labelId : undefined}
                  aria-required={required || undefined}
                  aria-invalid={hasError || undefined}
                  aria-describedby={describedBy}
                  onClick={() => setOpenState(!isOpen)}
                  className={cn(
                    "flex flex-1 items-center gap-2 text-left bg-transparent outline-none cursor-pointer truncate",
                    !displayText &&
                      "text-[color:var(--dewix-color-text-muted,#6b7280)]"
                  )}
                >
                  <span className="truncate">
                    {displayText || triggerPlaceholder}
                  </span>
                </button>
              )}

              <div className="flex items-center gap-1 shrink-0">
                {clearable && hasSelection && !disabled && !readOnly && (
                  <button
                    type="button"
                    aria-label="Clear date"
                    onClick={handleClear}
                    className="inline-flex h-5 w-5 items-center justify-center rounded text-[color:var(--dewix-color-text-muted,#6b7280)] hover:bg-[color:var(--dewix-color-surface,#f3f4f6)] hover:text-[color:var(--dewix-color-text,#111827)] cursor-pointer"
                  >
                    <ClearIcon />
                  </button>
                )}
                <button
                  type="button"
                  tabIndex={-1}
                  aria-label="Open calendar"
                  disabled={disabled}
                  onClick={() => setOpenState(!isOpen)}
                  className="inline-flex items-center justify-center text-[color:var(--dewix-color-text-muted,#6b7280)] cursor-pointer"
                >
                  <CalendarIcon />
                </button>
              </div>
            </div>

            {isOpen && (
              <ThemedPortal>
                <FloatingFocusManager
                  context={context}
                  modal={false}
                  initialFocus={allowManualInput && mode === "single" ? -1 : 0}
                  returnFocus={!(allowManualInput && mode === "single")}
                >
                  <div
                    ref={refs.setFloating}
                    style={{
                      ...floatingStyles,
                      zIndex: "var(--dewix-z-popover, 50)",
                    }}
                    {...getFloatingProps()}
                  >
                    {renderCalendarBody()}
                  </div>
                </FloatingFocusManager>
              </ThemedPortal>
            )}
          </>
        )}

        {renderHiddenInputs()}

        {errorMessage ? (
          <div id={errorId} role="alert" className={datePickerErrorClasses}>
            {errorMessage}
          </div>
        ) : helperText ? (
          <div id={helperId} className={datePickerHelperClasses}>
            {helperText}
          </div>
        ) : null}
      </div>
    );
  }
);
