import {
  forwardRef,
  useCallback,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent
} from "react";
import {
  extractStyleProps,
  resolveStyleProps
} from "../../styles/styling.utils.js";
import { cn } from "../../utils/cn.js";
import { DropdownMenu } from "../dropdown-menu/DropdownMenu.js";
import type { DropdownMenuItemConfig } from "../dropdown-menu/DropdownMenu.types.js";
import {
  MENUBAR_BASE_CLASSES,
  MENUBAR_SIZE_CLASSES,
  MENUBAR_TRIGGER_BASE_CLASSES,
  MENUBAR_TRIGGER_SIZE_CLASSES,
  MENUBAR_TRIGGER_STATE_CLASSES,
  MENUBAR_VARIANT_CLASSES
} from "./MenuBar.styles.js";
import type {
  MenuBarActionItemConfig,
  MenuBarItemConfig,
  MenuBarMenuConfig,
  MenuBarProps,
  MenuBarRadioGroupConfig,
  MenuBarSubmenuConfig
} from "./MenuBar.types.js";

function getMenuKey(menu: MenuBarMenuConfig, index: number): string {
  if (menu.id) return menu.id;
  if (typeof menu.label === "string" || typeof menu.label === "number") {
    return String(menu.label);
  }
  return `menu-${index}`;
}

function isSubmenuConfig(
  item: MenuBarItemConfig
): item is MenuBarSubmenuConfig {
  return (
    item.type === "sub" ||
    ("children" in item && Array.isArray(item.children)) ||
    ("items" in item && item.type !== "group" && item.type !== "radio-group")
  );
}

function convertToDropdownItems(
  items: MenuBarItemConfig[],
  menu: MenuBarMenuConfig,
  onGlobalSelect?: (
    item: MenuBarActionItemConfig,
    menu: MenuBarMenuConfig
  ) => void,
  onGlobalValueChange?: (
    value: string,
    group: MenuBarRadioGroupConfig,
    menu: MenuBarMenuConfig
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
          menu,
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
          onGlobalValueChange?.(val, item, menu);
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
          menu,
          onGlobalSelect,
          onGlobalValueChange
        )
      };
    }

    const actionItem = item as MenuBarActionItemConfig;
    return {
      type: "item",
      label: actionItem.label,
      description: actionItem.description,
      startIcon: actionItem.startIcon ?? actionItem.icon,
      endIcon: actionItem.endIcon,
      shortcut: actionItem.shortcut,
      variant: actionItem.variant,
      disabled: actionItem.disabled,
      closeOnSelect: actionItem.closeOnSelect,
      render: actionItem.render,
      className: actionItem.className,
      onSelect: (event) => {
        actionItem.onSelect?.(event);
        onGlobalSelect?.(actionItem, menu);
      }
    };
  });
}

/**
 * Data-driven `MenuBar` component using a strict `items` prop.
 * Reuses `DropdownMenu` for Floating UI positioning, portal theme scoping,
 * nested submenus, checkbox/radio items, and keyboard navigation.
 */
export const MenuBar = forwardRef<HTMLDivElement, MenuBarProps>(
  function MenuBar(
    {
      items,
      openMenu: controlledOpenMenu,
      defaultOpenMenu = null,
      onOpenChange,
      onSelect,
      onValueChange,
      triggerMode = "click",
      variant = "default",
      size = "md",
      placement = "bottom-start",
      offset = 6,
      closeOnSelect = true,
      disabled = false,
      menuVariant = "default",
      menuWidth = "auto",
      contentClassName,
      ariaLabel,
      className,
      style,
      onKeyDown,
      ...rest
    },
    ref
  ) {
    const [uncontrolledOpenMenu, setUncontrolledOpenMenu] = useState<
      string | null
    >(disabled ? null : defaultOpenMenu);
    const isControlled = controlledOpenMenu !== undefined;
    const activeMenuKey = disabled
      ? null
      : isControlled
        ? controlledOpenMenu
        : uncontrolledOpenMenu;

    const [focusedIndex, setFocusedIndex] = useState<number>(() =>
      Math.max(
        0,
        items.findIndex((m) => !m.disabled)
      )
    );

    const triggerRefs = useRef<(HTMLButtonElement | null)[]>([]);

    const setOpenMenu = useCallback(
      (nextKey: string | null) => {
        if (disabled && nextKey !== null) return;
        if (!isControlled) {
          setUncontrolledOpenMenu(nextKey);
        }
        if (nextKey !== activeMenuKey) {
          onOpenChange?.(nextKey);
        }
      },
      [disabled, isControlled, activeMenuKey, onOpenChange]
    );

    const enabledIndices = useMemo(
      () =>
        items
          .map((m, idx) => (!disabled && !m.disabled ? idx : -1))
          .filter((idx) => idx !== -1),
      [items, disabled]
    );

    const moveFocusTo = useCallback(
      (targetIdx: number, openMovedMenu: boolean) => {
        setFocusedIndex(targetIdx);
        triggerRefs.current[targetIdx]?.focus();
        if (openMovedMenu && items[targetIdx]) {
          setOpenMenu(getMenuKey(items[targetIdx], targetIdx));
        }
      },
      [items, setOpenMenu]
    );

    const handleTriggerKeyDown = (
      event: KeyboardEvent<HTMLButtonElement>,
      index: number,
      menuKey: string
    ) => {
      if (disabled || enabledIndices.length === 0) return;

      const pos = enabledIndices.indexOf(index);
      const isAnyMenuOpen = activeMenuKey !== null;

      if (event.key === "ArrowRight") {
        event.preventDefault();
        const nextPos = pos < 0 ? 0 : (pos + 1) % enabledIndices.length;
        moveFocusTo(enabledIndices[nextPos]!, isAnyMenuOpen);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        const prevPos =
          pos <= 0 ? enabledIndices.length - 1 : pos - 1;
        moveFocusTo(enabledIndices[prevPos]!, isAnyMenuOpen);
      } else if (event.key === "Home") {
        event.preventDefault();
        moveFocusTo(enabledIndices[0]!, isAnyMenuOpen);
      } else if (event.key === "End") {
        event.preventDefault();
        moveFocusTo(enabledIndices[enabledIndices.length - 1]!, isAnyMenuOpen);
      } else if (event.key === "ArrowDown") {
        event.preventDefault();
        setOpenMenu(menuKey);
      } else if (event.key === "Escape" && isAnyMenuOpen) {
        event.preventDefault();
        setOpenMenu(null);
      }
    };

    const { styleProps, restProps } = extractStyleProps(
      rest as Record<string, unknown>
    );
    const resolvedStyle = resolveStyleProps(styleProps, style);

    return (
      <div
        ref={ref}
        role="menubar"
        aria-label={ariaLabel ?? "Menu bar"}
        aria-orientation="horizontal"
        aria-disabled={disabled || undefined}
        style={resolvedStyle}
        className={cn(
          MENUBAR_BASE_CLASSES,
          MENUBAR_VARIANT_CLASSES[variant],
          MENUBAR_SIZE_CLASSES[size],
          disabled && "opacity-60",
          className
        )}
        onKeyDown={onKeyDown}
        {...restProps}
      >
        {items.map((menu, index) => {
          const menuKey = getMenuKey(menu, index);
          const isOpen = activeMenuKey === menuKey;
          const isMenuDisabled = disabled || Boolean(menu.disabled);
          const convertedItems = convertToDropdownItems(
            menu.items,
            menu,
            onSelect,
            onValueChange
          );

          const tabIndex = isMenuDisabled
            ? -1
            : index === focusedIndex ||
                (focusedIndex >= items.length && index === enabledIndices[0])
              ? 0
              : -1;

          return (
            <DropdownMenu
              key={menuKey}
              open={isOpen}
              onOpenChange={(nextOpen) => {
                if (nextOpen) {
                  setFocusedIndex(index);
                  setOpenMenu(menuKey);
                } else if (isOpen) {
                  setOpenMenu(null);
                }
              }}
              items={convertedItems}
              placement={placement}
              offset={offset}
              triggerMode={triggerMode}
              closeOnSelect={closeOnSelect}
              disabled={isMenuDisabled}
              size={size}
              variant={menuVariant}
              width={menuWidth}
              contentClassName={contentClassName}
              trigger={
                <button
                  ref={(node) => {
                    triggerRefs.current[index] = node;
                  }}
                  type="button"
                  role="menuitem"
                  aria-haspopup="menu"
                  aria-expanded={isOpen}
                  disabled={isMenuDisabled}
                  tabIndex={tabIndex}
                  onMouseEnter={() => {
                    if (
                      !isMenuDisabled &&
                      activeMenuKey !== null &&
                      activeMenuKey !== menuKey
                    ) {
                      setFocusedIndex(index);
                      setOpenMenu(menuKey);
                    }
                  }}
                  onKeyDown={(e) => handleTriggerKeyDown(e, index, menuKey)}
                  className={cn(
                    MENUBAR_TRIGGER_BASE_CLASSES,
                    MENUBAR_TRIGGER_SIZE_CLASSES[size],
                    isMenuDisabled
                      ? MENUBAR_TRIGGER_STATE_CLASSES.disabled
                      : isOpen
                        ? MENUBAR_TRIGGER_STATE_CLASSES.open
                        : MENUBAR_TRIGGER_STATE_CLASSES.idle,
                    menu.className
                  )}
                >
                  {menu.icon && (
                    <span aria-hidden="true" className="shrink-0">
                      {menu.icon}
                    </span>
                  )}
                  <span>{menu.label}</span>
                  {menu.badge && <span className="shrink-0">{menu.badge}</span>}
                </button>
              }
            />
          );
        })}
      </div>
    );
  }
);

MenuBar.displayName = "MenuBar";
