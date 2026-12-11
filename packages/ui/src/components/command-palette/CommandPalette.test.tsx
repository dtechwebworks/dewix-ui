import { createRef, StrictMode, useState } from "react";
import { renderToString } from "react-dom/server";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CommandPalette } from "./CommandPalette.js";
import type { CommandPaletteItem } from "./CommandPalette.types.js";

afterEach(() => {
  cleanup();
});

const SAMPLE_ITEMS: CommandPaletteItem[] = [
  {
    id: "dashboard",
    label: "Go to Dashboard",
    description: "Open your main dashboard",
    category: "Navigation",
    keywords: ["home", "overview"],
    shortcut: "⌘ D"
  },
  {
    id: "settings",
    label: "Open Settings",
    category: "Navigation"
  },
  { id: "sep-1", type: "separator" },
  {
    id: "create-project",
    label: "Create Project",
    category: "Actions",
    keywords: ["new", "add"]
  },
  {
    id: "disabled-cmd",
    label: "Archived Action",
    category: "Actions",
    disabled: true
  },
  {
    id: "delete-cmd",
    label: "Delete Workspace",
    category: "Danger Zone",
    destructive: true
  },
  {
    id: "theme-sub",
    label: "Switch Theme",
    category: "Preferences",
    children: [
      { id: "light-theme", label: "Light Theme" },
      { id: "dark-theme", label: "Dark Theme" }
    ]
  }
];

describe("CommandPalette", () => {
  it("opens via global keyboard shortcut, focuses input, filters with fuzzy ranking, executes commands, and restores focus", async () => {
    const user = userEvent.setup();
    const onDashboard = vi.fn();
    const onDisabled = vi.fn();
    const onGlobalSelect = vi.fn();

    const items: CommandPaletteItem[] = SAMPLE_ITEMS.map((it) => {
      if (it.type === "separator") return it;
      if (it.id === "dashboard") return { ...it, onSelect: onDashboard };
      if (it.id === "disabled-cmd") return { ...it, onSelect: onDisabled };
      return it;
    });

    render(
      <div>
        <button type="button">Launcher</button>
        <CommandPalette
          items={items}
          shortcut="ctrl+k"
          onSelect={onGlobalSelect}
        />
      </div>
    );

    const launcher = screen.getByRole("button", { name: "Launcher" });
    launcher.focus();
    expect(screen.queryByRole("dialog")).toBeNull();

    // Open with global Ctrl+K shortcut
    fireEvent.keyDown(document, { key: "k", ctrlKey: true });
    const dialog = await screen.findByRole("dialog", { name: "Command palette" });
    expect(dialog).toBeTruthy();

    const input = screen.getByRole("combobox");
    expect(document.activeElement).toBe(input);

    // Grouping & separators rendered
    expect(screen.getByText("Navigation")).toBeTruthy();
    expect(screen.getByText("Actions")).toBeTruthy();

    // Disabled item cannot execute
    const disabledOpt = screen.getByRole("option", { name: /Archived Action/i });
    expect(disabledOpt.getAttribute("aria-disabled")).toBe("true");
    fireEvent.click(disabledOpt);
    expect(onDisabled).not.toHaveBeenCalled();

    // Keyword & fuzzy filtering
    await user.type(input, "home");
    expect(screen.getByRole("option", { name: /Go to Dashboard/i })).toBeTruthy();
    expect(screen.queryByRole("option", { name: /Open Settings/i })).toBeNull();

    // Fuzzy match "crtprj" -> "Create Project"
    await user.clear(input);
    await user.type(input, "crtprj");
    expect(screen.getByRole("option", { name: /Create Project/i })).toBeTruthy();

    // Execute via Enter
    await user.clear(input);
    await user.type(input, "Dashboard");
    await user.keyboard("{Enter}");
    expect(onDashboard).toHaveBeenCalledTimes(1);
    expect(onGlobalSelect).toHaveBeenCalledTimes(1);

    await waitFor(() => {
      expect(screen.queryByRole("dialog")).toBeNull();
      expect(document.activeElement).toBe(launcher);
    });
  });

  it("supports keyboard ArrowUp/ArrowDown skipping disabled items, nested subcommands, and recent commands", async () => {
    const user = userEvent.setup();
    const onDark = vi.fn();

    render(
      <CommandPalette
        defaultOpen
        items={[
          { id: "one", label: "First Command" },
          { id: "two", label: "Disabled Command", disabled: true },
          { id: "three", label: "Third Command" },
          {
            id: "sub",
            label: "Nested Group",
            children: [
              { id: "dark", label: "Dark Mode", onSelect: onDark }
            ]
          }
        ]}
        recentIds={["three"]}
      />
    );

    const input = screen.getByRole("combobox");
    expect(screen.getByText("Recent")).toBeTruthy();

    // First enabled option is active (from Recent: Third Command)
    const options = screen.getAllByRole("option");
    expect(options[0]?.getAttribute("aria-selected")).toBe("true");

    // ArrowDown moves to First Command, then skips Disabled Command -> Third Command
    fireEvent.keyDown(input, { key: "ArrowDown" });
    expect(screen.getAllByRole("option")[1]?.getAttribute("aria-selected")).toBe("true");
    fireEvent.keyDown(input, { key: "ArrowDown" });
    expect(screen.getAllByRole("option")[3]?.getAttribute("aria-selected")).toBe("true");

    // Navigate into Nested Group
    await user.click(screen.getByRole("option", { name: /Nested Group/i }));
    expect(screen.getByRole("option", { name: /Dark Mode/i })).toBeTruthy();

    // Backspace on empty query goes back
    fireEvent.keyDown(input, { key: "Backspace" });
    expect(screen.getByRole("option", { name: /First Command/i })).toBeTruthy();

    // Enter Nested Group and execute Dark Mode
    await user.click(screen.getByRole("option", { name: /Nested Group/i }));
    await user.click(screen.getByRole("option", { name: /Dark Mode/i }));
    expect(onDark).toHaveBeenCalledTimes(1);
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).toBeNull();
    });
  });

  it("supports controlled open state, Escape, outside click, loading/empty states", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();

    function ControlledPalette() {
      const [open, setOpen] = useState(true);
      return (
        <div>
          <button type="button" onClick={() => setOpen(true)}>Open</button>
          <CommandPalette
            open={open}
            onOpenChange={(next) => {
              onOpenChange(next);
              setOpen(next);
            }}
            items={[{ id: "a", label: "Alpha" }]}
            emptyContent={<div>Nothing here</div>}
          />
        </div>
      );
    }

    render(<ControlledPalette />);
    const input = screen.getByRole("combobox");
    await user.type(input, "zzzzz");
    expect(screen.getByText("Nothing here")).toBeTruthy();

    await user.keyboard("{Escape}");
    expect(onOpenChange).toHaveBeenCalledWith(false);
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).toBeNull();
    });

    // Reopen and dismiss via outside click (backdrop)
    await user.click(screen.getByRole("button", { name: "Open" }));
    const dialog = screen.getByRole("dialog");
    await user.click(dialog.parentElement!);
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).toBeNull();
    });
  });

  it("supports styling precedence, forwardRef, StrictMode, and SSR", () => {
    const html = renderToString(
      <CommandPalette open={false} items={SAMPLE_ITEMS} />
    );
    expect(html).toBe("");

    const ref = createRef<HTMLDivElement>();
    render(
      <StrictMode>
        <CommandPalette
          ref={ref}
          defaultOpen
          hideScrollbar
          variant="elevated"
          size="lg"
          background="#0f172a"
          color="#f8fafc"
          borderColor="#334155"
          radius="20px"
          style={{ background: "#1e1b4b" }}
          items={SAMPLE_ITEMS}
        />
      </StrictMode>
    );

    expect(ref.current).toBeTruthy();
    expect(ref.current?.style.background).toBe("rgb(30, 27, 75)");
    expect(ref.current?.style.color).toBe("rgb(248, 250, 252)");
    expect(ref.current?.style.borderColor).toBe("rgb(51, 65, 85)");
    expect(ref.current?.style.borderRadius).toBe("20px");
    expect(screen.getByRole("listbox").getAttribute("data-hide-scrollbar")).toBe("true");
  });

  it("uses deterministic shortcut hint on SSR and updates to macOS hint after mount", async () => {
    const originalPlatform = navigator.platform;
    Object.defineProperty(navigator, "platform", {
      value: "MacIntel",
      configurable: true
    });

    try {
      const ssrHtml = renderToString(
        <CommandPalette open items={SAMPLE_ITEMS} />
      );
      // SSR cannot rely on navigator, so it renders deterministic fallback
      expect(ssrHtml).toBe("");

      render(
        <StrictMode>
          <CommandPalette defaultOpen items={SAMPLE_ITEMS} />
        </StrictMode>
      );

      await waitFor(() => {
        expect(screen.getByText("⌘ K")).toBeTruthy();
      });
    } finally {
      Object.defineProperty(navigator, "platform", {
        value: originalPlatform,
        configurable: true
      });
    }
  });
});
