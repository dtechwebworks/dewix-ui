import {
  autoUpdate,
  flip,
  FloatingFocusManager,
  FloatingList,
  FloatingNode,
  FloatingTree,
  offset as offsetMiddleware,
  safePolygon,
  shift,
  size as floatingSize,
  useClick,
  useDismiss,
  useFloating,
  useFloatingNodeId,
  useFloatingParentNodeId,
  useFloatingTree,
  useHover,
  useInteractions,
  useListItem,
  useListNavigation,
  useMergeRefs,
  useRole,
  useTypeahead,
  type FloatingContext,
  type Placement
} from "@floating-ui/react";
import {
  cloneElement,
  createContext,
  forwardRef,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
  type RefObject,
  type SyntheticEvent
} from "react";
import { extractStyleProps, resolveStyleProps } from "../../styles/styling.utils.js";
import { cn } from "../../utils/cn.js";
import { Button } from "../button/Button.js";
import {
  DROPDOWN_MENU_CONTENT_BASE_CLASSES,
  DROPDOWN_MENU_DESCRIPTION_CLASSES,
  DROPDOWN_MENU_INDICATOR_CLASSES,
  DROPDOWN_MENU_ITEM_BASE_CLASSES,
  DROPDOWN_MENU_ITEM_DISABLED_CLASSES,
  DROPDOWN_MENU_ITEM_SIZE_CLASSES,
  DROPDOWN_MENU_ITEM_VARIANT_CLASSES,
  DROPDOWN_MENU_LABEL_CLASSES,
  DROPDOWN_MENU_SEPARATOR_CLASSES,
  DROPDOWN_MENU_SHORTCUT_CLASSES,
  DROPDOWN_MENU_SIZE_CONTENT_CLASSES,
  DROPDOWN_MENU_VARIANT_CLASSES
} from "./DropdownMenu.styles.js";
import type {
  DropdownMenuAlign,
  DropdownMenuCheckboxItemProps,
  DropdownMenuContentProps,
  DropdownMenuGroupProps,
  DropdownMenuItemConfig,
  DropdownMenuItemProps,
  DropdownMenuLabelProps,
  DropdownMenuPlacement,
  DropdownMenuProps,
  DropdownMenuRadioGroupProps,
  DropdownMenuRadioItemProps,
  DropdownMenuSeparatorProps,
  DropdownMenuSize,
  DropdownMenuSubContentProps,
  DropdownMenuSubProps,
  DropdownMenuSubTriggerProps,
  DropdownMenuTriggerProps,
  DropdownMenuVariant,
  DropdownMenuWidth
} from "./DropdownMenu.types.js";
import { ThemedPortal } from "../../theme/ThemedPortal.js";

const DROPDOWN_MENU_THEME_VARS = [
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
  "--dewix-radius-lg",
  "--dewix-shadow-sm",
  "--dewix-shadow-md",
  "--dewix-shadow-lg",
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
  for (const key of DROPDOWN_MENU_THEME_VARS) {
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

function resolvePlacement(
  placement: DropdownMenuPlacement,
  align?: DropdownMenuAlign
): Placement {
  if (!align) {
    return placement;
  }
  const baseSide = placement.split("-")[0] as "top" | "bottom" | "left" | "right";
  if (align === "center") {
    return baseSide;
  }
  return `${baseSide}-${align}` as Placement;
}

function resolveCssWidth(width?: DropdownMenuWidth): string | undefined {
  if (width === undefined || width === "auto" || width === "trigger") {
    return undefined;
  }
  return typeof width === "number" ? `${width}px` : width;
}

interface MenuInstanceContextValue {
  isOpen: boolean;
  menuId: string;
  size: DropdownMenuSize;
  variant: DropdownMenuVariant;
  width?: DropdownMenuWidth;
  closeOnSelect: boolean;
  preventClose: boolean;
  isNested: boolean;
  activeIndex: number | null;
  setActiveIndex: (index: number | null) => void;
  elementsRef: RefObject<Array<HTMLElement | null>>;
  labelsRef: RefObject<Array<string | null>>;
  context: FloatingContext;
  floatingStyles: CSSProperties;
  portalThemeVars: Record<string, string>;
  portalContainer?: HTMLElement | null;
  className?: string;
  contentClassName?: string;
  style?: CSSProperties;
  setReference: (node: HTMLElement | null) => void;
  setFloating: (node: HTMLElement | null) => void;
  getReferenceProps: (
    userProps?: Record<string, unknown>
  ) => Record<string, unknown>;
  getFloatingProps: (
    userProps?: Record<string, unknown>
  ) => Record<string, unknown>;
  getItemProps: (
    userProps?: HTMLAttributes<HTMLElement>
  ) => Record<string, unknown>;
  closeTree: () => void;
  closeSelf: () => void;
}

const MenuInstanceContext = createContext<MenuInstanceContextValue | null>(null);

function useMenuInstance(componentName: string): MenuInstanceContextValue {
  const ctx = useContext(MenuInstanceContext);
  if (!ctx) {
    throw new Error(
      `${componentName} must be used within a <DropdownMenu> component`
    );
  }
  return ctx;
}

interface RadioGroupContextValue {
  value?: string;
  onValueChange: (nextValue: string) => void;
}

const RadioGroupContext = createContext<RadioGroupContextValue | null>(null);

function DropdownMenuTrigger({ children }: DropdownMenuTriggerProps) {
  const { isOpen, menuId, setReference, getReferenceProps } =
    useMenuInstance("DropdownMenu.Trigger");

  if (!isValidElement(children)) {
    throw new Error(
      "DropdownMenu.Trigger requires a single valid React element child"
    );
  }

  const childProps = children.props as HTMLAttributes<HTMLElement> & {
    ref?: Ref<HTMLElement>;
  };
  const mergedRef = useMergeRefs([setReference, childProps.ref]);

  const referenceProps = getReferenceProps({
    ...childProps,
    ref: mergedRef,
    "aria-haspopup": childProps["aria-haspopup"] ?? "menu",
    "aria-expanded": isOpen,
    "aria-controls": isOpen ? menuId : childProps["aria-controls"]
  } as Record<string, unknown>);

  return cloneElement(children, referenceProps);
}

const DropdownMenuContent = forwardRef<HTMLDivElement, DropdownMenuContentProps>(
  function DropdownMenuContent({ children, className, style, ...rest }, ref) {
    const {
      isOpen,
      menuId,
      size,
      variant,
      width,
      isNested,
      elementsRef,
      labelsRef,
      context,
      floatingStyles,
      portalThemeVars,
      portalContainer,
      className: rootClassName,
      contentClassName,
      style: rootStyle,
      setFloating,
      getFloatingProps
    } = useMenuInstance("DropdownMenu.Content");

    const mergedRef = useMergeRefs([setFloating, ref]);

    if (!isOpen) {
      return null;
    }

    const customWidth = resolveCssWidth(width);

    return (
      <ThemedPortal root={portalContainer}>
        <FloatingFocusManager
          context={context}
          modal={false}
          initialFocus={isNested ? -1 : 0}
          returnFocus={!isNested}
        >
          <div
            ref={mergedRef}
            id={menuId}
            data-state="open"
            data-placement={context.placement}
            data-size={size}
            data-variant={variant}
            style={{
              ...portalThemeVars,
              ...floatingStyles,
              ...(customWidth ? { width: customWidth } : {}),
              ...rootStyle,
              ...style
            }}
            {...getFloatingProps(rest as Record<string, unknown>)}
            className={cn(
              DROPDOWN_MENU_CONTENT_BASE_CLASSES,
              DROPDOWN_MENU_VARIANT_CLASSES[variant],
              DROPDOWN_MENU_SIZE_CONTENT_CLASSES[size],
              rootClassName,
              contentClassName,
              className
            )}
          >
            <FloatingList elementsRef={elementsRef} labelsRef={labelsRef}>
              {children}
            </FloatingList>
          </div>
        </FloatingFocusManager>
      </ThemedPortal>
    );
  }
);
DropdownMenuContent.displayName = "DropdownMenu.Content";

const DropdownMenuItem = forwardRef<HTMLDivElement, DropdownMenuItemProps>(
  function DropdownMenuItem(
    {
      children,
      startIcon,
      endIcon,
      shortcut,
      description,
      variant = "default",
      disabled = false,
      closeOnSelect: itemCloseOnSelect,
      onSelect,
      className,
      onClick,
      onKeyDown,
      ...rest
    },
    ref
  ) {
    const {
      size,
      activeIndex,
      closeOnSelect: rootCloseOnSelect,
      getItemProps,
      closeTree
    } = useMenuInstance("DropdownMenu.Item");

    const labelText =
      typeof children === "string" || typeof children === "number"
        ? String(children)
        : undefined;

    const item = useListItem({ label: disabled ? null : labelText });
    const mergedRef = useMergeRefs([item.ref, ref]);
    const isActive = activeIndex === item.index && item.index !== -1;

    const triggerSelect = (event: Event | SyntheticEvent) => {
      if (disabled) {
        return;
      }
      onSelect?.(event);
      const shouldClose = itemCloseOnSelect ?? rootCloseOnSelect;
      if (shouldClose && !event.defaultPrevented) {
        closeTree();
      }
    };

    return (
      <div
        ref={mergedRef}
        role="menuitem"
        tabIndex={isActive ? 0 : -1}
        aria-disabled={disabled || undefined}
        data-highlighted={isActive ? "true" : undefined}
        data-variant={variant}
        data-disabled={disabled ? "true" : undefined}
        {...getItemProps({
          ...rest,
          onClick: (event: ReactMouseEvent<HTMLDivElement>) => {
            onClick?.(event);
            if (!disabled) {
              triggerSelect(event);
            }
          },
          onKeyDown: (event: ReactKeyboardEvent<HTMLDivElement>) => {
            onKeyDown?.(event);
            if (disabled) {
              return;
            }
            if (event.key === "Enter" || event.key === " ") {
              triggerSelect(event);
              event.preventDefault();
            }
          }
        })}
        className={cn(
          DROPDOWN_MENU_ITEM_BASE_CLASSES,
          DROPDOWN_MENU_ITEM_SIZE_CLASSES[size],
          DROPDOWN_MENU_ITEM_VARIANT_CLASSES[variant],
          disabled && DROPDOWN_MENU_ITEM_DISABLED_CLASSES,
          className
        )}
      >
        {startIcon && (
          <span className="inline-flex shrink-0 items-center" aria-hidden="true">
            {startIcon}
          </span>
        )}
        <span className="flex flex-1 flex-col min-w-0">
          <span className="truncate">{children}</span>
          {description && (
            <span className={DROPDOWN_MENU_DESCRIPTION_CLASSES}>
              {description}
            </span>
          )}
        </span>
        {shortcut && (
          <span className={DROPDOWN_MENU_SHORTCUT_CLASSES}>{shortcut}</span>
        )}
        {endIcon && (
          <span className="inline-flex shrink-0 items-center" aria-hidden="true">
            {endIcon}
          </span>
        )}
      </div>
    );
  }
);
DropdownMenuItem.displayName = "DropdownMenu.Item";

const DropdownMenuCheckboxItem = forwardRef<
  HTMLDivElement,
  DropdownMenuCheckboxItemProps
>(function DropdownMenuCheckboxItem(
  {
    children,
    checked: controlledChecked,
    defaultChecked = false,
    onCheckedChange,
    startIcon,
    shortcut,
    description,
    disabled = false,
    closeOnSelect = false,
    className,
    onClick,
    onKeyDown,
    ...rest
  },
  ref
) {
  const { size, activeIndex, getItemProps, closeTree } = useMenuInstance(
    "DropdownMenu.CheckboxItem"
  );
  const [uncontrolledChecked, setUncontrolledChecked] =
    useState(defaultChecked);
  const isControlled = controlledChecked !== undefined;
  const isChecked = isControlled ? controlledChecked : uncontrolledChecked;

  const labelText =
    typeof children === "string" || typeof children === "number"
      ? String(children)
      : undefined;

  const item = useListItem({ label: disabled ? null : labelText });
  const mergedRef = useMergeRefs([item.ref, ref]);
  const isActive = activeIndex === item.index && item.index !== -1;

  const toggle = (event: SyntheticEvent) => {
    if (disabled) {
      return;
    }
    const next = !isChecked;
    if (!isControlled) {
      setUncontrolledChecked(next);
    }
    onCheckedChange?.(next);
    if (closeOnSelect && !event.defaultPrevented) {
      closeTree();
    }
  };

  return (
    <div
      ref={mergedRef}
      role="menuitemcheckbox"
      aria-checked={isChecked}
      tabIndex={isActive ? 0 : -1}
      aria-disabled={disabled || undefined}
      data-highlighted={isActive ? "true" : undefined}
      data-checked={isChecked ? "true" : "false"}
      data-disabled={disabled ? "true" : undefined}
      {...getItemProps({
        ...rest,
        onClick: (event: ReactMouseEvent<HTMLDivElement>) => {
          onClick?.(event);
          toggle(event);
        },
        onKeyDown: (event: ReactKeyboardEvent<HTMLDivElement>) => {
          onKeyDown?.(event);
          if (!disabled && (event.key === "Enter" || event.key === " ")) {
            toggle(event);
            event.preventDefault();
          }
        }
      })}
      className={cn(
        DROPDOWN_MENU_ITEM_BASE_CLASSES,
        DROPDOWN_MENU_ITEM_SIZE_CLASSES[size],
        DROPDOWN_MENU_ITEM_VARIANT_CLASSES.default,
        disabled && DROPDOWN_MENU_ITEM_DISABLED_CLASSES,
        className
      )}
    >
      <span className={DROPDOWN_MENU_INDICATOR_CLASSES} aria-hidden="true">
        {isChecked && (
          <svg viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
            <path
              d="M3.5 8.5L6.5 11.5L12.5 4.5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </span>
      {startIcon && (
        <span className="inline-flex shrink-0 items-center" aria-hidden="true">
          {startIcon}
        </span>
      )}
      <span className="flex flex-1 flex-col min-w-0">
        <span className="truncate">{children}</span>
        {description && (
          <span className={DROPDOWN_MENU_DESCRIPTION_CLASSES}>
            {description}
          </span>
        )}
      </span>
      {shortcut && (
        <span className={DROPDOWN_MENU_SHORTCUT_CLASSES}>{shortcut}</span>
      )}
    </div>
  );
});
DropdownMenuCheckboxItem.displayName = "DropdownMenu.CheckboxItem";

const DropdownMenuRadioGroup = forwardRef<
  HTMLDivElement,
  DropdownMenuRadioGroupProps
>(function DropdownMenuRadioGroup(
  {
    children,
    value: controlledValue,
    defaultValue,
    onValueChange,
    className,
    ...rest
  },
  ref
) {
  useMenuInstance("DropdownMenu.RadioGroup");
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue);
  const isControlled = controlledValue !== undefined;
  const currentValue = isControlled ? controlledValue : uncontrolledValue;

  const handleValueChange = useCallback(
    (nextValue: string) => {
      if (!isControlled) {
        setUncontrolledValue(nextValue);
      }
      onValueChange?.(nextValue);
    },
    [isControlled, onValueChange]
  );

  const ctxValue = useMemo(
    () => ({ value: currentValue, onValueChange: handleValueChange }),
    [currentValue, handleValueChange]
  );

  return (
    <RadioGroupContext.Provider value={ctxValue}>
      <div ref={ref} role="group" className={className} {...rest}>
        {children}
      </div>
    </RadioGroupContext.Provider>
  );
});
DropdownMenuRadioGroup.displayName = "DropdownMenu.RadioGroup";

const DropdownMenuRadioItem = forwardRef<
  HTMLDivElement,
  DropdownMenuRadioItemProps
>(function DropdownMenuRadioItem(
  {
    children,
    value,
    shortcut,
    description,
    disabled = false,
    closeOnSelect = false,
    className,
    onClick,
    onKeyDown,
    ...rest
  },
  ref
) {
  const { size, activeIndex, getItemProps, closeTree } = useMenuInstance(
    "DropdownMenu.RadioItem"
  );
  const radioGroup = useContext(RadioGroupContext);
  if (!radioGroup) {
    throw new Error(
      "DropdownMenu radio items must be used within a RadioGroupContext"
    );
  }

  const isChecked = radioGroup.value === value;
  const labelText =
    typeof children === "string" || typeof children === "number"
      ? String(children)
      : undefined;

  const item = useListItem({ label: disabled ? null : labelText });
  const mergedRef = useMergeRefs([item.ref, ref]);
  const isActive = activeIndex === item.index && item.index !== -1;

  const selectRadio = (event: SyntheticEvent) => {
    if (disabled) {
      return;
    }
    radioGroup.onValueChange(value);
    if (closeOnSelect && !event.defaultPrevented) {
      closeTree();
    }
  };

  return (
    <div
      ref={mergedRef}
      role="menuitemradio"
      aria-checked={isChecked}
      tabIndex={isActive ? 0 : -1}
      aria-disabled={disabled || undefined}
      data-highlighted={isActive ? "true" : undefined}
      data-checked={isChecked ? "true" : "false"}
      data-disabled={disabled ? "true" : undefined}
      {...getItemProps({
        ...rest,
        onClick: (event: ReactMouseEvent<HTMLDivElement>) => {
          onClick?.(event);
          selectRadio(event);
        },
        onKeyDown: (event: ReactKeyboardEvent<HTMLDivElement>) => {
          onKeyDown?.(event);
          if (!disabled && (event.key === "Enter" || event.key === " ")) {
            selectRadio(event);
            event.preventDefault();
          }
        }
      })}
      className={cn(
        DROPDOWN_MENU_ITEM_BASE_CLASSES,
        DROPDOWN_MENU_ITEM_SIZE_CLASSES[size],
        DROPDOWN_MENU_ITEM_VARIANT_CLASSES.default,
        disabled && DROPDOWN_MENU_ITEM_DISABLED_CLASSES,
        className
      )}
    >
      <span className={DROPDOWN_MENU_INDICATOR_CLASSES} aria-hidden="true">
        {isChecked && <span className="h-2 w-2 rounded-full bg-current" />}
      </span>
      <span className="flex flex-1 flex-col min-w-0">
        <span className="truncate">{children}</span>
        {description && (
          <span className={DROPDOWN_MENU_DESCRIPTION_CLASSES}>
            {description}
          </span>
        )}
      </span>
      {shortcut && (
        <span className={DROPDOWN_MENU_SHORTCUT_CLASSES}>{shortcut}</span>
      )}
    </div>
  );
});
DropdownMenuRadioItem.displayName = "DropdownMenu.RadioItem";

const DropdownMenuGroup = forwardRef<HTMLDivElement, DropdownMenuGroupProps>(
  function DropdownMenuGroup({ children, className, ...rest }, ref) {
    useMenuInstance("DropdownMenu.Group");
    return (
      <div ref={ref} role="group" className={className} {...rest}>
        {children}
      </div>
    );
  }
);
DropdownMenuGroup.displayName = "DropdownMenu.Group";

const DropdownMenuLabel = forwardRef<HTMLDivElement, DropdownMenuLabelProps>(
  function DropdownMenuLabel({ children, className, ...rest }, ref) {
    useMenuInstance("DropdownMenu.Label");
    return (
      <div
        ref={ref}
        className={cn(DROPDOWN_MENU_LABEL_CLASSES, className)}
        {...rest}
      >
        {children}
      </div>
    );
  }
);
DropdownMenuLabel.displayName = "DropdownMenu.Label";

const DropdownMenuSeparator = forwardRef<
  HTMLDivElement,
  DropdownMenuSeparatorProps
>(function DropdownMenuSeparator({ className, ...rest }, ref) {
  useMenuInstance("DropdownMenu.Separator");
  return (
    <div
      ref={ref}
      role="separator"
      aria-orientation="horizontal"
      className={cn(DROPDOWN_MENU_SEPARATOR_CLASSES, className)}
      {...rest}
    />
  );
});
DropdownMenuSeparator.displayName = "DropdownMenu.Separator";

function DropdownMenuSub({
  children,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  openDelay = 120,
  closeDelay = 150
}: DropdownMenuSubProps) {
  const parentMenu = useMenuInstance("DropdownMenu.Sub");
  const tree = useFloatingTree();
  const nodeId = useFloatingNodeId();
  const menuId = useId();

  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const isControlled = controlledOpen !== undefined;
  const isOpen = isControlled ? controlledOpen : uncontrolledOpen;
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const elementsRef = useRef<Array<HTMLElement | null>>([]);
  const labelsRef = useRef<Array<string | null>>([]);

  const handleOpenChange = useCallback(
    (nextOpen: boolean) => {
      if (!nextOpen && parentMenu.preventClose) {
        return;
      }
      if (!isControlled) {
        setUncontrolledOpen(nextOpen);
      }
      if (nextOpen !== isOpen) {
        onOpenChange?.(nextOpen);
      }
    },
    [isControlled, isOpen, onOpenChange, parentMenu.preventClose]
  );

  const { refs, floatingStyles, context } = useFloating({
    nodeId,
    open: isOpen,
    onOpenChange: handleOpenChange,
    placement: "right-start",
    middleware: [
      offsetMiddleware({ mainAxis: 4, alignmentAxis: -4 }),
      flip({ padding: 8 }),
      shift({ padding: 8 })
    ],
    whileElementsMounted: autoUpdate
  });

  const hover = useHover(context, {
    delay: { open: openDelay, close: closeDelay },
    handleClose: safePolygon({ blockPointerEvents: true })
  });
  const click = useClick(context, {
    event: "mousedown",
    toggle: false,
    ignoreMouse: true
  });
  const role = useRole(context, { role: "menu" });
  const dismiss = useDismiss(context, {
    enabled: !parentMenu.preventClose,
    bubbles: true
  });
  const listNavigation = useListNavigation(context, {
    listRef: elementsRef,
    activeIndex,
    nested: true,
    onNavigate: setActiveIndex
  });
  const typeahead = useTypeahead(context, {
    listRef: labelsRef,
    activeIndex,
    onMatch: isOpen ? setActiveIndex : undefined
  });

  const { getReferenceProps, getFloatingProps, getItemProps } = useInteractions(
    [hover, click, role, dismiss, listNavigation, typeahead]
  );

  useEffect(() => {
    if (!tree) return;
    const handleTreeClick = () => handleOpenChange(false);
    const onSubOpen = (event: { nodeId: string; parentId: string }) => {
      if (event.nodeId !== nodeId && event.parentId === parentMenu.context.nodeId) {
        handleOpenChange(false);
      }
    };
    tree.events.on("click", handleTreeClick);
    tree.events.on("menuopen", onSubOpen);
    return () => {
      tree.events.off("click", handleTreeClick);
      tree.events.off("menuopen", onSubOpen);
    };
  }, [tree, nodeId, parentMenu.context.nodeId, handleOpenChange]);

  useEffect(() => {
    if (isOpen && tree) {
      tree.events.emit("menuopen", {
        nodeId,
        parentId: parentMenu.context.nodeId
      });
    }
  }, [isOpen, tree, nodeId, parentMenu.context.nodeId]);

  const closeTree = useCallback(() => {
    if (parentMenu.preventClose) return;
    tree?.events.emit("click");
    parentMenu.closeTree();
  }, [parentMenu, tree]);

  const closeSelf = useCallback(() => {
    handleOpenChange(false);
  }, [handleOpenChange]);

  const ctxValue: MenuInstanceContextValue = {
    isOpen,
    menuId,
    size: parentMenu.size,
    variant: parentMenu.variant,
    width: undefined,
    closeOnSelect: parentMenu.closeOnSelect,
    preventClose: parentMenu.preventClose,
    isNested: true,
    activeIndex,
    setActiveIndex,
    elementsRef,
    labelsRef,
    context,
    floatingStyles,
    portalThemeVars: parentMenu.portalThemeVars,
    portalContainer: parentMenu.portalContainer,
    setReference: refs.setReference,
    setFloating: refs.setFloating,
    getReferenceProps,
    getFloatingProps,
    getItemProps,
    closeTree,
    closeSelf
  };

  return (
    <FloatingNode id={nodeId}>
      <MenuInstanceContext.Provider value={ctxValue}>
        {children}
      </MenuInstanceContext.Provider>
    </FloatingNode>
  );
}

const DropdownMenuSubTrigger = forwardRef<
  HTMLDivElement,
  DropdownMenuSubTriggerProps
>(function DropdownMenuSubTrigger(
  { children, startIcon, endIcon, disabled = false, className, ...rest },
  ref
) {
  const subMenu = useMenuInstance("DropdownMenu.SubTrigger");
  // Access parent list registration via useListItem (which binds to the parent FloatingList)
  const labelText =
    typeof children === "string" || typeof children === "number"
      ? String(children)
      : undefined;
  const item = useListItem({ label: disabled ? null : labelText });
  const mergedRef = useMergeRefs([subMenu.setReference, item.ref, ref]);

  return (
    <div
      ref={mergedRef}
      role="menuitem"
      aria-haspopup="menu"
      aria-expanded={subMenu.isOpen}
      aria-controls={subMenu.isOpen ? subMenu.menuId : undefined}
      aria-disabled={disabled || undefined}
      tabIndex={subMenu.isOpen ? 0 : -1}
      data-open={subMenu.isOpen ? "true" : "false"}
      data-highlighted={subMenu.isOpen ? "true" : undefined}
      data-disabled={disabled ? "true" : undefined}
      {...subMenu.getReferenceProps(
        disabled
          ? { ...rest, onClick: (e: ReactMouseEvent) => e.preventDefault() }
          : (rest as Record<string, unknown>)
      )}
      className={cn(
        DROPDOWN_MENU_ITEM_BASE_CLASSES,
        DROPDOWN_MENU_ITEM_SIZE_CLASSES[subMenu.size],
        DROPDOWN_MENU_ITEM_VARIANT_CLASSES.default,
        disabled && DROPDOWN_MENU_ITEM_DISABLED_CLASSES,
        className
      )}
    >
      {startIcon && (
        <span className="inline-flex shrink-0 items-center" aria-hidden="true">
          {startIcon}
        </span>
      )}
      <span className="flex-1 truncate">{children}</span>
      <span className="ml-auto pl-2 inline-flex items-center text-text-muted" aria-hidden="true">
        {endIcon ?? (
          <svg viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
            <path
              d="M6 4l4 4-4 4"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </span>
    </div>
  );
});
DropdownMenuSubTrigger.displayName = "DropdownMenu.SubTrigger";

const DropdownMenuSubContent = forwardRef<
  HTMLDivElement,
  DropdownMenuSubContentProps
>(function DropdownMenuSubContent(
  { children, className, style, ...rest },
  ref
) {
  const {
    isOpen,
    menuId,
    size,
    variant,
    elementsRef,
    labelsRef,
    context,
    floatingStyles,
    portalThemeVars,
    portalContainer,
    setFloating,
    getFloatingProps
  } = useMenuInstance("DropdownMenu.SubContent");

  const mergedRef = useMergeRefs([setFloating, ref]);

  if (!isOpen) {
    return null;
  }

  return (
    <ThemedPortal root={portalContainer}>
      <FloatingFocusManager
        context={context}
        modal={false}
        initialFocus={-1}
        returnFocus={false}
      >
        <div
          ref={mergedRef}
          id={menuId}
          data-state="open"
          data-placement={context.placement}
          data-size={size}
          data-variant={variant}
          style={{
            ...portalThemeVars,
            ...floatingStyles,
            ...style
          }}
          {...getFloatingProps(rest as Record<string, unknown>)}
          className={cn(
            DROPDOWN_MENU_CONTENT_BASE_CLASSES,
            DROPDOWN_MENU_VARIANT_CLASSES[variant],
            DROPDOWN_MENU_SIZE_CONTENT_CLASSES[size],
            className
          )}
        >
          <FloatingList elementsRef={elementsRef} labelsRef={labelsRef}>
            {children}
          </FloatingList>
        </div>
      </FloatingFocusManager>
    </ThemedPortal>
  );
});
DropdownMenuSubContent.displayName = "DropdownMenu.SubContent";

function renderSimpleItems(items: DropdownMenuItemConfig[]): ReactNode {
  return items.map((entry, idx) => {
    if (entry.type === "separator") {
      return <DropdownMenuSeparator key={idx} className={entry.className} />;
    }
    if (entry.type === "label") {
      return (
        <DropdownMenuLabel key={idx} className={entry.className}>
          {entry.label}
        </DropdownMenuLabel>
      );
    }
    if (entry.type === "group") {
      return (
        <DropdownMenuGroup key={idx} className={entry.className}>
          {entry.label && <DropdownMenuLabel>{entry.label}</DropdownMenuLabel>}
          {renderSimpleItems(entry.items)}
        </DropdownMenuGroup>
      );
    }
    if (entry.type === "checkbox") {
      return (
        <DropdownMenuCheckboxItem
          key={idx}
          checked={entry.checked}
          defaultChecked={entry.defaultChecked}
          onCheckedChange={entry.onCheckedChange}
          startIcon={entry.startIcon}
          shortcut={entry.shortcut}
          description={entry.description}
          disabled={entry.disabled}
          closeOnSelect={entry.closeOnSelect}
          className={entry.className}
        >
          {entry.label}
        </DropdownMenuCheckboxItem>
      );
    }
    if (entry.type === "radio-group") {
      return (
        <DropdownMenuRadioGroup
          key={idx}
          value={entry.value}
          defaultValue={entry.defaultValue}
          onValueChange={entry.onValueChange}
          className={entry.className}
        >
          {entry.items.map((opt) => (
            <DropdownMenuRadioItem
              key={opt.value}
              value={opt.value}
              description={opt.description}
              shortcut={opt.shortcut}
              disabled={opt.disabled}
              closeOnSelect={opt.closeOnSelect}
              className={opt.className}
            >
              {opt.label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      );
    }
    if (entry.type === "sub") {
      return (
        <DropdownMenuSub
          key={idx}
          openDelay={entry.openDelay}
          closeDelay={entry.closeDelay}
        >
          <DropdownMenuSubTrigger
            startIcon={entry.startIcon}
            endIcon={entry.endIcon}
            disabled={entry.disabled}
            className={entry.className}
          >
            {entry.label}
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            {renderSimpleItems(entry.items)}
          </DropdownMenuSubContent>
        </DropdownMenuSub>
      );
    }
    return (
      <DropdownMenuItem
        key={idx}
        startIcon={entry.startIcon}
        endIcon={entry.endIcon}
        shortcut={entry.shortcut}
        description={entry.description}
        variant={entry.variant}
        disabled={entry.disabled}
        closeOnSelect={entry.closeOnSelect}
        onSelect={entry.onSelect}
        className={entry.className}
      >
        {entry.render ? entry.render() : entry.label}
      </DropdownMenuItem>
    );
  });
}

function DropdownMenuNode({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  trigger,
  items,
  children,
  placement = "bottom-start",
  align,
  offset = 6,
  width,
  triggerMode = "click",
  openDelay = 150,
  closeDelay = 150,
  closeOnSelect = true,
  preventClose = false,
  disabled = false,
  size = "md",
  variant = "default",
  className,
  contentClassName,
  style,
  id,
  portalContainer,
  ...rest
}: DropdownMenuProps) {
  const tree = useFloatingTree();
  const nodeId = useFloatingNodeId();
  const generatedId = useId();
  const menuId = id ?? generatedId;

  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const isControlled = controlledOpen !== undefined;
  const isOpen = disabled ? false : isControlled ? controlledOpen : uncontrolledOpen;
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const anchorRef = useRef<HTMLSpanElement | null>(null);
  const elementsRef = useRef<Array<HTMLElement | null>>([]);
  const labelsRef = useRef<Array<string | null>>([]);

  const handleOpenChange = useCallback(
    (nextOpen: boolean) => {
      if (disabled && nextOpen) {
        return;
      }
      if (!nextOpen && preventClose) {
        return;
      }
      if (!isControlled) {
        setUncontrolledOpen(nextOpen);
      }
      if (nextOpen !== isOpen) {
        onOpenChange?.(nextOpen);
      }
    },
    [disabled, isControlled, isOpen, onOpenChange, preventClose]
  );

  const resolvedPlacement = resolvePlacement(placement, align);

  const middleware = useMemo(
    () => [
      offsetMiddleware(offset),
      flip({ padding: 8 }),
      shift({ padding: 8 }),
      floatingSize({
        padding: 8,
        apply({ rects, availableHeight, elements }) {
          if (width === "trigger") {
            elements.floating.style.width = `${rects.reference.width}px`;
          }
          elements.floating.style.maxHeight = `${Math.max(120, availableHeight)}px`;
        }
      })
    ],
    [offset, width]
  );

  const { refs, floatingStyles, context } = useFloating({
    nodeId,
    open: isOpen,
    onOpenChange: handleOpenChange,
    placement: resolvedPlacement,
    middleware,
    whileElementsMounted: autoUpdate
  });

  const hover = useHover(context, {
    enabled: !disabled && triggerMode === "hover",
    delay: { open: openDelay, close: closeDelay },
    handleClose: safePolygon({ blockPointerEvents: true })
  });
  const click = useClick(context, {
    enabled: !disabled && triggerMode === "click"
  });
  const role = useRole(context, { role: "menu" });
  const dismiss = useDismiss(context, {
    enabled: !preventClose,
    bubbles: true
  });
  const listNavigation = useListNavigation(context, {
    listRef: elementsRef,
    activeIndex,
    nested: false,
    onNavigate: setActiveIndex
  });
  const typeahead = useTypeahead(context, {
    listRef: labelsRef,
    activeIndex,
    onMatch: isOpen ? setActiveIndex : undefined
  });

  const { getReferenceProps, getFloatingProps, getItemProps } = useInteractions(
    [hover, click, role, dismiss, listNavigation, typeahead]
  );

  useEffect(() => {
    if (!tree) return;
    const handleTreeClick = () => handleOpenChange(false);
    tree.events.on("click", handleTreeClick);
    return () => {
      tree.events.off("click", handleTreeClick);
    };
  }, [tree, handleOpenChange]);

  const [portalThemeVars, setPortalThemeVars] = useState<
    Record<string, string>
  >({});

  useEffect(() => {
    if (isOpen) {
      setPortalThemeVars(readScopedThemeVars(anchorRef.current));
    }
  }, [isOpen]);

  const closeTree = useCallback(() => {
    if (preventClose) return;
    tree?.events.emit("click");
    handleOpenChange(false);
  }, [handleOpenChange, preventClose, tree]);

  const closeSelf = useCallback(() => {
    handleOpenChange(false);
  }, [handleOpenChange]);

  const { styleProps } = extractStyleProps(rest as Record<string, unknown>);
  const rootStyle = resolveStyleProps(styleProps, style);

  const ctxValue: MenuInstanceContextValue = {
    isOpen,
    menuId,
    size,
    variant,
    width,
    closeOnSelect,
    preventClose,
    isNested: false,
    activeIndex,
    setActiveIndex,
    elementsRef,
    labelsRef,
    context,
    floatingStyles,
    portalThemeVars,
    portalContainer,
    className,
    contentClassName,
    style: rootStyle,
    setReference: refs.setReference,
    setFloating: refs.setFloating,
    getReferenceProps,
    getFloatingProps,
    getItemProps,
    closeTree,
    closeSelf
  };

  const isSimpleApi = items !== undefined;

  return (
    <FloatingNode id={nodeId}>
      <MenuInstanceContext.Provider value={ctxValue}>
        <span ref={anchorRef} className="hidden" aria-hidden="true" />
        {isSimpleApi ? (
          <>
            {trigger && (
              <DropdownMenuTrigger>
                {isValidElement(trigger) ? trigger : <Button>{trigger}</Button>}
              </DropdownMenuTrigger>
            )}
            <DropdownMenuContent>{renderSimpleItems(items)}</DropdownMenuContent>
          </>
        ) : (
          children
        )}
      </MenuInstanceContext.Provider>
    </FloatingNode>
  );
}

function DropdownMenuRoot(props: DropdownMenuProps) {
  const parentId = useFloatingParentNodeId();
  if (parentId === null) {
    return (
      <FloatingTree>
        <DropdownMenuNode {...props} />
      </FloatingTree>
    );
  }
  return <DropdownMenuNode {...props} />;
}

export const DropdownMenu = DropdownMenuRoot;
