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
  type ReactElement,
  type ReactNode,
  type Ref,
} from "react";
import {
  extractStyleProps,
  resolveStyleProps,
} from "../../styles/styling.utils.js";
import { cn } from "../../utils/cn.js";
import {
  comboboxControlBaseClasses,
  comboboxDropdownClasses,
  comboboxErrorClasses,
  comboboxHelperClasses,
  comboboxHideScrollbarClasses,
  comboboxLabelClasses,
  comboboxOptionBaseClasses,
  comboboxRootClasses,
  comboboxSizeClasses,
  comboboxTagClasses,
  comboboxVariantClasses,
} from "./Combobox.styles.js";
import type {
  ComboboxAlign,
  ComboboxOption,
  ComboboxPlacement,
  ComboboxProps,
} from "./Combobox.types.js";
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
  placement: ComboboxPlacement,
  align: ComboboxAlign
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

function CheckIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4 shrink-0 text-[color:var(--dewix-color-primary,#2563eb)]"
      viewBox="0 0 20 20"
      fill="none"
    >
      <path
        d="M5 10.5l3.5 3.5L15 7"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function renderHighlightedText(label: string, query: string): ReactNode {
  const trimmed = query.trim();
  if (!trimmed) return label;
  const lowerLabel = label.toLowerCase();
  const lowerQuery = trimmed.toLowerCase();
  const idx = lowerLabel.indexOf(lowerQuery);
  if (idx === -1) return label;
  const before = label.slice(0, idx);
  const match = label.slice(idx, idx + trimmed.length);
  const after = label.slice(idx + trimmed.length);
  return (
    <>
      {before}
      <mark className="rounded-sm bg-[color:color-mix(in_srgb,var(--dewix-color-primary,#2563eb)_20%,transparent)] px-0.5 text-inherit">
        {match}
      </mark>
      {after}
    </>
  );
}

function ComboboxInner<TValue extends string = string>(
  props: ComboboxProps<TValue>,
  forwardedRef: Ref<HTMLDivElement>
) {
  const {
    options,
    multiple = false,
    inputValue: controlledInputValue,
    defaultInputValue = "",
    onInputChange,
    open: controlledOpen,
    defaultOpen = false,
    onOpenChange,
    filterOption,
    highlightMatch = true,
    renderOption,
    renderValue,
    creatable = false,
    createLabel,
    onCreateOption,
    deselectable = false,
    clearable = true,
    loading = false,
    loadingContent = "Loading...",
    emptyMessage = "No options found",
    maxDropdownHeight = 240,
    hideScrollbar = false,
    maxVisibleTags,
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
    placeholder = "Search...",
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
    value: _value,
    defaultValue: _defaultValue,
    onChange: _onChange,
    ...restProps
  } = props;

  const { styleProps, restProps: divRestProps } = extractStyleProps(
    restProps as Record<string, unknown>
  );

  const generatedId = useId();
  const baseId = providedId ?? `dewix-combobox-${generatedId}`;
  const inputId = `${baseId}-input`;
  const labelId = `${baseId}-label`;
  const listboxId = `${baseId}-listbox`;
  const helperId = `${baseId}-helper`;
  const errorId = `${baseId}-error`;

  const hasError = Boolean(error);
  const errorMessage = typeof error === "boolean" ? undefined : error;

  // Cache known options so selected values survive filtering / async replacements
  const optionCacheRef = useRef<Map<TValue, ComboboxOption<TValue>>>(new Map());
  for (const opt of options) {
    optionCacheRef.current.set(opt.value, opt);
  }

  // Value state (single vs multiple)
  const isValueControlled = props.value !== undefined;
  const [uncontrolledSingle, setUncontrolledSingle] = useState<TValue | null>(
    () =>
      !props.multiple && props.defaultValue !== undefined
        ? (props.defaultValue ?? null)
        : null
  );
  const [uncontrolledMultiple, setUncontrolledMultiple] = useState<TValue[]>(
    () =>
      props.multiple && Array.isArray(props.defaultValue)
        ? [...props.defaultValue]
        : []
  );

  const singleValue: TValue | null = !props.multiple
    ? isValueControlled
      ? (props.value ?? null)
      : uncontrolledSingle
    : null;

  const multipleValues: TValue[] = props.multiple
    ? isValueControlled
      ? Array.isArray(props.value)
        ? props.value
        : []
      : uncontrolledMultiple
    : [];

  const resolveOption = useCallback(
    (val: TValue): ComboboxOption<TValue> => {
      return (
        options.find((o) => o.value === val) ??
        optionCacheRef.current.get(val) ?? {
          label: String(val),
          value: val,
        }
      );
    },
    [options]
  );

  const selectedOptions = useMemo(() => {
    if (multiple) {
      return multipleValues.map(resolveOption);
    }
    return singleValue !== null ? [resolveOption(singleValue)] : [];
  }, [multiple, multipleValues, singleValue, resolveOption]);

  // Input text state
  const isInputControlled = controlledInputValue !== undefined;
  const [uncontrolledInputValue, setUncontrolledInputValue] = useState<string>(
    () => {
      if (defaultInputValue) return defaultInputValue;
      if (!multiple && singleValue !== null) {
        return resolveOption(singleValue).label;
      }
      return "";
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

  // Sync uncontrolled input label when controlled single value changes externally
  useEffect(() => {
    if (!multiple && !isInputControlled && isValueControlled) {
      setUncontrolledInputValue(
        singleValue !== null ? resolveOption(singleValue).label : ""
      );
    }
  }, [multiple, isInputControlled, isValueControlled, singleValue, resolveOption]);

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

  // Filtered options
  const filteredOptions = useMemo(() => {
    if (filterOption === false) return options;
    const query = currentInputValue.trim();
    if (!query) return options;
    if (typeof filterOption === "function") {
      return options.filter((opt) => filterOption(opt, currentInputValue));
    }
    const lower = query.toLowerCase();
    return options.filter(
      (opt) =>
        opt.label.toLowerCase().includes(lower) ||
        (opt.description && opt.description.toLowerCase().includes(lower))
    );
  }, [options, filterOption, currentInputValue]);

  const trimmedQuery = currentInputValue.trim();
  const showCreateRow = useMemo(() => {
    if (!creatable || !trimmedQuery || readOnly || disabled) return false;
    const lower = trimmedQuery.toLowerCase();
    return !options.some(
      (opt) =>
        opt.label.toLowerCase() === lower || opt.value.toLowerCase() === lower
    );
  }, [creatable, trimmedQuery, readOnly, disabled, options]);

  const totalNavigableCount = filteredOptions.length + (showCreateRow ? 1 : 0);

  // Highlighted index (tracks active descendant)
  const [highlightedIndex, setHighlightedIndex] = useState<number>(-1);

  const findNextEnabledIndex = useCallback(
    (startIndex: number, direction: 1 | -1): number => {
      if (totalNavigableCount === 0) return -1;
      for (let step = 0; step < totalNavigableCount; step++) {
        const idx =
          (startIndex + direction * step + totalNavigableCount) %
          totalNavigableCount;
        if (idx === filteredOptions.length && showCreateRow) {
          return idx;
        }
        const opt = filteredOptions[idx];
        if (opt && !opt.disabled) {
          return idx;
        }
      }
      return -1;
    },
    [totalNavigableCount, filteredOptions, showCreateRow]
  );

  // Reset highlighted index to first enabled item when filtered list changes while open
  useEffect(() => {
    if (!isOpen) {
      setHighlightedIndex(-1);
      return;
    }
    setHighlightedIndex(findNextEnabledIndex(0, 1));
  }, [isOpen, filteredOptions.length, showCreateRow, findNextEnabledIndex]);

  // Selection commits
  const commitSingle = useCallback(
    (nextVal: TValue | null, opt: ComboboxOption<TValue> | null) => {
      if (!isValueControlled) {
        setUncontrolledSingle(nextVal);
      }
      if (!props.multiple) {
        props.onChange?.(nextVal, opt);
      }
    },
    [isValueControlled, props]
  );

  const commitMultiple = useCallback(
    (nextVals: TValue[], opts: ComboboxOption<TValue>[]) => {
      if (!isValueControlled) {
        setUncontrolledMultiple(nextVals);
      }
      if (props.multiple) {
        props.onChange?.(nextVals, opts);
      }
    },
    [isValueControlled, props]
  );

  const handleSelectOption = useCallback(
    (option: ComboboxOption<TValue>) => {
      if (disabled || readOnly || option.disabled) return;
      optionCacheRef.current.set(option.value, option);

      if (multiple) {
        const exists = multipleValues.includes(option.value);
        const nextVals = exists
          ? multipleValues.filter((v) => v !== option.value)
          : [...multipleValues, option.value];
        const nextOpts = nextVals.map(resolveOption);
        commitMultiple(nextVals, nextOpts);
        setInputText("");
        inputRef.current?.focus();
        return;
      }

      if (deselectable && singleValue === option.value) {
        commitSingle(null, null);
        setInputText("");
      } else {
        commitSingle(option.value, option);
        setInputText(option.label);
      }
      setOpenState(false);
    },
    [
      disabled,
      readOnly,
      multiple,
      multipleValues,
      resolveOption,
      commitMultiple,
      setInputText,
      deselectable,
      singleValue,
      commitSingle,
      setOpenState,
    ]
  );

  const handleCreate = useCallback(() => {
    if (!showCreateRow || !trimmedQuery) return;
    onCreateOption?.(trimmedQuery);
    if (multiple) {
      setInputText("");
    } else {
      setOpenState(false);
    }
  }, [showCreateRow, trimmedQuery, onCreateOption, multiple, setInputText, setOpenState]);

  const handleClear = (e: MouseEvent) => {
    e.stopPropagation();
    if (disabled || readOnly) return;
    if (multiple) {
      commitMultiple([], []);
    } else {
      commitSingle(null, null);
    }
    setInputText("");
    inputRef.current?.focus();
  };

  const handleRemoveTag = (val: TValue, e: MouseEvent) => {
    e.stopPropagation();
    if (disabled || readOnly || !multiple) return;
    const nextVals = multipleValues.filter((v) => v !== val);
    commitMultiple(nextVals, nextVals.map(resolveOption));
    inputRef.current?.focus();
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (disabled || readOnly) return;
    setInputText(e.target.value);
    if (!isOpen) setOpenState(true);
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
            findNextEnabledIndex(prev <= 0 ? totalNavigableCount - 1 : prev - 1, -1)
          );
        }
        break;
      case "Home":
        if (isOpen) {
          e.preventDefault();
          setHighlightedIndex(findNextEnabledIndex(0, 1));
        }
        break;
      case "End":
        if (isOpen) {
          e.preventDefault();
          setHighlightedIndex(findNextEnabledIndex(totalNavigableCount - 1, -1));
        }
        break;
      case "Enter":
        if (isOpen && highlightedIndex >= 0) {
          e.preventDefault();
          if (highlightedIndex === filteredOptions.length && showCreateRow) {
            handleCreate();
          } else {
            const opt = filteredOptions[highlightedIndex];
            if (opt && !opt.disabled) {
              handleSelectOption(opt);
            }
          }
        }
        break;
      case "Escape":
        if (isOpen) {
          e.preventDefault();
          setOpenState(false);
        }
        break;
      case "Backspace":
        if (
          multiple &&
          !readOnly &&
          currentInputValue === "" &&
          multipleValues.length > 0
        ) {
          const nextVals = multipleValues.slice(0, -1);
          commitMultiple(nextVals, nextVals.map(resolveOption));
        }
        break;
      case "Tab":
        if (isOpen) {
          setOpenState(false);
        }
        break;
      default:
        break;
    }
  };

  const hasClearableContent =
    clearable &&
    !disabled &&
    !readOnly &&
    (currentInputValue.length > 0 ||
      (multiple ? multipleValues.length > 0 : singleValue !== null));

  const activeDescendantId =
    isOpen && highlightedIndex >= 0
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

  const visibleTags =
    multiple && typeof maxVisibleTags === "number"
      ? selectedOptions.slice(0, maxVisibleTags)
      : selectedOptions;
  const overflowTagCount =
    multiple && typeof maxVisibleTags === "number"
      ? Math.max(0, selectedOptions.length - maxVisibleTags)
      : 0;

  return (
    <div
      ref={setMergedRootRef}
      className={cn(
        comboboxRootClasses,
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
          className={comboboxLabelClasses}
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
            if (!isOpen) setOpenState(true);
          }
        }}
        className={cn(
          comboboxControlBaseClasses,
          comboboxVariantClasses[variant],
          comboboxSizeClasses[size],
          fullWidth ? "w-full" : "min-w-[240px]",
          hasError &&
            "border-[color:var(--dewix-color-danger,#dc2626)] focus-within:ring-[var(--dewix-color-danger,#dc2626)]",
          disabled && "opacity-50 cursor-not-allowed pointer-events-none",
          controlClassName
        )}
        {...getReferenceProps()}
      >
        {showSearchIcon && <SearchIcon />}

        {multiple &&
          (renderValue ? (
            renderValue(selectedOptions)
          ) : (
            <>
              {visibleTags.map((opt) => (
                <span key={opt.value} className={comboboxTagClasses}>
                  <span>{opt.label}</span>
                  {!disabled && !readOnly && (
                    <button
                      type="button"
                      tabIndex={-1}
                      aria-label={`Remove ${opt.label}`}
                      onClick={(e) => handleRemoveTag(opt.value, e)}
                      className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-sm hover:text-[color:var(--dewix-color-danger,#dc2626)] cursor-pointer"
                    >
                      <ClearIcon />
                    </button>
                  )}
                </span>
              ))}
              {overflowTagCount > 0 && (
                <span className={comboboxTagClasses}>+{overflowTagCount}</span>
              )}
            </>
          ))}

        {!multiple && renderValue && selectedOptions.length > 0 && !isOpen ? (
          <div className="flex-1 truncate">{renderValue(selectedOptions)}</div>
        ) : (
          <input
            ref={inputRef}
            id={inputId}
            type="text"
            role="combobox"
            autoComplete="off"
            value={currentInputValue}
            placeholder={
              multiple && selectedOptions.length > 0 ? "" : placeholder
            }
            disabled={disabled}
            readOnly={readOnly}
            required={required && selectedOptions.length === 0}
            aria-expanded={isOpen}
            aria-controls={isOpen ? listboxId : undefined}
            aria-activedescendant={activeDescendantId}
            aria-autocomplete="list"
            aria-labelledby={label ? labelId : undefined}
            aria-required={required || undefined}
            aria-invalid={hasError || undefined}
            aria-describedby={describedBy}
            onChange={handleInputChange}
            onKeyDown={handleInputKeyDown}
            onFocus={() => {
              if (!disabled && !readOnly && !isOpen) {
                setOpenState(true);
              }
            }}
            className="min-w-[60px] flex-1 bg-transparent text-inherit outline-none placeholder:text-[color:var(--dewix-color-text-muted,#6b7280)]"
          />
        )}

        {hasClearableContent && (
          <button
            type="button"
            tabIndex={-1}
            aria-label="Clear selection"
            onClick={handleClear}
            className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded text-[color:var(--dewix-color-text-muted,#6b7280)] hover:bg-[color:var(--dewix-color-surface,#f3f4f6)] hover:text-[color:var(--dewix-color-text,#111827)] cursor-pointer"
          >
            <ClearIcon />
          </button>
        )}
      </div>

      {isOpen && (
        <ThemedPortal>
          <div
            ref={refs.setFloating}
            id={listboxId}
            role="listbox"
            data-hide-scrollbar={hideScrollbar ? "true" : undefined}
            aria-multiselectable={multiple || undefined}
            aria-labelledby={label ? labelId : undefined}
            className={cn(
              comboboxDropdownClasses,
              hideScrollbar && comboboxHideScrollbarClasses,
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
            {loading ? (
              <div className="px-3 py-2 text-center text-xs text-[color:var(--dewix-color-text-muted,#6b7280)]">
                {loadingContent}
              </div>
            ) : filteredOptions.length === 0 && !showCreateRow ? (
              <div className="px-3 py-2 text-center text-xs text-[color:var(--dewix-color-text-muted,#6b7280)]">
                {emptyMessage}
              </div>
            ) : (
              <>
                {filteredOptions.map((opt, idx) => {
                  const isSelected = multiple
                    ? multipleValues.includes(opt.value)
                    : singleValue === opt.value;
                  const isHighlighted = highlightedIndex === idx;

                  return (
                    <div
                      key={opt.value}
                      id={`${baseId}-option-${idx}`}
                      role="option"
                      aria-selected={isSelected}
                      aria-disabled={opt.disabled || undefined}
                      onMouseDown={(e) => {
                        // Keep focus in the combobox input
                        e.preventDefault();
                      }}
                      onMouseEnter={() => {
                        if (!opt.disabled) setHighlightedIndex(idx);
                      }}
                      onClick={() => handleSelectOption(opt)}
                      className={cn(
                        comboboxOptionBaseClasses,
                        isHighlighted &&
                          "bg-[color:var(--dewix-color-surface,#f3f4f6)]",
                        isSelected &&
                          "font-semibold text-[color:var(--dewix-color-primary,#2563eb)]",
                        opt.disabled
                          ? "opacity-45 cursor-not-allowed"
                          : "cursor-pointer"
                      )}
                    >
                      {renderOption ? (
                        renderOption(opt, {
                          isSelected,
                          isHighlighted,
                          inputValue: currentInputValue,
                        })
                      ) : (
                        <>
                          <div className="flex min-w-0 flex-1 items-center gap-2">
                            {opt.icon && (
                              <span className="shrink-0">{opt.icon}</span>
                            )}
                            <div className="min-w-0 flex-1">
                              <div className="truncate">
                                {highlightMatch
                                  ? renderHighlightedText(
                                      opt.label,
                                      currentInputValue
                                    )
                                  : opt.label}
                              </div>
                              {opt.description && (
                                <div className="truncate text-xs font-normal text-[color:var(--dewix-color-text-muted,#6b7280)]">
                                  {opt.description}
                                </div>
                              )}
                            </div>
                          </div>
                          {isSelected && <CheckIcon />}
                        </>
                      )}
                    </div>
                  );
                })}

                {showCreateRow && (
                  <div
                    id={`${baseId}-option-${filteredOptions.length}`}
                    role="option"
                    aria-selected={false}
                    onMouseDown={(e) => e.preventDefault()}
                    onMouseEnter={() =>
                      setHighlightedIndex(filteredOptions.length)
                    }
                    onClick={handleCreate}
                    className={cn(
                      comboboxOptionBaseClasses,
                      "cursor-pointer text-[color:var(--dewix-color-primary,#2563eb)]",
                      highlightedIndex === filteredOptions.length &&
                        "bg-[color:var(--dewix-color-surface,#f3f4f6)]"
                    )}
                  >
                    {typeof createLabel === "function"
                      ? createLabel(trimmedQuery)
                      : (createLabel ?? `Create "${trimmedQuery}"`)}
                  </div>
                )}
              </>
            )}
          </div>
        </ThemedPortal>
      )}

      {name &&
        (multiple ? (
          multipleValues.map((v) => (
            <input key={v} type="hidden" name={name} value={v} />
          ))
        ) : (
          <input type="hidden" name={name} value={singleValue ?? ""} />
        ))}

      {errorMessage ? (
        <div id={errorId} role="alert" className={comboboxErrorClasses}>
          {errorMessage}
        </div>
      ) : helperText ? (
        <div id={helperId} className={comboboxHelperClasses}>
          {helperText}
        </div>
      ) : null}
    </div>
  );
}

export const Combobox = forwardRef(ComboboxInner) as <
  TValue extends string = string,
>(
  props: ComboboxProps<TValue> & { ref?: Ref<HTMLDivElement> }
) => ReactElement;
