import { createRef, StrictMode, useState } from "react";
import { renderToString } from "react-dom/server";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Switch } from "./Switch.js";
import type {
  SwitchColorScheme,
  SwitchLabelPlacement,
  SwitchSize,
  SwitchVariant
} from "./Switch.types.js";

afterEach(() => {
  cleanup();
});

describe("Switch", () => {
  it("supports controlled/uncontrolled usage, Space key toggle, name/value/id/className/style, and forwarded ref", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    function ControlledSwitch() {
      const [enabled, setEnabled] = useState(false);
      return (
        <Switch
          id="notif-switch"
          name="notifications"
          value="on"
          label="Enable notifications"
          description="Receive email alerts"
          checked={enabled}
          className="custom-input-class"
          style={{ marginTop: 8 }}
          onChange={(next, event) => {
            onChange(next, event.target.name);
            setEnabled(next);
          }}
        />
      );
    }

    const switchRef = createRef<HTMLInputElement>();
    render(
      <div>
        <ControlledSwitch />
        <Switch ref={switchRef} label="Auto-save" defaultChecked required />
      </div>
    );

    const notif = screen.getByRole("switch", {
      name: /Enable notifications/
    }) as HTMLInputElement;
    expect(notif.type).toBe("checkbox");
    expect(notif.id).toBe("notif-switch");
    expect(notif.name).toBe("notifications");
    expect(notif.value).toBe("on");
    expect(notif.checked).toBe(false);
    expect(notif.className).toContain("custom-input-class");
    expect(notif.getAttribute("aria-describedby")).toBe("notif-switch-desc");

    await user.click(notif);
    expect(onChange).toHaveBeenCalledWith(true, "notifications");
    expect(notif.checked).toBe(true);

    // Space key toggles native switch
    notif.focus();
    await user.keyboard(" ");
    expect(onChange).toHaveBeenLastCalledWith(false, "notifications");
    expect(notif.checked).toBe(false);

    expect(switchRef.current).toBeInstanceOf(HTMLInputElement);
    expect(switchRef.current?.checked).toBe(true);
    expect(switchRef.current?.required).toBe(true);
    expect(screen.getByText("*")).toBeTruthy();
  });

  it("renders all variants, sizes, colorSchemes, and labelPlacements", () => {
    const variants: SwitchVariant[] = ["solid", "outline", "soft", "minimal"];
    const sizes: SwitchSize[] = ["sm", "md", "lg"];
    const schemes: SwitchColorScheme[] = [
      "primary",
      "success",
      "danger",
      "neutral"
    ];
    const placements: SwitchLabelPlacement[] = [
      "left",
      "right",
      "top",
      "bottom"
    ];

    for (const variant of variants) {
      for (const colorScheme of schemes) {
        const { unmount } = render(
          <Switch
            variant={variant}
            colorScheme={colorScheme}
            label={`${variant}-${colorScheme}`}
            defaultChecked
          />
        );
        expect(
          screen.getByRole("switch", { name: `${variant}-${colorScheme}` })
        ).toBeTruthy();
        unmount();
      }
    }

    for (const size of sizes) {
      const { unmount } = render(<Switch size={size} label={`size-${size}`} />);
      const input = screen.getByRole("switch", { name: `size-${size}` });
      const track = input.nextElementSibling as HTMLElement;
      expect(track.className).toContain(
        size === "sm" ? "h-4 w-7" : size === "md" ? "h-5 w-9" : "h-6 w-11"
      );
      unmount();
    }

    for (const labelPlacement of placements) {
      const { unmount } = render(
        <Switch labelPlacement={labelPlacement} label={`place-${labelPlacement}`} />
      );
      const input = screen.getByRole("switch", { name: `place-${labelPlacement}` });
      const labelEl = input.closest("label") as HTMLElement;
      expect(labelEl.className).toContain(
        labelPlacement === "left"
          ? "flex-row-reverse"
          : labelPlacement === "right"
            ? "flex-row"
            : labelPlacement === "top"
              ? "flex-col-reverse"
              : "flex-col"
      );
      unmount();
    }
  });

  it("prevents interaction when disabled, readOnly, or loading and exposes accessible attributes", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(
      <div>
        <Switch label="Disabled" disabled onChange={onChange} />
        <Switch label="ReadOnly" readOnly defaultChecked onChange={onChange} />
        <Switch label="Loading" loading defaultChecked onChange={onChange} />
      </div>
    );

    const disabledEl = screen.getByRole("switch", {
      name: "Disabled"
    }) as HTMLInputElement;
    expect(disabledEl.disabled).toBe(true);
    await user.click(disabledEl);

    const readOnlyEl = screen.getByRole("switch", {
      name: "ReadOnly"
    }) as HTMLInputElement;
    expect(readOnlyEl.readOnly).toBe(true);
    expect(readOnlyEl.getAttribute("aria-readonly")).toBe("true");
    expect(readOnlyEl.checked).toBe(true);
    await user.click(readOnlyEl);
    readOnlyEl.focus();
    await user.keyboard(" ");
    expect(readOnlyEl.checked).toBe(true);

    const loadingEl = screen.getByRole("switch", {
      name: /Loading/
    }) as HTMLInputElement;
    expect(loadingEl.disabled).toBe(false);
    expect(loadingEl.getAttribute("aria-busy")).toBe("true");
    expect(loadingEl.getAttribute("aria-disabled")).toBe("true");
    expect(screen.getByText("Loading", { selector: "span.sr-only" })).toBeTruthy();
    await user.click(loadingEl);
    loadingEl.focus();
    await user.keyboard(" ");
    expect(loadingEl.checked).toBe(true);

    expect(onChange).not.toHaveBeenCalled();
  });

  it("renders custom checkedIcon and uncheckedIcon, and supports SSR and StrictMode", () => {
    render(
      <Switch
        label="Custom Icons"
        checkedIcon={<span data-testid="icon-on">✓</span>}
        uncheckedIcon={<span data-testid="icon-off">✕</span>}
      />
    );
    expect(screen.getByTestId("icon-on")).toBeTruthy();
    expect(screen.getByTestId("icon-off")).toBeTruthy();

    const ssrHtml = renderToString(
      <Switch
        variant="soft"
        colorScheme="success"
        size="lg"
        labelPlacement="left"
        label="SSR Switch"
        defaultChecked
      />
    );
    expect(ssrHtml).toContain("SSR Switch");
    expect(ssrHtml).toContain('role="switch"');

    render(
      <StrictMode>
        <Switch label="Strict Switch" defaultChecked />
      </StrictMode>
    );
    expect(screen.getByRole("switch", { name: "Strict Switch" })).toBeTruthy();
  });
});
