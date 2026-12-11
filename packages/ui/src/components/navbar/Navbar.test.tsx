import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { StrictMode, useState } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Navbar } from "./index.js";

afterEach(() => {
  cleanup();
  document.body.style.overflow = "";
});

describe("Navbar", () => {
  it("renders brand with logo, name, subtitle, and href", () => {
    render(
      <Navbar
        brand={{
          name: "DEWIX",
          subtitle: "Design System",
          logo: "https://example.com/logo.png",
          href: "#home",
        }}
      />
    );

    const link = screen.getByRole("link", { name: /DEWIX/i });
    expect(link.getAttribute("href")).toBe("#home");
    expect(screen.getByText("Design System")).toBeTruthy();
    expect(screen.getByAltText("DEWIX")).toBeTruthy();
  });

  it("supports uncontrolled and controlled active navigation items", () => {
    const onActiveChange = vi.fn();
    render(
      <Navbar
        defaultActiveItem="docs"
        onActiveChange={onActiveChange}
        items={[
          { id: "home", label: "Home" },
          { id: "docs", label: "Docs" },
          { id: "pricing", label: "Pricing", disabled: true },
        ]}
      />
    );

    const docsBtn = screen.getByRole("button", { name: "Docs" });
    expect(docsBtn.getAttribute("aria-current")).toBe("page");

    const homeBtn = screen.getByRole("button", { name: "Home" });
    fireEvent.click(homeBtn);
    expect(homeBtn.getAttribute("aria-current")).toBe("page");
    expect(onActiveChange).toHaveBeenCalledWith("home", {
      id: "home",
      label: "Home",
    });

    // Controlled mode
    cleanup();
    function ControlledNav() {
      const [active, setActive] = useState("overview");
      return (
        <Navbar
          activeItem={active}
          onActiveChange={(k) => setActive(k)}
          items={[
            { id: "overview", label: "Overview" },
            { id: "settings", label: "Settings" },
          ]}
        />
      );
    }
    render(<ControlledNav />);
    fireEvent.click(screen.getByRole("button", { name: "Settings" }));
    expect(
      screen.getByRole("button", { name: "Settings" }).getAttribute("aria-current")
    ).toBe("page");
  });

  it("supports dropdown items, nested submenus, actions, and profile menu", async () => {
    const user = userEvent.setup();
    const onAction = vi.fn();
    const onLogout = vi.fn();
    const onSubClick = vi.fn();

    render(
      <Navbar
        brand={{ name: "App" }}
        items={[
          {
            id: "products",
            label: "Products",
            children: [
              { id: "ui", label: "DEWIX UI", description: "React components" },
              {
                id: "tools",
                label: "Tools",
                children: [{ id: "cli", label: "DEWIX CLI", onClick: onSubClick }],
              },
            ],
          },
        ]}
        actions={{
          secondary: { label: "Sign in", onClick: onAction },
          primary: { label: "Get Started", onClick: onAction },
        }}
        profile={{
          name: "Jane Doe",
          email: "jane@dewix.dev",
          showName: true,
          menuItems: [{ label: "Profile", onSelect: () => {} }],
          onLogout,
        }}
      />
    );

    await user.click(screen.getByRole("button", { name: "Sign in" }));
    await user.click(screen.getByRole("button", { name: "Get Started" }));
    expect(onAction).toHaveBeenCalledTimes(2);

    // Open Products dropdown
    await user.click(screen.getByRole("button", { name: "Products" }));
    expect(screen.getByText("DEWIX UI")).toBeTruthy();

    // Open Profile dropdown & trigger logout
    const accountButtons = screen.getAllByRole("button", {
      name: "Jane Doe account menu",
    });
    await user.click(accountButtons[0]!);
    expect(screen.getByText("jane@dewix.dev")).toBeTruthy();
    await user.click(screen.getByRole("menuitem", { name: "Log out" }));
    expect(onLogout).toHaveBeenCalledTimes(1);
  });

  it("supports mobile menu toggle, nested expand, Escape, outside click, and scroll lock", async () => {
    const user = userEvent.setup();
    render(
      <div>
        <Navbar
          brand={{ name: "MobileApp" }}
          items={[
            { id: "home", label: "Home" },
            {
              id: "more",
              label: "More",
              children: [{ id: "about", label: "About Us" }],
            },
          ]}
        />
        <button type="button">Outside</button>
      </div>
    );

    const toggleBtn = screen.getByRole("button", {
      name: "Open navigation menu",
    });
    await user.click(toggleBtn);
    expect(toggleBtn.getAttribute("aria-expanded")).toBe("true");
    expect(document.body.style.overflow).toBe("hidden");

    // Expand nested mobile submenu
    const mobileMenu = document.getElementById(
      toggleBtn.getAttribute("aria-controls")!
    )!;
    const moreBtn = Array.from(mobileMenu.querySelectorAll("button")).find(
      (b) => b.textContent?.includes("More")
    )!;
    await user.click(moreBtn);
    expect(screen.getByText("About Us")).toBeTruthy();

    // Escape closes mobile menu and restores body overflow
    fireEvent.keyDown(document, { key: "Escape" });
    expect(toggleBtn.getAttribute("aria-expanded")).toBe("false");
    expect(document.body.style.overflow).toBe("");

    // Reopen and close via outside pointerDown
    await user.click(toggleBtn);
    expect(toggleBtn.getAttribute("aria-expanded")).toBe("true");
    fireEvent.pointerDown(screen.getByRole("button", { name: "Outside" }));
    expect(toggleBtn.getAttribute("aria-expanded")).toBe("false");
  });

  it("supports direct styling props, consumer style precedence, StrictMode, and SSR", () => {
    const { container } = render(
      <StrictMode>
        <Navbar
          variant="floating"
          background="#111827"
          color="#ffffff"
          radius="16px"
          style={{ borderRadius: "24px" }}
          brand={{ name: "Styled" }}
          items={[{ id: "one", label: "One" }]}
        />
      </StrictMode>
    );

    const nav = container.querySelector("nav") as HTMLElement;
    expect(nav.style.background).toBe("rgb(17, 24, 39)");
    expect(nav.style.borderRadius).toBe("24px");

    const html = renderToString(
      <Navbar
        brand={{ name: "SSR Nav" }}
        items={[{ id: "docs", label: "Docs" }]}
      />
    );
    expect(html).toContain("SSR Nav");
    expect(html).toContain("Docs");
  });
});
