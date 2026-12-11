import { createRef, StrictMode, useState } from "react";
import { renderToString } from "react-dom/server";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { darkTheme } from "@dewix/theme";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DewixThemeScope } from "../../theme/DewixThemeScope.js";
import { Select } from "./Select.js";
import type {
  SelectAlign,
  SelectAppearance,
  SelectOption,
  SelectOptionItem,
  SelectPlacement,
  SelectRef,
  SelectSize
} from "./Select.types.js";

afterEach(() => {
  cleanup();
});

const COUNTRY_OPTIONS: SelectOption[] = [
  { label: "India", value: "in" },
  { label: "United States", value: "us" },
  { label: "Antarctica", value: "aq", disabled: true }
];

const GROUPED_OPTIONS: SelectOptionItem[] = [
  {
    label: "Frontend",
    options: [
      { label: "React", value: "react" },
      { label: "Vue", value: "vue" }
    ]
  },
  {
    label: "Backend",
    options: [
      { label: "Node.js", value: "node" },
      { label: "Rust (Disabled)", value: "rust", disabled: true }
    ]
  }
];

describe("Select", () => {
  it("renders custom dropdown by default with single selection, clearable, disabled options, and outside click close", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    function ControlledCustom() {
      const [val, setVal] = useState("");
      return (
        <div>
          <Select
            label="Country"
            placeholder="Choose a country"
            helperText="Select your billing country"
            clearable
            value={val}
            onChange={(next) => {
              onChange(next);
              setVal(next);
            }}
            options={COUNTRY_OPTIONS}
          />
          <button type="button">Outside</button>
        </div>
      );
    }

    render(<ControlledCustom />);
    const trigger = screen.getByRole("combobox", { name: "Country" });
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(trigger.textContent).toContain("Choose a country");
    expect(screen.getByText("Select your billing country")).toBeTruthy();

    await user.click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    const listbox = screen.getByRole("listbox");
    expect(listbox).toBeTruthy();

    // Disabled option cannot be selected
    const disabledOpt = screen.getByRole("option", { name: "Antarctica" });
    expect(disabledOpt.getAttribute("aria-disabled")).toBe("true");
    await user.click(disabledOpt);
    expect(onChange).not.toHaveBeenCalled();

    // Select valid option closes dropdown
    await user.click(screen.getByRole("option", { name: "India" }));
    expect(onChange).toHaveBeenCalledWith("in");
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(trigger.textContent).toContain("India");

    // Clear selection resets to ""
    await user.click(screen.getByRole("button", { name: "Clear selection" }));
    expect(onChange).toHaveBeenLastCalledWith("");
    expect(trigger.textContent).toContain("Choose a country");

    // Outside click closes dropdown
    await user.click(trigger);
    expect(screen.getByRole("listbox")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Outside" }));
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("supports multiple selection, searchable filtering, grouped options, loading, and custom emptyMessage", async () => {
    const user = userEvent.setup();
    const onMultiChange = vi.fn();

    render(
      <div>
        <Select
          label="Frameworks"
          multiple
          searchable
          clearable
          placeholder="Pick frameworks"
          emptyMessage="Nothing matches"
          defaultValue={["react"]}
          onChange={onMultiChange}
          options={GROUPED_OPTIONS}
        />
        <Select
          label="Loading Select"
          loading
          options={[]}
        />
      </div>
    );

    const trigger = screen.getByRole("combobox", { name: "Frameworks" });
    expect(trigger.textContent).toContain("React");

    await user.click(trigger);
    const listbox = screen.getByRole("listbox");
    expect(listbox.getAttribute("aria-multiselectable")).toBe("true");
    expect(screen.getByRole("group", { name: "Frontend" })).toBeTruthy();
    expect(screen.getByRole("group", { name: "Backend" })).toBeTruthy();

    // Multi-select toggles second option while staying open
    await user.click(screen.getByRole("option", { name: "Node.js" }));
    expect(onMultiChange).toHaveBeenLastCalledWith(["react", "node"], expect.any(Object));
    expect(screen.getByRole("listbox")).toBeTruthy();

    // Searchable filters and shows custom emptyMessage
    const searchInput = screen.getByLabelText("Search options");
    await user.type(searchInput, "zzz");
    expect(screen.getByText("Nothing matches")).toBeTruthy();

    await user.clear(searchInput);
    await user.type(searchInput, "Vue");
    expect(screen.getByRole("option", { name: "Vue" })).toBeTruthy();
    expect(screen.queryByRole("option", { name: "React" })).toBeNull();

    // Loading state
    const loadingTrigger = screen.getByRole("combobox", {
      name: "Loading Select"
    });
    expect(loadingTrigger.getAttribute("aria-busy")).toBe("true");
    await user.click(loadingTrigger);
    expect(screen.getByText("Loading...")).toBeTruthy();
  });

  it("supports keyboard navigation (ArrowDown, ArrowUp, End, Home, Enter, Escape) skipping disabled options", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(
      <Select
        label="Keyboard Country"
        placeholder="Choose"
        onChange={onChange}
        options={COUNTRY_OPTIONS}
      />
    );

    const trigger = screen.getByRole("combobox", { name: "Keyboard Country" });
    trigger.focus();

    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("listbox")).toBeTruthy();

    // ArrowDown from India (0) -> United States (1); ArrowDown again skips Antarctica (disabled) -> India (0)
    await user.keyboard("{ArrowDown}");
    await user.keyboard("{ArrowDown}");
    await user.keyboard("{Enter}");
    expect(onChange).toHaveBeenLastCalledWith("in", expect.any(Object));
    expect(screen.queryByRole("listbox")).toBeNull();

    await user.keyboard("{ArrowUp}");
    expect(screen.getByRole("listbox")).toBeTruthy();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("preserves native variant behavior (options, controlled/uncontrolled, required, disabled)", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const nativeRef = createRef<SelectRef>();

    render(
      <div>
        <Select
          ref={nativeRef}
          variant="native"
          label="Native Plan"
          placeholder="Select plan"
          required
          onChange={(val) => onChange(val)}
          options={[
            { label: "Free", value: "free" },
            { label: "Pro", value: "pro", disabled: true },
            { label: "Team", value: "team" }
          ]}
        />
        <Select
          variant="native"
          label="Disabled Native"
          disabled
          options={[{ label: "Locked", value: "locked" }]}
        />
      </div>
    );

    const plan = screen.getByLabelText(/^Native Plan/) as HTMLSelectElement;
    expect(plan.tagName).toBe("SELECT");
    expect(nativeRef.current).toBe(plan);
    expect(plan.required).toBe(true);
    expect(plan.value).toBe("");

    await user.selectOptions(plan, "team");
    expect(plan.value).toBe("team");
    expect(onChange).toHaveBeenCalledWith("team");

    const disabledNative = screen.getByLabelText(
      "Disabled Native"
    ) as HTMLSelectElement;
    expect(disabledNative.disabled).toBe(true);
  });

  it("renders error state, ARIA attributes, sizes, fullWidth, ref forwarding, SSR, and StrictMode", () => {
    const sizes: SelectSize[] = ["sm", "md", "lg"];
    for (const size of sizes) {
      const { unmount } = render(
        <Select
          label={`Size ${size}`}
          size={size}
          options={[{ label: "One", value: "1" }]}
        />
      );
      const trigger = screen.getByRole("combobox", { name: `Size ${size}` });
      expect(trigger.className).toContain(
        size === "sm" ? "min-h-8" : size === "md" ? "min-h-10" : "min-h-12"
      );
      unmount();
    }

    const customRef = createRef<SelectRef>();
    render(
      <StrictMode>
        <div>
          <Select
            ref={customRef}
            label="Team"
            helperText="Choose your team"
            error="Team selection is required"
            aria-describedby="team-extra-help"
            fullWidth
            options={[{ label: "Core", value: "core" }]}
          />
          <span id="team-extra-help">Extra help</span>
        </div>
      </StrictMode>
    );

    const trigger = screen.getByRole("combobox", { name: "Team" });
    const alert = screen.getByRole("alert");
    expect(customRef.current).toBe(trigger);
    expect(alert.textContent).toBe("Team selection is required");
    expect(screen.queryByText("Choose your team")).toBeNull();
    expect(trigger.getAttribute("aria-invalid")).toBe("true");
    expect(trigger.getAttribute("aria-describedby")).toContain("team-extra-help");
    expect(trigger.getAttribute("aria-describedby")).toContain(alert.id);
    expect(trigger.className).toContain("border-danger");
    expect(trigger.parentElement?.parentElement?.className).toContain("w-full");

    const ssrHtml = renderToString(
      <Select
        label="SSR Custom"
        placeholder="Pick one"
        options={[{ label: "Alpha", value: "a" }]}
      />
    );
    expect(ssrHtml).toContain("SSR Custom");
    expect(ssrHtml).toContain("Pick one");
  });

  it("supports controlled/uncontrolled open state, placement/align/dropdownWidth, appearances, custom rendering, typeahead, Tab close, and portal theme propagation", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();

    function ControlledOpenSelect() {
      const [isOpen, setIsOpen] = useState(false);
      return (
        <div>
          <button type="button" onClick={() => setIsOpen((v) => !v)}>
            Toggle Open
          </button>
          <Select
            label="Controlled Open"
            open={isOpen}
            onOpenChange={(next) => {
              onOpenChange(next);
              setIsOpen(next);
            }}
            placement="top"
            align="end"
            dropdownWidth={280}
            options={COUNTRY_OPTIONS}
          />
        </div>
      );
    }

    const placements: SelectPlacement[] = ["top", "bottom", "left", "right", "auto"];
    const aligns: SelectAlign[] = ["start", "center", "end"];
    const appearances: SelectAppearance[] = ["outline", "filled", "soft", "minimal"];

    for (const appearance of appearances) {
      const { unmount } = render(
        <Select
          appearance={appearance}
          label={`App ${appearance}`}
          options={[{ label: "One", value: "1" }]}
        />
      );
      expect(
        screen.getByRole("combobox", { name: `App ${appearance}` })
      ).toBeTruthy();
      unmount();
    }

    for (const p of placements) {
      for (const a of aligns) {
        const { unmount } = render(
          <Select
            placement={p}
            align={a}
            label={`Pos ${p}-${a}`}
            options={[{ label: "One", value: "1" }]}
          />
        );
        expect(screen.getByRole("combobox", { name: `Pos ${p}-${a}` })).toBeTruthy();
        unmount();
      }
    }

    render(
      <DewixThemeScope theme={darkTheme}>
        <ControlledOpenSelect />
        <Select
          label="Custom Render"
          defaultOpen
          defaultValue="pro"
          renderValue={(sel) =>
            sel && !Array.isArray(sel) ? (
              <span data-testid="custom-selected">Plan: {sel.label}</span>
            ) : null
          }
          renderOption={(opt, state) => (
            <span data-testid={`opt-${opt.value}`}>
              {opt.label} ({state.selected ? "yes" : "no"})
            </span>
          )}
          options={[
            {
              label: "Starter",
              value: "starter",
              description: "For individuals",
              icon: <span data-testid="lead-icon">★</span>,
              trailingIcon: <span data-testid="trail-icon">→</span>
            },
            { label: "Pro", value: "pro" }
          ]}
        />
        <Select
          label="Typeahead Select"
          options={[
            { label: "Alpha", value: "a" },
            { label: "Bravo", value: "b" },
            { label: "Charlie", value: "c" }
          ]}
        />
      </DewixThemeScope>
    );

    // Custom value & option rendering + portal inside dark DewixThemeScope
    expect(screen.getByTestId("custom-selected").textContent).toBe("Plan: Pro");
    expect(screen.getByTestId("opt-pro").textContent).toBe("Pro (yes)");
    const listbox = screen.getByRole("listbox");
    const portalPanel = listbox.parentElement as HTMLElement;
    expect(portalPanel.style.getPropertyValue("--dewix-color-background")).toBe(
      "#0f172a"
    );

    // Tab closes defaultOpen listbox
    const customTrigger = screen.getByRole("combobox", {
      name: "Custom Render"
    });
    customTrigger.focus();
    await user.keyboard("{Tab}");
    expect(screen.queryByRole("listbox")).toBeNull();

    // Controlled open state
    await user.click(screen.getByRole("button", { name: "Toggle Open" }));
    expect(screen.getByRole("listbox")).toBeTruthy();
    await user.keyboard("{Escape}");
    expect(onOpenChange).toHaveBeenLastCalledWith(false);

    // Type-ahead navigation
    const typeaheadTrigger = screen.getByRole("combobox", {
      name: "Typeahead Select"
    });
    typeaheadTrigger.focus();
    await user.keyboard("b");
    expect(screen.getByRole("listbox")).toBeTruthy();
    expect(typeaheadTrigger.getAttribute("aria-activedescendant")).toContain(
      "-opt-1"
    );
  });
});
