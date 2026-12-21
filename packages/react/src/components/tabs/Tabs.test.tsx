import { createRef, StrictMode, useState } from "react";
import { renderToString } from "react-dom/server";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Tabs } from "./Tabs.js";
import type { TabsSize, TabsVariant } from "./Tabs.types.js";

afterEach(() => {
  cleanup();
});

describe("Tabs", () => {
  it("supports Simple API with ARIA relationships, icons, badges, closable tabs, and lazy panel rendering", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    render(
      <Tabs
        defaultValue="overview"
        items={[
          {
            value: "overview",
            label: "Overview",
            icon: <span data-testid="ov-icon">O</span>,
            badge: 3,
            content: <div>Overview content</div>
          },
          {
            value: "activity",
            label: "Activity",
            closable: true,
            onClose,
            content: <div>Activity content</div>
          },
          {
            value: "disabled",
            label: "Disabled",
            disabled: true,
            content: <div>Disabled content</div>
          }
        ]}
      />
    );

    const tablist = screen.getByRole("tablist");
    expect(tablist.getAttribute("aria-orientation")).toBe("horizontal");

    const overviewTab = screen.getByRole("tab", { name: /Overview/ });
    const activityTab = screen.getByRole("tab", { name: /Activity/ });
    const disabledTab = screen.getByRole("tab", { name: "Disabled" });

    expect(overviewTab.getAttribute("aria-selected")).toBe("true");
    expect(overviewTab.tabIndex).toBe(0);
    expect(activityTab.getAttribute("aria-selected")).toBe("false");
    expect(activityTab.tabIndex).toBe(-1);
    expect((disabledTab as HTMLButtonElement).disabled).toBe(true);

    const panel = screen.getByRole("tabpanel");
    expect(panel.getAttribute("aria-labelledby")).toBe(overviewTab.id);
    expect(overviewTab.getAttribute("aria-controls")).toBe(panel.id);
    expect(screen.getByText("Overview content")).toBeTruthy();
    expect(screen.queryByText("Activity content")).toBeNull();

    // Clicking close button calls onClose without activating Activity tab
    await user.click(screen.getByRole("button", { name: "Close Activity" }));
    expect(onClose).toHaveBeenCalledWith("activity");
    expect(overviewTab.getAttribute("aria-selected")).toBe("true");

    // Clicking Activity tab switches active panel
    await user.click(activityTab);
    expect(activityTab.getAttribute("aria-selected")).toBe("true");
    expect(screen.getByText("Activity content")).toBeTruthy();
    expect(screen.queryByText("Overview content")).toBeNull();
  });

  it("does not expose compound subcomponents and supports horizontal/vertical keyboard navigation, looping, and manual activation", async () => {
    const record = Tabs as unknown as Record<string, unknown>;
    expect(record.List).toBeUndefined();
    expect(record.Trigger).toBeUndefined();
    expect(record.Content).toBeUndefined();

    const user = userEvent.setup();

    // Automatic horizontal with loop={false}
    render(
      <Tabs
        defaultValue="t1"
        loop={false}
        items={[
          { value: "t1", label: "Tab 1", content: "Panel 1" },
          { value: "t2", label: "Tab 2", disabled: true, content: "Panel 2" },
          { value: "t3", label: "Tab 3", content: "Panel 3" }
        ]}
      />
    );

    const t1 = screen.getByRole("tab", { name: "Tab 1" });
    const t3 = screen.getByRole("tab", { name: "Tab 3" });

    t1.focus();
    await user.keyboard("{ArrowRight}");
    // Skips disabled t2 and activates t3
    expect(document.activeElement).toBe(t3);
    expect(t3.getAttribute("aria-selected")).toBe("true");

    // With loop={false}, ArrowRight at end stays on t3
    await user.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(t3);

    await user.keyboard("{Home}");
    expect(document.activeElement).toBe(t1);
    expect(t1.getAttribute("aria-selected")).toBe("true");

    await user.keyboard("{End}");
    expect(document.activeElement).toBe(t3);

    // Manual vertical with loop={true}
    cleanup();
    render(
      <Tabs
        defaultValue="t1"
        orientation="vertical"
        placement="top"
        activationMode="manual"
        loop
        items={[
          { value: "t1", label: "Tab 1", content: "Panel 1" },
          { value: "t3", label: "Tab 3", content: "Panel 3" }
        ]}
      />
    );

    expect(screen.getByRole("tablist").getAttribute("aria-orientation")).toBe("vertical");
    const vt1 = screen.getByRole("tab", { name: "Tab 1" });
    const vt3 = screen.getByRole("tab", { name: "Tab 3" });

    vt1.focus();
    await user.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(vt3);
    // Manual mode does NOT select on ArrowDown
    expect(vt1.getAttribute("aria-selected")).toBe("true");
    expect(vt3.getAttribute("aria-selected")).toBe("false");

    await user.keyboard("{Enter}");
    expect(vt3.getAttribute("aria-selected")).toBe("true");

    // Loop wraps from last back to first
    await user.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(vt1);
    await user.keyboard(" ");
    expect(vt1.getAttribute("aria-selected")).toBe("true");
  });

  it("supports controlled mode, keepMounted, disabled root, and graceful fallback when active tab is removed or disabled", async () => {
    const user = userEvent.setup();

    function DynamicTabs() {
      const [tabs, setTabs] = useState([
        { value: "a", label: "Alpha", content: "Alpha body", disabled: false },
        { value: "b", label: "Beta", content: "Beta body", disabled: false },
        { value: "c", label: "Gamma", content: "Gamma body", disabled: false }
      ]);

      return (
        <>
          <button
            type="button"
            onClick={() => setTabs((prev) => prev.filter((t) => t.value !== "b"))}
          >
            Remove Beta
          </button>
          <Tabs defaultValue="b" keepMounted items={tabs} />
        </>
      );
    }

    render(<DynamicTabs />);

    // keepMounted renders all panels, hiding inactive ones
    const panels = screen.getAllByRole("tabpanel", { hidden: true });
    expect(panels).toHaveLength(3);
    expect(screen.getByRole("tab", { name: "Beta" }).getAttribute("aria-selected")).toBe("true");

    // Removing active tab gracefully selects first enabled tab (Alpha)
    await user.click(screen.getByRole("button", { name: "Remove Beta" }));
    expect(screen.getByRole("tab", { name: "Alpha" }).getAttribute("aria-selected")).toBe("true");

    // Controlled mode + disabled root
    cleanup();
    const onValueChange = vi.fn();
    render(
      <Tabs
        value="one"
        onValueChange={onValueChange}
        disabled
        items={[
          { value: "one", label: "One", content: "1" },
          { value: "two", label: "Two", content: "2" }
        ]}
      />
    );
    await user.click(screen.getByRole("tab", { name: "Two" }));
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("supports all variants, sizes, fullWidth, ref forwarding, SSR, and StrictMode", () => {
    const variants: TabsVariant[] = ["underline", "pills", "enclosed", "soft", "segmented"];
    const sizes: TabsSize[] = ["sm", "md", "lg"];
    const rootRef = createRef<HTMLDivElement>();

    const { rerender } = render(
      <StrictMode>
        <Tabs
          ref={rootRef}
          defaultValue="a"
          variant="underline"
          size="md"
          fullWidth
          hideScrollbar
          items={[
            { value: "a", label: "A", content: "Content A" },
            { value: "b", label: "B", content: "Content B" }
          ]}
        />
      </StrictMode>
    );

    expect(rootRef.current).toBeInstanceOf(HTMLDivElement);
    expect(screen.getByRole("tablist").getAttribute("data-hide-scrollbar")).toBe("true");
    expect(screen.getByRole("tablist").className).toContain("[scrollbar-width:none]");

    for (const variant of variants) {
      for (const size of sizes) {
        rerender(
          <Tabs
            defaultValue="a"
            variant={variant}
            size={size}
            items={[
              { value: "a", label: "A", content: "Content A" },
              { value: "b", label: "B", content: "Content B" }
            ]}
          />
        );
        expect(rootRef.current || screen.getByRole("tablist")).toBeTruthy();
      }
    }

    const html = renderToString(
      <Tabs
        defaultValue="ssr"
        items={[{ value: "ssr", label: "SSR Tab", content: "SSR Panel" }]}
      />
    );
    expect(html).toContain("SSR Tab");
    expect(html).toContain("SSR Panel");
  });

  it("applies direct styling props with consumer style precedence", () => {
    const { container } = render(
      <Tabs
        defaultValue="a"
        background="#f1f5f9"
        radius="12px"
        style={{ background: "#e2e8f0" }}
        items={[{ value: "a", label: "Tab A", content: "Content A" }]}
      />
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root.style.background).toBe("rgb(226, 232, 240)");
    expect(root.style.borderRadius).toBe("12px");
  });
});
