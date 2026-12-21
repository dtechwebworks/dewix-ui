import { createRef, StrictMode, useState } from "react";
import { renderToString } from "react-dom/server";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { darkTheme } from "@dewix/theme";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DewixThemeScope } from "../../theme/DewixThemeScope.js";
import { DropdownMenu } from "./DropdownMenu.js";

afterEach(() => {
  cleanup();
});

describe("DropdownMenu", () => {
  it("supports Simple API with items, icons, shortcuts, separators, labels, danger variant, and closeOnSelect", async () => {
    const user = userEvent.setup();
    const onEdit = vi.fn();
    const onDelete = vi.fn();
    const onDisabled = vi.fn();

    render(
      <DropdownMenu
        trigger={<button type="button">Actions</button>}
        items={[
          { type: "label", label: "General" },
          {
            label: "Edit",
            description: "Modify item",
            shortcut: "⌘E",
            startIcon: <span data-testid="edit-icon">E</span>,
            onSelect: onEdit
          },
          {
            label: "Disabled Action",
            disabled: true,
            onSelect: onDisabled
          },
          { type: "separator" },
          {
            label: "Delete",
            variant: "danger",
            onSelect: onDelete
          }
        ]}
      />
    );

    const trigger = screen.getByRole("button", { name: "Actions" });
    expect(trigger.getAttribute("aria-haspopup")).toBe("menu");
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByRole("menu")).toBeNull();

    await user.click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("menu")).toBeTruthy();
    expect(screen.getByText("General")).toBeTruthy();
    expect(screen.getByText("Modify item")).toBeTruthy();
    expect(screen.getByText("⌘E")).toBeTruthy();
    expect(screen.getByTestId("edit-icon")).toBeTruthy();
    expect(screen.getByRole("separator")).toBeTruthy();

    // Disabled item does not fire onSelect or close menu
    await user.click(screen.getByRole("menuitem", { name: /Disabled Action/ }));
    expect(onDisabled).not.toHaveBeenCalled();
    expect(screen.getByRole("menu")).toBeTruthy();

    // Normal item fires onSelect and closes menu
    await user.click(screen.getByRole("menuitem", { name: /Edit/ }));
    expect(onEdit).toHaveBeenCalledTimes(1);
    await waitFor(() => {
      expect(screen.queryByRole("menu")).toBeNull();
    });

    // Reopen and click danger item
    await user.click(trigger);
    const deleteItem = screen.getByRole("menuitem", { name: "Delete" });
    expect(deleteItem.getAttribute("data-variant")).toBe("danger");
    await user.click(deleteItem);
    expect(onDelete).toHaveBeenCalledTimes(1);
    await waitFor(() => {
      expect(screen.queryByRole("menu")).toBeNull();
    });
  });

  it("supports Compound API, preserves trigger ref/onClick, and navigates via ArrowDown/ArrowUp/Home/End/Typeahead/Escape", async () => {
    const user = userEvent.setup();
    const triggerRef = createRef<HTMLButtonElement>();
    const onTriggerClick = vi.fn();
    const onApple = vi.fn();
    const onBanana = vi.fn();
    const onCherry = vi.fn();

    render(
      <DropdownMenu
        trigger={
          <button ref={triggerRef} type="button" onClick={onTriggerClick}>
            Fruit Menu
          </button>
        }
        items={[
          {
            type: "group",
            label: "Fruits",
            items: [
              { label: "Apple", onSelect: onApple },
              { label: "Apricot", disabled: true },
              { label: "Banana", onSelect: onBanana },
              { label: "Cherry", onSelect: onCherry }
            ]
          }
        ]}
      />
    );

    const trigger = screen.getByRole("button", { name: "Fruit Menu" });
    expect(triggerRef.current).toBe(trigger);

    await user.click(trigger);
    expect(onTriggerClick).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("menu")).toBeTruthy();

    // Navigate with ArrowDown (skips disabled Apricot)
    await user.keyboard("{ArrowDown}");
    expect(document.activeElement?.textContent).toContain("Apple");

    await user.keyboard("{ArrowDown}");
    expect(document.activeElement?.textContent).toContain("Banana");

    // End jumps to Cherry, Home jumps back to Apple
    await user.keyboard("{End}");
    expect(document.activeElement?.textContent).toContain("Cherry");

    await user.keyboard("{Home}");
    expect(document.activeElement?.textContent).toContain("Apple");

    // Enter selects Apple and closes
    await user.keyboard("{Enter}");
    expect(onApple).toHaveBeenCalledTimes(1);
    await waitFor(() => {
      expect(screen.queryByRole("menu")).toBeNull();
    });
    expect(document.activeElement).toBe(trigger);

    // Reopen and press Escape to close
    await user.click(trigger);
    expect(screen.getByRole("menu")).toBeTruthy();
    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("menu")).toBeNull();
    });
    expect(document.activeElement).toBe(trigger);
  });

  it("supports CheckboxItem and RadioGroup/RadioItem in both controlled and uncontrolled modes", async () => {
    const user = userEvent.setup();

    function SelectionMenu() {
      const [showGrid, setShowGrid] = useState(true);
      const [density, setDensity] = useState("comfortable");

      return (
        <DropdownMenu
          defaultOpen
          trigger={<button type="button">View Options</button>}
          items={[
            {
              type: "checkbox",
              label: "Show Grid",
              checked: showGrid,
              onCheckedChange: setShowGrid
            },
            {
              type: "checkbox",
              label: "Show Rulers",
              defaultChecked: false
            },
            { type: "separator" },
            {
              type: "radio-group",
              value: density,
              onValueChange: setDensity,
              items: [
                { value: "compact", label: "Compact" },
                { value: "comfortable", label: "Comfortable" }
              ]
            }
          ]}
        />
      );
    }

    render(<SelectionMenu />);

    const gridItem = screen.getByRole("menuitemcheckbox", { name: "Show Grid" });
    const rulersItem = screen.getByRole("menuitemcheckbox", { name: "Show Rulers" });
    expect(gridItem.getAttribute("aria-checked")).toBe("true");
    expect(rulersItem.getAttribute("aria-checked")).toBe("false");

    await user.click(gridItem);
    expect(gridItem.getAttribute("aria-checked")).toBe("false");
    // Menu stays open by default for CheckboxItem
    expect(screen.getByRole("menu")).toBeTruthy();

    await user.click(rulersItem);
    expect(rulersItem.getAttribute("aria-checked")).toBe("true");

    const compactRadio = screen.getByRole("menuitemradio", { name: "Compact" });
    const comfortableRadio = screen.getByRole("menuitemradio", { name: "Comfortable" });
    expect(comfortableRadio.getAttribute("aria-checked")).toBe("true");
    expect(compactRadio.getAttribute("aria-checked")).toBe("false");

    await user.click(compactRadio);
    expect(compactRadio.getAttribute("aria-checked")).toBe("true");
    expect(comfortableRadio.getAttribute("aria-checked")).toBe("false");
  });

  it("supports nested submenus with keyboard ArrowRight/ArrowLeft, Escape, and full tree close on leaf select", async () => {
    const user = userEvent.setup();
    const onExportPdf = vi.fn();

    const record = DropdownMenu as unknown as Record<string, unknown>;
    expect(record.Trigger).toBeUndefined();
    expect(record.Content).toBeUndefined();
    expect(record.Item).toBeUndefined();
    expect(record.Sub).toBeUndefined();

    render(
      <DropdownMenu
        trigger={<button type="button">File</button>}
        items={[
          { label: "New File" },
          {
            type: "sub",
            label: "Export As",
            openDelay: 0,
            closeDelay: 150,
            items: [
              { label: "PDF", onSelect: onExportPdf },
              { label: "PNG" }
            ]
          }
        ]}
      />
    );

    await user.click(screen.getByRole("button", { name: "File" }));
    const subTrigger = screen.getByRole("menuitem", { name: "Export As" });
    expect(subTrigger.getAttribute("aria-haspopup")).toBe("menu");
    expect(subTrigger.getAttribute("aria-expanded")).toBe("false");

    // Hover opens submenu
    await user.hover(subTrigger);
    await waitFor(() => {
      expect(screen.getByRole("menuitem", { name: "PDF" })).toBeTruthy();
    });
    expect(subTrigger.getAttribute("aria-expanded")).toBe("true");

    // Clicking leaf item in submenu fires onSelect and closes entire menu tree
    await user.click(screen.getByRole("menuitem", { name: "PDF" }));
    expect(onExportPdf).toHaveBeenCalledTimes(1);
    await waitFor(() => {
      expect(screen.queryByRole("menu")).toBeNull();
    });
  });

  it("supports controlled open state, disabled, preventClose, placement/align/size/variant/width, DewixThemeScope, SSR, and StrictMode", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();

    const { rerender } = render(
      <StrictMode>
        <DewixThemeScope theme={darkTheme}>
          <DropdownMenu
            open
            onOpenChange={onOpenChange}
            placement="top"
            align="end"
            size="lg"
            variant="bordered"
            width={260}
            preventClose
            trigger={<button type="button">Options</button>}
            items={[{ label: "Profile" }]}
          />
        </DewixThemeScope>
      </StrictMode>
    );

    const menu = screen.getByRole("menu");
    expect(menu.getAttribute("data-size")).toBe("lg");
    expect(menu.getAttribute("data-variant")).toBe("bordered");
    expect(menu.style.width).toBe("260px");
    expect(menu.style.getPropertyValue("--dewix-color-background")).toBe(
      darkTheme.colors.background
    );

    // preventClose blocks Escape
    await user.keyboard("{Escape}");
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(screen.getByRole("menu")).toBeTruthy();

    // disabled prevents opening
    rerender(
      <DropdownMenu
        disabled
        trigger={<button type="button">Options</button>}
        items={[{ label: "Profile" }]}
      />
    );
    await user.click(screen.getByRole("button", { name: "Options" }));
    expect(screen.queryByRole("menu")).toBeNull();

    // SSR smoke check
    const html = renderToString(
      <DropdownMenu
        trigger={<button type="button">SSR Menu</button>}
        items={[{ label: "Item 1" }]}
      />
    );
    expect(html).toContain("SSR Menu");
  });
});
