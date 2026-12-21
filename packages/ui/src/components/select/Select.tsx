import {
  autoPlacement,
  autoUpdate,
  flip,
  offset,
  shift,
  size as floatingSize,
  useFloating,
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
  type Ref,
  type SyntheticEvent
} from "react";
import { extractStyleProps, resolveStyleProps } from "../../styles/styling.utils.js";
import { cn } from "../../utils/cn.js";
import {
  SELECT_APPEARANCE_CLASSES,
  SELECT_BASE_CLASSES,
  SELECT_CLEAR_BUTTON_CLASSES,
  SELECT_CONTROL_WRAPPER_CLASSES,
  SELECT_DROPDOWN_CLASSES,
  SELECT_EMPTY_CLASSES,
  SELECT_ERROR_CLASSES,
  SELECT_FEEDBACK_SLOT_CLASSES,
  SELECT_GROUP_LABEL_CLASSES,
  SELECT_HELPER_CLASSES,
  SELECT_ICON_CLASSES,
  SELECT_INVALID_STATE_CLASSES,
  SELECT_LABEL_CLASSES,
  SELECT_LISTBOX_CLASSES,
  SELECT_NATIVE_CLASSES,
  SELECT_NATIVE_ICON_CLASSES,
  SELECT_NATIVE_SIZE_CLASSES,
  SELECT_OPEN_STATE_CLASSES,
  SELECT_OPTION_ACTIVE_CLASSES,
  SELECT_OPTION_CLASSES,
  SELECT_OPTION_CONTENT_CLASSES,
  SELECT_OPTION_DESCRIPTION_CLASSES,
  SELECT_OPTION_DISABLED_CLASSES,
  SELECT_OPTION_SELECTED_CLASSES,
  SELECT_SEARCH_INPUT_CLASSES,
  SELECT_SEARCH_WRAPPER_CLASSES,
  SELECT_SIZE_CLASSES,
  SELECT_TAG_CLASSES,
  SELECT_TRIGGER_CLASSES,
  SELECT_VALID_STATE_CLASSES,
  SELECT_WRAPPER_CLASSES
} from "./Select.styles.js";
import {
  isOptionGroup,
  type MultiSelectProps,
  type SelectAlign,
  type SelectOption,
  type SelectOptionItem,
  type SelectPlacement,
  type SelectProps,
  type SelectRef,
  type SingleSelectProps
} from "./Select.types.js";
import { ThemedPortal } from "../../theme/ThemedPortal.js";

const PORTAL_THEME_VARS = [
  "--dewix-color-background",
  "--dewix-color-surface",
  "--dewix-color-text",
  "--dewix-color-text-muted",
  "--dewix-color-border",
  "--dewix-color-primary",
  "--dewix-color-primary-foreground",
  "--dewix-color-error",
  "--dewix-radius-sm",
  "--dewix-radius-md",
  "--dewix-shadow-md",
  "--dewix-font-sans",
  "--dewix-z-popover"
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
  placement: SelectPlacement,
  align: SelectAlign
): Placement | undefined {
  if (placement === "auto") {
    return undefined;
  }
  if (align === "center") {
    return placement;
  }
  return `${placement}-${align}` as Placement;
}

function assignRef<T>(ref: Ref<T> | undefined, value: T | null) {
  if (typeof ref === "function") {
    ref(value);
  } else if (ref && "current" in ref) {
    (ref as { current: T | null }).current = value;
  }
}

function flattenOptions(items: SelectOptionItem[]): SelectOption[] {
  const flat: SelectOption[] = [];
  for (const item of items) {
    if (isOptionGroup(item)) {
      flat.push(...item.options);
    } else {
      flat.push(item);
    }
  }
  return flat;
}

function SelectChevron({
  className,
  rotated = false
}: {
  className: string;
  rotated?: boolean;
}) {
  return (
    <svg
      aria-hidden="true"
      className={cn(className, rotated && "rotate-180")}
      viewBox="0 0 20 20"
      fill="none"
    >
      <path
        d="M6 8l4 4 4-4"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-3.5 w-3.5 shrink-0 text-primary"
      viewBox="0 0 16 16"
      fill="none"
    >
      <path
        d="M3.5 8.5l3 3 6-6"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function LoadingSpinner() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4 animate-spin shrink-0 text-text-muted"
      viewBox="0 0 24 24"
      fill="none"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
      />
    </svg>
  );
}

function NativeSelect({
  props,
  forwardedRef
}: {
  props: SingleSelectProps;
  forwardedRef?: Ref<HTMLSelectElement>;
}) {
  const {
    appearance = "outline",
    options,
    value,
    defaultValue,
    onChange,
    label,
    placeholder,
    helperText,
    error,
    size = "md",
    fullWidth = false,
    wrapperClassName,
    className,
    id,
    name,
    required,
    disabled,
    "aria-label": ariaLabel,
    "aria-describedby": ariaDescribedBy,
    "aria-invalid": ariaInvalid
  } = props;

  const generatedId = useId();
  const selectId = id ?? generatedId;
  const errorId = `${selectId}-error`;
  const helperId = `${selectId}-helper`;

  const resolvedError = error ? error : undefined;
  const isInvalid = Boolean(resolvedError);
  const feedbackId = resolvedError
    ? errorId
    : helperText
      ? helperId
      : undefined;
  const describedBy =
    [ariaDescribedBy, feedbackId].filter(Boolean).join(" ") || undefined;

  const resolvedDefaultValue =
    value === undefined && defaultValue === undefined && placeholder !== undefined
      ? ""
      : defaultValue;

  const handleChange = (event: ChangeEvent<HTMLSelectElement>) => {
    onChange?.(event.currentTarget.value, event);
  };

  const { styleProps } = extractStyleProps(props as unknown as Record<string, unknown>);
  const mergedStyle = resolveStyleProps(styleProps, props.style);

  return (
    <div
      className={cn(
        SELECT_WRAPPER_CLASSES,
        fullWidth ? "w-full" : "w-fit min-w-64",
        wrapperClassName
      )}
    >
      {label && (
        <label htmlFor={selectId} className={SELECT_LABEL_CLASSES}>
          {label}
          {required && (
            <span aria-hidden="true" className="text-danger ml-0.5">
              *
            </span>
          )}
        </label>
      )}

      <div className={SELECT_CONTROL_WRAPPER_CLASSES}>
        <select
          ref={forwardedRef}
          id={selectId}
          name={name}
          value={value}
          defaultValue={resolvedDefaultValue}
          required={required}
          disabled={disabled}
          onChange={handleChange}
          aria-label={ariaLabel}
          aria-invalid={isInvalid ? "true" : ariaInvalid}
          aria-describedby={describedBy}
          style={mergedStyle}
          className={cn(
            SELECT_BASE_CLASSES,
            SELECT_APPEARANCE_CLASSES[appearance],
            SELECT_NATIVE_CLASSES,
            isInvalid ? SELECT_INVALID_STATE_CLASSES : SELECT_VALID_STATE_CLASSES,
            SELECT_NATIVE_SIZE_CLASSES[size],
            className
          )}
        >
          {placeholder !== undefined && (
            <option value="" disabled={Boolean(required)}>
              {placeholder}
            </option>
          )}
          {options.map((item) =>
            isOptionGroup(item) ? (
              <optgroup key={item.label} label={item.label}>
                {item.options.map((option) => (
                  <option
                    key={option.value}
                    value={option.value}
                    disabled={option.disabled}
                  >
                    {option.label}
                  </option>
                ))}
              </optgroup>
            ) : (
              <option
                key={item.value}
                value={item.value}
                disabled={item.disabled}
              >
                {item.label}
              </option>
            )
          )}
        </select>
        <SelectChevron className={SELECT_NATIVE_ICON_CLASSES} />
      </div>

      <div className={SELECT_FEEDBACK_SLOT_CLASSES}>
        {resolvedError ? (
          <p id={errorId} role="alert" className={SELECT_ERROR_CLASSES}>
            {resolvedError}
          </p>
        ) : helperText ? (
          <p id={helperId} className={SELECT_HELPER_CLASSES}>
            {helperText}
          </p>
        ) : null}
      </div>
    </div>
  );
}

function CustomSelect({
  props,
  forwardedRef
}: {
  props: SingleSelectProps | MultiSelectProps;
  forwardedRef?: Ref<HTMLButtonElement>;
}) {
  const {
    options,
    appearance = "outline",
    placement = "bottom",
    align = "start",
    dropdownWidth = "trigger",
    open: controlledOpen,
    defaultOpen = false,
    onOpenChange,
    renderOption,
    renderValue,
    label,
    placeholder = "Select an option",
    helperText,
    error,
    size = "md",
    fullWidth = false,
    required = false,
    disabled = false,
    searchable = false,
    clearable = false,
    loading = false,
    emptyMessage = "No options found",
    name,
    id,
    className,
    wrapperClassName,
    "aria-label": ariaLabel,
    "aria-describedby": ariaDescribedBy,
    "aria-invalid": ariaInvalid
  } = props;

  const isMulti = props.multiple === true;
  const generatedId = useId();
  const selectId = id ?? generatedId;
  const listboxId = `${selectId}-listbox`;
  const errorId = `${selectId}-error`;
  const helperId = `${selectId}-helper`;

  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const typeaheadBufferRef = useRef("");
  const typeaheadTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [uncontrolledOpen, setUncontrolledOpen] = useState(
    disabled ? false : defaultOpen
  );
  const isOpenControlled = controlledOpen !== undefined;
  const isOpen = disabled ? false : isOpenControlled ? controlledOpen : uncontrolledOpen;

  const setOpen = useCallback(
    (nextOpen: boolean) => {
      if (disabled && nextOpen) {
        return;
      }
      if (!isOpenControlled) {
        setUncontrolledOpen(nextOpen);
      }
      if (nextOpen !== isOpen) {
        onOpenChange?.(nextOpen);
      }
    },
    [disabled, isOpen, isOpenControlled, onOpenChange]
  );

  const [searchQuery, setSearchQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState<number>(-1);

  const [uncontrolledSingle, setUncontrolledSingle] = useState<string>(() =>
    !isMulti && props.defaultValue !== undefined ? props.defaultValue : ""
  );
  const [uncontrolledMulti, setUncontrolledMulti] = useState<string[]>(() =>
    isMulti && props.defaultValue !== undefined ? props.defaultValue : []
  );

  const isControlled = props.value !== undefined;
  const selectedSingle = !isMulti
    ? isControlled
      ? (props.value as string)
      : uncontrolledSingle
    : "";
  const selectedMulti = isMulti
    ? isControlled
      ? (props.value as string[])
      : uncontrolledMulti
    : [];

  const flatAllOptions = useMemo(() => flattenOptions(options), [options]);

  const optionMap = useMemo(() => {
    const map = new Map<string, SelectOption>();
    for (const opt of flatAllOptions) {
      map.set(opt.value, opt);
    }
    return map;
  }, [flatAllOptions]);

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!searchable || query.length === 0) {
      return options;
    }

    const result: SelectOptionItem[] = [];
    for (const item of options) {
      if (isOptionGroup(item)) {
        const matching = item.options.filter((opt) =>
          opt.label.toLowerCase().includes(query)
        );
        if (matching.length > 0) {
          result.push({ label: item.label, options: matching });
        }
      } else if (item.label.toLowerCase().includes(query)) {
        result.push(item);
      }
    }
    return result;
  }, [options, searchable, searchQuery]);

  const flatFilteredOptions = useMemo(
    () => flattenOptions(filteredItems),
    [filteredItems]
  );

  const floatingPlacement = resolveFloatingPlacement(placement, align);
  const { refs, floatingStyles, placement: actualPlacement } = useFloating({
    open: isOpen,
    onOpenChange: setOpen,
    placement: floatingPlacement,
    whileElementsMounted: autoUpdate,
    middleware: [
      offset(6),
      placement === "auto"
        ? autoPlacement({ alignment: align === "center" ? undefined : align })
        : flip(),
      shift({ padding: 8 }),
      floatingSize({
        apply({ rects, elements }) {
          if (dropdownWidth === "trigger") {
            elements.floating.style.width = `${rects.reference.width}px`;
          } else if (typeof dropdownWidth === "number") {
            elements.floating.style.width = `${dropdownWidth}px`;
          } else if (dropdownWidth !== "auto") {
            elements.floating.style.width = dropdownWidth;
          } else {
            elements.floating.style.width = "";
            elements.floating.style.minWidth = `${rects.reference.width}px`;
          }
        }
      })
    ]
  });

  const [portalThemeVars, setPortalThemeVars] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isOpen) {
      setPortalThemeVars(readScopedThemeVars(containerRef.current));
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      setSearchQuery("");
      setActiveIndex(-1);
      return;
    }

    if (searchable) {
      searchInputRef.current?.focus();
    }

    const handleOutsideClick = (event: globalThis.MouseEvent) => {
      const target = event.target as Node;
      const inTrigger = containerRef.current?.contains(target) ?? false;
      const inFloating = refs.floating.current?.contains(target) ?? false;
      if (!inTrigger && !inFloating) {
        setOpen(false);
      }
    };

    const handleDocumentKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleDocumentKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleDocumentKeyDown);
    };
  }, [isOpen, searchable, refs.floating, setOpen]);

  useEffect(() => {
    return () => {
      if (typeaheadTimeoutRef.current) {
        clearTimeout(typeaheadTimeoutRef.current);
      }
    };
  }, []);

  const moveActiveIndex = (direction: 1 | -1) => {
    const len = flatFilteredOptions.length;
    if (len === 0) return;

    let cursor = activeIndex;
    for (let i = 0; i < len; i++) {
      cursor = (cursor + direction + len) % len;
      if (!flatFilteredOptions[cursor]?.disabled) {
        setActiveIndex(cursor);
        return;
      }
    }
  };

  const setFirstOrLastActive = (fromEnd: boolean) => {
    const len = flatFilteredOptions.length;
    if (len === 0) return;

    for (let i = 0; i < len; i++) {
      const idx = fromEnd ? len - 1 - i : i;
      if (!flatFilteredOptions[idx]?.disabled) {
        setActiveIndex(idx);
        return;
      }
    }
  };

  const commitSingle = (nextValue: string, event?: SyntheticEvent) => {
    if (isMulti) return;
    if (!isControlled) {
      setUncontrolledSingle(nextValue);
    }
    (props as SingleSelectProps).onChange?.(nextValue, event);
  };

  const commitMulti = (nextValues: string[], event?: SyntheticEvent) => {
    if (!isMulti) return;
    if (!isControlled) {
      setUncontrolledMulti(nextValues);
    }
    (props as MultiSelectProps).onChange?.(nextValues, event);
  };

  const selectOption = (option: SelectOption, event?: SyntheticEvent) => {
    if (option.disabled) return;

    if (isMulti) {
      const exists = selectedMulti.includes(option.value);
      const next = exists
        ? selectedMulti.filter((v) => v !== option.value)
        : [...selectedMulti, option.value];
      commitMulti(next, event);
    } else {
      commitSingle(option.value, event);
      setOpen(false);
      triggerRef.current?.focus();
    }
  };

  const handleClear = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    if (disabled) return;
    if (isMulti) {
      commitMulti([], event);
    } else {
      commitSingle("", event);
    }
    triggerRef.current?.focus();
  };

  const handleTypeahead = (char: string) => {
    const len = flatFilteredOptions.length;
    if (len === 0) return;

    if (typeaheadTimeoutRef.current) {
      clearTimeout(typeaheadTimeoutRef.current);
    }
    typeaheadBufferRef.current += char.toLowerCase();
    typeaheadTimeoutRef.current = setTimeout(() => {
      typeaheadBufferRef.current = "";
    }, 500);

    const query = typeaheadBufferRef.current;
    const start = activeIndex >= 0 ? activeIndex : -1;

    for (let offsetIdx = 1; offsetIdx <= len; offsetIdx++) {
      const idx = (start + offsetIdx) % len;
      const opt = flatFilteredOptions[idx];
      if (opt && !opt.disabled && opt.label.toLowerCase().startsWith(query)) {
        if (!isOpen) {
          setOpen(true);
        }
        setActiveIndex(idx);
        return;
      }
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (disabled) return;

    switch (event.key) {
      case "ArrowDown": {
        event.preventDefault();
        if (!isOpen) {
          setOpen(true);
          setFirstOrLastActive(false);
        } else {
          moveActiveIndex(1);
        }
        break;
      }
      case "ArrowUp": {
        event.preventDefault();
        if (!isOpen) {
          setOpen(true);
          setFirstOrLastActive(true);
        } else {
          moveActiveIndex(-1);
        }
        break;
      }
      case "Home": {
        if (isOpen) {
          event.preventDefault();
          setFirstOrLastActive(false);
        }
        break;
      }
      case "End": {
        if (isOpen) {
          event.preventDefault();
          setFirstOrLastActive(true);
        }
        break;
      }
      case "Enter": {
        if (!isOpen) {
          event.preventDefault();
          setOpen(true);
          setFirstOrLastActive(false);
        } else if (activeIndex >= 0 && flatFilteredOptions[activeIndex]) {
          event.preventDefault();
          selectOption(flatFilteredOptions[activeIndex], event);
        }
        break;
      }
      case " ": {
        if (!searchable || document.activeElement !== searchInputRef.current) {
          if (!isOpen) {
            event.preventDefault();
            setOpen(true);
            setFirstOrLastActive(false);
          } else if (activeIndex >= 0 && flatFilteredOptions[activeIndex]) {
            event.preventDefault();
            selectOption(flatFilteredOptions[activeIndex], event);
          }
        }
        break;
      }
      case "Escape": {
        if (isOpen) {
          event.preventDefault();
          setOpen(false);
          triggerRef.current?.focus();
        }
        break;
      }
      case "Tab": {
        if (isOpen) {
          setOpen(false);
        }
        break;
      }
      default: {
        if (
          !searchable &&
          event.key.length === 1 &&
          !event.ctrlKey &&
          !event.metaKey &&
          !event.altKey
        ) {
          handleTypeahead(event.key);
        }
      }
    }
  };

  const hasSelection = isMulti
    ? selectedMulti.length > 0
    : selectedSingle.length > 0;
  const showClear = clearable && hasSelection && !disabled;

  const resolvedError = error ? error : undefined;
  const isInvalid = Boolean(resolvedError);
  const feedbackId = resolvedError
    ? errorId
    : helperText
      ? helperId
      : undefined;
  const describedBy =
    [ariaDescribedBy, feedbackId].filter(Boolean).join(" ") || undefined;

  const selectedValuePayload: SelectOption | SelectOption[] | null = isMulti
    ? selectedMulti.map(
        (val) => optionMap.get(val) ?? { label: val, value: val }
      )
    : selectedSingle
      ? (optionMap.get(selectedSingle) ?? {
          label: selectedSingle,
          value: selectedSingle
        })
      : null;

  let flatCursor = -1;

  const renderOptionRow = (option: SelectOption) => {
    flatCursor += 1;
    const optionIdx = flatCursor;
    const isSelected = isMulti
      ? selectedMulti.includes(option.value)
      : selectedSingle === option.value;
    const isActive = optionIdx === activeIndex;
    const state = {
      selected: isSelected,
      active: isActive,
      disabled: Boolean(option.disabled)
    };

    return (
      <div
        key={option.value}
        id={`${selectId}-opt-${optionIdx}`}
        role="option"
        aria-selected={isSelected}
        aria-disabled={option.disabled ? "true" : undefined}
        onMouseEnter={() => {
          if (!option.disabled) {
            setActiveIndex(optionIdx);
          }
        }}
        onClick={(event) => selectOption(option, event)}
        className={cn(
          SELECT_OPTION_CLASSES,
          isActive && SELECT_OPTION_ACTIVE_CLASSES,
          isSelected && SELECT_OPTION_SELECTED_CLASSES,
          option.disabled && SELECT_OPTION_DISABLED_CLASSES
        )}
      >
        {renderOption ? (
          renderOption(option, state)
        ) : (
          <>
            <span className={SELECT_OPTION_CONTENT_CLASSES}>
              {option.icon && (
                <span aria-hidden="true" className="mt-0.5 shrink-0">
                  {option.icon}
                </span>
              )}
              <span className="flex flex-col min-w-0">
                <span className="truncate">{option.label}</span>
                {option.description && (
                  <span className={SELECT_OPTION_DESCRIPTION_CLASSES}>
                    {option.description}
                  </span>
                )}
              </span>
            </span>
            <span className="flex items-center gap-1.5 shrink-0">
              {option.trailingIcon && (
                <span aria-hidden="true">{option.trailingIcon}</span>
              )}
              {isSelected && <CheckIcon />}
            </span>
          </>
        )}
      </div>
    );
  };

  const { styleProps } = extractStyleProps(props as unknown as Record<string, unknown>);
  const mergedStyle = resolveStyleProps(styleProps, props.style);

  return (
    <div
      ref={containerRef}
      className={cn(
        SELECT_WRAPPER_CLASSES,
        fullWidth ? "w-full" : "w-fit min-w-64",
        wrapperClassName
      )}
      onKeyDown={handleKeyDown}
    >
      {label && (
        <label htmlFor={selectId} className={SELECT_LABEL_CLASSES}>
          {label}
          {required && (
            <span aria-hidden="true" className="text-danger ml-0.5">
              *
            </span>
          )}
        </label>
      )}

      {name && (
        <input
          type="hidden"
          name={name}
          value={isMulti ? selectedMulti.join(",") : selectedSingle}
        />
      )}

      <div className={SELECT_CONTROL_WRAPPER_CLASSES}>
        <button
          ref={(node) => {
            triggerRef.current = node;
            refs.setReference(node);
            assignRef(forwardedRef, node);
          }}
          id={selectId}
          type="button"
          role="combobox"
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-controls={listboxId}
          aria-activedescendant={
            isOpen && activeIndex >= 0
              ? `${selectId}-opt-${activeIndex}`
              : undefined
          }
          aria-required={required ? "true" : undefined}
          aria-label={ariaLabel}
          aria-invalid={isInvalid ? "true" : ariaInvalid}
          aria-describedby={describedBy}
          aria-busy={loading ? "true" : undefined}
          disabled={disabled}
          style={mergedStyle}
          onClick={() => {
            if (!disabled) {
              setOpen(!isOpen);
            }
          }}
          className={cn(
            SELECT_BASE_CLASSES,
            SELECT_APPEARANCE_CLASSES[appearance],
            SELECT_TRIGGER_CLASSES,
            isInvalid
              ? SELECT_INVALID_STATE_CLASSES
              : isOpen
                ? SELECT_OPEN_STATE_CLASSES
                : SELECT_VALID_STATE_CLASSES,
            SELECT_SIZE_CLASSES[size],
            showClear && "pr-9",
            className
          )}
        >
          <span className="flex flex-1 flex-wrap items-center gap-1 min-w-0">
            {renderValue && hasSelection ? (
              renderValue(selectedValuePayload)
            ) : isMulti ? (
              selectedMulti.length > 0 ? (
                selectedMulti.map((val) => (
                  <span key={val} className={SELECT_TAG_CLASSES}>
                    {optionMap.get(val)?.label ?? val}
                  </span>
                ))
              ) : (
                <span className="text-text-muted truncate">{placeholder}</span>
              )
            ) : selectedSingle ? (
              <span className="flex items-center gap-1.5 min-w-0 truncate">
                {optionMap.get(selectedSingle)?.icon && (
                  <span aria-hidden="true" className="shrink-0">
                    {optionMap.get(selectedSingle)?.icon}
                  </span>
                )}
                <span className="truncate">
                  {optionMap.get(selectedSingle)?.label ?? selectedSingle}
                </span>
              </span>
            ) : (
              <span className="text-text-muted truncate">{placeholder}</span>
            )}
          </span>

          <span className="flex items-center gap-1.5 shrink-0">
            {loading && <LoadingSpinner />}
            <SelectChevron className={SELECT_ICON_CLASSES} rotated={isOpen} />
          </span>
        </button>

        {showClear && (
          <button
            type="button"
            aria-label="Clear selection"
            onClick={handleClear}
            className={cn(
              SELECT_CLEAR_BUTTON_CLASSES,
              "absolute right-8 top-1/2 -translate-y-1/2"
            )}
          >
            <svg
              aria-hidden="true"
              className="h-3 w-3"
              viewBox="0 0 12 12"
              fill="none"
            >
              <path
                d="M3 3l6 6M9 3l-6 6"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </button>
        )}

        {isOpen && (
          <ThemedPortal>
            <div
              ref={refs.setFloating}
              data-placement={actualPlacement}
              style={{
                ...portalThemeVars,
                ...(floatingStyles as CSSProperties)
              }}
              className={SELECT_DROPDOWN_CLASSES}
              onKeyDown={handleKeyDown}
            >
              {searchable && (
                <div className={SELECT_SEARCH_WRAPPER_CLASSES}>
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setActiveIndex(0);
                    }}
                    placeholder="Search options..."
                    aria-label="Search options"
                    className={SELECT_SEARCH_INPUT_CLASSES}
                  />
                </div>
              )}

              <div
                id={listboxId}
                role="listbox"
                aria-multiselectable={isMulti ? "true" : undefined}
                className={SELECT_LISTBOX_CLASSES}
              >
                {loading ? (
                  <div className={SELECT_EMPTY_CLASSES}>Loading...</div>
                ) : flatFilteredOptions.length === 0 ? (
                  <div className={SELECT_EMPTY_CLASSES}>{emptyMessage}</div>
                ) : (
                  filteredItems.map((item) =>
                    isOptionGroup(item) ? (
                      <div
                        key={item.label}
                        role="group"
                        aria-label={item.label}
                      >
                        <div className={SELECT_GROUP_LABEL_CLASSES}>
                          {item.label}
                        </div>
                        {item.options.map((opt) => renderOptionRow(opt))}
                      </div>
                    ) : (
                      renderOptionRow(item)
                    )
                  )
                )}
              </div>
            </div>
          </ThemedPortal>
        )}
      </div>

      <div className={SELECT_FEEDBACK_SLOT_CLASSES}>
        {resolvedError ? (
          <p id={errorId} role="alert" className={SELECT_ERROR_CLASSES}>
            {resolvedError}
          </p>
        ) : helperText ? (
          <p id={helperId} className={SELECT_HELPER_CLASSES}>
            {helperText}
          </p>
        ) : null}
      </div>
    </div>
  );
}

/**
 * Accessible, theme-driven `Select` component supporting both DEWIX `custom` dropdown (default) and `native` `<select>`.
 */
export const Select = forwardRef<SelectRef, SelectProps>(function Select(
  props,
  ref
) {
  if (props.variant === "native") {
    return (
      <NativeSelect
        props={props as SingleSelectProps}
        forwardedRef={ref as Ref<HTMLSelectElement>}
      />
    );
  }

  return (
    <CustomSelect
      props={props}
      forwardedRef={ref as Ref<HTMLButtonElement>}
    />
  );
});

Select.displayName = "Select";
