import { createTheme } from "@dewix/theme";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { StrictMode, useState } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DewixThemeScope } from "../../theme/DewixThemeScope.js";
import {
  addMonths,
  addYears,
  DatePicker,
  getCalendarWeeks,
  getDaysInMonth,
  getISOWeekNumber,
  isBetweenDays,
  isSameDay,
  parseDateInput,
  type DateRange,
} from "./index.js";

afterEach(() => {
  cleanup();
});

describe("date-utils", () => {
  it("handles leap years and month lengths accurately", () => {
    expect(getDaysInMonth(2024, 1)).toBe(29);
    expect(getDaysInMonth(2025, 1)).toBe(28);
    expect(getDaysInMonth(2024, 0)).toBe(31);
  });

  it("clamps end-of-month when adding months or years", () => {
    const jan31 = new Date(2025, 0, 31);
    const feb = addMonths(jan31, 1);
    expect(feb.getFullYear()).toBe(2025);
    expect(feb.getMonth()).toBe(1);
    expect(feb.getDate()).toBe(28);

    const leapDay = new Date(2024, 1, 29);
    const nextYear = addYears(leapDay, 1);
    expect(nextYear.getFullYear()).toBe(2025);
    expect(nextYear.getMonth()).toBe(1);
    expect(nextYear.getDate()).toBe(28);
  });

  it("builds 6-week calendar grids respecting firstDayOfWeek", () => {
    const sundayGrid = getCalendarWeeks(2025, 0, 0);
    expect(sundayGrid).toHaveLength(6);
    expect(sundayGrid[0]).toHaveLength(7);
    // Jan 1, 2025 is Wednesday -> Sunday grid starts Dec 29, 2024
    expect(sundayGrid[0]?.[0]?.getDay()).toBe(0);
    expect(sundayGrid[0]?.[0]?.getDate()).toBe(29);

    const mondayGrid = getCalendarWeeks(2025, 0, 1);
    expect(mondayGrid[0]?.[0]?.getDay()).toBe(1);
    expect(mondayGrid[0]?.[0]?.getDate()).toBe(30);
  });

  it("computes ISO week numbers and range checks", () => {
    expect(getISOWeekNumber(new Date(2025, 0, 1))).toBe(1);
    expect(
      isBetweenDays(
        new Date(2025, 4, 10),
        new Date(2025, 4, 15),
        new Date(2025, 4, 5)
      )
    ).toBe(true);
    expect(isSameDay(new Date(2025, 4, 10, 23, 59), new Date(2025, 4, 10, 0, 1))).toBe(
      true
    );
  });

  it("parses YYYY-MM-DD and MM/DD/YYYY without invalid rollovers", () => {
    const iso = parseDateInput("2025-03-15");
    expect(iso?.getFullYear()).toBe(2025);
    expect(iso?.getMonth()).toBe(2);
    expect(iso?.getDate()).toBe(15);

    const us = parseDateInput("02/29/2024");
    expect(us?.getFullYear()).toBe(2024);
    expect(us?.getMonth()).toBe(1);
    expect(us?.getDate()).toBe(29);

    expect(parseDateInput("2025-02-30")).toBeNull();
    expect(parseDateInput("invalid")).toBeNull();
  });
});

describe("DatePicker", () => {
  it("supports uncontrolled single date selection, clear, and close on select", () => {
    const onChange = vi.fn();
    render(
      <DatePicker
        label="Start date"
        defaultMonth={new Date(2025, 4, 1)}
        onChange={onChange}
      />
    );

    const trigger = screen.getByRole("button", { name: "Start date" });
    fireEvent.click(trigger);

    const day15 = screen.getByRole("button", { name: /May 15, 2025/i });
    fireEvent.click(day15);

    expect(onChange).toHaveBeenCalledTimes(1);
    const picked = onChange.mock.calls[0]?.[0] as Date;
    expect(isSameDay(picked, new Date(2025, 4, 15))).toBe(true);
    // Closes automatically on single select
    expect(screen.queryByRole("grid")).toBeNull();

    // Clear button clears selection
    const clearBtn = screen.getByRole("button", { name: "Clear date" });
    fireEvent.click(clearBtn);
    expect(onChange).toHaveBeenLastCalledWith(null);
  });

  it("supports controlled single selection", () => {
    function Controlled() {
      const [val, setVal] = useState<Date | null>(new Date(2025, 4, 10));
      return (
        <DatePicker
          label="Controlled"
          value={val}
          onChange={setVal}
          defaultMonth={new Date(2025, 4, 1)}
        />
      );
    }

    render(<Controlled />);
    expect(
      screen.getByRole("button", { name: "Controlled" }).textContent
    ).toMatch(/May 10, 2025/i);

    fireEvent.click(screen.getByRole("button", { name: "Controlled" }));
    fireEvent.click(screen.getByRole("button", { name: /May 20, 2025/i }));

    expect(
      screen.getByRole("button", { name: "Controlled" }).textContent
    ).toMatch(/May 20, 2025/i);
  });

  it("supports range selection including reverse-order clicks", () => {
    const onChange = vi.fn();
    render(
      <DatePicker
        mode="range"
        label="Trip dates"
        defaultMonth={new Date(2025, 4, 1)}
        onChange={onChange}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "Trip dates" }));
    fireEvent.click(screen.getByRole("button", { name: /May 20, 2025/i }));
    expect(onChange).toHaveBeenLastCalledWith({
      start: new Date(2025, 4, 20),
      end: null,
    });
    // Remains open after picking start
    expect(screen.getByRole("grid")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /May 10, 2025/i }));
    const lastRange = onChange.mock.calls[1]?.[0] as DateRange;
    expect(isSameDay(lastRange.start, new Date(2025, 4, 10))).toBe(true);
    expect(isSameDay(lastRange.end, new Date(2025, 4, 20))).toBe(true);
    // Closes after completing range
    expect(screen.queryByRole("grid")).toBeNull();
  });

  it("supports multiple date selection without closing", () => {
    const onChange = vi.fn();
    render(
      <DatePicker
        mode="multiple"
        label="Available days"
        defaultMonth={new Date(2025, 4, 1)}
        onChange={onChange}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "Available days" }));
    fireEvent.click(screen.getByRole("button", { name: /May 5, 2025/i }));
    fireEvent.click(screen.getByRole("button", { name: /May 12, 2025/i }));

    expect(onChange).toHaveBeenCalledTimes(2);
    expect((onChange.mock.calls[1]?.[0] as Date[]).length).toBe(2);
    expect(screen.getByRole("grid")).toBeTruthy();

    // Deselect May 5
    fireEvent.click(screen.getByRole("button", { name: /May 5, 2025/i }));
    expect((onChange.mock.calls[2]?.[0] as Date[]).length).toBe(1);
  });

  it("enforces minDate, maxDate, disabledDates, disabledRanges, and isDateDisabled", () => {
    render(
      <DatePicker
        inline
        defaultMonth={new Date(2025, 4, 1)}
        minDate={new Date(2025, 4, 5)}
        maxDate={new Date(2025, 4, 25)}
        disabledDates={[new Date(2025, 4, 10)]}
        disabledRanges={[
          { start: new Date(2025, 4, 15), end: new Date(2025, 4, 17) },
        ]}
        isDateDisabled={(d) => d.getDate() === 20}
      />
    );

    expect((screen.getByRole("button", { name: /May 4, 2025/i }) as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByRole("button", { name: /May 26, 2025/i }) as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByRole("button", { name: /May 10, 2025/i }) as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByRole("button", { name: /May 16, 2025/i }) as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByRole("button", { name: /May 20, 2025/i }) as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByRole("button", { name: /May 12, 2025/i }) as HTMLButtonElement).disabled).toBe(false);
  });

  it("supports keyboard navigation and Escape dismissal", () => {
    const onChange = vi.fn();
    render(
      <DatePicker
        label="Keyboard"
        defaultValue={new Date(2025, 4, 14)}
        defaultMonth={new Date(2025, 4, 1)}
        onChange={onChange}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "Keyboard" }));
    const grid = screen.getByRole("grid");

    fireEvent.keyDown(grid, { key: "ArrowRight" });
    fireEvent.keyDown(grid, { key: "Enter" });

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(isSameDay(onChange.mock.calls[0]?.[0] as Date, new Date(2025, 4, 15))).toBe(
      true
    );

    // Reopen and test Escape
    fireEvent.click(screen.getByRole("button", { name: "Keyboard" }));
    expect(screen.getByRole("grid")).toBeTruthy();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("grid")).toBeNull();
  });

  it("supports month/year navigation, multi-month view, and week numbers", () => {
    render(
      <DatePicker
        inline
        numberOfMonths={2}
        showWeekNumbers
        defaultMonth={new Date(2025, 4, 1)}
      />
    );

    expect(screen.getAllByRole("grid")).toHaveLength(2);
    expect(screen.getByText(/May 2025/i)).toBeTruthy();
    expect(screen.getByText(/June 2025/i)).toBeTruthy();
    expect(screen.getAllByText("Wk")).toHaveLength(2);

    fireEvent.click(screen.getByRole("button", { name: "Next month" }));
    expect(screen.getByText(/June 2025/i)).toBeTruthy();
    expect(screen.getByText(/July 2025/i)).toBeTruthy();
  });

  it("supports manual input parsing and error/helper messages", () => {
    const onChange = vi.fn();
    render(
      <DatePicker
        label="Birthdate"
        allowManualInput
        error="Invalid date"
        onChange={onChange}
      />
    );

    expect(screen.getByRole("alert").textContent).toBe("Invalid date");
    const input = screen.getByLabelText("Birthdate") as HTMLInputElement;
    fireEvent.change(input, { target: { value: "2025-06-18" } });

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(isSameDay(onChange.mock.calls[0]?.[0] as Date, new Date(2025, 5, 18))).toBe(
      true
    );

    // Clicking input opens calendar, pressing Enter commits & closes, outside click closes
    fireEvent.click(input);
    expect(screen.getByRole("grid")).toBeTruthy();
    fireEvent.pointerDown(document.body);
    expect(screen.queryByRole("grid")).toBeNull();

    fireEvent.click(input);
    fireEvent.change(input, { target: { value: "2025-07-04" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(isSameDay(onChange.mock.calls[1]?.[0] as Date, new Date(2025, 6, 4))).toBe(
      true
    );
    expect(screen.queryByRole("grid")).toBeNull();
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
        <DatePicker label="Themed" defaultOpen />
      </DewixThemeScope>
    );

    const calendar = screen.getByRole("application", { name: "Calendar" });
    expect(calendar.style.getPropertyValue("--dewix-color-primary")).toBe(
      "#7c3aed"
    );
    expect(calendar.style.getPropertyValue("--dewix-color-background")).toBe(
      "#faf5ff"
    );
  });

  it("applies direct styling props with consumer style precedence", () => {
    const { container } = render(
      <DatePicker
        inline
        width="340px"
        radius="16px"
        style={{ width: "360px" }}
      />
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root.style.width).toBe("360px");
    expect(root.style.borderRadius).toBe("16px");
  });

  it("renders cleanly in StrictMode and SSR", () => {
    render(
      <StrictMode>
        <DatePicker label="Strict" defaultValue={new Date(2025, 4, 1)} />
      </StrictMode>
    );
    expect(screen.getByRole("button", { name: "Strict" })).toBeTruthy();

    const html = renderToString(
      <DatePicker label="SSR" defaultValue={new Date(2025, 4, 1)} />
    );
    expect(html).toContain("SSR");
  });
});
