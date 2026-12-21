import { useMergeRefs } from "@floating-ui/react";
import {
  cloneElement,
  forwardRef,
  isValidElement,
  useCallback,
  useEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type MouseEvent as ReactMouseEvent,
  type ReactElement,
  type Ref,
  type TouchEvent as ReactTouchEvent
} from "react";
import {
  extractStyleProps,
  resolveStyleProps
} from "../../styles/styling.utils.js";
import { cn } from "../../utils/cn.js";
import { DropdownMenu } from "../dropdown-menu/DropdownMenu.js";
import type { DropdownMenuItemConfig } from "../dropdown-menu/DropdownMenu.types.js";
import { CONTEXT_MENU_VARIANT_OVERRIDE_CLASSES } from "./ContextMenu.styles.js";
import type {
  ContextMenuActionItemConfig,
  ContextMenuItemConfig,
  ContextMenuPosition,
  ContextMenuProps,
  ContextMenuRadioGroupConfig,
  ContextMenuSubmenuConfig
} from "./ContextMenu.types.js";

function isSubmenuConfig(
  item: ContextMenuItemConfig
): item is ContextMenuSubmenuConfig {
  return (
    item.type === "sub" ||
    ("children" in item && Array.isArray(item.children)) ||
    ("items" in item && item.type !== "group" && item.type !== "radio-group")
  );
}

function convertToDropdownItems(
  items: ContextMenuItemConfig[],
  onGlobalSelect?: (item: ContextMenuActionItemConfig) => void,
  onGlobalValueChange?: (
    value: string,
    group: ContextMenuRadioGroupConfig
  ) => void
): DropdownMenuItemConfig[] {
  return items.map((item): DropdownMenuItemConfig => {
    if (item.type === "separator") {
      return { type: "separator", className: item.className };
    }

    if (item.type === "label") {
      return { type: "label", label: item.label, className: item.className };
    }

    if (item.type === "group") {
      return {
        type: "group",
        label: item.label,
        className: item.className,
        items: convertToDropdownItems(
          item.items,
          onGlobalSelect,
          onGlobalValueChange
        )
      };
    }

    if (item.type === "checkbox") {
      return {
        type: "checkbox",
        label: item.label,
        description: item.description,
        startIcon: item.startIcon ?? item.icon,
        shortcut: item.shortcut,
        checked: item.checked,
        defaultChecked: item.defaultChecked,
        onCheckedChange: item.onCheckedChange,
        disabled: item.disabled,
        closeOnSelect: item.closeOnSelect,
        className: item.className
      };
    }

    if (item.type === "radio-group") {
      return {
        type: "radio-group",
        value: item.value,
        defaultValue: item.defaultValue,
        onValueChange: (val) => {
          item.onValueChange?.(val);
          onGlobalValueChange?.(val, item);
        },
        items: item.items,
        className: item.className
      };
    }

    if (isSubmenuConfig(item)) {
      const subItems = item.children ?? item.items ?? [];
      return {
        type: "sub",
        label: item.label,
        startIcon: item.startIcon ?? item.icon,
        endIcon: item.endIcon,
        disabled: item.disabled,
        openDelay: item.openDelay,
        closeDelay: item.closeDelay,
        className: item.className,
        items: convertToDropdownItems(
          subItems,
          onGlobalSelect,
          onGlobalValueChange
        )
      };
    }

    const actionItem = item as ContextMenuActionItemConfig;
    const isDestructive =
      Boolean(actionItem.destructive) ||
      actionItem.variant === "danger" ||
      actionItem.variant === "destructive";

    return {
      type: "item",
      label: actionItem.label,
      description: actionItem.description,
      startIcon: actionItem.startIcon ?? actionItem.icon,
      endIcon: actionItem.endIcon,
      shortcut: actionItem.shortcut,
      variant: isDestructive ? "danger" : "default",
      disabled: actionItem.disabled,
      closeOnSelect: actionItem.closeOnSelect,
      render: actionItem.render,
      className: actionItem.className,
      onSelect: (event) => {
        actionItem.onSelect?.(event);
        onGlobalSelect?.(actionItem);
      }
    };
  });
}

/**
 * Strictly data-driven `ContextMenu` component supporting right-click, left-click,
 * both, touch long-press with scroll cancellation, programmatic positioning,
 * nested submenus, checkbox/radio items, and shared DEWIX styling props.
 */
export const ContextMenu = forwardRef<HTMLElement, ContextMenuProps>(
  function ContextMenu(
    {
      children,
      items,
      open: controlledOpen,
      defaultOpen = false,
      position: controlledPosition,
      onOpenChange,
      onSelect,
      onValueChange,
      trigger = "context",
      longPressDelay = 500,
      disableLongPress = false,
      closeOnSelect = true,
      disabled = false,
      variant = "default",
      size = "md",
      menuWidth = "auto",
      className,
      style,
      ariaLabel,
      ...rest
    },
    forwardedRef
  ) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(
    disabled ? false : defaultOpen
  );
  const isControlledOpen = controlledOpen !== undefined;
  const isOpen = disabled
    ? false
    : isControlledOpen
      ? controlledOpen
      : uncontrolledOpen;

  const [uncontrolledPos, setUncontrolledPos] = useState<ContextMenuPosition>(
    controlledPosition ?? { x: 0, y: 0 }
  );
  const activePos = controlledPosition ?? uncontrolledPos;

  const longPressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const touchStartRef = useRef<ContextMenuPosition | null>(null);

  const clearLongPress = useCallback(() => {
    if (longPressTimerRef.current !== null) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
    touchStartRef.current = null;
  }, []);

  useEffect(() => {
    return () => {
      clearLongPress();
    };
  }, [clearLongPress]);

  const setOpenState = useCallback(
    (nextOpen: boolean, nextPos?: ContextMenuPosition) => {
      if (disabled && nextOpen) return;
      if (nextPos && controlledPosition === undefined) {
        setUncontrolledPos(nextPos);
      }
      if (!isControlledOpen) {
        setUncontrolledOpen(nextOpen);
      }
      onOpenChange?.(nextOpen, nextPos ?? activePos);
    },
    [disabled, controlledPosition, isControlledOpen, onOpenChange, activePos]
  );

  const openAt = useCallback(
    (x: number, y: number) => {
      setOpenState(true, { x, y });
    },
    [setOpenState]
  );

  // Cancel long-press if user scrolls while touching
  useEffect(() => {
    const handleScroll = () => {
      if (longPressTimerRef.current !== null) {
        clearLongPress();
      }
    };
    window.addEventListener("scroll", handleScroll, {
      capture: true,
      passive: true
    });
    return () => {
      window.removeEventListener("scroll", handleScroll, { capture: true });
    };
  }, [clearLongPress]);

  const handleTargetContextMenu = (e: ReactMouseEvent<HTMLElement>) => {
    if (disabled) return;
    if (trigger === "context" || trigger === "both") {
      e.preventDefault();
      openAt(e.clientX, e.clientY);
    }
  };

  const handleTargetClick = (e: ReactMouseEvent<HTMLElement>) => {
    if (disabled) return;
    if (trigger === "click" || trigger === "both") {
      openAt(e.clientX, e.clientY);
    }
  };

  const handleTargetTouchStart = (e: ReactTouchEvent<HTMLElement>) => {
    if (disabled || disableLongPress || e.touches.length !== 1) return;
    const touch = e.touches[0]!;
    const coords = { x: touch.clientX, y: touch.clientY };
    touchStartRef.current = coords;
    clearLongPress();
    touchStartRef.current = coords;
    longPressTimerRef.current = setTimeout(() => {
      longPressTimerRef.current = null;
      openAt(coords.x, coords.y);
    }, longPressDelay);
  };

  const handleTargetTouchMove = (e: ReactTouchEvent<HTMLElement>) => {
    if (!touchStartRef.current || e.touches.length !== 1) return;
    const touch = e.touches[0]!;
    const dist = Math.hypot(
      touch.clientX - touchStartRef.current.x,
      touch.clientY - touchStartRef.current.y
    );
    if (dist > 10) {
      clearLongPress();
    }
  };

  const handleTargetTouchEnd = () => {
    clearLongPress();
  };

  const { styleProps } = extractStyleProps(rest as Record<string, unknown>);
  const resolvedPanelStyle = resolveStyleProps(styleProps, style);

  const dropdownItems = convertToDropdownItems(items, onSelect, onValueChange);

  const dropdownVariant = variant === "bordered" ? "bordered" : "default";

  const childRef = isValidElement(children)
    ? (children.props as { ref?: Ref<HTMLElement> }).ref
    : undefined;
  const mergedTargetRef = useMergeRefs([childRef, forwardedRef]);

  let targetElement: ReactElement;
  if (isValidElement(children)) {
    const childProps = children.props as HTMLAttributes<HTMLElement>;
    targetElement = cloneElement(children, {
      ref: mergedTargetRef,
      onContextMenu: (e: ReactMouseEvent<HTMLElement>) => {
        childProps.onContextMenu?.(e);
        handleTargetContextMenu(e);
      },
      onClick: (e: ReactMouseEvent<HTMLElement>) => {
        childProps.onClick?.(e);
        handleTargetClick(e);
      },
      onTouchStart: (e: ReactTouchEvent<HTMLElement>) => {
        childProps.onTouchStart?.(e);
        handleTargetTouchStart(e);
      },
      onTouchMove: (e: ReactTouchEvent<HTMLElement>) => {
        childProps.onTouchMove?.(e);
        handleTargetTouchMove(e);
      },
      onTouchEnd: (e: ReactTouchEvent<HTMLElement>) => {
        childProps.onTouchEnd?.(e);
        handleTargetTouchEnd();
      },
      onTouchCancel: (e: ReactTouchEvent<HTMLElement>) => {
        childProps.onTouchCancel?.(e);
        handleTargetTouchEnd();
      }
    } as Record<string, unknown>);
  } else {
    targetElement = (
      <div
        ref={mergedTargetRef as Ref<HTMLDivElement>}
        style={{ display: "contents" }}
        onContextMenu={handleTargetContextMenu}
        onClick={handleTargetClick}
        onTouchStart={handleTargetTouchStart}
        onTouchMove={handleTargetTouchMove}
        onTouchEnd={handleTargetTouchEnd}
        onTouchCancel={handleTargetTouchEnd}
      >
        {children}
      </div>
    );
  }

  return (
    <>
      {targetElement}
      <DropdownMenu
        open={isOpen}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) {
            setOpenState(false);
          }
        }}
        items={dropdownItems}
        placement="bottom-start"
        offset={2}
        closeOnSelect={closeOnSelect}
        disabled={disabled}
        size={size}
        variant={dropdownVariant}
        width={menuWidth}
        aria-label={ariaLabel}
        contentClassName={cn(
          CONTEXT_MENU_VARIANT_OVERRIDE_CLASSES[variant],
          className
        )}
        style={resolvedPanelStyle}
        trigger={
          <span
            aria-hidden="true"
            style={{
              position: "fixed",
              left: activePos.x,
              top: activePos.y,
              width: 0,
              height: 0,
              pointerEvents: "none"
            }}
          />
        }
      />
    </>
  );
});

ContextMenu.displayName = "ContextMenu";
