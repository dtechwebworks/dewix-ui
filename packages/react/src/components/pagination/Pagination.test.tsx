import { createRef, StrictMode, useState } from "react";
import { renderToString } from "react-dom/server";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Pagination } from "./Pagination.js";
import type {
  PaginationMode,
  PaginationSize,
  PaginationVariant
} from "./Pagination.types.js";

afterEach(() => {
  cleanup();
});

describe("Pagination", () => {
  it("supports controlled and uncontrolled state, navigation buttons, zero records, and dynamic total changes", async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();

    const { rerender } = render(
      <Pagination
        total={100}
        pageSize={10}
        defaultPage={1}
        showFirstLast
        showInfo
        onPageChange={onPageChange}
      />
    );

    expect(screen.getByRole("navigation", { name: "Pagination" })).toBeTruthy();
    expect(screen.getByText("Showing 1–10 of 100")).toBeTruthy();

    const firstBtn = screen.getByRole("button", { name: "First page" }) as HTMLButtonElement;
    const prevBtn = screen.getByRole("button", { name: "Previous page" }) as HTMLButtonElement;
    const nextBtn = screen.getByRole("button", { name: "Next page" }) as HTMLButtonElement;
    const lastBtn = screen.getByRole("button", { name: "Last page" }) as HTMLButtonElement;

    expect(firstBtn.disabled).toBe(true);
    expect(prevBtn.disabled).toBe(true);
    expect(nextBtn.disabled).toBe(false);
    expect(lastBtn.disabled).toBe(false);
    expect(screen.getByRole("button", { name: "Page 1" }).getAttribute("aria-current")).toBe("page");

    // Clicking active page does not fire onPageChange
    await user.click(screen.getByRole("button", { name: "Page 1" }));
    expect(onPageChange).not.toHaveBeenCalled();

    // Next moves to page 2
    await user.click(nextBtn);
    expect(onPageChange).toHaveBeenCalledWith(2);
    expect(screen.getByText("Showing 11–20 of 100")).toBeTruthy();

    // Last moves to page 10 and disables Next/Last
    await user.click(lastBtn);
    expect(onPageChange).toHaveBeenCalledWith(10);
    expect(nextBtn.disabled).toBe(true);
    expect(lastBtn.disabled).toBe(true);

    // Zero records
    rerender(<Pagination total={0} pageSize={10} showFirstLast showInfo />);
    expect(screen.getByText("Showing 0 of 0")).toBeTruthy();
    expect((screen.getByRole("button", { name: "Next page" }) as HTMLButtonElement).disabled).toBe(true);
    expect(screen.queryByRole("button", { name: "Page 1" })).toBeNull();

    // Controlled mode preserves page when total shrinks if still in range, clamps if out of range
    rerender(<Pagination total={100} pageSize={10} page={5} onPageChange={onPageChange} />);
    expect(screen.getByRole("button", { name: "Page 5" }).getAttribute("aria-current")).toBe("page");
    rerender(<Pagination total={30} pageSize={10} page={5} onPageChange={onPageChange} />);
    expect(screen.getByRole("button", { name: "Page 3" }).getAttribute("aria-current")).toBe("page");
  });

  it("generates accurate sibling/boundary ranges and avoids duplicate pages or unnecessary ellipses", () => {
    const { rerender } = render(
      <Pagination total={200} pageSize={10} page={10} siblingCount={1} boundaryCount={1} />
    );

    // Expect 1 ... 9 10 11 ... 20
    expect(screen.getByRole("button", { name: "Page 1" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Page 9" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Page 10" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Page 11" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Page 20" })).toBeTruthy();
    expect(screen.getAllByText("…")).toHaveLength(2);

    // Small total has no ellipses
    rerender(<Pagination total={40} pageSize={10} page={2} />);
    expect(screen.queryByText("…")).toBeNull();
    expect(screen.getAllByRole("button", { name: /^Page \d+$/ })).toHaveLength(4);
  });

  it("supports pageSizeOptions, quick jumper, disabled/loading states, variants, sizes, and modes", async () => {
    const user = userEvent.setup();
    const onPageSizeChange = vi.fn();

    function InteractiveTest() {
      const [page, setPage] = useState(5);
      const [pageSize, setPageSize] = useState(10);
      return (
        <Pagination
          total={100}
          page={page}
          onPageChange={setPage}
          pageSize={pageSize}
          pageSizeOptions={[10, 50]}
          onPageSizeChange={(s) => {
            setPageSize(s);
            onPageSizeChange(s);
          }}
          showQuickJumper
        />
      );
    }

    render(<InteractiveTest />);

    // Quick jumper to page 8
    const jumper = screen.getByLabelText("Jump to page");
    await user.type(jumper, "8{Enter}");
    expect(screen.getByRole("button", { name: "Page 8" }).getAttribute("aria-current")).toBe("page");

    // Change page size from 10 to 50 -> totalPages becomes 2, clamps page 8 -> 2
    await user.click(screen.getByRole("combobox", { name: "Items per page" }));
    await user.click(screen.getByRole("option", { name: "50 / page" }));
    expect(onPageSizeChange).toHaveBeenCalledWith(50);
    expect(screen.getByRole("button", { name: "Page 2" }).getAttribute("aria-current")).toBe("page");

    // Variants, sizes, modes, loading/disabled
    cleanup();
    const variants: PaginationVariant[] = [
      "default",
      "outlined",
      "filled",
      "soft",
      "minimal",
      "rounded"
    ];
    const sizes: PaginationSize[] = ["sm", "md", "lg"];
    const modes: PaginationMode[] = ["full", "compact", "simple", "minimal"];

    const { rerender } = render(<Pagination total={50} />);
    for (const v of variants) {
      for (const s of sizes) {
        for (const m of modes) {
          rerender(<Pagination total={50} variant={v} size={s} mode={m} />);
          const nav = screen.getByRole("navigation");
          expect(nav.getAttribute("data-variant")).toBe(v);
          expect(nav.getAttribute("data-size")).toBe(s);
          expect(nav.getAttribute("data-mode")).toBe(m);
        }
      }
    }

    rerender(<Pagination total={50} loading />);
    expect(screen.getByRole("navigation").getAttribute("aria-busy")).toBe("true");
    expect((screen.getByRole("button", { name: "Page 1" }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("supports styling precedence, ref forwarding, StrictMode, and SSR", () => {
    const ref = createRef<HTMLElement>();

    render(
      <StrictMode>
        <Pagination
          ref={ref}
          total={50}
          background="#f8fafc"
          padding="8px"
          style={{ background: "#f1f5f9" }}
          activePageStyle={{ background: "#7c3aed", color: "#ffffff" }}
        />
      </StrictMode>
    );

    const nav = ref.current!;
    expect(nav.style.background).toBe("rgb(241, 245, 249)");
    expect(nav.style.padding).toBe("8px");
    expect(screen.getByRole("button", { name: "Page 1" }).style.background).toBe(
      "rgb(124, 58, 237)"
    );

    const html = renderToString(
      <Pagination total={100} page={2} pageSize={10} showInfo />
    );
    expect(html).toContain('aria-label="Pagination"');
    expect(html).toContain("Showing 11–20 of 100");
  });
});
