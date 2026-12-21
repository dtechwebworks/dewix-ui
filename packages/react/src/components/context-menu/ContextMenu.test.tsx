import { createRef, StrictMode, useState } from "react";
import { renderToString } from "react-dom/server";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ContextMenu } from "./ContextMenu.js";
import type { ContextMenuItemConfig } from "./ContextMenu.types.js";

afterEach(() => {
  vi.useRealTimers();
  cleanup();
});

const SAMPLE_ITEMS: ContextMenuItemConfig[] = [
  { id: "open", label: "Open", shortcut: "Enter" },
  { id: "rename", label: "Rename", shortcut: "F2" },
  { type: "separator" },
  {
    id: "share",
    label: "Share",
    children: [
      { id: "copy-link", label: "Copy Link" },
      { id: "email", label: "Email" }
    ]
  },
  { id: "locked", label: "Locked Action", disabled: true },
  { id: "delete", label: "Delete", destructive: true }
];

describe("ContextMenu", () => {
  it("is strictly data-driven with no compound subcomponents", () => {
    const record = ContextMenu as unknown as Record<string, unknown>;
    expect(record.Trigger).toBeUndefined();
    expect(record.Content).toBeUndefined();
    expect(record.Item).toBeUndefined();
    expect(record.Separator).toBeUndefined();
  });

  it("opens on right-click at pointer coordinates, prevents native context menu on target only, executes callbacks, and dismisses on Escape/outside click", async () => {
    const user = userEvent.setup();
    const onOpen = vi.fn();
    const onGlobalSelect = vi.fn();

    const items: ContextMenuItemConfig[] = SAMPLE_ITEMS.map((it) =>
      it.type !== "separator" && it.id === "open"
        ? { ...it, onSelect: onOpen }
        : it
    );

    render(
      <div>
        <ContextMenu items={items} onSelect={onGlobalSelect}>
          <div data-testid="target">Right-click this file</div>
        </ContextMenu>
        <div data-testid="outside">Outside area</div>
      </div>
    );

    const target = screen.getByTestId("target");
    const outside = screen.getByTestId("outside");

    // Native context menu on outside is NOT prevented
    const outsideEvt = new MouseEvent("contextmenu", {
      bubbles: true,
      cancelable: true
    });
    outside.dispatchEvent(outsideEvt);
    expect(outsideEvt.defaultPrevented).toBe(false);
    expect(screen.queryByRole("menu")).toBeNull();

    // Right-click on target prevents default and opens menu
    const targetEvt = new MouseEvent("contextmenu", {
      bubbles: true,
      cancelable: true,
      clientX: 140,
      clientY: 220
    });
    target.dispatchEvent(targetEvt);
    expect(targetEvt.defaultPrevented).toBe(true);

    const menu = await screen.findByRole("menu");
    expect(menu).toBeTruthy();
    expect(screen.getByRole("menuitem", { name: /Open/i })).toBeTruthy();
    expect(screen.getByRole("menuitem", { name: /Share/i })).toBeTruthy();

    // Select Open
    await user.click(screen.getByRole("menuitem", { name: /Open/i }));
    expect(onOpen).toHaveBeenCalledTimes(1);
    expect(onGlobalSelect).toHaveBeenCalledTimes(1);
    await waitFor(() => {
      expect(screen.queryByRole("menu")).toBeNull();
    });

    // Reopen and dismiss with Escape
    fireEvent.contextMenu(target, { clientX: 50, clientY: 60 });
    expect(await screen.findByRole("menu")).toBeTruthy();
    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("menu")).toBeNull();
    });

    // Reopen and dismiss on outside click
    fireEvent.contextMenu(target, { clientX: 50, clientY: 60 });
    expect(await screen.findByRole("menu")).toBeTruthy();
    await user.click(outside);
    await waitFor(() => {
      expect(screen.queryByRole("menu")).toBeNull();
    });
  });

  it("supports click and both trigger modes, checkbox items, radio groups, and controlled state", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    const onRadioChange = vi.fn();

    function ControlledDemo() {
      const [open, setOpen] = useState(false);
      const [pinned, setPinned] = useState(false);
      const [sort, setSort] = useState("name");

      return (
        <ContextMenu
          open={open}
          onOpenChange={(next) => setOpen(next)}
          trigger="both"
          items={[
            {
              type: "checkbox",
              label: "Pin to top",
              checked: pinned,
              onCheckedChange: (val) => {
                onCheckedChange(val);
                setPinned(val);
              }
            },
            { type: "separator" },
            {
              type: "radio-group",
              value: sort,
              onValueChange: (val) => {
                onRadioChange(val);
                setSort(val);
              },
              items: [
                { value: "name", label: "Sort by Name" },
                { value: "date", label: "Sort by Date" }
              ]
            }
          ]}
        >
          <button type="button">Both Trigger</button>
        </ContextMenu>
      );
    }

    render(<ControlledDemo />);
    const btn = screen.getByRole("button", { name: "Both Trigger" });

    // Left click opens in "both" mode
    await user.click(btn);
    expect(await screen.findByRole("menu")).toBeTruthy();

    await user.click(screen.getByRole("menuitemcheckbox", { name: "Pin to top" }));
    expect(onCheckedChange).toHaveBeenCalledWith(true);

    // Reopen via right-click and test radio group
    fireEvent.contextMenu(btn, { clientX: 100, clientY: 100 });
    await user.click(await screen.findByRole("menuitemradio", { name: "Sort by Date" }));
    expect(onRadioChange).toHaveBeenCalledWith("date");
  });

  it("supports touch long-press activation and cancels on scroll or movement", () => {
    vi.useFakeTimers();

    render(
      <ContextMenu longPressDelay={400} items={SAMPLE_ITEMS}>
        <div data-testid="touch-target">Touch me</div>
      </ContextMenu>
    );

    const target = screen.getByTestId("touch-target");

    // Touch start + scroll cancels long-press
    fireEvent.touchStart(target, {
      touches: [{ clientX: 80, clientY: 120 }]
    });
    fireEvent.scroll(window);
    act(() => {
      vi.advanceTimersByTime(450);
    });
    expect(screen.queryByRole("menu")).toBeNull();

    // Touch start without scroll/move opens after delay
    fireEvent.touchStart(target, {
      touches: [{ clientX: 80, clientY: 120 }]
    });
    act(() => {
      vi.advanceTimersByTime(450);
    });
    expect(screen.getByRole("menu")).toBeTruthy();
  });

  it("supports styling precedence, StrictMode, and SSR", () => {
    const html = renderToString(
      <ContextMenu items={SAMPLE_ITEMS}>
        <div>SSR Target</div>
      </ContextMenu>
    );
    expect(html).toContain("SSR Target");

    const targetRef = createRef<HTMLElement>();
    render(
      <StrictMode>
        <ContextMenu
          ref={targetRef}
          defaultOpen
          position={{ x: 60, y: 80 }}
          variant="elevated"
          size="lg"
          background="#0f172a"
          color="#f8fafc"
          borderColor="#334155"
          radius="14px"
          style={{ background: "#1e1b4b" }}
          items={SAMPLE_ITEMS}
        >
          <div>Styled Target</div>
        </ContextMenu>
      </StrictMode>
    );

    const menu = screen.getByRole("menu");
    expect(menu.style.background).toBe("rgb(30, 27, 75)");
    expect(menu.style.color).toBe("rgb(248, 250, 252)");
    expect(menu.style.borderColor).toBe("rgb(51, 65, 85)");
    expect(menu.style.borderRadius).toBe("14px");
    expect(targetRef.current).toBeInstanceOf(HTMLDivElement);
  });
});
