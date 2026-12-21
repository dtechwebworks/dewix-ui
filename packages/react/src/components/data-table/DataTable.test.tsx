import { createRef, StrictMode, useState } from "react";
import { renderToString } from "react-dom/server";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DataTable } from "./DataTable.js";
import type { DataTableColumn, DataTableSortItem } from "./DataTable.types.js";

afterEach(() => {
  cleanup();
});

interface UserRow {
  id: string;
  name: string;
  age: number;
  role: string;
  status: "Active" | "Inactive";
}

const USERS: UserRow[] = [
  { id: "1", name: "Alice", age: 32, role: "Admin", status: "Active" },
  { id: "2", name: "Bob", age: 24, role: "Editor", status: "Inactive" },
  { id: "3", name: "Charlie", age: 29, role: "Viewer", status: "Active" },
  { id: "4", name: "Diana", age: 24, role: "Admin", status: "Active" }
];

const COLUMNS: DataTableColumn<UserRow>[] = [
  {
    id: "name",
    accessorKey: "name",
    header: "Name",
    sortable: true,
    cell: ({ value }) => <strong data-testid="custom-cell">{String(value)}</strong>
  },
  { id: "age", accessorKey: "age", header: "Age", sortable: true },
  { id: "role", accessorKey: "role", header: "Role" },
  { id: "status", accessorKey: "status", header: "Status" }
];

describe("DataTable", () => {
  it("renders generic rows, custom cell renderers, and supports single & multi-column sorting with aria-sort", async () => {
    const user = userEvent.setup();
    render(
      <DataTable<UserRow>
        data={USERS}
        columns={COLUMNS}
        getRowId={(r) => r.id}
        sortable
        multiSort
        ariaLabel="Users table"
      />
    );

    const table = screen.getByRole("table", { name: "Users table" });
    expect(table).toBeTruthy();
    expect(screen.getAllByTestId("custom-cell")).toHaveLength(4);

    const ageHeader = screen.getByRole("columnheader", { name: /Age/i });
    expect(ageHeader.getAttribute("aria-sort")).toBe("none");

    // Click Age -> asc (24, 24, 29, 32)
    await user.click(within(ageHeader).getByRole("button"));
    expect(ageHeader.getAttribute("aria-sort")).toBe("ascending");
    let rows = screen.getAllByRole("row").slice(1);
    expect(rows[0]?.textContent).toContain("Bob");

    // Shift+Click Name -> multi-sort Age asc, Name desc (Diana before Bob for age 24? First asc: Bob, Diana)
    const nameBtn = within(screen.getByRole("columnheader", { name: /Name/i })).getByRole("button");
    fireEvent.click(nameBtn, { shiftKey: true });
    rows = screen.getAllByRole("row").slice(1);
    expect(rows[0]?.textContent).toContain("Bob");

    // Shift+Click Name again -> Name desc while Age asc -> Diana before Bob
    fireEvent.click(nameBtn, { shiftKey: true });
    rows = screen.getAllByRole("row").slice(1);
    expect(rows[0]?.textContent).toContain("Diana");
  });

  it("supports global search, per-column filters, and pagination", async () => {
    const user = userEvent.setup();
    render(
      <DataTable<UserRow>
        data={USERS}
        columns={COLUMNS}
        filterable
        showColumnFilters
        pagination
        defaultPageSize={2}
        pageSizeOptions={[2, 4]}
      />
    );

    const getBodyRows = () => {
      const tbody = screen.getAllByRole("rowgroup")[1]!;
      return within(tbody).getAllByRole("row");
    };

    // Page 1 shows 2 rows
    expect(getBodyRows()).toHaveLength(2);

    // Go to page 2
    await user.click(screen.getByRole("button", { name: "Page 2" }));
    expect(screen.getByText("Charlie")).toBeTruthy();

    // Global search resets to page 1 and filters
    const searchInput = screen.getByRole("textbox", { name: "Search table" });
    await user.type(searchInput, "Admin");
    expect(getBodyRows()).toHaveLength(2);
    expect(screen.getByText("Alice")).toBeTruthy();
    expect(screen.getByText("Diana")).toBeTruthy();

    // Per-column filter narrows further
    const nameFilter = screen.getByRole("textbox", { name: "Filter Name" });
    await user.type(nameFilter, "Diana");
    expect(getBodyRows()).toHaveLength(1);
    expect(screen.getByText("Diana")).toBeTruthy();

    // Clear filters restores all
    await user.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(getBodyRows()).toHaveLength(2);
  });

  it("supports row selection, indeterminate select-all state, bulk actions, and expandable rows", async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();

    render(
      <DataTable<UserRow>
        data={USERS}
        columns={COLUMNS}
        selectable
        onRowSelectionChange={onSelectionChange}
        bulkActions={(ids) => (
          <button type="button">Delete {ids.length}</button>
        )}
        expandable
        renderExpandedRow={(row) => <div>Details for {row.name}</div>}
      />
    );

    const selectAll = screen.getByRole("checkbox", { name: "Select all rows" }) as HTMLInputElement;
    expect(selectAll.checked).toBe(false);
    expect(selectAll.indeterminate).toBe(false);

    // Select first row -> header becomes indeterminate
    await user.click(screen.getByRole("checkbox", { name: "Select row 1" }));
    expect(onSelectionChange).toHaveBeenLastCalledWith(["1"], [USERS[0]]);
    expect(selectAll.indeterminate).toBe(true);
    expect(screen.getByRole("button", { name: "Delete 1" })).toBeTruthy();

    // Select all rows -> header checked, not indeterminate
    await user.click(selectAll);
    expect(selectAll.checked).toBe(true);
    expect(selectAll.indeterminate).toBe(false);
    expect(screen.getByRole("button", { name: "Delete 4" })).toBeTruthy();

    // Expand row 1
    const expandBtns = screen.getAllByRole("button", { name: "Expand row" });
    await user.click(expandBtns[0]!);
    expect(screen.getByText("Details for Alice")).toBeTruthy();
  });

  it("supports column visibility, loading/error/empty states, and server-side mode", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    const onSortingChange = vi.fn();

    const { rerender } = render(
      <DataTable<UserRow>
        data={[]}
        columns={COLUMNS}
        loading
        loadingRows={3}
      />
    );
    expect(screen.getByRole("table").getAttribute("aria-busy")).toBe("true");

    rerender(
      <DataTable<UserRow>
        data={[]}
        columns={COLUMNS}
        error="Failed to load users"
        onRetry={onRetry}
      />
    );
    expect(screen.getByRole("alert").textContent).toContain("Failed to load users");
    await user.click(screen.getByRole("button", { name: "Retry" }));
    expect(onRetry).toHaveBeenCalledTimes(1);

    rerender(
      <DataTable<UserRow>
        data={[]}
        columns={COLUMNS}
        emptyMessage="No users available"
      />
    );
    expect(screen.getByText("No users available")).toBeTruthy();

    // Server-side mode does not mutate or client-sort data
    function ServerControlled() {
      const [sorting, setSorting] = useState<DataTableSortItem[]>([]);
      return (
        <DataTable<UserRow>
          data={USERS}
          columns={COLUMNS}
          serverSide
          sortable
          showColumnVisibility
          sorting={sorting}
          onSortingChange={(next) => {
            onSortingChange(next);
            setSorting(next);
          }}
          pagination
          totalRows={40}
          page={1}
        />
      );
    }

    rerender(<ServerControlled />);
    await user.click(within(screen.getByRole("columnheader", { name: /Name/i })).getByRole("button"));
    expect(onSortingChange).toHaveBeenCalledWith([{ id: "name", direction: "asc" }]);

    // Toggle column visibility
    await user.click(screen.getByRole("button", { name: "Columns" }));
    await user.click(screen.getByRole("menuitemcheckbox", { name: "Role" }));
    expect(screen.queryByRole("columnheader", { name: "Role" })).toBeNull();
  });

  it("supports styling precedence, forwardRef, StrictMode, and SSR", () => {
    const html = renderToString(
      <DataTable<UserRow> data={USERS} columns={COLUMNS} />
    );
    expect(html).toContain("Alice");

    const ref = createRef<HTMLDivElement>();
    render(
      <StrictMode>
        <DataTable<UserRow>
          ref={ref}
          data={USERS}
          columns={COLUMNS}
          variant="elevated"
          density="compact"
          background="#1e293b"
          color="#f8fafc"
          borderColor="#334155"
          radius="16px"
          style={{ background: "#0f172a" }}
        />
      </StrictMode>
    );

    expect(ref.current).toBeTruthy();
    expect(ref.current?.style.background).toBe("rgb(15, 23, 42)");
    expect(ref.current?.style.color).toBe("rgb(248, 250, 252)");
    expect(ref.current?.style.borderColor).toBe("rgb(51, 65, 85)");
    expect(ref.current?.style.borderRadius).toBe("16px");
  });

  it("supports column resizing and cleans up document listeners on mouseup, repeated drags, and unmount", () => {
    const addSpy = vi.spyOn(document, "addEventListener");
    const removeSpy = vi.spyOn(document, "removeEventListener");

    const { unmount } = render(
      <DataTable<UserRow> data={USERS} columns={COLUMNS} resizable />
    );

    const resizeBtn = screen.getByRole("button", { name: "Resize Name column" });

    // First resize interaction + mouseup cleanup
    fireEvent.mouseDown(resizeBtn, { clientX: 100 });
    fireEvent.mouseMove(document, { clientX: 200 });
    const nameHeader = screen.getByRole("columnheader", { name: /Name/i });
    expect(nameHeader.style.width).toBe("100px");
    fireEvent.mouseUp(document);

    expect(
      removeSpy.mock.calls.filter(([evt]) => evt === "mousemove").length
    ).toBeGreaterThanOrEqual(1);
    expect(
      removeSpy.mock.calls.filter(([evt]) => evt === "mouseup").length
    ).toBeGreaterThanOrEqual(1);

    // Second resize without mouseup, then unmount mid-drag
    const addBefore = addSpy.mock.calls.filter(([evt]) => evt === "mousemove").length;
    const removeBefore = removeSpy.mock.calls.filter(([evt]) => evt === "mousemove").length;
    fireEvent.mouseDown(resizeBtn, { clientX: 100 });
    expect(addSpy.mock.calls.filter(([evt]) => evt === "mousemove").length).toBe(
      addBefore + 1
    );

    unmount();
    expect(removeSpy.mock.calls.filter(([evt]) => evt === "mousemove").length).toBe(
      removeBefore + 1
    );

    addSpy.mockRestore();
    removeSpy.mockRestore();
  });
});
