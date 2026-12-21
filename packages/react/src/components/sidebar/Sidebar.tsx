import {
  forwardRef,
  isValidElement,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useState,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
} from "react";
import {
  extractStyleProps,
  resolveStyleProps,
} from "../../styles/styling.utils.js";
import { cn } from "../../utils/cn.js";
import { Avatar } from "../avatar/Avatar.js";
import { Drawer } from "../drawer/Drawer.js";
import { DropdownMenu } from "../dropdown-menu/DropdownMenu.js";
import type { DropdownMenuItemConfig } from "../dropdown-menu/DropdownMenu.types.js";
import { Tooltip } from "../tooltip/Tooltip.js";
import {
  sidebarDesktopVisibleClasses,
  sidebarHideScrollbarClasses,
  sidebarItemBaseClasses,
  sidebarMobileTriggerClasses,
  sidebarRootBaseClasses,
  sidebarSizeClasses,
  sidebarVariantClasses,
} from "./Sidebar.styles.js";
import type {
  SidebarHeaderConfig,
  SidebarItem,
  SidebarProps,
} from "./Sidebar.types.js";

const DARK_SIDEBAR_VARS: Record<string, string> = {
  "--dewix-color-background": "#0f172a",
  "--dewix-color-surface": "#1e293b",
  "--dewix-color-surface-hover": "#334155",
  "--dewix-color-text": "#f8fafc",
  "--dewix-color-text-muted": "#94a3b8",
  "--dewix-color-border": "#1e293b",
  "--dewix-color-primary": "#3b82f6",
  "--dewix-color-primary-foreground": "#ffffff",
};

function isHeaderConfig(
  header: SidebarProps["header"]
): header is SidebarHeaderConfig {
  return (
    typeof header === "object" &&
    header !== null &&
    !isValidElement(header) &&
    ("logo" in header ||
      "title" in header ||
      "subtitle" in header ||
      "href" in header ||
      "render" in header)
  );
}

function getSidebarItemKey(item: SidebarItem, index: number): string {
  if (item.id) return item.id;
  if (item.key) return item.key;
  if (item.href) return item.href;
  if (typeof item.label === "string") return item.label;
  return `sidebar-item-${index}`;
}

function isItemActive(
  item: SidebarItem,
  itemKey: string,
  activeKey: string | undefined
): boolean {
  if (item.active !== undefined) return item.active;
  return activeKey !== undefined && activeKey === itemKey;
}

function hasActiveDescendant(
  item: SidebarItem,
  activeKey: string | undefined
): boolean {
  if (!item.children || item.children.length === 0) return false;
  return item.children.some((child, idx) => {
    const childKey = getSidebarItemKey(child, idx);
    return (
      isItemActive(child, childKey, activeKey) ||
      hasActiveDescendant(child, activeKey)
    );
  });
}

function collectAncestorKeys(
  items: SidebarItem[],
  activeKey: string | undefined,
  out: string[] = []
): string[] {
  for (let i = 0; i < items.length; i++) {
    const item = items[i]!;
    const key = getSidebarItemKey(item, i);
    if (hasActiveDescendant(item, activeKey)) {
      out.push(key);
      if (item.children) {
        collectAncestorKeys(item.children, activeKey, out);
      }
    }
  }
  return out;
}

function ChevronDownIcon({ rotated = false }: { rotated?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      className={cn(
        "h-3.5 w-3.5 shrink-0 transition-transform duration-150 motion-reduce:transition-none",
        rotated && "rotate-180"
      )}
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

function CollapseChevronIcon({
  collapsed,
  position,
}: {
  collapsed: boolean;
  position: "left" | "right";
}) {
  const pointsRight =
    (position === "left" && collapsed) || (position === "right" && !collapsed);
  return (
    <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 20 20" fill="none">
      <path
        d={pointsRight ? "M7 5l5 5-5 5M12 5l5 5-5 5" : "M13 5l-5 5 5 5M8 5l-5 5 5 5"}
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MenuIcon() {
  return (
    <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24" fill="none">
      <path
        d="M4 6h16M4 12h16M4 18h16"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function DefaultDotIcon() {
  return (
    <span
      aria-hidden="true"
      className="inline-block h-1.5 w-1.5 rounded-full bg-current opacity-60"
    />
  );
}

function toCollapsedDropdownItems(
  items: SidebarItem[],
  onSelect: (item: SidebarItem, key: string, e?: MouseEvent<HTMLElement>) => void
): DropdownMenuItemConfig[] {
  return items.map((item, idx) => {
    const key = getSidebarItemKey(item, idx);
    if (item.type === "separator") {
      return { type: "separator", className: item.className };
    }
    if (item.type === "label") {
      return { type: "label", label: item.label ?? "", className: item.className };
    }
    if (item.children && item.children.length > 0) {
      return {
        type: "sub",
        label: item.label ?? "",
        startIcon: item.icon,
        disabled: item.disabled,
        items: toCollapsedDropdownItems(item.children, onSelect),
      };
    }
    return {
      type: "item",
      label: item.label ?? "",
      description: item.description,
      startIcon: item.icon,
      disabled: item.disabled,
      onSelect: (ev) => {
        onSelect(item, key, ev as unknown as MouseEvent<HTMLElement>);
        if (item.href && typeof window !== "undefined") {
          if (item.external || item.target === "_blank") {
            window.open(item.href, item.target ?? "_blank", "noopener,noreferrer");
          } else {
            window.location.assign(item.href);
          }
        }
      },
    };
  });
}

export const Sidebar = forwardRef<HTMLElement, SidebarProps>(
  function Sidebar(props, forwardedRef) {
    const {
      items = [],
      activeItem: controlledActiveItem,
      defaultActiveItem,
      onActiveChange,
      collapsed: controlledCollapsed,
      defaultCollapsed = false,
      onCollapsedChange,
      collapsible = true,
      position = "left",
      variant = "default",
      size = "md",
      width = "260px",
      collapsedWidth = "72px",
      responsive = true,
      mobileBreakpoint = "md",
      mobileOpen: controlledMobileOpen,
      defaultMobileOpen = false,
      onMobileOpenChange,
      showMobileTrigger = true,
      header,
      footer,
      profile,
      expandIcon,
      collapseIcon,
      hideScrollbar = false,
      className,
      style,
      id: providedId,
      "aria-label": ariaLabel = "Sidebar navigation",
      ...restProps
    } = props;

    const { styleProps, restProps: asideRestProps } = extractStyleProps(
      restProps as Record<string, unknown>
    );

    const generatedId = useId();
    const baseId = providedId ?? `dewix-sidebar-${generatedId}`;

    // Active state
    const isActiveControlled = controlledActiveItem !== undefined;
    const [uncontrolledActive, setUncontrolledActive] = useState<
      string | undefined
    >(defaultActiveItem);
    const currentActiveItem = isActiveControlled
      ? controlledActiveItem
      : uncontrolledActive;

    // Collapsed state
    const isCollapsedControlled = controlledCollapsed !== undefined;
    const [uncontrolledCollapsed, setUncontrolledCollapsed] = useState(
      defaultCollapsed
    );
    const isCollapsed = isCollapsedControlled
      ? controlledCollapsed
      : uncontrolledCollapsed;

    const setCollapsedState = useCallback(
      (next: boolean) => {
        if (!isCollapsedControlled) {
          setUncontrolledCollapsed(next);
        }
        onCollapsedChange?.(next);
      },
      [isCollapsedControlled, onCollapsedChange]
    );

    // Mobile drawer state
    const isMobileControlled = controlledMobileOpen !== undefined;
    const [uncontrolledMobileOpen, setUncontrolledMobileOpen] = useState(
      defaultMobileOpen
    );
    const isMobileOpen =
      responsive &&
      (isMobileControlled ? controlledMobileOpen : uncontrolledMobileOpen);

    const setMobileOpenState = useCallback(
      (next: boolean) => {
        if (!isMobileControlled) {
          setUncontrolledMobileOpen(next);
        }
        onMobileOpenChange?.(next);
      },
      [isMobileControlled, onMobileOpenChange]
    );

    // Expanded groups state (auto-expands active ancestors)
    const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>(
      () => {
        const initial: Record<string, boolean> = {};
        for (const k of collectAncestorKeys(items, currentActiveItem)) {
          initial[k] = true;
        }
        return initial;
      }
    );

    useEffect(() => {
      const ancestors = collectAncestorKeys(items, currentActiveItem);
      if (ancestors.length === 0) return;
      setExpandedGroups((prev) => {
        let changed = false;
        const next = { ...prev };
        for (const k of ancestors) {
          if (!next[k]) {
            next[k] = true;
            changed = true;
          }
        }
        return changed ? next : prev;
      });
    }, [items, currentActiveItem]);

    const handleSelectItem = useCallback(
      (
        item: SidebarItem,
        itemKey: string,
        event?: MouseEvent<HTMLElement>,
        fromMobileDrawer = false
      ) => {
        if (item.disabled) {
          event?.preventDefault();
          return;
        }
        item.onClick?.(event as MouseEvent<HTMLElement>);
        if (!isActiveControlled) {
          setUncontrolledActive(itemKey);
        }
        onActiveChange?.(itemKey, item);
        if (fromMobileDrawer) {
          setMobileOpenState(false);
        }
      },
      [isActiveControlled, onActiveChange, setMobileOpenState]
    );

    // Profile dropdown items
    const profileDropdownItems = useMemo<DropdownMenuItemConfig[]>(() => {
      if (!profile) return [];
      const list: DropdownMenuItemConfig[] = [];
      if (profile.name || profile.email || profile.role) {
        list.push({
          type: "label",
          label: (
            <div className="flex flex-col">
              {profile.name && (
                <span className="font-semibold">{profile.name}</span>
              )}
              {profile.email && (
                <span className="text-xs font-normal opacity-75">
                  {profile.email}
                </span>
              )}
            </div>
          ),
        });
        list.push({ type: "separator" });
      }
      if (profile.menuItems) list.push(...profile.menuItems);
      if (profile.onLogout) {
        if (profile.menuItems && profile.menuItems.length > 0) {
          list.push({ type: "separator" });
        }
        list.push({
          type: "item",
          label: profile.logoutLabel ?? "Logout",
          variant: "danger",
          onSelect: () => profile.onLogout?.(),
        });
      }
      return list;
    }, [profile]);

    const renderSidebarHeader = (collapsedView: boolean, inMobileDrawer: boolean) => {
      const toggleBtn =
        collapsible && !inMobileDrawer ? (
          <button
            type="button"
            aria-label={collapsedView ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!collapsedView}
            onClick={() => setCollapsedState(!collapsedView)}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--dewix-radius-md,0.375rem)] text-[color:var(--dewix-color-text-muted,#64748b)] hover:bg-[color:var(--dewix-color-surface,#f1f5f9)] hover:text-[color:var(--dewix-color-text,#0f172b)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--dewix-color-primary,#2563eb)] cursor-pointer"
          >
            {collapsedView
              ? (expandIcon ?? (
                  <CollapseChevronIcon collapsed={true} position={position} />
                ))
              : (collapseIcon ?? (
                  <CollapseChevronIcon collapsed={false} position={position} />
                ))}
          </button>
        ) : null;

      if (!header && !toggleBtn) return null;

      let headerNode: ReactNode = null;
      if (header) {
        if (!isHeaderConfig(header)) {
          headerNode = collapsedView ? null : header;
        } else if (header.render) {
          headerNode = header.render();
        } else {
          const logoEl =
            typeof header.logo === "string" ? (
              <img
                src={header.logo}
                alt={typeof header.title === "string" ? header.title : "Logo"}
                className="h-7 w-7 shrink-0 rounded-[var(--dewix-radius-sm,0.25rem)] object-contain"
              />
            ) : (
              header.logo
            );

          const inner = (
            <span className="flex min-w-0 items-center gap-2.5">
              {logoEl}
              {!collapsedView && (header.title || header.subtitle) && (
                <span className="flex min-w-0 flex-col leading-tight">
                  {header.title && (
                    <span className="truncate text-sm font-bold text-[color:var(--dewix-color-text,#0f172b)]">
                      {header.title}
                    </span>
                  )}
                  {header.subtitle && (
                    <span className="truncate text-[11px] font-normal text-[color:var(--dewix-color-text-muted,#64748b)]">
                      {header.subtitle}
                    </span>
                  )}
                </span>
              )}
            </span>
          );

          headerNode = header.href ? (
            <a
              href={header.href}
              onClick={header.onClick}
              className="flex min-w-0 items-center no-underline"
            >
              {inner}
            </a>
          ) : (
            <div onClick={header.onClick} className="flex min-w-0 items-center">
              {inner}
            </div>
          );
        }
      }

      return (
        <div
          className={cn(
            "flex items-center border-b border-[color:var(--dewix-color-border,#e2e8f0)] px-3 py-3",
            collapsedView ? "flex-col gap-2 justify-center" : "justify-between gap-2"
          )}
        >
          {headerNode}
          {toggleBtn}
        </div>
      );
    };

    const renderNavItems = (
      list: SidebarItem[],
      collapsedView: boolean,
      inMobileDrawer: boolean,
      depth = 0
    ): ReactNode => (
      <ul
        className={cn(
          "m-0 flex list-none flex-col gap-1 p-0",
          depth > 0 &&
            !collapsedView &&
            "ml-4 mt-1 border-l border-[color:var(--dewix-color-border,#e2e8f0)] pl-2.5"
        )}
      >
        {list.map((item, idx) => {
          const itemKey = getSidebarItemKey(item, idx);

          if (item.type === "separator") {
            return (
              <li
                key={`${depth}-${itemKey}`}
                role="separator"
                className={cn(
                  "my-1.5 h-px bg-[color:var(--dewix-color-border,#e2e8f0)]",
                  item.className
                )}
              />
            );
          }

          if (item.type === "label") {
            if (collapsedView) {
              return (
                <li
                  key={`${depth}-${itemKey}`}
                  role="separator"
                  className="my-1.5 h-px bg-[color:var(--dewix-color-border,#e2e8f0)]"
                />
              );
            }
            return (
              <li
                key={`${depth}-${itemKey}`}
                className={cn(
                  "px-3 pt-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[color:var(--dewix-color-text-muted,#64748b)]",
                  item.className
                )}
              >
                {item.label}
              </li>
            );
          }

          const hasChildren = Boolean(item.children && item.children.length > 0);
          const activeSelf = isItemActive(item, itemKey, currentActiveItem);
          const activeAncestor = hasActiveDescendant(item, currentActiveItem);
          const isExpanded = Boolean(expandedGroups[itemKey]);

          // Collapsed rail mode
          if (collapsedView) {
            const collapsedBtnClass = cn(
              sidebarItemBaseClasses,
              "justify-center p-2.5",
              activeSelf || activeAncestor
                ? "bg-[color:color-mix(in_srgb,var(--dewix-color-primary,#2563eb)_14%,transparent)] text-[color:var(--dewix-color-primary,#2563eb)]"
                : "text-[color:var(--dewix-color-text-muted,#64748b)] hover:bg-[color:var(--dewix-color-surface,#f1f5f9)] hover:text-[color:var(--dewix-color-text,#0f172b)]",
              item.disabled && "opacity-45 pointer-events-none",
              item.className
            );

            const iconEl = item.icon ?? <DefaultDotIcon />;
            const accessibleLabel =
              typeof item.label === "string" ? item.label : itemKey;

            if (hasChildren) {
              return (
                <li key={`${depth}-${itemKey}`} className="flex justify-center">
                  <DropdownMenu
                    placement={position === "right" ? "left-start" : "right-start"}
                    items={toCollapsedDropdownItems(item.children!, (c, k, e) =>
                      handleSelectItem(c, k, e, inMobileDrawer)
                    )}
                    trigger={
                      <button
                        type="button"
                        disabled={item.disabled}
                        aria-label={accessibleLabel}
                        className={cn(collapsedBtnClass, "cursor-pointer")}
                      >
                        {iconEl}
                      </button>
                    }
                  />
                </li>
              );
            }

            const triggerEl = item.href ? (
              <a
                href={item.disabled ? undefined : item.href}
                target={item.target ?? (item.external ? "_blank" : undefined)}
                rel={item.external ? "noopener noreferrer" : undefined}
                aria-label={accessibleLabel}
                aria-current={activeSelf ? "page" : undefined}
                onClick={(e) => handleSelectItem(item, itemKey, e, inMobileDrawer)}
                className={collapsedBtnClass}
              >
                {iconEl}
              </a>
            ) : (
              <button
                type="button"
                disabled={item.disabled}
                aria-label={accessibleLabel}
                aria-current={activeSelf ? "page" : undefined}
                onClick={(e) => handleSelectItem(item, itemKey, e, inMobileDrawer)}
                className={cn(collapsedBtnClass, "cursor-pointer bg-transparent border-0")}
              >
                {iconEl}
              </button>
            );

            return (
              <li key={`${depth}-${itemKey}`} className="flex justify-center">
                <Tooltip
                  content={item.label}
                  placement={position === "right" ? "left" : "right"}
                >
                  {triggerEl}
                </Tooltip>
              </li>
            );
          }

          // Expanded mode
          const itemClasses = cn(
            sidebarItemBaseClasses,
            sidebarSizeClasses[size],
            activeSelf
              ? "bg-[color:color-mix(in_srgb,var(--dewix-color-primary,#2563eb)_14%,transparent)] text-[color:var(--dewix-color-primary,#2563eb)] font-semibold"
              : activeAncestor
                ? "bg-[color:var(--dewix-color-surface,#f8fafc)] text-[color:var(--dewix-color-text,#0f172b)] font-semibold"
                : "text-[color:var(--dewix-color-text-muted,#475569)] hover:bg-[color:var(--dewix-color-surface,#f1f5f9)] hover:text-[color:var(--dewix-color-text,#0f172b)]",
            item.disabled && "opacity-45 pointer-events-none",
            item.className
          );

          if (hasChildren) {
            return (
              <li key={`${depth}-${itemKey}`} className="flex flex-col">
                <button
                  type="button"
                  disabled={item.disabled}
                  aria-expanded={isExpanded}
                  onClick={() =>
                    setExpandedGroups((prev) => ({
                      ...prev,
                      [itemKey]: !prev[itemKey],
                    }))
                  }
                  className={cn(itemClasses, "justify-between cursor-pointer bg-transparent border-0 text-left")}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    {item.icon ? (
                      <span aria-hidden="true" className="shrink-0">{item.icon}</span>
                    ) : depth > 0 ? (
                      <DefaultDotIcon />
                    ) : null}
                    <span className="truncate">{item.label}</span>
                  </span>
                  <span className="flex shrink-0 items-center gap-1.5">
                    {item.badge}
                    <ChevronDownIcon rotated={isExpanded} />
                  </span>
                </button>
                {isExpanded &&
                  renderNavItems(
                    item.children!,
                    collapsedView,
                    inMobileDrawer,
                    depth + 1
                  )}
              </li>
            );
          }

          const content = (
            <>
              <span className="flex min-w-0 flex-1 items-center gap-2.5">
                {item.icon ? (
                  <span aria-hidden="true" className="shrink-0">{item.icon}</span>
                ) : depth > 0 ? (
                  <DefaultDotIcon />
                ) : null}
                <span className="flex min-w-0 flex-col">
                  <span className="truncate">{item.label}</span>
                  {item.description && (
                    <span className="truncate text-[11px] font-normal opacity-75">
                      {item.description}
                    </span>
                  )}
                </span>
              </span>
              {item.badge && <span className="shrink-0">{item.badge}</span>}
            </>
          );

          return (
            <li key={`${depth}-${itemKey}`}>
              {item.href ? (
                <a
                  href={item.disabled ? undefined : item.href}
                  target={item.target ?? (item.external ? "_blank" : undefined)}
                  rel={item.external ? "noopener noreferrer" : undefined}
                  aria-current={activeSelf ? "page" : undefined}
                  aria-disabled={item.disabled || undefined}
                  onClick={(e) => handleSelectItem(item, itemKey, e, inMobileDrawer)}
                  className={itemClasses}
                >
                  {content}
                </a>
              ) : (
                <button
                  type="button"
                  disabled={item.disabled}
                  aria-current={activeSelf ? "page" : undefined}
                  onClick={(e) => handleSelectItem(item, itemKey, e, inMobileDrawer)}
                  className={cn(itemClasses, "justify-between cursor-pointer bg-transparent border-0 text-left")}
                >
                  {content}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    );

    const renderProfileSection = (collapsedView: boolean) => {
      if (!profile) return null;
      if (profile.render) {
        return <div className={profile.className}>{profile.render()}</div>;
      }

      const avatar = (
        <Avatar
          src={profile.avatarSrc}
          alt={profile.avatarAlt ?? profile.name}
          name={profile.name}
          fallback={profile.avatarFallback}
          size="sm"
        />
      );

      const triggerBtn = (
        <div
          className={cn(
            "flex w-full items-center gap-2.5 rounded-[var(--dewix-radius-md,0.5rem)] p-1.5 transition-colors hover:bg-[color:var(--dewix-color-surface,#f1f5f9)]",
            collapsedView ? "justify-center" : "justify-between"
          )}
        >
          <span className="flex min-w-0 items-center gap-2.5">
            {avatar}
            {!collapsedView && (profile.name || profile.role || profile.email) && (
              <span className="flex min-w-0 flex-col text-left leading-tight">
                {profile.name && (
                  <span className="truncate text-xs font-semibold text-[color:var(--dewix-color-text,#0f172b)]">
                    {profile.name}
                  </span>
                )}
                {(profile.role || profile.email) && (
                  <span className="truncate text-[11px] text-[color:var(--dewix-color-text-muted,#64748b)]">
                    {profile.role ?? profile.email}
                  </span>
                )}
              </span>
            )}
          </span>
        </div>
      );

      if (profileDropdownItems.length > 0) {
        return (
          <div className={cn("border-t border-[color:var(--dewix-color-border,#e2e8f0)] p-2.5", profile.className)}>
            <DropdownMenu
              placement={position === "right" ? "left-end" : "right-end"}
              items={profileDropdownItems}
              trigger={
                <button
                  type="button"
                  aria-label={
                    profile.name ? `${profile.name} profile menu` : "Profile menu"
                  }
                  className="w-full cursor-pointer border-0 bg-transparent p-0 text-left outline-none focus-visible:ring-2 focus-visible:ring-[var(--dewix-color-primary,#2563eb)] rounded-[var(--dewix-radius-md,0.5rem)]"
                >
                  {triggerBtn}
                </button>
              }
            />
          </div>
        );
      }

      return (
        <div className={cn("border-t border-[color:var(--dewix-color-border,#e2e8f0)] p-2.5", profile.className)}>
          {triggerBtn}
        </div>
      );
    };

    const renderSidebarBody = (collapsedView: boolean, inMobileDrawer: boolean) => (
      <>
        {renderSidebarHeader(collapsedView, inMobileDrawer)}
        <div
          data-hide-scrollbar={hideScrollbar ? "true" : undefined}
          className={cn(
            "flex-1 overflow-y-auto px-2.5 py-3",
            hideScrollbar && sidebarHideScrollbarClasses
          )}
        >
          {renderNavItems(items, collapsedView, inMobileDrawer)}
        </div>
        {footer && !collapsedView && (
          <div className="border-t border-[color:var(--dewix-color-border,#e2e8f0)] px-3 py-2.5">
            {footer}
          </div>
        )}
        {renderProfileSection(collapsedView)}
      </>
    );

    const computedWidth = isCollapsed ? collapsedWidth : width;
    const resolvedStyle = resolveStyleProps(styleProps, {
      ...(variant === "dark" ? DARK_SIDEBAR_VARS : {}),
      width: computedWidth,
      ...style,
    });

    return (
      <>
        {/* Mobile Trigger Button */}
        {responsive && showMobileTrigger && (
          <button
            type="button"
            aria-label="Open sidebar"
            aria-expanded={isMobileOpen}
            onClick={() => setMobileOpenState(true)}
            className={cn(
              "h-9 w-9 items-center justify-center rounded-[var(--dewix-radius-md,0.375rem)] border border-[color:var(--dewix-color-border,#e2e8f0)] bg-[color:var(--dewix-color-background,#ffffff)] text-[color:var(--dewix-color-text,#0f172b)] hover:bg-[color:var(--dewix-color-surface,#f1f5f9)] cursor-pointer",
              sidebarMobileTriggerClasses[mobileBreakpoint]
            )}
          >
            <MenuIcon />
          </button>
        )}

        {/* Desktop Sidebar */}
        <aside
          ref={forwardedRef}
          id={baseId}
          aria-label={ariaLabel}
          className={cn(
            sidebarRootBaseClasses,
            sidebarVariantClasses[variant][position],
            responsive ? sidebarDesktopVisibleClasses[mobileBreakpoint] : "flex",
            className
          )}
          style={resolvedStyle as CSSProperties}
          {...asideRestProps}
        >
          {renderSidebarBody(isCollapsed, false)}
        </aside>

        {/* Mobile Drawer Sidebar */}
        {responsive && (
          <Drawer
            open={isMobileOpen}
            onOpenChange={setMobileOpenState}
            position={position}
            size="sm"
            showCloseButton
          >
            <nav
              aria-label={ariaLabel}
              className={cn(
                "flex h-full flex-col",
                variant === "dark" && "bg-[#0f172a] text-[#f8fafc]"
              )}
              style={variant === "dark" ? (DARK_SIDEBAR_VARS as CSSProperties) : undefined}
            >
              {renderSidebarBody(false, true)}
            </nav>
          </Drawer>
        )}
      </>
    );
  }
);
