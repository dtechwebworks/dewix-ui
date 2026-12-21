import { createRef, StrictMode, useState } from "react";
import { renderToString } from "react-dom/server";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MegaMenu } from "./MegaMenu.js";
import type { MegaMenuCategory, MegaMenuSection } from "./MegaMenu.types.js";

afterEach(() => {
  cleanup();
});

const SAMPLE_SECTIONS: MegaMenuSection[] = [
  {
    id: "platform",
    title: "Platform",
    description: "Core building blocks",
    items: [
      { id: "analytics", label: "Analytics", description: "Real-time insights", href: "#analytics" },
      { id: "automation", label: "Automation", href: "#automation", badge: <span>New</span> },
      { type: "separator" },
      { id: "legacy", label: "Legacy API", href: "#legacy", disabled: true }
    ]
  },
  {
    id: "solutions",
    title: "Solutions",
    groups: [
      {
        title: "By Team",
        items: [
          { id: "eng", label: "Engineering", href: "#eng" },
          { id: "design", label: "Design Systems", href: "#design" }
        ]
      }
    ]
  }
];

const SAMPLE_CATEGORIES: MegaMenuCategory[] = [
  {
    id: "cloud",
    label: "Cloud",
    sections: [
      {
        title: "Compute",
        items: [{ id: "vms", label: "Virtual Machines", href: "#vms" }]
      }
    ]
  },
  {
    id: "ai",
    label: "AI & ML",
    sections: [
      {
        title: "Models",
        items: [{ id: "studio", label: "Model Studio", href: "#studio" }]
      }
    ]
  }
];

describe("MegaMenu", () => {
  it("supports uncontrolled click open, multi-column sections, item callbacks, Escape, and outside dismissal", async () => {
    const user = userEvent.setup();
    const onItemSelect = vi.fn();
    const onAnalyticsClick = vi.fn((e) => e.preventDefault());
    const onLegacyClick = vi.fn();
    const triggerRef = createRef<HTMLButtonElement>();

    render(
      <div>
        <MegaMenu
          id="products-megamenu"
          trigger={<button ref={triggerRef} type="button">Products</button>}
          sections={[
            {
              ...SAMPLE_SECTIONS[0]!,
              items: [
                {
                  id: "analytics",
                  label: "Analytics",
                  description: "Real-time insights",
                  href: "#analytics",
                  onClick: onAnalyticsClick
                },
                {
                  id: "legacy",
                  label: "Legacy API",
                  disabled: true,
                  onClick: onLegacyClick
                }
              ]
            },
            SAMPLE_SECTIONS[1]!
          ]}
          onItemSelect={onItemSelect}
          closeOnSelect
        />
        <button type="button">Outside</button>
      </div>
    );

    const trigger = screen.getByRole("button", { name: "Products" });
    expect(triggerRef.current).toBe(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByRole("navigation", { name: "Mega menu" })).toBeNull();

    await user.click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(trigger.getAttribute("aria-controls")).toBe("products-megamenu");

    const nav = screen.getByRole("navigation", { name: "Mega menu" });
    expect(nav).toBeTruthy();
    // Avoid unnecessary ARIA menu roles on ordinary website navigation links
    expect(screen.queryByRole("menu")).toBeNull();
    expect(screen.queryByRole("menuitem")).toBeNull();

    const analyticsLink = screen.getByRole("link", { name: /Analytics/i });
    expect(analyticsLink.getAttribute("href")).toBe("#analytics");

    const legacyBtn = screen.getByRole("button", { name: "Legacy API" });
    expect((legacyBtn as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(legacyBtn);
    expect(onLegacyClick).not.toHaveBeenCalled();

    // Selecting Analytics triggers callbacks and closes menu
    await user.click(analyticsLink);
    expect(onAnalyticsClick).toHaveBeenCalledTimes(1);
    expect(onItemSelect).toHaveBeenCalledTimes(1);
    await waitFor(() => {
      expect(screen.queryByRole("navigation", { name: "Mega menu" })).toBeNull();
    });

    // Reopen and dismiss via Escape with focus restoration
    await user.click(trigger);
    expect(screen.getByRole("navigation", { name: "Mega menu" })).toBeTruthy();
    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("navigation", { name: "Mega menu" })).toBeNull();
      expect(document.activeElement).toBe(trigger);
    });

    // Reopen and dismiss via outside click
    await user.click(trigger);
    expect(screen.getByRole("navigation", { name: "Mega menu" })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Outside" }));
    await waitFor(() => {
      expect(screen.queryByRole("navigation", { name: "Mega menu" })).toBeNull();
    });
  });

  it("supports controlled open state, category switching, and featured cards", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();

    function ControlledDemo() {
      const [open, setOpen] = useState(false);
      return (
        <MegaMenu
          open={open}
          onOpenChange={(next) => {
            onOpenChange(next);
            setOpen(next);
          }}
          layout="category"
          trigger={<button type="button">Explore</button>}
          categories={SAMPLE_CATEGORIES}
          featured={{
            title: "2026 Release",
            description: "Discover what is new.",
            href: "#release",
            linkLabel: "Read more"
          }}
        />
      );
    }

    render(<ControlledDemo />);
    await user.click(screen.getByRole("button", { name: "Explore" }));
    expect(onOpenChange).toHaveBeenCalledWith(true);

    expect(screen.getByRole("link", { name: /Virtual Machines/i })).toBeTruthy();
    expect(screen.getByRole("link", { name: /2026 Release/i })).toBeTruthy();

    // Switch category without closing menu
    await user.click(screen.getByRole("tab", { name: "AI & ML" }));
    expect(screen.getByRole("link", { name: /Model Studio/i })).toBeTruthy();
  });

  it("supports hover and focus activation plus keyboard arrow/Home/End navigation", async () => {
    const user = userEvent.setup();

    const { rerender } = render(
      <MegaMenu
        triggerMode="hover"
        openDelay={0}
        closeDelay={0}
        trigger={<button type="button">Hover Menu</button>}
        items={[
          { label: "First", href: "#first" },
          { label: "Second", href: "#second" },
          { label: "Third", href: "#third" }
        ]}
      />
    );

    const hoverTrigger = screen.getByRole("button", { name: "Hover Menu" });
    await user.hover(hoverTrigger);
    await waitFor(() => {
      expect(screen.getByRole("link", { name: "First" })).toBeTruthy();
    });
    await user.unhover(hoverTrigger);
    await waitFor(() => {
      expect(screen.queryByRole("link", { name: "First" })).toBeNull();
    });

    cleanup();

    render(
      <MegaMenu
        triggerMode="focus"
        trigger={<button type="button">Focus Menu</button>}
        items={[
          { label: "First", href: "#first" },
          { label: "Second", href: "#second" },
          { label: "Third", href: "#third" }
        ]}
      />
    );

    const focusTrigger = screen.getByRole("button", { name: "Focus Menu" });
    fireEvent.focus(focusTrigger);
    await waitFor(() => {
      expect(screen.getByRole("link", { name: "First" })).toBeTruthy();
    });

    const firstLink = screen.getByRole("link", { name: "First" });
    const secondLink = screen.getByRole("link", { name: "Second" });
    const thirdLink = screen.getByRole("link", { name: "Third" });

    firstLink.focus();
    expect(document.activeElement).toBe(firstLink);

    fireEvent.keyDown(firstLink, { key: "ArrowDown" });
    expect(document.activeElement).toBe(secondLink);

    fireEvent.keyDown(secondLink, { key: "End" });
    expect(document.activeElement).toBe(thirdLink);

    fireEvent.keyDown(thirdLink, { key: "Home" });
    expect(document.activeElement).toBe(firstLink);
  });

  it("does not expose compound subcomponents and supports direct styling props precedence, StrictMode, and SSR", () => {
    const record = MegaMenu as unknown as Record<string, unknown>;
    expect(record.Trigger).toBeUndefined();
    expect(record.Content).toBeUndefined();

    const html = renderToString(
      <MegaMenu
        trigger={<button type="button">SSR Menu</button>}
        sections={SAMPLE_SECTIONS}
      />
    );
    expect(html).toContain("SSR Menu");

    render(
      <StrictMode>
        <MegaMenu
          defaultOpen
          background="#1e1b4b"
          color="#e0e7ff"
          radius="16px"
          padding="20px"
          style={{ background: "#312e81" }}
          trigger={<button type="button">Styled</button>}
          content={
            <div data-testid="styled-panel">
              <a href="#custom">Custom Link</a>
            </div>
          }
        />
      </StrictMode>
    );

    const panel = screen.getByTestId("styled-panel").closest('[role="dialog"]') as HTMLElement;
    expect(panel.style.background).toBe("rgb(49, 46, 129)");
    expect(panel.style.color).toBe("rgb(224, 231, 255)");
    expect(panel.style.borderRadius).toBe("16px");
    expect(panel.style.padding).toBe("20px");
    expect(screen.getByRole("link", { name: "Custom Link" })).toBeTruthy();
  });
});
