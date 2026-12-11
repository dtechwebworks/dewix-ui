import { createTheme } from "@dewix/theme";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { StrictMode, useState } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DewixThemeScope } from "../../theme/DewixThemeScope.js";
import {
  formatDisplayTime,
  parseTimeString,
  to12HourParts,
  to24Hour,
} from "./time-utils.js";
import { TimePicker } from "./index.js";

afterEach(() => {
  cleanup();
});

describe("time-utils", () => {
  it("handles midnight and noon 12h/24h conversions accurately", () => {
    expect(to12HourParts(0)).toEqual({ hour12: 12, period: "AM" });
    expect(to12HourParts(12)).toEqual({ hour12: 12, period: "PM" });
    expect(to12HourParts(23)).toEqual({ hour12: 11, period: "PM" });

    expect(to24Hour(12, "AM")).toBe(0);
    expect(to24Hour(12, "PM")).toBe(12);
    expect(to24Hour(1, "PM")).toBe(13);
  });

  it("parses valid 24h/12h strings and rejects invalid or out-of-range values", () => {
    expect(parseTimeString("14:30")).toEqual({
      hours: 14,
      minutes: 30,
      seconds: 0,
    });
    expect(parseTimeString("12:05:09 AM")).toEqual({
      hours: 0,
      minutes: 5,
      seconds: 9,
    });
    expect(parseTimeString("12:30 PM")).toEqual({
      hours: 12,
      minutes: 30,
      seconds: 0,
    });

    expect(parseTimeString("24:00")).toBeNull();
    expect(parseTimeString("12:60")).toBeNull();
    expect(parseTimeString("13:00 PM")).toBeNull();
    expect(parseTimeString("00:15 AM")).toBeNull();
    expect(parseTimeString("not-a-time")).toBeNull();
  });

  it("formats display time for 12h and 24h with optional seconds", () => {
    expect(
      formatDisplayTime({ hours: 0, minutes: 5, seconds: 9 }, "12h", false)
    ).toBe("12:05 AM");
    expect(
      formatDisplayTime({ hours: 14, minutes: 30, seconds: 45 }, "24h", true)
    ).toBe("14:30:45");
  });
});

describe("TimePicker", () => {
  it("supports uncontrolled 24h selection and clearing", () => {
    const onChange = vi.fn();
    render(<TimePicker label="Meeting time" format="24h" onChange={onChange} />);

    fireEvent.click(screen.getByRole("button", { name: "Meeting time" }));
    const hoursList = screen.getByRole("listbox", { name: "Hours" });

    fireEvent.click(within(hoursList).getByRole("option", { name: "14" }));
    expect(onChange).toHaveBeenLastCalledWith("14:00");

    // Auto-advanced to Minutes dial
    const minutesList = screen.getByRole("listbox", { name: "Minutes" });
    fireEvent.click(within(minutesList).getByRole("option", { name: "30" }));
    expect(onChange).toHaveBeenLastCalledWith("14:30");

    const clearBtn = screen.getByRole("button", { name: "Clear time" });
    fireEvent.click(clearBtn);
    expect(onChange).toHaveBeenLastCalledWith(null);
  });

  it("supports controlled 12h selection including midnight and noon", () => {
    function Controlled() {
      const [val, setVal] = useState<string | null>("00:15");
      return (
        <TimePicker
          label="Alarm"
          format="12h"
          value={val}
          onChange={setVal}
        />
      );
    }

    render(<Controlled />);
    const trigger = screen.getByRole("button", { name: "Alarm" });
    expect(trigger.textContent).toBe("12:15 AM");

    fireEvent.click(trigger);
    const periodList = screen.getByRole("listbox", { name: "AM/PM" });
    fireEvent.click(within(periodList).getByRole("option", { name: "PM" }));

    expect(trigger.textContent).toBe("12:15 PM");
  });

  it("supports seconds and custom step intervals", () => {
    const onChange = vi.fn();
    render(
      <TimePicker
        inline
        format="24h"
        showSeconds
        hourStep={2}
        minuteStep={15}
        secondStep={30}
        onChange={onChange}
      />
    );

    const hoursList = screen.getByRole("listbox", { name: "Hours" });
    expect(within(hoursList).getAllByRole("option")).toHaveLength(12);
    fireEvent.click(within(hoursList).getByRole("option", { name: "10" }));

    const minutesList = screen.getByRole("listbox", { name: "Minutes" });
    expect(within(minutesList).getAllByRole("option")).toHaveLength(4);
    fireEvent.click(within(minutesList).getByRole("option", { name: "45" }));

    const secondsList = screen.getByRole("listbox", { name: "Seconds" });
    expect(within(secondsList).getAllByRole("option")).toHaveLength(2);
    fireEvent.click(within(secondsList).getByRole("option", { name: "30" }));

    expect(onChange).toHaveBeenLastCalledWith("10:45:30");
  });

  it("does not mutate controlled invalid values and prevents edits when disabled or readOnly", () => {
    const onChange = vi.fn();
    render(
      <TimePicker
        inline
        value="invalid"
        readOnly
        onChange={onChange}
      />
    );

    const hoursList = screen.getByRole("listbox", { name: "Hours" });
    const opt = within(hoursList).getByRole("option", { name: "9" }) as HTMLButtonElement;
    expect(opt.disabled).toBe(true);
    fireEvent.click(opt);
    expect(onChange).not.toHaveBeenCalled();
  });

  it("supports keyboard navigation, Escape, and outside click dismissal", async () => {
    const user = userEvent.setup();
    render(
      <div>
        <TimePicker label="Shift" defaultValue="09:00" />
        <button type="button">Outside</button>
      </div>
    );

    const trigger = screen.getByRole("button", { name: "Shift" });
    await user.click(trigger);

    const hoursList = screen.getByRole("listbox", { name: "Hours" });
    const firstHour = within(hoursList).getByRole("option", { name: "00" });
    firstHour.focus();
    fireEvent.keyDown(hoursList, { key: "ArrowDown" });
    expect(document.activeElement?.textContent).toBe("1");

    // ArrowRight on segment switches from Hours to Minutes dial
    const hourSegment = screen.getByRole("button", { name: "Select hours" });
    fireEvent.keyDown(hourSegment, { key: "ArrowRight" });
    expect(screen.getByRole("listbox", { name: "Minutes" })).toBeTruthy();

    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("listbox", { name: "Hours" })).toBeNull();

    // Outside click closes
    await user.click(trigger);
    expect(screen.getByRole("listbox", { name: "Hours" })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Outside" }));
    expect(screen.queryByRole("listbox", { name: "Hours" })).toBeNull();
  });

  it("propagates DewixThemeScope variables into the portal", () => {
    const customTheme = createTheme({
      colors: {
        primary: "#7c3aed",
        background: "#faf5ff",
      },
    });

    render(
      <DewixThemeScope theme={customTheme}>
        <TimePicker label="Themed" defaultOpen />
      </DewixThemeScope>
    );

    const group = screen.getByRole("group", { name: "Time picker" });
    expect(group.style.getPropertyValue("--dewix-color-primary")).toBe(
      "#7c3aed"
    );
    expect(group.style.getPropertyValue("--dewix-color-background")).toBe(
      "#faf5ff"
    );
  });

  it("applies direct styling props with consumer style precedence", () => {
    const { container } = render(
      <TimePicker
        inline
        width="260px"
        radius="14px"
        style={{ width: "280px" }}
      />
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root.style.width).toBe("280px");
    expect(root.style.borderRadius).toBe("14px");
  });

  it("renders cleanly in StrictMode and SSR", () => {
    render(
      <StrictMode>
        <TimePicker label="Strict" defaultValue="15:45" />
      </StrictMode>
    );
    expect(screen.getByRole("button", { name: "Strict" })).toBeTruthy();

    const html = renderToString(
      <TimePicker label="SSR" defaultValue="15:45" />
    );
    expect(html).toContain("SSR");
  });
});
