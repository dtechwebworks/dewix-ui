import {
  FloatingFocusManager,
  FloatingOverlay,
  useDismiss,
  useFloating,
  useInteractions,
  useMergeRefs,
  useRole
} from "@floating-ui/react";
import {
  forwardRef,
  Fragment,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode
} from "react";
import {
  extractStyleProps,
  resolveStyleProps
} from "../../styles/styling.utils.js";
import { cn } from "../../utils/cn.js";
import {
  COMMAND_PALETTE_HIDE_SCROLLBAR_CLASSES,
  COMMAND_PALETTE_ITEM_ACTIVE_CLASSES,
  COMMAND_PALETTE_ITEM_BASE_CLASSES,
  COMMAND_PALETTE_ITEM_DESTRUCTIVE_CLASSES,
  COMMAND_PALETTE_ITEM_DISABLED_CLASSES,
  COMMAND_PALETTE_OVERLAY_CLASSES,
  COMMAND_PALETTE_PANEL_BASE_CLASSES,
  COMMAND_PALETTE_SIZE_CLASSES,
  COMMAND_PALETTE_VARIANT_CLASSES
} from "./CommandPalette.styles.js";
import type {
  CommandPaletteActionItem,
  CommandPaletteItem,
  CommandPaletteProps
} from "./CommandPalette.types.js";
import { ThemedPortal } from "../../theme/ThemedPortal.js";

const PALETTE_THEME_VARS = [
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
  "--dewix-radius-xl",
  "--dewix-shadow-md",
  "--dewix-shadow-lg",
  "--dewix-shadow-xl",
  "--dewix-font-sans",
  "--dewix-z-overlay",
  "--dewix-z-modal"
] as const;

function readDocumentThemeVars(): Record<string, string> {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return {};
  }
  const source =
    (document.activeElement as HTMLElement | null) ?? document.documentElement;
  const computed = window.getComputedStyle(source);
  const rootComputed = window.getComputedStyle(document.documentElement);
  const vars: Record<string, string> = {};
  for (const key of PALETTE_THEME_VARS) {
    const val =
      computed.getPropertyValue(key).trim() ||
      rootComputed.getPropertyValue(key).trim();
    if (val) {
      vars[key] = val;
    }
  }
  return vars;
}

function isMacPlatform(): boolean {
  if (typeof navigator === "undefined") return false;
  return /Mac|iPod|iPhone|iPad/i.test(
    navigator.platform || navigator.userAgent || ""
  );
}

function matchesShortcut(event: KeyboardEvent, shortcut: string): boolean {
  const parts = shortcut
    .toLowerCase()
    .split("+")
    .map((p) => p.trim())
    .filter(Boolean);

  if (parts.length === 0) return false;
  const keyPart = parts[parts.length - 1]!;
  const mods = new Set(parts.slice(0, -1));
  const isMac = isMacPlatform();

  const wantMod = mods.has("mod");
  const wantCtrl = mods.has("ctrl") || mods.has("control") || (wantMod && !isMac);
  const wantMeta = mods.has("meta") || mods.has("cmd") || (wantMod && isMac);
  const wantAlt = mods.has("alt") || mods.has("option");
  const wantShift = mods.has("shift");

  if (event.ctrlKey !== wantCtrl) return false;
  if (event.metaKey !== wantMeta) return false;
  if (event.altKey !== wantAlt) return false;
  if (event.shiftKey !== wantShift) return false;

  return event.key.toLowerCase() === keyPart;
}

function fuzzyScore(text: string, query: string): number {
  const lowerText = text.toLowerCase();
  const lowerQuery = query.toLowerCase();
  let tIdx = 0;
  let qIdx = 0;
  let gaps = 0;
  let lastMatch = -1;

  while (tIdx < lowerText.length && qIdx < lowerQuery.length) {
    if (lowerText[tIdx] === lowerQuery[qIdx]) {
      if (lastMatch !== -1) {
        gaps += tIdx - lastMatch - 1;
      }
      lastMatch = tIdx;
      qIdx++;
    }
    tIdx++;
  }

  if (qIdx < lowerQuery.length) return 0;
  return Math.max(1, 25 - gaps);
}

function scoreCommand(
  item: CommandPaletteActionItem,
  query: string,
  fuzzy: boolean
): number {
  const q = query.trim().toLowerCase();
  if (!q) return 1;

  const label = item.label.toLowerCase();
  if (label === q) return 100;
  if (label.startsWith(q)) return 85;
  if (label.includes(q)) return 70;

  if (item.keywords?.some((k) => k.toLowerCase() === q)) return 60;
  if (item.keywords?.some((k) => k.toLowerCase().includes(q))) return 50;
  if (item.category?.toLowerCase().includes(q)) return 40;
  if (item.description?.toLowerCase().includes(q)) return 30;

  if (fuzzy) {
    const fLabel = fuzzyScore(item.label, q);
    if (fLabel > 0) return fLabel;
    if (item.keywords) {
      for (const kw of item.keywords) {
        const fKw = fuzzyScore(kw, q);
        if (fKw > 0) return fKw;
      }
    }
  }

  return 0;
}

function highlightText(
  text: string,
  query: string,
  enabled: boolean
): ReactNode {
  const q = query.trim();
  if (!enabled || !q) return text;

  const lower = text.toLowerCase();
  const lowerQ = q.toLowerCase();
  const idx = lower.indexOf(lowerQ);

  if (idx !== -1) {
    const before = text.slice(0, idx);
    const match = text.slice(idx, idx + q.length);
    const after = text.slice(idx + q.length);
    return (
      <>
        {before}
        <mark className="rounded-sm bg-[color:var(--dewix-color-primary,#2563eb)]/15 px-0.5 font-semibold text-[color:var(--dewix-color-primary,#2563eb)]">
          {match}
        </mark>
        {after}
      </>
    );
  }

  // Fuzzy character highlight fallback
  const chars = Array.from(text);
  let qIdx = 0;
  const matchedIndices = new Set<number>();
  for (let i = 0; i < chars.length && qIdx < lowerQ.length; i++) {
    if (chars[i]!.toLowerCase() === lowerQ[qIdx]) {
      matchedIndices.add(i);
      qIdx++;
    }
  }
  if (qIdx < lowerQ.length) return text;

  return chars.map((ch, i) =>
    matchedIndices.has(i) ? (
      <mark
        key={i}
        className="rounded-sm bg-[color:var(--dewix-color-primary,#2563eb)]/15 font-semibold text-[color:var(--dewix-color-primary,#2563eb)]"
      >
        {ch}
      </mark>
    ) : (
      <Fragment key={i}>{ch}</Fragment>
    )
  );
}

type FlatRow =
  | { kind: "heading"; key: string; label: ReactNode }
  | { kind: "separator"; key: string; className?: string }
  | {
      kind: "item";
      key: string;
      item: CommandPaletteActionItem;
      optionIndex: number;
    };

/**
 * Production-ready `CommandPalette` component with instant search, fuzzy ranking,
 * category grouping, recent commands, nested subcommands, keyboard shortcut,
 * and shared DEWIX styling props.
 */
export const CommandPalette = forwardRef<HTMLDivElement, CommandPaletteProps>(
  function CommandPalette(
    {
      open: controlledOpen,
      defaultOpen = false,
      onOpenChange,
      items,
      query: controlledQuery,
      defaultQuery = "",
      onQueryChange,
      placeholder = "Type a command or search...",
      shortcut = "mod+k",
      shortcutHint,
      fuzzy = true,
      highlightMatches = true,
      maxResults,
      recentIds: controlledRecentIds,
      trackRecent = true,
      recentLabel = "Recent",
      maxRecent = 5,
      loading = false,
      loadingContent,
      emptyContent,
      closeOnSelect = true,
      closeOnEscape = true,
      closeOnOutsideClick = true,
      variant = "default",
      size = "md",
      footer,
      hideScrollbar = false,
      renderItem,
      onSelect,
      filter,
      ariaLabel = "Command palette",
      className,
      overlayClassName,
      style,
      id,
      ...rest
    },
    ref
  ) {
    const generatedId = useId();
    const dialogId = id ?? generatedId;
    const listboxId = `${dialogId}-listbox`;
    const inputRef = useRef<HTMLInputElement | null>(null);

    const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
    const isControlledOpen = controlledOpen !== undefined;
    const isOpen = isControlledOpen ? controlledOpen : uncontrolledOpen;

    const [uncontrolledQuery, setUncontrolledQuery] = useState(defaultQuery);
    const isControlledQuery = controlledQuery !== undefined;
    const queryValue = isControlledQuery ? controlledQuery : uncontrolledQuery;

    const [internalRecentIds, setInternalRecentIds] = useState<string[]>([]);
    const activeRecentIds = controlledRecentIds ?? internalRecentIds;

    const [navStack, setNavStack] = useState<CommandPaletteActionItem[]>([]);
    const [activeIndex, setActiveIndex] = useState<number>(0);
    const [isMac, setIsMac] = useState(false);

    useEffect(() => {
      setIsMac(isMacPlatform());
    }, []);

    const setQuery = useCallback(
      (next: string) => {
        if (!isControlledQuery) {
          setUncontrolledQuery(next);
        }
        onQueryChange?.(next);
      },
      [isControlledQuery, onQueryChange]
    );

    const setOpen = useCallback(
      (next: boolean) => {
        if (!isControlledOpen) {
          setUncontrolledOpen(next);
        }
        if (next !== isOpen) {
          onOpenChange?.(next);
        }
        if (!next) {
          setNavStack([]);
          if (!isControlledQuery) {
            setUncontrolledQuery("");
          }
        }
      },
      [isControlledOpen, isOpen, onOpenChange, isControlledQuery]
    );

    // Global keyboard shortcut listener
    useEffect(() => {
      if (shortcut === false || !shortcut) return;

      const handleGlobalKeyDown = (event: KeyboardEvent) => {
        if (matchesShortcut(event, shortcut)) {
          event.preventDefault();
          setOpen(!isOpen);
        }
      };

      document.addEventListener("keydown", handleGlobalKeyDown);
      return () => {
        document.removeEventListener("keydown", handleGlobalKeyDown);
      };
    }, [shortcut, isOpen, setOpen]);

    const { refs, context } = useFloating({
      open: isOpen,
      onOpenChange: setOpen
    });

    const dismiss = useDismiss(context, {
      outsidePress: closeOnOutsideClick,
      escapeKey: closeOnEscape
    });
    const role = useRole(context, { role: "dialog" });
    const { getFloatingProps } = useInteractions([dismiss, role]);
    const mergedPanelRef = useMergeRefs([refs.setFloating, ref]);

    const [portalThemeVars, setPortalThemeVars] = useState<
      Record<string, string>
    >({});

    useEffect(() => {
      if (isOpen) {
        setPortalThemeVars(readDocumentThemeVars());
      }
    }, [isOpen]);

    const currentItems = useMemo<CommandPaletteItem[]>(() => {
      if (navStack.length === 0) return items;
      return navStack[navStack.length - 1]?.children ?? [];
    }, [items, navStack]);

    const { rows, optionItems } = useMemo(() => {
      const trimmed = queryValue.trim();
      const actionItems = currentItems.filter(
        (it): it is CommandPaletteActionItem => it.type !== "separator"
      );

      if (trimmed.length > 0) {
        const scored = actionItems
          .map((item, idx) => {
            if (filter) {
              const res = filter(item, trimmed);
              const score =
                typeof res === "number" ? res : res ? 1 : 0;
              return { item, score, idx };
            }
            return { item, score: scoreCommand(item, trimmed, fuzzy), idx };
          })
          .filter((entry) => entry.score > 0)
          .sort((a, b) => b.score - a.score || a.idx - b.idx);

        const limited =
          typeof maxResults === "number"
            ? scored.slice(0, maxResults)
            : scored;

        const builtRows: FlatRow[] = limited.map((entry, idx) => ({
          kind: "item",
          key: `search-${entry.item.id}`,
          item: entry.item,
          optionIndex: idx
        }));

        return {
          rows: builtRows,
          optionItems: limited.map((e) => e.item)
        };
      }

      // Empty query: build recent section (root level only) + grouped categories
      const builtRows: FlatRow[] = [];
      const builtOptions: CommandPaletteActionItem[] = [];
      let optIdx = 0;

      if (navStack.length === 0 && activeRecentIds.length > 0) {
        const itemById = new Map(actionItems.map((it) => [it.id, it]));
        const recentItems = activeRecentIds
          .map((rid) => itemById.get(rid))
          .filter(
            (it): it is CommandPaletteActionItem =>
              Boolean(it) && !it?.disabled
          )
          .slice(0, maxRecent);

        if (recentItems.length > 0) {
          builtRows.push({
            kind: "heading",
            key: "heading-recent",
            label: recentLabel
          });
          for (const rItem of recentItems) {
            if (typeof maxResults === "number" && optIdx >= maxResults) break;
            builtRows.push({
              kind: "item",
              key: `recent-${rItem.id}`,
              item: rItem,
              optionIndex: optIdx
            });
            builtOptions.push(rItem);
            optIdx++;
          }
        }
      }

      // Group remaining items by category while preserving order
      const seenCategories = new Set<string>();
      const categorized = new Map<string, CommandPaletteActionItem[]>();
      const uncategorized: CommandPaletteItem[] = [];

      for (const entry of currentItems) {
        if (entry.type === "separator") {
          uncategorized.push(entry);
          continue;
        }
        if (entry.category) {
          if (!seenCategories.has(entry.category)) {
            seenCategories.add(entry.category);
            categorized.set(entry.category, []);
          }
          categorized.get(entry.category)!.push(entry);
        } else {
          uncategorized.push(entry);
        }
      }

      for (const entry of uncategorized) {
        if (typeof maxResults === "number" && optIdx >= maxResults) break;
        if (entry.type === "separator") {
          builtRows.push({
            kind: "separator",
            key: entry.id ?? `sep-${builtRows.length}`,
            className: entry.className
          });
        } else {
          builtRows.push({
            kind: "item",
            key: `item-${entry.id}`,
            item: entry,
            optionIndex: optIdx
          });
          builtOptions.push(entry);
          optIdx++;
        }
      }

      for (const [cat, catItems] of categorized.entries()) {
        if (typeof maxResults === "number" && optIdx >= maxResults) break;
        builtRows.push({
          kind: "heading",
          key: `heading-${cat}`,
          label: cat
        });
        for (const catItem of catItems) {
          if (typeof maxResults === "number" && optIdx >= maxResults) break;
          builtRows.push({
            kind: "item",
            key: `cat-${cat}-${catItem.id}`,
            item: catItem,
            optionIndex: optIdx
          });
          builtOptions.push(catItem);
          optIdx++;
        }
      }

      return { rows: builtRows, optionItems: builtOptions };
    }, [
      queryValue,
      currentItems,
      navStack.length,
      activeRecentIds,
      maxRecent,
      recentLabel,
      maxResults,
      filter,
      fuzzy
    ]);

    // Keep activeIndex pointing to first enabled item when results change
    useEffect(() => {
      const firstEnabled = optionItems.findIndex((it) => !it.disabled);
      setActiveIndex(firstEnabled >= 0 ? firstEnabled : -1);
    }, [queryValue, navStack.length, optionItems.length]);

    const executeItem = useCallback(
      (item: CommandPaletteActionItem) => {
        if (item.disabled) return;

        if (item.children && item.children.length > 0) {
          setNavStack((prev) => [...prev, item]);
          setQuery("");
          return;
        }

        if (trackRecent && controlledRecentIds === undefined) {
          setInternalRecentIds((prev) =>
            [item.id, ...prev.filter((x) => x !== item.id)].slice(0, maxRecent)
          );
        }

        item.onSelect?.(item);
        onSelect?.(item);

        const shouldClose =
          item.closeOnSelect !== undefined ? item.closeOnSelect : closeOnSelect;
        if (shouldClose) {
          setOpen(false);
        }
      },
      [
        trackRecent,
        controlledRecentIds,
        maxRecent,
        onSelect,
        closeOnSelect,
        setOpen,
        setQuery
      ]
    );

    const moveActive = useCallback(
      (direction: 1 | -1) => {
        if (optionItems.length === 0) return;
        const total = optionItems.length;
        let next = activeIndex;
        for (let step = 0; step < total; step++) {
          next = (next + direction + total) % total;
          if (!optionItems[next]?.disabled) {
            setActiveIndex(next);
            return;
          }
        }
      },
      [optionItems, activeIndex]
    );

    const handleInputKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        moveActive(1);
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        moveActive(-1);
      } else if (event.key === "Enter") {
        const activeItem =
          activeIndex >= 0 ? optionItems[activeIndex] : undefined;
        if (activeItem && !activeItem.disabled) {
          event.preventDefault();
          executeItem(activeItem);
        }
      } else if (
        event.key === "Backspace" &&
        queryValue === "" &&
        navStack.length > 0
      ) {
        event.preventDefault();
        setNavStack((prev) => prev.slice(0, -1));
      }
    };

    const { styleProps, restProps } = extractStyleProps(
      rest as Record<string, unknown>
    );
    const resolvedStyle = resolveStyleProps(styleProps, style);

    if (!isOpen) {
      return null;
    }

    const activeOption =
      activeIndex >= 0 ? optionItems[activeIndex] : undefined;
    const activeOptionId = activeOption
      ? `${dialogId}-opt-${activeIndex}`
      : undefined;

    const resolvedShortcutHint =
      shortcutHint !== undefined
        ? shortcutHint
        : shortcut
          ? isMac
            ? "⌘ K"
            : "Ctrl K"
          : null;

    return (
      <ThemedPortal>
        <FloatingOverlay
          lockScroll
          style={portalThemeVars}
          className={cn(COMMAND_PALETTE_OVERLAY_CLASSES, overlayClassName)}
        >
          <FloatingFocusManager
            context={context}
            modal
            initialFocus={inputRef}
            returnFocus
          >
            <div
              ref={mergedPanelRef}
              id={dialogId}
              aria-modal="true"
              aria-label={ariaLabel}
              style={{ ...portalThemeVars, ...resolvedStyle }}
              className={cn(
                COMMAND_PALETTE_PANEL_BASE_CLASSES,
                COMMAND_PALETTE_VARIANT_CLASSES[variant],
                COMMAND_PALETTE_SIZE_CLASSES[size],
                className
              )}
              {...getFloatingProps(restProps)}
            >
              {/* Search Header */}
              <div className="flex items-center gap-2.5 border-b border-[color:var(--dewix-color-border,#e2e8f0)] px-3.5 py-2.5">
                {navStack.length > 0 ? (
                  <button
                    type="button"
                    onClick={() => setNavStack((prev) => prev.slice(0, -1))}
                    aria-label="Back to previous commands"
                    className="inline-flex h-6 items-center gap-1 rounded-[var(--dewix-radius-sm,0.375rem)] bg-[color:var(--dewix-color-surface,#f1f5f9)] px-2 text-xs font-medium text-[color:var(--dewix-color-text-muted,#64748b)] hover:text-[color:var(--dewix-color-text,#0f172a)]"
                  >
                    ← {navStack[navStack.length - 1]?.label}
                  </button>
                ) : (
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 20 20"
                    fill="none"
                    className="h-4 w-4 shrink-0 text-[color:var(--dewix-color-text-muted,#64748b)]"
                  >
                    <path
                      d="M9 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12Zm4.5-1.5L17 17"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}

                <input
                  ref={inputRef}
                  type="text"
                  role="combobox"
                  aria-expanded="true"
                  aria-autocomplete="list"
                  aria-controls={listboxId}
                  aria-activedescendant={activeOptionId}
                  aria-label={ariaLabel}
                  value={queryValue}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={handleInputKeyDown}
                  placeholder={placeholder}
                  className="min-w-0 flex-1 bg-transparent text-inherit placeholder:text-[color:var(--dewix-color-text-muted,#64748b)] focus:outline-none"
                />

                {resolvedShortcutHint && (
                  <kbd className="hidden shrink-0 rounded-[var(--dewix-radius-sm,0.375rem)] border border-[color:var(--dewix-color-border,#e2e8f0)] bg-[color:var(--dewix-color-surface,#f8fafc)] px-1.5 py-0.5 font-mono text-[11px] text-[color:var(--dewix-color-text-muted,#64748b)] sm:inline-block">
                    {resolvedShortcutHint}
                  </kbd>
                )}
              </div>

              {/* Results Listbox */}
              <div
                id={listboxId}
                role="listbox"
                aria-label="Commands"
                data-hide-scrollbar={hideScrollbar ? "true" : undefined}
                className={cn(
                  "max-h-[min(60vh,380px)] overflow-y-auto p-2",
                  hideScrollbar && COMMAND_PALETTE_HIDE_SCROLLBAR_CLASSES
                )}
              >
                {loading ? (
                  loadingContent ?? (
                    <div className="py-8 text-center text-sm text-[color:var(--dewix-color-text-muted,#64748b)]">
                      Loading commands...
                    </div>
                  )
                ) : rows.length === 0 ? (
                  emptyContent ?? (
                    <div className="py-8 text-center text-sm text-[color:var(--dewix-color-text-muted,#64748b)]">
                      No matching commands found.
                    </div>
                  )
                ) : (
                  rows.map((row) => {
                    if (row.kind === "heading") {
                      return (
                        <div
                          key={row.key}
                          className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-[color:var(--dewix-color-text-muted,#64748b)] first:pt-1"
                        >
                          {row.label}
                        </div>
                      );
                    }

                    if (row.kind === "separator") {
                      return (
                        <hr
                          key={row.key}
                          className={cn(
                            "my-1.5 border-0 border-t border-[color:var(--dewix-color-border,#e2e8f0)]",
                            row.className
                          )}
                        />
                      );
                    }

                    const { item, optionIndex } = row;
                    const isActive = optionIndex === activeIndex;
                    const isDisabled = Boolean(item.disabled);
                    const isDestructive =
                      Boolean(item.destructive) ||
                      item.variant === "danger" ||
                      item.variant === "destructive";

                    const customNode = item.render
                      ? item.render({ active: isActive, query: queryValue })
                      : renderItem
                        ? renderItem(item, {
                            active: isActive,
                            query: queryValue
                          })
                        : null;

                    return (
                      <div
                        key={row.key}
                        id={`${dialogId}-opt-${optionIndex}`}
                        role="option"
                        aria-selected={isActive}
                        aria-disabled={isDisabled || undefined}
                        onMouseEnter={() => {
                          if (!isDisabled) {
                            setActiveIndex(optionIndex);
                          }
                        }}
                        onClick={() => executeItem(item)}
                        className={cn(
                          COMMAND_PALETTE_ITEM_BASE_CLASSES,
                          isActive &&
                            !isDisabled &&
                            COMMAND_PALETTE_ITEM_ACTIVE_CLASSES,
                          isDestructive &&
                            COMMAND_PALETTE_ITEM_DESTRUCTIVE_CLASSES,
                          isDisabled && COMMAND_PALETTE_ITEM_DISABLED_CLASSES,
                          item.className
                        )}
                      >
                        {customNode ?? (
                          <>
                            {item.icon && (
                              <span
                                aria-hidden="true"
                                className="flex h-5 w-5 shrink-0 items-center justify-center opacity-80"
                              >
                                {item.icon}
                              </span>
                            )}
                            <span className="flex min-w-0 flex-1 flex-col">
                              <span className="truncate font-medium">
                                {highlightText(
                                  item.label,
                                  queryValue,
                                  highlightMatches
                                )}
                              </span>
                              {item.description && (
                                <span className="truncate text-xs text-[color:var(--dewix-color-text-muted,#64748b)]">
                                  {highlightText(
                                    item.description,
                                    queryValue,
                                    highlightMatches
                                  )}
                                </span>
                              )}
                            </span>
                            {item.children && item.children.length > 0 && (
                              <span
                                aria-hidden="true"
                                className="text-xs text-[color:var(--dewix-color-text-muted,#64748b)]"
                              >
                                →
                              </span>
                            )}
                            {item.shortcut && (
                              <kbd className="ml-auto shrink-0 rounded-[var(--dewix-radius-sm,0.375rem)] border border-[color:var(--dewix-color-border,#e2e8f0)] bg-[color:var(--dewix-color-surface,#f8fafc)] px-1.5 py-0.5 font-mono text-[11px] text-[color:var(--dewix-color-text-muted,#64748b)]">
                                {item.shortcut}
                              </kbd>
                            )}
                          </>
                        )}
                      </div>
                    );
                  })
                )}
              </div>

              {/* Footer */}
              {footer !== false &&
                (footer ?? (
                  <div className="flex items-center justify-between gap-3 border-t border-[color:var(--dewix-color-border,#e2e8f0)] bg-[color:var(--dewix-color-surface,#f8fafc)] px-3.5 py-2 text-[11px] text-[color:var(--dewix-color-text-muted,#64748b)]">
                    <div className="flex items-center gap-3">
                      <span>↑↓ Navigate</span>
                      <span>↵ Select</span>
                      <span>Esc Close</span>
                    </div>
                  </div>
                ))}
            </div>
          </FloatingFocusManager>
        </FloatingOverlay>
      </ThemedPortal>
    );
  }
);

CommandPalette.displayName = "CommandPalette";
