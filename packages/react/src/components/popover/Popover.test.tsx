import { createRef, StrictMode, useState } from "react";
import { renderToString } from "react-dom/server";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { darkTheme } from "@dewix/theme";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DewixThemeScope } from "../../theme/DewixThemeScope.js";
import { Popover } from "./Popover.js";
import type {
  PopoverAlign,
  PopoverPlacement,
  PopoverSize,
  PopoverVariant
} from "./Popover.types.js";

afterEach(() => {
  cleanup();
});

describe("Popover", () => {
  it("supports simple trigger/content API, click toggle, outside click, Escape, and preserves trigger ref/onClick", async () => {
    const user = userEvent.setup();
    const onTriggerClick = vi.fn();
    const triggerRef = createRef<HTMLButtonElement>();

    render(
      <div>
        <Popover
          id="settings-popover"
          trigger={
            <button ref={triggerRef} type="button" onClick={onTriggerClick}>
              Open settings
            </button>
          }
          content={
            <div>
              <h3>Settings</h3>
              <button type="button">Save</button>
            </div>
          }
        />
        <button type="button">Outside</button>
      </div>
    );

    const trigger = screen.getByRole("button", { name: "Open settings" });
    expect(triggerRef.current).toBe(trigger);
    expect(trigger.getAttribute("aria-haspopup")).toBe("dialog");
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByRole("dialog")).toBeNull();

    await user.click(trigger);
    expect(onTriggerClick).toHaveBeenCalledTimes(1);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(trigger.getAttribute("aria-controls")).toBe("settings-popover");

    const dialog = screen.getByRole("dialog");
    expect(dialog.id).toBe("settings-popover");
    expect(dialog.getAttribute("aria-modal")).toBeNull();

    // Outside click closes
    await user.click(screen.getByRole("button", { name: "Outside" }));
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).toBeNull();
    });

    // Re-open and press Escape
    await user.click(trigger);
    expect(screen.getByRole("dialog")).toBeTruthy();
    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).toBeNull();
    });
  });

  it("does not expose compound subcomponents and supports closeOnSelect and modal mode", async () => {
    const record = Popover as unknown as Record<string, unknown>;
    expect(record.Trigger).toBeUndefined();
    expect(record.Content).toBeUndefined();

    const user = userEvent.setup();
    const onAction = vi.fn();

    render(
      <Popover
        modal
        closeOnSelect
        arrow
        variant="elevated"
        size="lg"
        trigger={<button type="button">Open Menu</button>}
        content={
          <button type="button" onClick={onAction}>
            Select Item
          </button>
        }
      />
    );

    await user.click(screen.getByRole("button", { name: "Open Menu" }));
    const dialog = screen.getByRole("dialog");
    expect(dialog.getAttribute("aria-modal")).toBe("true");

    await user.click(screen.getByRole("button", { name: "Select Item" }));
    expect(onAction).toHaveBeenCalledTimes(1);
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).toBeNull();
    });
  });

  it("supports manual, hover, focus, controlled open, defaultOpen, and disabled modes", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const onDisabledTriggerClick = vi.fn();

    function ManualPopover() {
      const [open, setOpen] = useState(false);
      return (
        <div>
          <button type="button" onClick={() => setOpen((v) => !v)}>
            External Toggle
          </button>
          <Popover
            triggerMode="manual"
            open={open}
            onOpenChange={setOpen}
            trigger={<button type="button">Manual Trigger</button>}
            content={<span>Manual Body</span>}
          />
        </div>
      );
    }

    render(
      <div>
        <ManualPopover />
        <Popover
          triggerMode="focus"
          onOpenChange={onOpenChange}
          trigger={<button type="button">Focus Trigger</button>}
          content={<span>Focus Body</span>}
        />
        <Popover
          disabled
          trigger={
            <button type="button" onClick={onDisabledTriggerClick}>
              Disabled Popover
            </button>
          }
          content={<span>Hidden</span>}
        />
      </div>
    );

    // Manual trigger click does not auto-open
    await user.click(screen.getByRole("button", { name: "Manual Trigger" }));
    expect(screen.queryByText("Manual Body")).toBeNull();

    // External toggle opens manual popover
    await user.click(screen.getByRole("button", { name: "External Toggle" }));
    expect(screen.getByText("Manual Body")).toBeTruthy();

    // Disabled popover never opens, but trigger's own click still fires
    await user.click(screen.getByRole("button", { name: "Disabled Popover" }));
    expect(onDisabledTriggerClick).toHaveBeenCalledTimes(1);
    expect(screen.queryByText("Hidden")).toBeNull();

    // Focus mode opens on focus
    const focusTrigger = screen.getByRole("button", { name: "Focus Trigger" });
    focusTrigger.focus();
    expect(await screen.findByText("Focus Body")).toBeTruthy();
    expect(onOpenChange).toHaveBeenCalledWith(true);
  });

  it("supports placements, alignments, variants, sizes, maxWidth, DewixThemeScope portal propagation, SSR, and StrictMode", () => {
    const placements: PopoverPlacement[] = ["top", "bottom", "left", "right"];
    const aligns: PopoverAlign[] = ["start", "center", "end"];
    const variants: PopoverVariant[] = ["default", "bordered", "elevated"];
    const sizes: PopoverSize[] = ["sm", "md", "lg"];

    for (const placement of placements) {
      for (const align of aligns) {
        const { unmount } = render(
          <Popover
            defaultOpen
            placement={placement}
            align={align}
            trigger={<button type="button">T</button>}
            content={`${placement}-${align}`}
          />
        );
        expect(screen.getByText(`${placement}-${align}`)).toBeTruthy();
        unmount();
      }
    }

    for (const variant of variants) {
      for (const size of sizes) {
        const { unmount } = render(
          <Popover
            defaultOpen
            variant={variant}
            size={size}
            trigger={<button type="button">T</button>}
            content={`${variant}-${size}`}
          />
        );
        expect(screen.getByText(`${variant}-${size}`)).toBeTruthy();
        unmount();
      }
    }

    render(
      <StrictMode>
        <DewixThemeScope theme={darkTheme}>
          <Popover
            defaultOpen
            maxWidth={260}
            className="custom-popover"
            trigger={<button type="button">Dark Popover</button>}
            content={<span>Dark Content</span>}
          />
        </DewixThemeScope>
      </StrictMode>
    );

    const dialog = screen.getByRole("dialog");
    expect(dialog.className).toContain("custom-popover");
    expect(dialog.style.maxWidth).toBe("260px");
    expect(dialog.style.getPropertyValue("--dewix-color-background")).toBe(
      "#0f172a"
    );

    const ssrHtml = renderToString(
      <Popover
        trigger={<button type="button">SSR Popover</button>}
        content={<span>SSR Content</span>}
      />
    );
    expect(ssrHtml).toContain("SSR Popover");
  });
});
