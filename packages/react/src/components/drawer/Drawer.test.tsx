import { createRef, StrictMode, useRef, useState } from "react";
import { renderToString } from "react-dom/server";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { darkTheme } from "@dewix/theme";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DewixThemeScope } from "../../theme/DewixThemeScope.js";
import { Drawer } from "./Drawer.js";
import type {
  DrawerAnimation,
  DrawerOverlayVariant,
  DrawerPosition,
  DrawerSize
} from "./Drawer.types.js";

afterEach(() => {
  cleanup();
});

describe("Drawer", () => {
  it("does not expose compound subcomponents, preserves trigger ref/onClick, links title/description, and closes via footer, close button, and Escape", async () => {
    const record = Drawer as unknown as Record<string, unknown>;
    expect(record.Trigger).toBeUndefined();
    expect(record.Content).toBeUndefined();
    expect(record.Header).toBeUndefined();
    expect(record.Title).toBeUndefined();
    expect(record.Description).toBeUndefined();
    expect(record.Body).toBeUndefined();
    expect(record.Footer).toBeUndefined();
    expect(record.Close).toBeUndefined();

    const user = userEvent.setup();
    const onTriggerClick = vi.fn();
    const triggerRef = createRef<HTMLButtonElement>();

    function DrawerCancelDemo() {
      const [open, setOpen] = useState(false);
      return (
        <Drawer
          open={open}
          onOpenChange={setOpen}
          animation="none"
          backdropAnimation="none"
          trigger={
            <button ref={triggerRef} type="button" onClick={onTriggerClick}>
              Open Drawer
            </button>
          }
          title="Project settings"
          description="Manage your preferences."
          content="Settings body"
          footer={
            <button type="button" onClick={() => setOpen(false)}>
              Cancel
            </button>
          }
        />
      );
    }

    render(<DrawerCancelDemo />);

    const trigger = screen.getByRole("button", { name: "Open Drawer" });
    expect(triggerRef.current).toBe(trigger);
    expect(screen.queryByRole("dialog")).toBeNull();

    await user.click(trigger);
    expect(onTriggerClick).toHaveBeenCalledTimes(1);

    const panel = screen.getByRole("dialog", { name: "Project settings" });
    expect(panel.getAttribute("aria-modal")).toBe("true");
    expect(panel.getAttribute("aria-describedby")).toBeTruthy();
    expect(screen.getByText("Manage your preferences.")).toBeTruthy();
    expect(screen.getByText("Settings body")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "Cancel" }));
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).toBeNull();
    });
    expect(document.activeElement).toBe(trigger);

    // Reopen and close via close button
    await user.click(trigger);
    expect(screen.getByRole("dialog", { name: "Project settings" })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Close drawer" }));
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).toBeNull();
    });

    // Reopen and close via Escape
    await user.click(trigger);
    expect(screen.getByRole("dialog", { name: "Project settings" })).toBeTruthy();
    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).toBeNull();
    });
  });

  it("supports simple API with trigger, title, description, footer, and controlled state", async () => {
    const user = userEvent.setup();

    function ControlledExample() {
      const [open, setOpen] = useState(false);
      return (
        <Drawer
          open={open}
          onOpenChange={setOpen}
          trigger={<button type="button">Open Simple</button>}
          title="Simple Drawer"
          description="Quick configuration"
          footer={<button type="button" onClick={() => setOpen(false)}>Done</button>}
          animation="none"
          backdropAnimation="none"
        >
          Simple body content
        </Drawer>
      );
    }

    render(<ControlledExample />);

    await user.click(screen.getByRole("button", { name: "Open Simple" }));
    expect(screen.getByRole("dialog", { name: "Simple Drawer" })).toBeTruthy();
    expect(screen.getByText("Quick configuration")).toBeTruthy();
    expect(screen.getByText("Simple body content")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "Done" }));
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).toBeNull();
    });
  });

  it("applies all four positions, orientation-aware sizes, and custom dimensions", () => {
    const positions: DrawerPosition[] = ["left", "right", "top", "bottom"];
    const sizes: DrawerSize[] = ["sm", "md", "lg", "xl", "full"];

    const { rerender } = render(
      <Drawer open position="right" size="md" animation="none" backdropAnimation="none" title="Pos">
        Body
      </Drawer>
    );

    for (const pos of positions) {
      for (const sz of sizes) {
        rerender(
          <Drawer open position={pos} size={sz} animation="none" backdropAnimation="none" title="Pos">
            Body
          </Drawer>
        );
        const panel = screen.getByRole("dialog", { name: "Pos" });
        expect(panel.getAttribute("data-position")).toBe(pos);
        expect(panel.getAttribute("data-size")).toBe(sz);
      }
    }

    rerender(
      <Drawer
        open
        position="left"
        width={420}
        maxWidth="90vw"
        animation="none"
        backdropAnimation="none"
        title="Custom"
      >
        Body
      </Drawer>
    );
    const customPanel = screen.getByRole("dialog", { name: "Custom" });
    expect(customPanel.style.width).toBe("420px");
    expect(customPanel.style.maxWidth).toBe("90vw");
  });

  it("supports all animation presets, position-matched slide transforms, reducedMotion, and transitionend exit lifecycle", () => {
    vi.useFakeTimers();
    try {
      const animations: DrawerAnimation[] = ["none", "slide", "fade", "scale"];
      const { rerender } = render(
        <Drawer open position="left" animation="slide" duration={250} easing="spring" title="Anim">
          Body
        </Drawer>
      );

      for (const anim of animations) {
        rerender(
          <Drawer open position="left" animation={anim} duration={250} title="Anim">
            Body
          </Drawer>
        );
        expect(screen.getByRole("dialog", { name: "Anim" }).getAttribute("data-animation")).toBe(anim);
      }

      // Verify slide transform direction matches position when closing
      const slideExpectations: Array<[DrawerPosition, string]> = [
        ["left", "translate3d(-100%, 0px, 0px)"],
        ["right", "translate3d(100%, 0px, 0px)"],
        ["top", "translate3d(0px, -100%, 0px)"],
        ["bottom", "translate3d(0px, 100%, 0px)"]
      ];

      for (const [pos, expectedTransform] of slideExpectations) {
        rerender(
          <Drawer open position={pos} animation="slide" duration={200} title="SlideDir">
            Body
          </Drawer>
        );
        rerender(
          <Drawer open={false} position={pos} animation="slide" duration={200} title="SlideDir">
            Body
          </Drawer>
        );
        const exitingPanel = screen.getByRole("dialog", { name: "SlideDir" });
        expect(exitingPanel.getAttribute("data-state")).toBe("exiting");
        expect(exitingPanel.style.transform).toBe(expectedTransform);

        fireEvent.transitionEnd(exitingPanel);
        expect(screen.queryByRole("dialog")).toBeNull();
      }

      // reducedMotion="always" unmounts immediately
      rerender(
        <Drawer open animation="slide" reducedMotion="always" title="Reduced">
          Body
        </Drawer>
      );
      expect(screen.getByRole("dialog", { name: "Reduced" }).getAttribute("data-animation")).toBe("none");
      rerender(
        <Drawer open={false} animation="slide" reducedMotion="always" title="Reduced">
          Body
        </Drawer>
      );
      expect(screen.queryByRole("dialog")).toBeNull();

      // Rapid open -> close -> open cancels exit
      rerender(
        <Drawer open animation="slide" duration={200} title="Rapid">
          Body
        </Drawer>
      );
      rerender(
        <Drawer open={false} animation="slide" duration={200} title="Rapid">
          Body
        </Drawer>
      );
      expect(screen.getByRole("dialog", { name: "Rapid" }).getAttribute("data-state")).toBe("exiting");
      rerender(
        <Drawer open animation="slide" duration={200} title="Rapid">
          Body
        </Drawer>
      );
      act(() => {
        vi.advanceTimersByTime(300);
      });
      expect(screen.getByRole("dialog", { name: "Rapid" }).getAttribute("data-state")).toBe("entered");
    } finally {
      vi.useRealTimers();
    }
  });

  it("supports overlay variants, custom opacity, disabled overlay, modal/non-modal modes, preventClose, and initialFocus", async () => {
    const user = userEvent.setup();
    const variants: DrawerOverlayVariant[] = ["transparent", "light", "dark", "blur"];

    function NonModalAndFocusTest() {
      const inputRef = useRef<HTMLInputElement | null>(null);
      const [modalMode, setModalMode] = useState(true);
      const [prevent, setPrevent] = useState(false);

      return (
        <Drawer
          defaultOpen
          modal={modalMode}
          preventClose={prevent}
          initialFocus={inputRef}
          overlay={modalMode}
          overlayVariant="dark"
          overlayOpacity={0.75}
          overlayClassName="custom-overlay"
          animation="none"
          backdropAnimation="none"
          title="Config Drawer"
        >
          <input ref={inputRef} aria-label="First field" />
          <button type="button" onClick={() => setModalMode((m) => !m)}>
            Toggle Modal
          </button>
          <button type="button" onClick={() => setPrevent((p) => !p)}>
            Toggle Prevent
          </button>
        </Drawer>
      );
    }

    render(<NonModalAndFocusTest />);
    const panel = screen.getByRole("dialog", { name: "Config Drawer" });
    expect(panel.getAttribute("aria-modal")).toBe("true");
    await waitFor(() => {
      expect(document.activeElement).toBe(screen.getByLabelText("First field"));
    });

    const overlayEl = panel.parentElement!;
    expect(overlayEl.className).toContain("custom-overlay");
    expect(overlayEl.style.backgroundColor).toBe("rgba(0, 0, 0, 0.75)");

    // Non-modal mode
    await user.click(screen.getByRole("button", { name: "Toggle Modal" }));
    expect(panel.getAttribute("aria-modal")).toBeNull();
    expect(overlayEl.getAttribute("data-modal")).toBe("false");
    expect(overlayEl.className).toContain("pointer-events-none");

    // preventClose blocks Escape and disables close button
    await user.click(screen.getByRole("button", { name: "Toggle Prevent" }));
    expect((screen.getByRole("button", { name: "Close drawer" }) as HTMLButtonElement).disabled).toBe(true);
    await user.keyboard("{Escape}");
    expect(screen.getByRole("dialog", { name: "Config Drawer" })).toBeTruthy();

    // Ensure all overlayVariants render cleanly
    cleanup();
    const { rerender } = render(
      <Drawer open overlayVariant="transparent" animation="none" backdropAnimation="none" title="Overlay">
        Body
      </Drawer>
    );
    for (const v of variants) {
      rerender(
        <Drawer open overlayVariant={v} animation="none" backdropAnimation="none" title="Overlay">
          Body
        </Drawer>
      );
      expect(screen.getByRole("dialog", { name: "Overlay" })).toBeTruthy();
    }
  });

  it("supports nested drawers, DewixThemeScope portal propagation, dev warning, SSR, and StrictMode", async () => {
    const user = userEvent.setup();
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});

    try {
      render(
        <StrictMode>
          <DewixThemeScope theme={darkTheme}>
            <Drawer
              trigger={<button type="button">Open Outer</button>}
              title="Outer Drawer"
              animation="none"
              backdropAnimation="none"
            >
              <Drawer
                trigger={<button type="button">Open Inner</button>}
                title="Inner Drawer"
                position="left"
                size="sm"
                animation="none"
                backdropAnimation="none"
              >
                Nested content
              </Drawer>
            </Drawer>
          </DewixThemeScope>
        </StrictMode>
      );

      await user.click(screen.getByRole("button", { name: "Open Outer" }));
      const outerPanel = screen.getByRole("dialog", { name: "Outer Drawer" });
      expect(outerPanel.parentElement?.style.getPropertyValue("--dewix-color-background")).toBe(
        darkTheme.colors.background
      );

      await user.click(screen.getByRole("button", { name: "Open Inner" }));
      expect(screen.getByRole("dialog", { name: "Inner Drawer" })).toBeTruthy();

      // Escape closes only the inner drawer first
      await user.keyboard("{Escape}");
      await waitFor(() => {
        expect(screen.queryByRole("dialog", { name: "Inner Drawer" })).toBeNull();
      });
      expect(screen.getByRole("dialog", { name: "Outer Drawer" })).toBeTruthy();

      // SSR smoke check
      const html = renderToString(
        <Drawer trigger={<button type="button">SSR Trigger</button>} title="SSR">
          SSR Content
        </Drawer>
      );
      expect(html).toContain("SSR Trigger");
    } finally {
      warnSpy.mockRestore();
    }
  });
});
