import {
  autoPlacement,
  autoUpdate,
  flip,
  offset as floatingOffset,
  shift,
  size as floatingSize,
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
  type ReactNode,
} from "react";
import {
  extractStyleProps,
  resolveStyleProps,
} from "../../styles/styling.utils.js";
import { cn } from "../../utils/cn.js";
import {
  filterSuggestions,
  normalizeSuggestions,
} from "./autocomplete-utils.js";
import {
  autocompleteControlBaseClasses,
  autocompleteDropdownClasses,
  autocompleteErrorClasses,
  autocompleteHelperClasses,
  autocompleteHideScrollbarClasses,
  autocompleteLabelClasses,
  autocompleteOptionBaseClasses,
  autocompleteRootClasses,
  autocompleteSizeClasses,
  autocompleteVariantClasses,
} from "./Autocomplete.styles.js";
import type {
  AutocompleteAlign,
  AutocompletePlacement,
  AutocompleteProps,
  AutocompleteSuggestionItem,
} from "./Autocomplete.types.js";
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
  placement: AutocompletePlacement,
  align: AutocompleteAlign
): Placement | undefined {
  if (placement === "auto") return undefined;
  if (align === "center") return placement;
  return `${placement}-${align}` as Placement;
}

function SearchIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4 shrink-0 text-[color:var(--dewix-color-text-muted,#6b7280)]"
      viewBox="0 0 20 20"
      fill="none"
    >
      <circle cx="9" cy="9" r="5.5" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M13.5 13.5L17 17"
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

function renderHighlightedText(label: string, query: string): ReactNode {
  const trimmed = query.trim();
  if (!trimmed) return label;
  const idx = label.toLowerCase().indexOf(trimmed.toLowerCase());
  if (idx === -1) return label;
  return (
    <>
      {label.slice(0, idx)}
      <mark className="rounded-sm bg-[color:color-mix(in_srgb,var(--dewix-color-primary,#2563eb)_20%,transparent)] px-0.5 text-inherit">
        {label.slice(idx, idx + trimmed.length)}
      </mark>
      {label.slice(idx + trimmed.length)}
    </>
  );
}

export const Autocomplete = forwardRef<HTMLDivElement, AutocompleteProps>(
  function Autocomplete(props, forwardedRef) {
    const {
      suggestions,
      recentSuggestions,
      value: controlledValue,
      defaultValue = "",
      onChange,
      inputValue: controlledInputValue,
      defaultInputValue,
      onInputChange,
      open: controlledOpen,
      defaultOpen = false,
      onOpenChange,
      matchMode = "contains",
      filterSuggestion,
      highlightMatch = true,
      renderSuggestion,
      formatValue,
      minLength = 0,
      maxSuggestions,
      restrictToSuggestions = false,
      selectOnEnter = true,
      selectOnBlur = false,
      acceptOnTab = false,
      clearable = true,
      loading = false,
      loadingContent = "Loading...",
      emptyMessage = "No suggestions found",
      maxDropdownHeight = 240,
      hideScrollbar = false,
      showSearchIcon = true,
      variant = "default",
      size = "md",
      fullWidth = false,
      placement = "bottom",
      align = "start",
      offset = 6,
      label,
      helperText,
      error,
      placeholder = "Type to search...",
      name,
      required = false,
      disabled = false,
      readOnly = false,
      gap,
      controlClassName,
      dropdownClassName,
      dropdownStyle,
      className,
      style,
      id: providedId,
      ...restProps
    } = props;

    const { styleProps, restProps: divRestProps } = extractStyleProps(
      restProps as Record<string, unknown>
    );

    const generatedId = useId();
    const baseId = providedId ?? `dewix-autocomplete-${generatedId}`;
    const inputId = `${baseId}-input`;
    const labelId = `${baseId}-label`;
    const listboxId = `${baseId}-listbox`;
    const helperId = `${baseId}-helper`;
    const errorId = `${baseId}-error`;

    const hasError = Boolean(error);
    const errorMessage = typeof error === "boolean" ? undefined : error;

    const normalizedSuggestions = useMemo(
      () => normalizeSuggestions(suggestions),
      [suggestions]
    );
    const normalizedRecent = useMemo(
      () => (recentSuggestions ? normalizeSuggestions(recentSuggestions) : []),
      [recentSuggestions]
    );

    // Value state
    const isValueControlled = controlledValue !== undefined;
    const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue);
    const currentValue = isValueControlled ? controlledValue : uncontrolledValue;

    const formatSuggestionText = useCallback(
      (item: AutocompleteSuggestionItem): string =>
        formatValue ? formatValue(item) : item.label,
      [formatValue]
    );

    // Input state
    const isInputControlled = controlledInputValue !== undefined;
    const [uncontrolledInputValue, setUncontrolledInputValue] = useState<string>(
      () => {
        if (defaultInputValue !== undefined) return defaultInputValue;
        const initVal = isValueControlled ? controlledValue : defaultValue;
        if (!initVal) return "";
        const found = normalizedSuggestions.find((s) => s.value === initVal);
        return found ? formatSuggestionText(found) : initVal;
      }
    );
    const currentInputValue = isInputControlled
      ? controlledInputValue
      : uncontrolledInputValue;

    const setInputText = useCallback(
      (next: string) => {
        if (!isInputControlled) {
          setUncontrolledInputValue(next);
        }
        onInputChange?.(next);
      },
      [isInputControlled, onInputChange]
    );

    // Sync uncontrolled input when controlled `value` changes externally
    useEffect(() => {
      if (isValueControlled && !isInputControlled) {
        const found = normalizedSuggestions.find(
          (s) => s.value === controlledValue
        );
        setUncontrolledInputValue(
          found ? formatSuggestionText(found) : controlledValue
        );
      }
    }, [
      isValueControlled,
      isInputControlled,
      controlledValue,
      normalizedSuggestions,
      formatSuggestionText,
    ]);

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
    const inputRef = useRef<HTMLInputElement | null>(null);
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
        floatingSize({
          apply({ rects, elements }) {
            Object.assign(elements.floating.style, {
              width: `${rects.reference.width}px`,
            });
          },
        }),
      ],
    });

    const dismiss = useDismiss(context, {
      enabled: isOpen,
      outsidePress: true,
      escapeKey: true,
    });
    const { getReferenceProps, getFloatingProps } = useInteractions([dismiss]);

    // Determine visible suggestions
    const meetsMinLength = currentInputValue.trim().length >= minLength;
    const showingRecent =
      currentInputValue.trim().length === 0 && normalizedRecent.length > 0;

    const visibleSuggestions = useMemo(() => {
      if (showingRecent) return normalizedRecent;
      if (!meetsMinLength) return [];
      return filterSuggestions(normalizedSuggestions, currentInputValue, {
        matchMode,
        filterSuggestion,
        maxSuggestions,
      });
    }, [
      showingRecent,
      normalizedRecent,
      meetsMinLength,
      normalizedSuggestions,
      currentInputValue,
      matchMode,
      filterSuggestion,
      maxSuggestions,
    ]);

    const shouldRenderDropdown =
      isOpen && (loading || meetsMinLength || showingRecent);

    // Highlighted index
    const [highlightedIndex, setHighlightedIndex] = useState<number>(-1);

    const findNextEnabledIndex = useCallback(
      (startIndex: number, direction: 1 | -1): number => {
        const len = visibleSuggestions.length;
        if (len === 0) return -1;
        for (let step = 0; step < len; step++) {
          const idx = (startIndex + direction * step + len) % len;
          if (!visibleSuggestions[idx]?.disabled) return idx;
        }
        return -1;
      },
      [visibleSuggestions]
    );

    useEffect(() => {
      if (!shouldRenderDropdown) {
        setHighlightedIndex(-1);
        return;
      }
      setHighlightedIndex(findNextEnabledIndex(0, 1));
    }, [shouldRenderDropdown, visibleSuggestions.length, findNextEnabledIndex]);

    const commitValue = useCallback(
      (nextVal: string, item: AutocompleteSuggestionItem | null) => {
        if (!isValueControlled) {
          setUncontrolledValue(nextVal);
        }
        onChange?.(nextVal, item);
      },
      [isValueControlled, onChange]
    );

    const handleSelectSuggestion = useCallback(
      (item: AutocompleteSuggestionItem) => {
        if (disabled || readOnly || item.disabled) return;
        const formatted = formatSuggestionText(item);
        setInputText(formatted);
        commitValue(item.value, item);
        setOpenState(false);
      },
      [disabled, readOnly, formatSuggestionText, setInputText, commitValue, setOpenState]
    );

    const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
      if (disabled || readOnly) return;
      const nextText = e.target.value;
      setInputText(nextText);

      if (!restrictToSuggestions) {
        const exact = normalizedSuggestions.find(
          (s) => s.label === nextText || s.value === nextText
        );
        commitValue(nextText, exact ?? null);
      } else if (nextText === "") {
        commitValue("", null);
      }

      const nextMeetsMin = nextText.trim().length >= minLength;
      if (nextMeetsMin || (nextText.trim().length === 0 && normalizedRecent.length > 0)) {
        if (!isOpen) setOpenState(true);
      } else if (isOpen && !isOpenControlled) {
        setOpenState(false);
      }
    };

    const handleInputBlur = () => {
      if (disabled || readOnly) return;
      if (
        selectOnBlur &&
        shouldRenderDropdown &&
        highlightedIndex >= 0 &&
        visibleSuggestions[highlightedIndex] &&
        !visibleSuggestions[highlightedIndex]?.disabled
      ) {
        handleSelectSuggestion(visibleSuggestions[highlightedIndex]!);
        return;
      }
      if (restrictToSuggestions) {
        const matched = normalizedSuggestions.find(
          (s) => s.value === currentValue || s.label === currentInputValue
        );
        if (matched) {
          setInputText(formatSuggestionText(matched));
          if (matched.value !== currentValue) {
            commitValue(matched.value, matched);
          }
        } else {
          setInputText("");
          if (currentValue !== "") {
            commitValue("", null);
          }
        }
      }
    };

    const handleInputKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
      if (disabled) return;

      switch (e.key) {
        case "ArrowDown":
          e.preventDefault();
          if (!isOpen) {
            setOpenState(true);
          } else {
            setHighlightedIndex((prev) => findNextEnabledIndex(prev + 1, 1));
          }
          break;
        case "ArrowUp":
          e.preventDefault();
          if (!isOpen) {
            setOpenState(true);
          } else {
            setHighlightedIndex((prev) =>
              findNextEnabledIndex(
                prev <= 0 ? visibleSuggestions.length - 1 : prev - 1,
                -1
              )
            );
          }
          break;
        case "Home":
          if (shouldRenderDropdown && visibleSuggestions.length > 0) {
            e.preventDefault();
            setHighlightedIndex(findNextEnabledIndex(0, 1));
          }
          break;
        case "End":
          if (shouldRenderDropdown && visibleSuggestions.length > 0) {
            e.preventDefault();
            setHighlightedIndex(
              findNextEnabledIndex(visibleSuggestions.length - 1, -1)
            );
          }
          break;
        case "Enter":
          if (
            selectOnEnter &&
            shouldRenderDropdown &&
            highlightedIndex >= 0 &&
            visibleSuggestions[highlightedIndex] &&
            !visibleSuggestions[highlightedIndex]?.disabled
          ) {
            e.preventDefault();
            handleSelectSuggestion(visibleSuggestions[highlightedIndex]!);
          }
          break;
        case "Tab":
          if (
            acceptOnTab &&
            shouldRenderDropdown &&
            highlightedIndex >= 0 &&
            visibleSuggestions[highlightedIndex] &&
            !visibleSuggestions[highlightedIndex]?.disabled
          ) {
            handleSelectSuggestion(visibleSuggestions[highlightedIndex]!);
          } else if (isOpen) {
            setOpenState(false);
          }
          break;
        case "Escape":
          if (isOpen) {
            e.preventDefault();
            setOpenState(false);
          }
          break;
        default:
          break;
      }
    };

    const handleClear = (e: MouseEvent) => {
      e.stopPropagation();
      if (disabled || readOnly) return;
      setInputText("");
      commitValue("", null);
      inputRef.current?.focus();
    };

    const activeDescendantId =
      shouldRenderDropdown && highlightedIndex >= 0
        ? `${baseId}-option-${highlightedIndex}`
        : undefined;

    const describedBy =
      [errorMessage ? errorId : null, !errorMessage && helperText ? helperId : null]
        .filter(Boolean)
        .join(" ") || undefined;

    const resolvedStyle = resolveStyleProps(
      styleProps,
      gap !== undefined ? { gap, ...style } : style
    );

    return (
      <div
        ref={setMergedRootRef}
        className={cn(
          autocompleteRootClasses,
          fullWidth && "w-full",
          className
        )}
        style={resolvedStyle as CSSProperties}
        {...divRestProps}
      >
        {label && (
          <label
            id={labelId}
            htmlFor={inputId}
            className={autocompleteLabelClasses}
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
          onClick={() => {
            if (!disabled && !readOnly) {
              inputRef.current?.focus();
              if (
                !isOpen &&
                (meetsMinLength || normalizedRecent.length > 0)
              ) {
                setOpenState(true);
              }
            }
          }}
          className={cn(
            autocompleteControlBaseClasses,
            autocompleteVariantClasses[variant],
            autocompleteSizeClasses[size],
            fullWidth ? "w-full" : "min-w-[240px]",
            hasError &&
              "border-[color:var(--dewix-color-danger,#dc2626)] focus-within:ring-[var(--dewix-color-danger,#dc2626)]",
            disabled && "opacity-50 cursor-not-allowed pointer-events-none",
            controlClassName
          )}
          {...getReferenceProps()}
        >
          {showSearchIcon && <SearchIcon />}

          <input
            ref={inputRef}
            id={inputId}
            type="text"
            role="combobox"
            autoComplete="off"
            value={currentInputValue}
            placeholder={placeholder}
            disabled={disabled}
            readOnly={readOnly}
            required={required}
            aria-expanded={shouldRenderDropdown}
            aria-controls={shouldRenderDropdown ? listboxId : undefined}
            aria-activedescendant={activeDescendantId}
            aria-autocomplete="list"
            aria-labelledby={label ? labelId : undefined}
            aria-required={required || undefined}
            aria-invalid={hasError || undefined}
            aria-describedby={describedBy}
            onChange={handleInputChange}
            onKeyDown={handleInputKeyDown}
            onBlur={handleInputBlur}
            onFocus={() => {
              if (
                !disabled &&
                !readOnly &&
                !isOpen &&
                (meetsMinLength || normalizedRecent.length > 0)
              ) {
                setOpenState(true);
              }
            }}
            className="min-w-0 flex-1 bg-transparent text-inherit outline-none placeholder:text-[color:var(--dewix-color-text-muted,#6b7280)]"
          />

          {clearable &&
            !disabled &&
            !readOnly &&
            (currentInputValue.length > 0 || currentValue.length > 0) && (
              <button
                type="button"
                tabIndex={-1}
                aria-label="Clear input"
                onClick={handleClear}
                className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded text-[color:var(--dewix-color-text-muted,#6b7280)] hover:bg-[color:var(--dewix-color-surface,#f3f4f6)] hover:text-[color:var(--dewix-color-text,#111827)] cursor-pointer"
              >
                <ClearIcon />
              </button>
            )}
        </div>

        {shouldRenderDropdown && (
          <ThemedPortal>
            <div
              ref={refs.setFloating}
              id={listboxId}
              role="listbox"
              data-hide-scrollbar={hideScrollbar ? "true" : undefined}
              aria-labelledby={label ? labelId : undefined}
              className={cn(
                autocompleteDropdownClasses,
                hideScrollbar && autocompleteHideScrollbarClasses,
                dropdownClassName
              )}
              style={{
                ...floatingStyles,
                ...portalThemeVars,
                maxHeight: maxDropdownHeight,
                zIndex: "var(--dewix-z-popover, 50)",
                ...dropdownStyle,
              }}
              {...getFloatingProps()}
            >
              {showingRecent && (
                <div className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-[color:var(--dewix-color-text-muted,#6b7280)]">
                  Recent
                </div>
              )}

              {loading ? (
                <div className="px-3 py-2 text-center text-xs text-[color:var(--dewix-color-text-muted,#6b7280)]">
                  {loadingContent}
                </div>
              ) : visibleSuggestions.length === 0 ? (
                <div className="px-3 py-2 text-center text-xs text-[color:var(--dewix-color-text-muted,#6b7280)]">
                  {emptyMessage}
                </div>
              ) : (
                visibleSuggestions.map((item, idx) => {
                  const isSelected = currentValue === item.value;
                  const isHighlighted = highlightedIndex === idx;

                  return (
                    <div
                      key={`${item.value}-${idx}`}
                      id={`${baseId}-option-${idx}`}
                      role="option"
                      aria-selected={isSelected}
                      aria-disabled={item.disabled || undefined}
                      onMouseDown={(e) => {
                        e.preventDefault();
                      }}
                      onMouseEnter={() => {
                        if (!item.disabled) setHighlightedIndex(idx);
                      }}
                      onClick={() => handleSelectSuggestion(item)}
                      className={cn(
                        autocompleteOptionBaseClasses,
                        isHighlighted &&
                          "bg-[color:var(--dewix-color-surface,#f3f4f6)]",
                        isSelected &&
                          "font-semibold text-[color:var(--dewix-color-primary,#2563eb)]",
                        item.disabled
                          ? "opacity-45 cursor-not-allowed"
                          : "cursor-pointer"
                      )}
                    >
                      {renderSuggestion ? (
                        renderSuggestion(item, {
                          isSelected,
                          isHighlighted,
                          inputValue: currentInputValue,
                        })
                      ) : (
                        <div className="flex min-w-0 flex-1 items-center gap-2">
                          {item.icon && (
                            <span className="shrink-0">{item.icon}</span>
                          )}
                          <div className="min-w-0 flex-1">
                            <div className="truncate">
                              {highlightMatch
                                ? renderHighlightedText(
                                    item.label,
                                    currentInputValue
                                  )
                                : item.label}
                            </div>
                            {item.description && (
                              <div className="truncate text-xs font-normal text-[color:var(--dewix-color-text-muted,#6b7280)]">
                                {item.description}
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </ThemedPortal>
        )}

        {name && <input type="hidden" name={name} value={currentValue} />}

        {errorMessage ? (
          <div id={errorId} role="alert" className={autocompleteErrorClasses}>
            {errorMessage}
          </div>
        ) : helperText ? (
          <div id={helperId} className={autocompleteHelperClasses}>
            {helperText}
          </div>
        ) : null}
      </div>
    );
  }
);
