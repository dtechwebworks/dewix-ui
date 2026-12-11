import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent
} from "react";
import { useMergeRefs } from "@floating-ui/react";
import { extractStyleProps, resolveStyleProps } from "../../styles/styling.utils.js";
import { cn } from "../../utils/cn.js";
import {
  TABS_BADGE_CLASSES,
  TABS_CLOSE_BUTTON_CLASSES,
  TABS_INDICATOR_CLASSES,
  TABS_LIST_BASE_CLASSES,
  TABS_LIST_HIDE_SCROLLBAR_CLASSES,
  TABS_LIST_ORIENTATION_CLASSES,
  TABS_LIST_SCROLLABLE_CLASSES,
  TABS_LIST_VARIANT_CLASSES,
  TABS_PANEL_BASE_CLASSES,
  TABS_PANEL_PLACEMENT_CLASSES,
  TABS_ROOT_PLACEMENT_CLASSES,
  TABS_TRIGGER_BASE_CLASSES,
  TABS_TRIGGER_SIZE_CLASSES,
  TABS_TRIGGER_VARIANT_CLASSES
} from "./Tabs.styles.js";
import type {
  TabsActivationMode,
  TabsContentProps,
  TabsListProps,
  TabsOrientation,
  TabsPlacement,
  TabsProps,
  TabsSize,
  TabsTriggerProps,
  TabsVariant
} from "./Tabs.types.js";

function resolveOrientationAndPlacement(
  orientation?: TabsOrientation,
  placement?: TabsPlacement
): { orientation: TabsOrientation; placement: TabsPlacement } {
  const resolvedOrientation: TabsOrientation =
    orientation ??
    (placement === "left" || placement === "right" ? "vertical" : "horizontal");

  let resolvedPlacement: TabsPlacement;
  if (resolvedOrientation === "vertical") {
    resolvedPlacement =
      placement === "left" || placement === "right" ? placement : "left";
  } else {
    resolvedPlacement =
      placement === "top" || placement === "bottom" ? placement : "top";
  }

  return { orientation: resolvedOrientation, placement: resolvedPlacement };
}

interface TabsContextValue {
  baseId: string;
  selectedValue: string | undefined;
  isControlled: boolean;
  selectTab: (value: string) => void;
  ensureValidSelection: (enabledValues: string[]) => void;
  orientation: TabsOrientation;
  placement: TabsPlacement;
  variant: TabsVariant;
  size: TabsSize;
  activationMode: TabsActivationMode;
  loop: boolean;
  disabled: boolean;
  fullWidth: boolean;
  scrollable: boolean;
  hideScrollbar: boolean;
  keepMounted: boolean;
  focusableValue: string | undefined;
  setFocusableValue: (value: string | undefined) => void;
  getTriggerId: (value: string) => string;
  getPanelId: (value: string) => string;
}

const TabsContext = createContext<TabsContextValue | null>(null);

function useTabsContext(componentName: string): TabsContextValue {
  const ctx = useContext(TabsContext);
  if (!ctx) {
    throw new Error(`${componentName} must be used within a <Tabs> component`);
  }
  return ctx;
}

const TabsList = forwardRef<HTMLDivElement, TabsListProps>(function TabsList(
  { children, hideScrollbar: listHideScrollbar, className, onKeyDown, ...rest },
  ref
) {
  const {
    selectedValue,
    orientation,
    placement,
    variant,
    loop,
    activationMode,
    scrollable,
    hideScrollbar: rootHideScrollbar,
    selectTab,
    ensureValidSelection,
    setFocusableValue
  } = useTabsContext("Tabs.List");

  const shouldHideScrollbar = listHideScrollbar ?? rootHideScrollbar;

  const listRef = useRef<HTMLDivElement | null>(null);
  const mergedRef = useMergeRefs([listRef, ref]);
  const [indicatorStyle, setIndicatorStyle] = useState<CSSProperties | null>(
    null
  );

  const syncTabs = useCallback(() => {
    const listEl = listRef.current;
    if (!listEl) return;

    const allTabs = Array.from(
      listEl.querySelectorAll<HTMLButtonElement>('[role="tab"]')
    );
    const enabledTabs = allTabs.filter(
      (tab) => !tab.disabled && tab.getAttribute("aria-disabled") !== "true"
    );
    const enabledValues = enabledTabs
      .map((tab) => tab.dataset.value)
      .filter((v): v is string => Boolean(v));

    ensureValidSelection(enabledValues);

    if (selectedValue && enabledValues.includes(selectedValue)) {
      setFocusableValue(selectedValue);
    } else {
      setFocusableValue(enabledValues[0]);
    }

    if (variant === "underline") {
      const activeTab = allTabs.find(
        (tab) => tab.getAttribute("aria-selected") === "true"
      );
      if (activeTab) {
        if (orientation === "horizontal") {
          setIndicatorStyle({
            left: activeTab.offsetLeft,
            width: activeTab.offsetWidth,
            height: 2,
            ...(placement === "bottom" ? { top: 0 } : { bottom: 0 })
          });
        } else {
          setIndicatorStyle({
            top: activeTab.offsetTop,
            height: activeTab.offsetHeight,
            width: 2,
            ...(placement === "right" ? { left: 0 } : { right: 0 })
          });
        }
      } else {
        setIndicatorStyle(null);
      }
    } else {
      setIndicatorStyle(null);
    }
  }, [
    ensureValidSelection,
    orientation,
    placement,
    selectedValue,
    setFocusableValue,
    variant
  ]);

  useEffect(() => {
    syncTabs();
  }, [syncTabs, children]);

  useEffect(() => {
    const listEl = listRef.current;
    if (!listEl || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => syncTabs());
    observer.observe(listEl);
    return () => observer.disconnect();
  }, [syncTabs]);

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;

    const listEl = listRef.current;
    if (!listEl) return;

    const enabledTabs = Array.from(
      listEl.querySelectorAll<HTMLButtonElement>('[role="tab"]')
    ).filter(
      (tab) => !tab.disabled && tab.getAttribute("aria-disabled") !== "true"
    );

    if (enabledTabs.length === 0) return;

    const currentIndex = enabledTabs.findIndex(
      (tab) => tab === document.activeElement
    );
    if (currentIndex === -1) return;

    const nextKey = orientation === "horizontal" ? "ArrowRight" : "ArrowDown";
    const prevKey = orientation === "horizontal" ? "ArrowLeft" : "ArrowUp";

    let targetIndex: number | null = null;

    if (event.key === nextKey) {
      if (currentIndex < enabledTabs.length - 1) {
        targetIndex = currentIndex + 1;
      } else if (loop) {
        targetIndex = 0;
      }
    } else if (event.key === prevKey) {
      if (currentIndex > 0) {
        targetIndex = currentIndex - 1;
      } else if (loop) {
        targetIndex = enabledTabs.length - 1;
      }
    } else if (event.key === "Home") {
      targetIndex = 0;
    } else if (event.key === "End") {
      targetIndex = enabledTabs.length - 1;
    }

    if (targetIndex !== null) {
      event.preventDefault();
      const targetTab = enabledTabs[targetIndex];
      if (!targetTab) return;
      targetTab.focus();
      const nextValue = targetTab.dataset.value;
      if (nextValue) {
        setFocusableValue(nextValue);
        if (activationMode === "automatic") {
          selectTab(nextValue);
        }
      }
    }
  };

  return (
    <div
      ref={mergedRef}
      role="tablist"
      aria-orientation={orientation}
      data-hide-scrollbar={scrollable && shouldHideScrollbar ? "true" : undefined}
      onKeyDown={handleKeyDown}
      className={cn(
        TABS_LIST_BASE_CLASSES,
        TABS_LIST_ORIENTATION_CLASSES[orientation],
        TABS_LIST_VARIANT_CLASSES[variant][orientation],
        scrollable && TABS_LIST_SCROLLABLE_CLASSES[orientation],
        scrollable && shouldHideScrollbar && TABS_LIST_HIDE_SCROLLBAR_CLASSES,
        className
      )}
      {...rest}
    >
      {children}
      {variant === "underline" && indicatorStyle && (
        <span
          aria-hidden="true"
          data-tabs-indicator="true"
          style={indicatorStyle}
          className={TABS_INDICATOR_CLASSES}
        />
      )}
    </div>
  );
});
TabsList.displayName = "Tabs.List";

const TabsTrigger = forwardRef<HTMLButtonElement, TabsTriggerProps>(
  function TabsTrigger(
    {
      value,
      children,
      icon,
      endIcon,
      badge,
      disabled: itemDisabled = false,
      closable = false,
      onClose,
      className,
      onClick,
      onKeyDown,
      ...rest
    },
    ref
  ) {
    const {
      selectedValue,
      selectTab,
      variant,
      size,
      disabled: rootDisabled,
      fullWidth,
      activationMode,
      focusableValue,
      getTriggerId,
      getPanelId
    } = useTabsContext("Tabs.Trigger");

    const isDisabled = rootDisabled || itemDisabled;
    const isSelected = selectedValue === value;
    const isFocusable = !isDisabled && focusableValue === value;

    const handleClick = (event: ReactMouseEvent<HTMLButtonElement>) => {
      onClick?.(event);
      if (event.defaultPrevented || isDisabled) return;
      selectTab(value);
    };

    const handleKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
      onKeyDown?.(event);
      if (event.defaultPrevented || isDisabled) return;

      if (
        activationMode === "manual" &&
        (event.key === "Enter" || event.key === " ")
      ) {
        event.preventDefault();
        selectTab(value);
      }
    };

    const handleCloseClick = (event: ReactMouseEvent<HTMLSpanElement>) => {
      event.stopPropagation();
      event.preventDefault();
      if (!isDisabled) {
        onClose?.(value);
      }
    };

    const handleCloseKeyDown = (event: ReactKeyboardEvent<HTMLSpanElement>) => {
      if (event.key === "Enter" || event.key === " ") {
        event.stopPropagation();
        event.preventDefault();
        if (!isDisabled) {
          onClose?.(value);
        }
      }
    };

    const variantClasses = TABS_TRIGGER_VARIANT_CLASSES[variant];

    return (
      <button
        ref={ref}
        type="button"
        role="tab"
        id={getTriggerId(value)}
        aria-selected={isSelected}
        aria-controls={getPanelId(value)}
        aria-disabled={isDisabled || undefined}
        disabled={isDisabled}
        tabIndex={isFocusable ? 0 : -1}
        data-state={isSelected ? "active" : "inactive"}
        data-value={value}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        className={cn(
          TABS_TRIGGER_BASE_CLASSES,
          TABS_TRIGGER_SIZE_CLASSES[size],
          isSelected ? variantClasses.active : variantClasses.inactive,
          fullWidth && "flex-1",
          className
        )}
        {...rest}
      >
        {icon && (
          <span className="inline-flex shrink-0 items-center" aria-hidden="true">
            {icon}
          </span>
        )}
        {children !== undefined && <span>{children}</span>}
        {badge !== undefined && (
          <span className={TABS_BADGE_CLASSES}>{badge}</span>
        )}
        {endIcon && (
          <span className="inline-flex shrink-0 items-center" aria-hidden="true">
            {endIcon}
          </span>
        )}
        {closable && (
          <span
            role="button"
            tabIndex={-1}
            aria-label={`Close ${typeof children === "string" ? children : value}`}
            onClick={handleCloseClick}
            onKeyDown={handleCloseKeyDown}
            className={TABS_CLOSE_BUTTON_CLASSES}
          >
            <svg
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
              className="h-3 w-3"
            >
              <path
                d="M4 4l8 8M12 4l-8 8"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
              />
            </svg>
          </span>
        )}
      </button>
    );
  }
);
TabsTrigger.displayName = "Tabs.Trigger";

const TabsContent = forwardRef<HTMLDivElement, TabsContentProps>(
  function TabsContent(
    { value, children, keepMounted: itemKeepMounted, className, ...rest },
    ref
  ) {
    const {
      selectedValue,
      placement,
      keepMounted: rootKeepMounted,
      getTriggerId,
      getPanelId
    } = useTabsContext("Tabs.Content");

    const isSelected = selectedValue === value;
    const shouldKeepMounted = itemKeepMounted ?? rootKeepMounted;

    if (!isSelected && !shouldKeepMounted) {
      return null;
    }

    return (
      <div
        ref={ref}
        role="tabpanel"
        id={getPanelId(value)}
        aria-labelledby={getTriggerId(value)}
        tabIndex={isSelected ? 0 : -1}
        hidden={!isSelected}
        data-state={isSelected ? "active" : "inactive"}
        className={cn(
          TABS_PANEL_BASE_CLASSES,
          TABS_PANEL_PLACEMENT_CLASSES[placement],
          className
        )}
        {...rest}
      >
        {children}
      </div>
    );
  }
);
TabsContent.displayName = "Tabs.Content";

const TabsRoot = forwardRef<HTMLDivElement, TabsProps>(function Tabs(
  {
    value: controlledValue,
    defaultValue,
    onValueChange,
    items,
    children,
    orientation,
    placement,
    variant = "underline",
    size = "md",
    activationMode = "automatic",
    loop = true,
    disabled = false,
    fullWidth = false,
    scrollable = true,
    hideScrollbar = false,
    keepMounted = false,
    className,
    listClassName,
    contentClassName,
    style,
    id,
    ...rest
  },
  ref
) {
  const generatedId = useId();
  const baseId = id ?? generatedId;

  const { orientation: resolvedOrientation, placement: resolvedPlacement } =
    useMemo(
      () => resolveOrientationAndPlacement(orientation, placement),
      [orientation, placement]
    );

  const initialValue = useMemo(() => {
    if (defaultValue !== undefined) return defaultValue;
    if (items && items.length > 0) {
      const firstEnabled = items.find((item) => !item.disabled);
      return firstEnabled?.value ?? items[0]?.value;
    }
    return undefined;
  }, [defaultValue, items]);

  const [uncontrolledValue, setUncontrolledValue] = useState<
    string | undefined
  >(initialValue);

  const isControlled = controlledValue !== undefined;
  const selectedValue = isControlled ? controlledValue : uncontrolledValue;
  const [focusableValue, setFocusableValue] = useState<string | undefined>(
    selectedValue
  );

  const selectTab = useCallback(
    (nextValue: string) => {
      if (disabled) return;
      if (!isControlled) {
        setUncontrolledValue(nextValue);
      }
      if (nextValue !== selectedValue) {
        onValueChange?.(nextValue);
      }
    },
    [disabled, isControlled, onValueChange, selectedValue]
  );

  const ensureValidSelection = useCallback(
    (enabledValues: string[]) => {
      if (disabled || enabledValues.length === 0) return;
      if (
        !isControlled &&
        (selectedValue === undefined || !enabledValues.includes(selectedValue))
      ) {
        setUncontrolledValue(enabledValues[0]);
      }
    },
    [disabled, isControlled, selectedValue]
  );

  const getTriggerId = useCallback(
    (val: string) => `${baseId}-tab-${val}`,
    [baseId]
  );
  const getPanelId = useCallback(
    (val: string) => `${baseId}-panel-${val}`,
    [baseId]
  );

  const ctxValue: TabsContextValue = {
    baseId,
    selectedValue,
    isControlled,
    selectTab,
    ensureValidSelection,
    orientation: resolvedOrientation,
    placement: resolvedPlacement,
    variant,
    size,
    activationMode,
    loop,
    disabled,
    fullWidth,
    scrollable,
    hideScrollbar,
    keepMounted,
    focusableValue,
    setFocusableValue,
    getTriggerId,
    getPanelId
  };

  const isSimpleApi = items !== undefined;
  const { styleProps } = extractStyleProps(rest as Record<string, unknown>);
  const mergedStyle = resolveStyleProps(styleProps, style);

  return (
    <TabsContext.Provider value={ctxValue}>
      <div
        ref={ref}
        id={baseId}
        data-orientation={resolvedOrientation}
        data-placement={resolvedPlacement}
        data-variant={variant}
        style={mergedStyle}
        className={cn(TABS_ROOT_PLACEMENT_CLASSES[resolvedPlacement], className)}
      >
        {isSimpleApi ? (
          <>
            <TabsList className={listClassName}>
              {items.map((item) => (
                <TabsTrigger
                  key={item.value}
                  value={item.value}
                  icon={item.iconPosition === "end" ? undefined : item.icon}
                  endIcon={item.iconPosition === "end" ? item.icon : undefined}
                  badge={item.badge}
                  disabled={item.disabled}
                  closable={item.closable}
                  onClose={item.onClose}
                  className={item.className}
                >
                  {item.label}
                </TabsTrigger>
              ))}
            </TabsList>
            {items.map((item) => (
              <TabsContent
                key={item.value}
                value={item.value}
                className={contentClassName}
              >
                {item.content}
              </TabsContent>
            ))}
          </>
        ) : (
          children
        )}
      </div>
    </TabsContext.Provider>
  );
});

export const Tabs = TabsRoot;
Tabs.displayName = "Tabs";
