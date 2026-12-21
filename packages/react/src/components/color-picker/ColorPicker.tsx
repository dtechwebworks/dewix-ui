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
  type PointerEvent,
} from "react";
import {
  extractStyleProps,
  resolveStyleProps,
} from "../../styles/styling.utils.js";
import { cn } from "../../utils/cn.js";
import {
  formatColor,
  hsvaToRgba,
  parseColor,
  rgbaToHsva,
  type HsvaColor,
} from "./color-utils.js";
import {
  colorPickerErrorClasses,
  colorPickerHelperClasses,
  colorPickerLabelClasses,
  colorPickerPopoverClasses,
  colorPickerRootClasses,
  colorPickerSizeClasses,
  colorPickerSwatchSizeClasses,
  colorPickerTriggerBaseClasses,
  colorPickerVariantClasses,
} from "./ColorPicker.styles.js";
import type {
  ColorPickerAlign,
  ColorPickerPlacement,
  ColorPickerProps,
} from "./ColorPicker.types.js";
import { ThemedPortal } from "../../theme/ThemedPortal.js";

const DEFAULT_COLOR = "#2563eb";

const DEFAULT_PRESETS = [
  "#2563eb",
  "#7c3aed",
  "#db2777",
  "#dc2626",
  "#ea580c",
  "#d97706",
  "#16a34a",
  "#0d9488",
  "#0284c7",
  "#111827",
  "#6b7280",
  "#ffffff",
];

const CHECKERBOARD_BG =
  "repeating-conic-gradient(#d1d5db 0% 25%, #ffffff 0% 50%) 50% / 10px 10px";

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
  placement: ColorPickerPlacement,
  align: ColorPickerAlign
): Placement | undefined {
  if (placement === "auto") return undefined;
  if (align === "center") return placement;
  return `${placement}-${align}` as Placement;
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

function CheckIcon() {
  return (
    <svg aria-hidden="true" className="h-3 w-3" viewBox="0 0 20 20" fill="none">
      <path
        d="M5 10.5l3.5 3.5L15 7"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export const ColorPicker = forwardRef<HTMLDivElement, ColorPickerProps>(
  function ColorPicker(props, forwardedRef) {
    const {
      value: controlledValue,
      defaultValue = DEFAULT_COLOR,
      onChange,
      onChangeComplete,
      format = "hex",
      disabled = false,
      readOnly = false,
      clearable = false,
      showInput = true,
      showAlpha = true,
      showPreview = true,
      presets = DEFAULT_PRESETS,
      allowCustom = true,
      size = "md",
      variant = "default",
      open: controlledOpen,
      defaultOpen = false,
      onOpenChange,
      placement = "bottom",
      align = "start",
      offset = 6,
      label,
      helperText,
      error,
      name,
      required = false,
      gap,
      popupClassName,
      popupStyle,
      className,
      style,
      id: providedId,
      "aria-label": ariaLabel = "Color picker",
      "aria-describedby": consumerDescribedBy,
      ...restProps
    } = props;

    const { styleProps, restProps: divRestProps } = extractStyleProps(
      restProps as Record<string, unknown>
    );

    const generatedId = useId();
    const baseId = providedId ?? `dewix-colorpicker-${generatedId}`;
    const labelId = `${baseId}-label`;
    const helperId = `${baseId}-helper`;
    const errorId = `${baseId}-error`;
    const popupId = `${baseId}-popup`;

    const hasError = Boolean(error);
    const errorMessage = typeof error === "boolean" ? undefined : error;

    const initialString = defaultValue ?? DEFAULT_COLOR;
    const isControlled = controlledValue !== undefined;
    const [uncontrolledValue, setUncontrolledValue] = useState<string>(
      () => initialString
    );
    const currentValue = isControlled ? controlledValue : uncontrolledValue;

    const parsedRgba = useMemo(
      () => parseColor(currentValue),
      [currentValue]
    );

    const [hsva, setHsva] = useState<HsvaColor>(() => {
      const p = parseColor(currentValue) ?? parseColor(DEFAULT_COLOR)!;
      return rgbaToHsva(p);
    });

    // Sync HSVA when external value changes meaningfully
    useEffect(() => {
      if (!parsedRgba) return;
      const currentFromHsva = hsvaToRgba(hsva);
      if (
        currentFromHsva.r !== parsedRgba.r ||
        currentFromHsva.g !== parsedRgba.g ||
        currentFromHsva.b !== parsedRgba.b ||
        currentFromHsva.a !== parsedRgba.a
      ) {
        setHsva((prev) => {
          const next = rgbaToHsva(parsedRgba);
          // Preserve hue if saturation or value is 0
          if (next.s === 0 || next.v === 0) {
            next.h = prev.h;
          }
          return next;
        });
      }
    }, [parsedRgba]); // eslint-disable-line react-hooks/exhaustive-deps

    const [inputText, setInputText] = useState(currentValue);
    const isInputFocusedRef = useRef(false);
    useEffect(() => {
      if (!isInputFocusedRef.current) {
        setInputText(currentValue);
      }
    }, [currentValue]);

    // Open state
    const isOpenControlled = controlledOpen !== undefined;
    const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
    const isOpen =
      !disabled && (isOpenControlled ? controlledOpen : uncontrolledOpen);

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

    const commitHsva = useCallback(
      (nextHsva: HsvaColor, isComplete: boolean) => {
        if (disabled || readOnly) return;
        setHsva(nextHsva);
        const formatted = formatColor(hsvaToRgba(nextHsva), format);
        if (formatted !== currentValue) {
          if (!isControlled) {
            setUncontrolledValue(formatted);
          }
          onChange?.(formatted);
        }
        if (isComplete) {
          onChangeComplete?.(formatted);
        }
      },
      [disabled, readOnly, format, currentValue, isControlled, onChange, onChangeComplete]
    );

    const commitStringColor = useCallback(
      (rawColor: string, isComplete: boolean) => {
        if (disabled || readOnly) return;
        if (rawColor === "") {
          if (currentValue !== "") {
            if (!isControlled) setUncontrolledValue("");
            onChange?.("");
          }
          if (isComplete) onChangeComplete?.("");
          return;
        }
        const parsed = parseColor(rawColor);
        if (!parsed) return;
        const nextHsva = rgbaToHsva(parsed);
        setHsva(nextHsva);
        const formatted = formatColor(parsed, format);
        if (formatted !== currentValue) {
          if (!isControlled) setUncontrolledValue(formatted);
          onChange?.(formatted);
        }
        if (isComplete) {
          onChangeComplete?.(formatted);
        }
      },
      [disabled, readOnly, currentValue, isControlled, onChange, onChangeComplete, format]
    );

    // Dragging helpers for Saturation/Value, Hue, and Alpha
    const svRef = useRef<HTMLDivElement | null>(null);
    const hueRef = useRef<HTMLDivElement | null>(null);
    const alphaRef = useRef<HTMLDivElement | null>(null);

    const startDrag = (
      updateFn: (clientX: number, clientY: number, isComplete: boolean) => void,
      e: PointerEvent<HTMLDivElement>
    ) => {
      if (disabled || readOnly) return;
      e.preventDefault();
      updateFn(e.clientX, e.clientY, false);

      const handleMove = (ev: globalThis.PointerEvent) => {
        updateFn(ev.clientX, ev.clientY, false);
      };
      const handleUp = (ev: globalThis.PointerEvent) => {
        updateFn(ev.clientX, ev.clientY, true);
        window.removeEventListener("pointermove", handleMove);
        window.removeEventListener("pointerup", handleUp);
        window.removeEventListener("pointercancel", handleUp);
      };
      window.addEventListener("pointermove", handleMove);
      window.addEventListener("pointerup", handleUp);
      window.addEventListener("pointercancel", handleUp);
    };

    const updateSV = useCallback(
      (clientX: number, clientY: number, isComplete: boolean) => {
        const rect = svRef.current?.getBoundingClientRect();
        if (!rect || rect.width === 0 || rect.height === 0) return;
        const s = Math.round(
          Math.min(1, Math.max(0, (clientX - rect.left) / rect.width)) * 100
        );
        const v = Math.round(
          (1 - Math.min(1, Math.max(0, (clientY - rect.top) / rect.height))) *
            100
        );
        commitHsva({ ...hsva, s, v }, isComplete);
      },
      [hsva, commitHsva]
    );

    const updateHue = useCallback(
      (clientX: number, _clientY: number, isComplete: boolean) => {
        const rect = hueRef.current?.getBoundingClientRect();
        if (!rect || rect.width === 0) return;
        const h = Math.round(
          Math.min(1, Math.max(0, (clientX - rect.left) / rect.width)) * 360
        );
        commitHsva({ ...hsva, h }, isComplete);
      },
      [hsva, commitHsva]
    );

    const updateAlpha = useCallback(
      (clientX: number, _clientY: number, isComplete: boolean) => {
        const rect = alphaRef.current?.getBoundingClientRect();
        if (!rect || rect.width === 0) return;
        const a =
          Math.round(
            Math.min(1, Math.max(0, (clientX - rect.left) / rect.width)) * 100
          ) / 100;
        commitHsva({ ...hsva, a }, isComplete);
      },
      [hsva, commitHsva]
    );

    const handleSVKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
      if (disabled || readOnly) return;
      const step = e.shiftKey ? 10 : 2;
      let next: HsvaColor | null = null;
      if (e.key === "ArrowRight") next = { ...hsva, s: Math.min(100, hsva.s + step) };
      else if (e.key === "ArrowLeft") next = { ...hsva, s: Math.max(0, hsva.s - step) };
      else if (e.key === "ArrowUp") next = { ...hsva, v: Math.min(100, hsva.v + step) };
      else if (e.key === "ArrowDown") next = { ...hsva, v: Math.max(0, hsva.v - step) };
      if (next) {
        e.preventDefault();
        commitHsva(next, true);
      }
    };

    const handleHueKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
      if (disabled || readOnly) return;
      const step = e.shiftKey ? 15 : 5;
      if (e.key === "ArrowRight" || e.key === "ArrowUp") {
        e.preventDefault();
        commitHsva({ ...hsva, h: Math.min(360, hsva.h + step) }, true);
      } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
        e.preventDefault();
        commitHsva({ ...hsva, h: Math.max(0, hsva.h - step) }, true);
      }
    };

    const handleAlphaKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
      if (disabled || readOnly) return;
      const step = e.shiftKey ? 0.1 : 0.02;
      if (e.key === "ArrowRight" || e.key === "ArrowUp") {
        e.preventDefault();
        commitHsva(
          { ...hsva, a: Math.min(1, Math.round((hsva.a + step) * 100) / 100) },
          true
        );
      } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
        e.preventDefault();
        commitHsva(
          { ...hsva, a: Math.max(0, Math.round((hsva.a - step) * 100) / 100) },
          true
        );
      }
    };

    const handleColorInputChange = (e: ChangeEvent<HTMLInputElement>) => {
      if (disabled || readOnly) return;
      const next = e.target.value;
      setInputText(next);
      if (parseColor(next)) {
        commitStringColor(next, false);
      }
    };

    const handleColorInputBlur = () => {
      isInputFocusedRef.current = false;
      const parsed = parseColor(inputText);
      if (parsed) {
        commitStringColor(inputText, true);
      } else {
        setInputText(currentValue);
      }
    };

    const handleClear = (e?: MouseEvent) => {
      e?.stopPropagation();
      commitStringColor("", true);
      setInputText("");
    };

    const handleReset = () => {
      commitStringColor(initialString, true);
      setInputText(initialString);
    };

    const opaqueRgb = hsvaToRgba({ ...hsva, a: 1 });
    const opaqueCss = `rgb(${opaqueRgb.r}, ${opaqueRgb.g}, ${opaqueRgb.b})`;
    const previewColor = currentValue || "transparent";

    const describedBy =
      [
        consumerDescribedBy,
        errorMessage ? errorId : null,
        !errorMessage && helperText ? helperId : null,
      ]
        .filter(Boolean)
        .join(" ") || undefined;

    const resolvedStyle = resolveStyleProps(
      styleProps,
      gap !== undefined ? { gap, ...style } : style
    );

    return (
      <div
        ref={setMergedRootRef}
        className={cn(colorPickerRootClasses, className)}
        style={resolvedStyle as CSSProperties}
        {...divRestProps}
      >
        {label && (
          <label
            id={labelId}
            htmlFor={`${baseId}-trigger`}
            className={colorPickerLabelClasses}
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

        <div
          ref={refs.setReference}
          className={cn(
            colorPickerTriggerBaseClasses,
            colorPickerVariantClasses[variant],
            colorPickerSizeClasses[size],
            hasError &&
              "border-[color:var(--dewix-color-danger,#dc2626)] focus-visible:ring-[var(--dewix-color-danger,#dc2626)]",
            disabled && "opacity-50 cursor-not-allowed pointer-events-none"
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
            aria-label={label ? undefined : `${ariaLabel} (${currentValue || "none"})`}
            aria-invalid={hasError || undefined}
            aria-describedby={describedBy}
            onClick={() => setOpenState(!isOpen)}
            className="flex flex-1 items-center gap-2 bg-transparent text-left outline-none cursor-pointer"
          >
            <span
              aria-hidden="true"
              className={cn(
                "relative shrink-0 overflow-hidden rounded-[var(--dewix-radius-sm,0.25rem)] border border-[color:var(--dewix-color-border,#d1d5db)]",
                colorPickerSwatchSizeClasses[size]
              )}
              style={{ background: CHECKERBOARD_BG }}
            >
              <span
                className="absolute inset-0"
                style={{ backgroundColor: previewColor }}
              />
            </span>
            {showPreview && (
              <span className="truncate font-mono text-xs">
                {currentValue || "Select color"}
              </span>
            )}
          </button>

          {clearable && currentValue && !disabled && !readOnly && (
            <button
              type="button"
              aria-label="Clear color"
              onClick={handleClear}
              className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded text-[color:var(--dewix-color-text-muted,#6b7280)] hover:bg-[color:var(--dewix-color-surface,#f3f4f6)] hover:text-[color:var(--dewix-color-text,#111827)] cursor-pointer"
            >
              <ClearIcon />
            </button>
          )}
        </div>

        {isOpen && (
          <ThemedPortal>
            <FloatingFocusManager context={context} modal={false}>
              <div
                ref={refs.setFloating}
                id={popupId}
                role="dialog"
                aria-label="Color picker"
                className={cn(colorPickerPopoverClasses, popupClassName)}
                style={{
                  ...floatingStyles,
                  ...portalThemeVars,
                  zIndex: "var(--dewix-z-popover, 50)",
                  ...popupStyle,
                }}
                {...getFloatingProps()}
              >
                {allowCustom && (
                  <div className="flex flex-col gap-2.5">
                    {/* Saturation / Brightness 2D Area */}
                    <div
                      ref={svRef}
                      role="slider"
                      tabIndex={disabled || readOnly ? -1 : 0}
                      aria-label="Color saturation and brightness"
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={hsva.s}
                      aria-valuetext={`Saturation ${hsva.s}%, Brightness ${hsva.v}%`}
                      onPointerDown={(e) => startDrag(updateSV, e)}
                      onKeyDown={handleSVKeyDown}
                      className="relative h-36 w-full cursor-crosshair overflow-hidden rounded-[var(--dewix-radius-md,0.5rem)] border border-[color:var(--dewix-color-border,#e5e7eb)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--dewix-color-primary,#2563eb)]"
                      style={{
                        backgroundColor: `hsl(${hsva.h}, 100%, 50%)`,
                        backgroundImage:
                          "linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent)",
                      }}
                    >
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute h-3.5 w-3.5 -translate-x-1/2 translate-y-1/2 rounded-full border-2 border-white shadow"
                        style={{
                          left: `${hsva.s}%`,
                          bottom: `${hsva.v}%`,
                          backgroundColor: opaqueCss,
                        }}
                      />
                    </div>

                    {/* Hue Slider */}
                    <div
                      ref={hueRef}
                      role="slider"
                      tabIndex={disabled || readOnly ? -1 : 0}
                      aria-label="Hue"
                      aria-valuemin={0}
                      aria-valuemax={360}
                      aria-valuenow={hsva.h}
                      onPointerDown={(e) => startDrag(updateHue, e)}
                      onKeyDown={handleHueKeyDown}
                      className="relative h-3 w-full cursor-pointer rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[var(--dewix-color-primary,#2563eb)]"
                      style={{
                        background:
                          "linear-gradient(to right, #f00 0%, #ff0 17%, #0f0 33%, #0ff 50%, #00f 67%, #f0f 83%, #f00 100%)",
                      }}
                    >
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-[color:var(--dewix-color-background,#ffffff)] shadow"
                        style={{ left: `${(hsva.h / 360) * 100}%` }}
                      />
                    </div>

                    {/* Alpha Slider */}
                    {showAlpha && (
                      <div
                        ref={alphaRef}
                        role="slider"
                        tabIndex={disabled || readOnly ? -1 : 0}
                        aria-label="Alpha"
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={Math.round(hsva.a * 100)}
                        onPointerDown={(e) => startDrag(updateAlpha, e)}
                        onKeyDown={handleAlphaKeyDown}
                        className="relative h-3 w-full cursor-pointer overflow-hidden rounded-full border border-[color:var(--dewix-color-border,#e5e7eb)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--dewix-color-primary,#2563eb)]"
                        style={{ background: CHECKERBOARD_BG }}
                      >
                        <div
                          className="absolute inset-0"
                          style={{
                            background: `linear-gradient(to right, transparent, ${opaqueCss})`,
                          }}
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-[color:var(--dewix-color-background,#ffffff)] shadow"
                          style={{ left: `${hsva.a * 100}%` }}
                        />
                      </div>
                    )}

                    {/* Editable Color Input */}
                    {showInput && (
                      <input
                        type="text"
                        aria-label="Color value"
                        value={inputText}
                        disabled={disabled}
                        readOnly={readOnly}
                        onFocus={() => {
                          isInputFocusedRef.current = true;
                        }}
                        onChange={handleColorInputChange}
                        onBlur={handleColorInputBlur}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            handleColorInputBlur();
                          }
                        }}
                        className="w-full rounded-[var(--dewix-radius-sm,0.25rem)] border border-[color:var(--dewix-color-border,#d1d5db)] bg-[color:var(--dewix-color-background,#ffffff)] px-2 py-1 font-mono text-xs text-[color:var(--dewix-color-text,#111827)] outline-none focus:border-[color:var(--dewix-color-primary,#2563eb)]"
                      />
                    )}
                  </div>
                )}

                {/* Preset Colors */}
                {presets.length > 0 && (
                  <div
                    role="group"
                    aria-label="Preset colors"
                    className={cn("grid grid-cols-6 gap-1.5", allowCustom && "mt-3")}
                  >
                    {presets.map((preset) => {
                      const isActive =
                        preset.toLowerCase() === currentValue.toLowerCase();
                      return (
                        <button
                          key={preset}
                          type="button"
                          disabled={disabled || readOnly}
                          aria-label={`Select color ${preset}`}
                          aria-pressed={isActive}
                          onClick={() => commitStringColor(preset, true)}
                          className={cn(
                            "inline-flex h-6 w-6 items-center justify-center rounded-[var(--dewix-radius-sm,0.25rem)] border border-[color:var(--dewix-color-border,#d1d5db)] cursor-pointer transition-transform hover:scale-110",
                            isActive &&
                              "ring-2 ring-[var(--dewix-color-primary,#2563eb)] ring-offset-1"
                          )}
                          style={{ backgroundColor: preset }}
                        >
                          {isActive && (
                            <span className="text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.8)]">
                              <CheckIcon />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Footer Clear / Reset */}
                {(clearable || !readOnly) && !disabled && (
                  <div className="mt-2.5 flex items-center justify-between border-t border-[color:var(--dewix-color-border,#e5e7eb)] pt-2">
                    <button
                      type="button"
                      disabled={readOnly}
                      onClick={handleReset}
                      className="rounded px-2 py-0.5 text-xs font-medium text-[color:var(--dewix-color-text-muted,#6b7280)] hover:bg-[color:var(--dewix-color-surface,#f3f4f6)] cursor-pointer"
                    >
                      Reset
                    </button>
                    {clearable && currentValue && (
                      <button
                        type="button"
                        disabled={readOnly}
                        onClick={() => handleClear()}
                        className="rounded px-2 py-0.5 text-xs font-medium text-[color:var(--dewix-color-text-muted,#6b7280)] hover:bg-[color:var(--dewix-color-surface,#f3f4f6)] cursor-pointer"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                )}
              </div>
            </FloatingFocusManager>
          </ThemedPortal>
        )}

        {name && <input type="hidden" name={name} value={currentValue} />}

        {errorMessage ? (
          <div id={errorId} role="alert" className={colorPickerErrorClasses}>
            {errorMessage}
          </div>
        ) : helperText ? (
          <div id={helperId} className={colorPickerHelperClasses}>
            {helperText}
          </div>
        ) : null}
      </div>
    );
  }
);
