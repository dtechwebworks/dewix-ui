import { createTheme } from "@dewix/theme";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { StrictMode, useState } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DewixThemeScope } from "../../theme/DewixThemeScope.js";
import { Autocomplete, type AutocompleteSuggestionItem } from "./index.js";

afterEach(() => {
  cleanup();
});

const CITIES = ["Chennai", "Bangalore", "Hyderabad", "Mumbai"];
const FRAMEWORKS: AutocompleteSuggestionItem[] = [
  { label: "React", value: "react", description: "UI library" },
  { label: "Vue", value: "vue", description: "Progressive framework" },
  { label: "Angular", value: "angular", disabled: true },
  { label: "Svelte", value: "svelte" },
];

describe("Autocomplete", () => {
  it("supports uncontrolled string suggestions, free-text entry, and clear", () => {
    const onChange = vi.fn();
    render(
      <Autocomplete
        label="City"
        suggestions={CITIES}
        onChange={onChange}
      />
    );

    const input = screen.getByRole("combobox", { name: "City" }) as HTMLInputElement;
    fireEvent.focus(input);
    expect(screen.getAllByRole("option")).toHaveLength(4);

    // Free text typing updates value
    fireEvent.change(input, { target: { value: "Pune" } });
    expect(onChange).toHaveBeenLastCalledWith("Pune", null);

    // Filtering matches "Hyd" -> "Hyderabad"
    fireEvent.change(input, { target: { value: "hyd" } });
    const opts = screen.getAllByRole("option");
    expect(opts).toHaveLength(1);
    fireEvent.click(opts[0]!);
    expect(onChange).toHaveBeenLastCalledWith("Hyderabad", {
      label: "Hyderabad",
      value: "Hyderabad",
    });
    expect(input.value).toBe("Hyderabad");

    fireEvent.click(screen.getByRole("button", { name: "Clear input" }));
    expect(onChange).toHaveBeenLastCalledWith("", null);
    expect(input.value).toBe("");
  });

  it("supports startsWith matching, minLength, maxSuggestions, and recentSuggestions", () => {
    render(
      <Autocomplete
        label="Search"
        suggestions={["Apple", "Apricot", "Banana", "Avocado"]}
        recentSuggestions={["Banana"]}
        matchMode="startsWith"
        minLength={2}
        maxSuggestions={2}
      />
    );

    const input = screen.getByRole("combobox", { name: "Search" });
    fireEvent.focus(input);
    // Shows recent suggestions when empty
    expect(screen.getByText("Recent")).toBeTruthy();
    expect(screen.getAllByRole("option")).toHaveLength(1);

    // Length 1 < minLength (2) -> closes dropdown
    fireEvent.change(input, { target: { value: "a" } });
    expect(screen.queryByRole("listbox")).toBeNull();

    // Length 2 >= minLength -> shows up to 2 startsWith("ap") matches
    fireEvent.change(input, { target: { value: "ap" } });
    const opts = screen.getAllByRole("option");
    expect(opts).toHaveLength(2);
    expect(opts[0]?.textContent).toBe("Apple");
    expect(opts[1]?.textContent).toBe("Apricot");
  });

  it("supports restrictToSuggestions and selectOnBlur", () => {
    const onChange = vi.fn();
    render(
      <Autocomplete
        label="Restricted"
        suggestions={FRAMEWORKS}
        restrictToSuggestions
        onChange={onChange}
      />
    );

    const input = screen.getByRole("combobox", { name: "Restricted" }) as HTMLInputElement;
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "not-in-list" } });
    fireEvent.blur(input);

    // Reverted because restrictToSuggestions is true
    expect(input.value).toBe("");

    // With selectOnBlur
    cleanup();
    const onBlurSelect = vi.fn();
    render(
      <Autocomplete
        label="SelectOnBlur"
        suggestions={FRAMEWORKS}
        restrictToSuggestions
        selectOnBlur
        onChange={onBlurSelect}
      />
    );
    const input2 = screen.getByRole("combobox", { name: "SelectOnBlur" }) as HTMLInputElement;
    fireEvent.focus(input2);
    fireEvent.change(input2, { target: { value: "rea" } });
    fireEvent.blur(input2);
    expect(onBlurSelect).toHaveBeenCalledWith("react", FRAMEWORKS[0]);
    expect(input2.value).toBe("React");
  });

  it("supports async external suggestions, loading, and empty states", () => {
    function AsyncDemo() {
      const [query, setQuery] = useState("");
      return (
        <Autocomplete
          label="Async"
          inputValue={query}
          onInputChange={setQuery}
          suggestions={query === "ok" ? ["Result 1"] : []}
          matchMode="none"
          loading={query === "loading"}
          loadingContent="Searching..."
          emptyMessage="No matches"
        />
      );
    }

    render(<AsyncDemo />);
    const input = screen.getByRole("combobox", { name: "Async" });
    fireEvent.focus(input);
    expect(screen.getByText("No matches")).toBeTruthy();

    fireEvent.change(input, { target: { value: "loading" } });
    expect(screen.getByText("Searching...")).toBeTruthy();

    fireEvent.change(input, { target: { value: "ok" } });
    expect(screen.getByRole("option", { name: "Result 1" })).toBeTruthy();
  });

  it("supports keyboard navigation skipping disabled options and ARIA attributes", () => {
    const onChange = vi.fn();
    render(
      <Autocomplete
        label="Keyboard"
        suggestions={FRAMEWORKS}
        onChange={onChange}
      />
    );

    const input = screen.getByRole("combobox", { name: "Keyboard" });
    fireEvent.focus(input);
    expect(input.getAttribute("aria-expanded")).toBe("true");

    fireEvent.keyDown(input, { key: "ArrowDown" });
    fireEvent.keyDown(input, { key: "ArrowDown" });
    const activeId = input.getAttribute("aria-activedescendant");
    expect(activeId).toBeTruthy();
    expect(document.getElementById(activeId!)?.textContent).toContain("Svelte");

    fireEvent.keyDown(input, { key: "Enter" });
    expect(onChange).toHaveBeenCalledWith("svelte", FRAMEWORKS[3]);

    fireEvent.focus(input);
    expect(screen.getByRole("listbox")).toBeTruthy();
    fireEvent.keyDown(input, { key: "Escape" });
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("closes on outside click, propagates DewixThemeScope, and supports hideScrollbar", async () => {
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
          <Autocomplete
            label="Themed"
            suggestions={CITIES}
            hideScrollbar
            defaultOpen
          />
        </DewixThemeScope>
        <button type="button">Outside</button>
      </div>
    );

    const listbox = screen.getByRole("listbox");
    expect(listbox.style.getPropertyValue("--dewix-color-primary")).toBe(
      "#7c3aed"
    );
    expect(listbox.getAttribute("data-hide-scrollbar")).toBe("true");
    expect(listbox.className).toContain("[scrollbar-width:none]");

    await user.click(screen.getByRole("button", { name: "Outside" }));
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("supports direct styling props, StrictMode, and SSR", () => {
    const { container } = render(
      <StrictMode>
        <Autocomplete
          label="Styled"
          suggestions={CITIES}
          width="300px"
          style={{ width: "340px" }}
        />
      </StrictMode>
    );

    const root = container.firstElementChild as HTMLElement;
    expect(root.style.width).toBe("340px");

    const html = renderToString(
      <Autocomplete label="SSR Auto" suggestions={CITIES} />
    );
    expect(html).toContain("SSR Auto");
  });
});
