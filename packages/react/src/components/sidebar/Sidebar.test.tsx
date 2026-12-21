import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { StrictMode, useState } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Sidebar, type SidebarItem } from "./index.js";

afterEach(() => {
  cleanup();
});

const ITEMS: SidebarItem[] = [
  { type: "label", label: "MAIN MENU" },
  { id: "dashboard", label: "Dashboard", icon: <span>D</span> },
  {
    id: "orders",
    label: "Orders",
    icon: <span>O</span>,
    children: [
      { id: "all-orders", label: "All Orders", badge: "752" },
      { id: "pending", label: "Pending", badge: "214" },
    ],
  },
  { type: "separator" },
  { id: "billing", label: "Billing", disabled: true },
];

describe("Sidebar", () => {
  it("renders data-driven items, labels, separators, badges, and supports activeItem", () => {
    const onActiveChange = vi.fn();
    render(
      <Sidebar
        header={{ title: "Urbanly" }}
        items={ITEMS}
        defaultActiveItem="dashboard"
        onActiveChange={onActiveChange}
      />
    );

    expect(screen.getByText("Urbanly")).toBeTruthy();
    expect(screen.getByText("MAIN MENU")).toBeTruthy();
    expect(screen.getByRole("separator")).toBeTruthy();

    const dash = screen.getByRole("button", { name: "Dashboard" });
    expect(dash.getAttribute("aria-current")).toBe("page");

    // Disabled item ignores click
    const billing = screen.getByRole("button", { name: "Billing" }) as HTMLButtonElement;
    expect(billing.disabled).toBe(true);
    fireEvent.click(billing);
    expect(onActiveChange).not.toHaveBeenCalled();
  });

  it("auto-expands active ancestor groups and supports manual expand/collapse", () => {
    render(
      <Sidebar
        items={ITEMS}
        activeItem="pending"
      />
    );

    // Parent "Orders" should auto-expand because child "pending" is active
    const ordersBtn = screen.getByRole("button", { name: /^Orders/i });
    expect(ordersBtn.getAttribute("aria-expanded")).toBe("true");
    const pendingBtn = screen.getByRole("button", { name: /Pending/i });
    expect(pendingBtn.getAttribute("aria-current")).toBe("page");

    // Collapse Orders manually
    fireEvent.click(ordersBtn);
    expect(ordersBtn.getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByRole("button", { name: /Pending/i })).toBeNull();
  });

  it("supports controlled and uncontrolled collapsed state with accessible rail items", async () => {
    const user = userEvent.setup();
    function ControlledCollapse() {
      const [collapsed, setCollapsed] = useState(false);
      return (
        <Sidebar
          header={{ title: "Agency" }}
          items={ITEMS}
          collapsed={collapsed}
          onCollapsedChange={setCollapsed}
          width="240px"
          collapsedWidth="64px"
        />
      );
    }

    const { container } = render(<ControlledCollapse />);
    const aside = container.querySelector("aside") as HTMLElement;
    expect(aside.style.width).toBe("240px");

    await user.click(screen.getByRole("button", { name: "Collapse sidebar" }));
    expect(aside.style.width).toBe("64px");

    // Collapsed nested group opens popover menu on click
    const ordersCollapsedBtn = screen.getByRole("button", { name: "Orders" });
    await user.click(ordersCollapsedBtn);
    expect(screen.getByText("All Orders")).toBeTruthy();
  });

  it("supports profile dropdown and mobile drawer interactions", async () => {
    const user = userEvent.setup();
    const onLogout = vi.fn();
    render(
      <Sidebar
        items={ITEMS}
        profile={{
          name: "Jack Williams",
          email: "jack@dewix.dev",
          onLogout,
        }}
      />
    );

    await user.click(screen.getByRole("button", { name: "Jack Williams profile menu" }));
    await user.click(screen.getByRole("menuitem", { name: "Logout" }));
    expect(onLogout).toHaveBeenCalledTimes(1);

    // Open mobile drawer
    const mobileTrigger = screen.getByRole("button", { name: "Open sidebar" });
    await user.click(mobileTrigger);
    expect(screen.getByRole("dialog")).toBeTruthy();

    // Escape closes mobile drawer
    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).toBeNull();
    });
  });

  it("supports direct styling props precedence, StrictMode, and SSR", () => {
    const { container } = render(
      <StrictMode>
        <Sidebar
          variant="dark"
          items={ITEMS}
          background="#1e1b4b"
          radius="12px"
          style={{ borderRadius: "20px" }}
        />
      </StrictMode>
    );

    const aside = container.querySelector("aside") as HTMLElement;
    expect(aside.style.background).toBe("rgb(30, 27, 75)");
    expect(aside.style.borderRadius).toBe("20px");

    const html = renderToString(
      <Sidebar header={{ title: "SSR Side" }} items={ITEMS} />
    );
    expect(html).toContain("SSR Side");
    expect(html).toContain("Dashboard");
  });

  it("supports hideScrollbar on the scrollable navigation area", () => {
    const { container, rerender } = render(<Sidebar items={ITEMS} />);
    expect(container.querySelector('[data-hide-scrollbar="true"]')).toBeNull();

    rerender(<Sidebar items={ITEMS} hideScrollbar />);
    const scrollArea = container.querySelector('[data-hide-scrollbar="true"]');
    expect(scrollArea).not.toBeNull();
    expect(scrollArea?.className).toContain("[scrollbar-width:none]");
  });
});
