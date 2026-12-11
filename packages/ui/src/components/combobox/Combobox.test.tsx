import { createTheme } from "@dewix/theme";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { StrictMode, useState } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DewixThemeScope } from "../../theme/DewixThemeScope.js";
import { Combobox, type ComboboxOption } from "./index.js";

afterEach(() => {
  cleanup();
});

const FRAMEWORKS: ComboboxOption[] = [
  { label: "React", value: "react", description: "UI library" },
  { label: "Vue", value: "vue", description: "Progressive framework" },
  { label: "Angular", value: "angular", disabled: true },
  { label: "Svelte", value: "svelte" },
];

describe("Combobox", () => {
  it("supports uncontrolled single selection, local filtering, and clear", () => {
    const onChange = vi.fn();
    render(
      <Combobox
        label="Framework"
        options={FRAMEWORKS}
        onChange={onChange}
      />
    );

    const input = screen.getByRole("combobox", { name: "Framework" }) as HTMLInputElement;
    fireEvent.focus(input);
    expect(screen.getByRole("listbox")).toBeTruthy();

    fireEvent.change(input, { target: { value: "sve" } });
    const options = screen.getAllByRole("option");
    expect(options).toHaveLength(1);
    expect(options[0]?.textContent).toContain("Svelte");

    fireEvent.click(options[0]!);
    expect(onChange).toHaveBeenLastCalledWith("svelte", FRAMEWORKS[3]);
    expect(input.value).toBe("Svelte");
    expect(screen.queryByRole("listbox")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Clear selection" }));
    expect(onChange).toHaveBeenLastCalledWith(null, null);
    expect(input.value).toBe("");
  });

  it("supports controlled single selection and deselectable mode", () => {
    function Controlled() {
      const [val, setVal] = useState<string | null>("react");
      return (
        <Combobox
          label="Controlled"
          options={FRAMEWORKS}
          value={val}
          onChange={(v) => setVal(v)}
          deselectable
        />
      );
    }

    render(<Controlled />);
    const input = screen.getByRole("combobox", { name: "Controlled" }) as HTMLInputElement;
    expect(input.value).toBe("React");

    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "" } });
    fireEvent.click(screen.getByRole("option", { name: /React/i }));
    expect(input.value).toBe("");
  });

  it("supports multiple selection, tag removal, Backspace removal, and preserves tags while filtering", () => {
    const onChange = vi.fn();
    render(
      <Combobox
        multiple
        label="Tags"
        options={FRAMEWORKS}
        defaultValue={["react"]}
        onChange={onChange}
      />
    );

    const input = screen.getByRole("combobox", { name: "Tags" });
    expect(screen.getByText("React")).toBeTruthy();

    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "vue" } });
    // React tag remains visible while filtering
    expect(screen.getByText("React")).toBeTruthy();

    fireEvent.click(screen.getByRole("option", { name: /Vue/i }));
    expect(onChange).toHaveBeenLastCalledWith(
      ["react", "vue"],
      [FRAMEWORKS[0], FRAMEWORKS[1]]
    );

    // Backspace on empty input removes last tag (Vue)
    fireEvent.keyDown(input, { key: "Backspace" });
    expect(onChange).toHaveBeenLastCalledWith(["react"], [FRAMEWORKS[0]]);

    // Remove React via tag button
    fireEvent.click(screen.getByRole("button", { name: "Remove React" }));
    expect(onChange).toHaveBeenLastCalledWith([], []);
  });

  it("supports keyboard navigation skipping disabled options and ARIA active descendant", () => {
    const onChange = vi.fn();
    render(
      <Combobox
        label="Keyboard"
        options={FRAMEWORKS}
        onChange={onChange}
      />
    );

    const input = screen.getByRole("combobox", { name: "Keyboard" });
    fireEvent.focus(input);
    expect(input.getAttribute("aria-expanded")).toBe("true");

    // Highlight starts at 0 (React). ArrowDown -> 1 (Vue). ArrowDown -> skips disabled Angular (2) -> 3 (Svelte).
    fireEvent.keyDown(input, { key: "ArrowDown" });
    fireEvent.keyDown(input, { key: "ArrowDown" });
    const activeId = input.getAttribute("aria-activedescendant");
    expect(activeId).toBeTruthy();
    expect(document.getElementById(activeId!)?.textContent).toContain("Svelte");

    fireEvent.keyDown(input, { key: "Enter" });
    expect(onChange).toHaveBeenCalledWith("svelte", FRAMEWORKS[3]);

    // Escape closes
    fireEvent.focus(input);
    expect(screen.getByRole("listbox")).toBeTruthy();
    fireEvent.keyDown(input, { key: "Escape" });
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("supports creatable options, custom filtering, loading, and empty states", () => {
    const onCreateOption = vi.fn();
    const { rerender } = render(
      <Combobox
        label="Create"
        options={FRAMEWORKS}
        creatable
        onCreateOption={onCreateOption}
      />
    );

    const input = screen.getByRole("combobox", { name: "Create" });
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "Solid" } });

    const createOpt = screen.getByRole("option", { name: 'Create "Solid"' });
    fireEvent.click(createOpt);
    expect(onCreateOption).toHaveBeenCalledWith("Solid");

    rerender(
      <Combobox
        label="Create"
        options={[]}
        loading
        loadingContent="Fetching..."
        open
      />
    );
    expect(screen.getByText("Fetching...")).toBeTruthy();

    rerender(
      <Combobox
        label="Create"
        options={[]}
        emptyMessage="Nothing matched"
        open
      />
    );
    expect(screen.getByText("Nothing matched")).toBeTruthy();
  });

  it("closes on outside click and propagates DewixThemeScope variables", async () => {
    const user = userEvent.setup();
    const customTheme = createTheme({
      colors: {
        primary: "#7c3aed",
        background: "#faf5ff",
      },
    });

    render(
      <div>
        <DewixThemeScope theme={customTheme}>
          <Combobox label="Themed" options={FRAMEWORKS} defaultOpen />
        </DewixThemeScope>
        <button type="button">Outside</button>
      </div>
    );

    const listbox = screen.getByRole("listbox");
    expect(listbox.style.getPropertyValue("--dewix-color-primary")).toBe(
      "#7c3aed"
    );

    await user.click(screen.getByRole("button", { name: "Outside" }));
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("supports direct styling props, StrictMode, and SSR", () => {
    const { container } = render(
      <StrictMode>
        <Combobox
          label="Styled"
          options={FRAMEWORKS}
          width="300px"
          style={{ width: "320px" }}
        />
      </StrictMode>
    );

    const root = container.firstElementChild as HTMLElement;
    expect(root.style.width).toBe("320px");

    render(
      <Combobox
        label="Hidden Scrollbar"
        options={FRAMEWORKS}
        hideScrollbar
        defaultOpen
      />
    );
    const listbox = screen.getByRole("listbox", { name: "Hidden Scrollbar" });
    expect(listbox.getAttribute("data-hide-scrollbar")).toBe("true");
    expect(listbox.className).toContain("[scrollbar-width:none]");

    const html = renderToString(
      <Combobox label="SSR Combo" options={FRAMEWORKS} />
    );
    expect(html).toContain("SSR Combo");
  });
});
