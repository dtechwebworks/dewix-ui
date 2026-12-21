import { createRef, StrictMode, useState } from "react";
import { renderToString } from "react-dom/server";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MenuBar } from "./MenuBar.js";
import type { MenuBarMenuConfig } from "./MenuBar.types.js";

afterEach(() => {
  cleanup();
});

describe("MenuBar", () => {
  it("is strictly data-driven with no compound subcomponents", () => {
    const record = MenuBar as unknown as Record<string, unknown>;
    expect(record.Menu).toBeUndefined();
    expect(record.Item).toBeUndefined();
    expect(record.Sub).toBeUndefined();
    expect(record.Separator).toBeUndefined();
  });

  it("renders data-driven menus, supports click open, item selection, disabled items, submenus, and hover switching", async () => {
    const user = userEvent.setup();
    const onNew = vi.fn();
    const onSave = vi.fn();
    const onGlobalSelect = vi.fn();
    const onOpenChange = vi.fn();

    const items: MenuBarMenuConfig[] = [
      {
        label: "File",
        items: [
          { label: "New File", shortcut: "⌘ N", onSelect: onNew },
          { label: "Open", shortcut: "⌘ O" },
          { type: "separator" },
          { label: "Save", disabled: true, onSelect: onSave },
          {
            label: "Export",
            children: [{ label: "PDF" }, { label: "Image" }]
          },
          { label: "Delete Workspace", variant: "danger" }
        ]
      },
      {
        label: "Edit",
        items: [
          { label: "Undo", shortcut: "⌘ Z" },
          { label: "Redo", shortcut: "⌘ ⇧ Z" }
        ]
      },
      {
        label: "View",
        items: [{ label: "Zoom In" }, { label: "Zoom Out" }]
      }
    ];

    render(
      <MenuBar
        items={items}
        onSelect={onGlobalSelect}
        onOpenChange={onOpenChange}
      />
    );

    const menubar = screen.getByRole("menubar", { name: "Menu bar" });
    expect(menubar).toBeTruthy();

    const fileBtn = screen.getByRole("menuitem", { name: "File" });
    const editBtn = screen.getByRole("menuitem", { name: "Edit" });
    expect(fileBtn.getAttribute("aria-expanded")).toBe("false");

    await user.click(fileBtn);
    expect(onOpenChange).toHaveBeenCalledWith("File");
    expect(fileBtn.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("menuitem", { name: /New File/i })).toBeTruthy();
    expect(screen.getByRole("menuitem", { name: /Export/i })).toBeTruthy();

    // Hovering Edit while File is open switches the open menu to Edit
    fireEvent.mouseEnter(editBtn);
    await waitFor(() => {
      expect(screen.getByRole("menuitem", { name: /Undo/i })).toBeTruthy();
    });

    // Switch back to File and select New File
    fireEvent.mouseEnter(fileBtn);
    await waitFor(() => {
      expect(screen.getByRole("menuitem", { name: /New File/i })).toBeTruthy();
    });

    await user.click(screen.getByRole("menuitem", { name: /New File/i }));
    expect(onNew).toHaveBeenCalledTimes(1);
    expect(onGlobalSelect).toHaveBeenCalledTimes(1);
    await waitFor(() => {
      expect(screen.queryByRole("menu")).toBeNull();
    });
    expect(onSave).not.toHaveBeenCalled();
  });

  it("supports controlled openMenu, checkbox items, radio groups, and keyboard navigation", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    const onRadioChange = vi.fn();
    const onGlobalValueChange = vi.fn();

    function ControlledDemo() {
      const [openMenu, setOpenMenu] = useState<string | null>(null);
      const [showGrid, setShowGrid] = useState(true);
      const [theme, setTheme] = useState("light");

      return (
        <MenuBar
          openMenu={openMenu}
          onOpenChange={setOpenMenu}
          onValueChange={onGlobalValueChange}
          items={[
            {
              id: "file",
              label: "File",
              items: [{ label: "New" }]
            },
            {
              id: "view",
              label: "View",
              items: [
                {
                  type: "checkbox",
                  label: "Show Grid",
                  checked: showGrid,
                  onCheckedChange: (next) => {
                    onCheckedChange(next);
                    setShowGrid(next);
                  }
                },
                { type: "separator" },
                {
                  type: "radio-group",
                  value: theme,
                  onValueChange: (val) => {
                    onRadioChange(val);
                    setTheme(val);
                  },
                  items: [
                    { value: "light", label: "Light" },
                    { value: "dark", label: "Dark" }
                  ]
                }
              ]
            }
          ]}
        />
      );
    }

    render(<ControlledDemo />);

    const fileBtn = screen.getByRole("menuitem", { name: "File" });
    const viewBtn = screen.getByRole("menuitem", { name: "View" });

    // Keyboard navigation across menubar triggers
    fileBtn.focus();
    fireEvent.keyDown(fileBtn, { key: "ArrowRight" });
    expect(document.activeElement).toBe(viewBtn);

    fireEvent.keyDown(viewBtn, { key: "ArrowDown" });
    await waitFor(() => {
      expect(screen.getByRole("menuitemcheckbox", { name: /Show Grid/i })).toBeTruthy();
    });

    await user.click(screen.getByRole("menuitemcheckbox", { name: /Show Grid/i }));
    expect(onCheckedChange).toHaveBeenCalledWith(false);

    // Reopen View to test radio group
    await user.click(viewBtn);
    await user.click(screen.getByRole("menuitemradio", { name: "Dark" }));
    expect(onRadioChange).toHaveBeenCalledWith("dark");
    expect(onGlobalValueChange).toHaveBeenCalledTimes(1);
  });

  it("supports direct styling props precedence, forwardRef, StrictMode, and SSR", () => {
    const html = renderToString(
      <MenuBar
        items={[{ label: "File", items: [{ label: "New" }] }]}
      />
    );
    expect(html).toContain("File");

    const ref = createRef<HTMLDivElement>();
    render(
      <StrictMode>
        <MenuBar
          ref={ref}
          background="#1e293b"
          color="#f8fafc"
          radius="12px"
          padding="8px"
          style={{ background: "#0f172a" }}
          items={[{ label: "File", items: [{ label: "New" }] }]}
        />
      </StrictMode>
    );

    expect(ref.current).toBeTruthy();
    expect(ref.current?.style.background).toBe("rgb(15, 23, 42)");
    expect(ref.current?.style.color).toBe("rgb(248, 250, 252)");
    expect(ref.current?.style.borderRadius).toBe("12px");
    expect(ref.current?.style.padding).toBe("8px");
  });
});
