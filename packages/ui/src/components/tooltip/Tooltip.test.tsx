import { createRef, StrictMode, useState } from "react";
import { renderToString } from "react-dom/server";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { darkTheme } from "@dewix/theme";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DewixThemeScope } from "../../theme/DewixThemeScope.js";
import { Tooltip } from "./Tooltip.js";
import type {
  TooltipAlign,
  TooltipPlacement,
  TooltipSize,
  TooltipVariant
} from "./Tooltip.types.js";

afterEach(() => {
  cleanup();
});

describe("Tooltip", () => {
  it("opens on hover and focus in hover-focus mode, preserves trigger ref/onClick/aria-describedby, and closes on Escape", async () => {
    const user = userEvent.setup();
    const onTriggerClick = vi.fn();
    const onEscape = vi.fn();
    const btnRef = createRef<HTMLButtonElement>();

    render(
      <div>
        <Tooltip
          id="save-tip"
          content="Save your changes"
          delay={0}
          closeDelay={0}
          onEscape={onEscape}
        >
          <button
            ref={btnRef}
            type="button"
            aria-describedby="extra-desc"
            onClick={onTriggerClick}
          >
            Save
          </button>
        </Tooltip>
        <span id="extra-desc">Extra</span>
      </div>
    );

    const btn = screen.getByRole("button", { name: "Save" });
    expect(btnRef.current).toBe(btn);
    expect(screen.queryByRole("tooltip")).toBeNull();

    await user.click(btn);
    expect(onTriggerClick).toHaveBeenCalledTimes(1);

    // Focus opens tooltip
    btn.focus();
    const tooltip = await screen.findByRole("tooltip");
    expect(tooltip.textContent).toContain("Save your changes");
    expect(tooltip.id).toBe("save-tip");
    expect(btn.getAttribute("aria-describedby")).toContain("extra-desc");
    expect(btn.getAttribute("aria-describedby")).toContain("save-tip");

    // Escape closes tooltip and fires onEscape
    await user.keyboard("{Escape}");
    expect(onEscape).toHaveBeenCalledTimes(1);
    await waitFor(() => {
      expect(screen.queryByRole("tooltip")).toBeNull();
    });

    // Hover opens tooltip
    await user.unhover(btn);
    await user.hover(btn);
    expect(await screen.findByRole("tooltip")).toBeTruthy();
  });

  it("supports click trigger, controlled open state, defaultOpen, and disabled", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();

    function ControlledTooltip() {
      const [open, setOpen] = useState(false);
      return (
        <Tooltip
          trigger="click"
          open={open}
          onOpenChange={(next) => {
            onOpenChange(next);
            setOpen(next);
          }}
          content="Controlled content"
        >
          <button type="button">Controlled</button>
        </Tooltip>
      );
    }

    render(
      <div>
        <ControlledTooltip />
        <Tooltip defaultOpen content="Initial open" arrow={false}>
          <button type="button">Default</button>
        </Tooltip>
        <Tooltip disabled trigger="click" content="Never shown">
          <button type="button">Disabled Tip</button>
        </Tooltip>
      </div>
    );

    expect(screen.getByText("Initial open")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "Disabled Tip" }));
    expect(screen.queryByText("Never shown")).toBeNull();

    await user.click(screen.getByRole("button", { name: "Controlled" }));
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(screen.getByText("Controlled content")).toBeTruthy();
  });

  it("supports all placements, alignments, variants, sizes, maxWidth, interactive, portal theme scope, SSR, and StrictMode", () => {
    const placements: TooltipPlacement[] = ["top", "bottom", "left", "right"];
    const aligns: TooltipAlign[] = ["start", "center", "end"];
    const variants: TooltipVariant[] = ["dark", "light", "auto"];
    const sizes: TooltipSize[] = ["sm", "md", "lg"];

    for (const placement of placements) {
      for (const align of aligns) {
        const { unmount } = render(
          <Tooltip
            defaultOpen
            placement={placement}
            align={align}
            content={`${placement}-${align}`}
          >
            <button type="button">Trigger</button>
          </Tooltip>
        );
        expect(screen.getByText(`${placement}-${align}`)).toBeTruthy();
        unmount();
      }
    }

    for (const variant of variants) {
      for (const size of sizes) {
        const { unmount } = render(
          <Tooltip
            defaultOpen
            variant={variant}
            size={size}
            content={`${variant}-${size}`}
          >
            <button type="button">Trigger</button>
          </Tooltip>
        );
        expect(screen.getByText(`${variant}-${size}`)).toBeTruthy();
        unmount();
      }
    }

    render(
      <StrictMode>
        <DewixThemeScope theme={darkTheme}>
          <Tooltip
            defaultOpen
            variant="auto"
            interactive
            maxWidth={200}
            className="custom-tip"
            content="Interactive Tip"
          >
            <button type="button">Dark Trigger</button>
          </Tooltip>
        </DewixThemeScope>
      </StrictMode>
    );

    const tip = screen.getByRole("tooltip");
    expect(tip.className).toContain("custom-tip");
    expect(tip.style.maxWidth).toBe("200px");
    expect(tip.style.pointerEvents).toBe("auto");
    expect(tip.style.getPropertyValue("--dewix-color-surface")).toBe("#1e293b");

    const ssrHtml = renderToString(
      <Tooltip content="SSR Tip">
        <button type="button">SSR</button>
      </Tooltip>
    );
    expect(ssrHtml).toContain("SSR");

    const tipRef = createRef<HTMLElement>();
    render(
      <Tooltip ref={tipRef} content="Ref Tip">
        <button type="button">Ref Trigger</button>
      </Tooltip>
    );
    expect(tipRef.current).toBe(screen.getByRole("button", { name: "Ref Trigger" }));
  });
});
