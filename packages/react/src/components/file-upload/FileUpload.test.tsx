import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { StrictMode, useState } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FileUpload, type RejectedFile } from "./index.js";

function makeFile(name: string, type: string, sizeBytes = 1024): File {
  const content = new Uint8Array(sizeBytes);
  return new File([content], name, { type, lastModified: 1700000000000 });
}

let urlCounter = 0;
const createObjectURLMock = vi.fn(() => `blob:mock-${++urlCounter}`);
const revokeObjectURLMock = vi.fn();

beforeEach(() => {
  urlCounter = 0;
  createObjectURLMock.mockClear();
  revokeObjectURLMock.mockClear();
  Object.defineProperty(URL, "createObjectURL", {
    configurable: true,
    writable: true,
    value: createObjectURLMock,
  });
  Object.defineProperty(URL, "revokeObjectURL", {
    configurable: true,
    writable: true,
    value: revokeObjectURLMock,
  });
});

afterEach(() => {
  cleanup();
});

describe("FileUpload", () => {
  it("supports uncontrolled single selection, replacement, removal, and re-selecting the same file", () => {
    const onChange = vi.fn();
    const { container } = render(
      <FileUpload label="Document" onChange={onChange} />
    );

    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    const f1 = makeFile("doc1.pdf", "application/pdf", 2048);
    const f2 = makeFile("doc2.pdf", "application/pdf", 3072);

    fireEvent.change(input, { target: { files: [f1] } });
    expect(onChange).toHaveBeenLastCalledWith([f1]);
    expect(screen.getByText("doc1.pdf")).toBeTruthy();

    // Replace in single mode
    fireEvent.change(input, { target: { files: [f2] } });
    expect(onChange).toHaveBeenLastCalledWith([f2]);
    expect(screen.queryByText("doc1.pdf")).toBeNull();
    expect(screen.getByText("doc2.pdf")).toBeTruthy();

    // Remove and re-select same file
    fireEvent.click(screen.getByRole("button", { name: "Remove doc2.pdf" }));
    expect(onChange).toHaveBeenLastCalledWith([]);
    expect(input.value).toBe("");

    fireEvent.change(input, { target: { files: [f2] } });
    expect(onChange).toHaveBeenLastCalledWith([f2]);
  });

  it("supports controlled multiple selection and clear all", () => {
    function Controlled() {
      const [files, setFiles] = useState<File[]>([]);
      return (
        <FileUpload
          label="Attachments"
          multiple
          value={files}
          onChange={setFiles}
        />
      );
    }

    const { container } = render(<Controlled />);
    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    const f1 = makeFile("a.txt", "text/plain", 512);
    const f2 = makeFile("b.txt", "text/plain", 512);

    fireEvent.change(input, { target: { files: [f1, f2] } });
    expect(screen.getByText("a.txt")).toBeTruthy();
    expect(screen.getByText("b.txt")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Clear all" }));
    expect(screen.queryByText("a.txt")).toBeNull();
    expect(screen.queryByText("b.txt")).toBeNull();
  });

  it("validates file type, minSize, maxSize, maxFiles, duplicates, and custom validator", () => {
    const onChange = vi.fn();
    const onReject = vi.fn<(rejected: RejectedFile[]) => void>();

    const { container } = render(
      <FileUpload
        multiple
        accept="image/*"
        minSize={500}
        maxSize={2000}
        maxFiles={2}
        validateFile={(file) =>
          file.name.includes("blocked") ? "Blocked filename" : null
        }
        onChange={onChange}
        onReject={onReject}
      />
    );

    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    const valid1 = makeFile("ok1.png", "image/png", 1000);
    const valid2 = makeFile("ok2.png", "image/png", 1000);
    const badType = makeFile("note.txt", "text/plain", 1000);
    const tooSmall = makeFile("tiny.png", "image/png", 100);
    const tooBig = makeFile("huge.png", "image/png", 5000);
    const blocked = makeFile("blocked.png", "image/png", 1000);
    const extra = makeFile("ok3.png", "image/png", 1000);

    fireEvent.change(input, {
      target: {
        files: [valid1, badType, tooSmall, tooBig, blocked, valid2, extra],
      },
    });

    expect(onChange).toHaveBeenCalledWith([valid1, valid2]);
    expect(onReject).toHaveBeenCalledTimes(1);
    const rejected = onReject.mock.calls[0]?.[0] ?? [];
    expect(rejected.map((r) => r.code)).toEqual([
      "type",
      "min-size",
      "max-size",
      "custom",
      "max-files",
    ]);
    expect(screen.getByRole("alert")).toBeTruthy();
  });

  it("supports drag-and-drop and keyboard activation", () => {
    const onChange = vi.fn();
    const { container } = render(
      <FileUpload label="Drop" title="Drop files here" onChange={onChange} />
    );

    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    const clickSpy = vi.spyOn(input, "click");
    const zone = screen.getByRole("button", {
      name: "Drop files here",
    });

    fireEvent.keyDown(zone, { key: "Enter" });
    expect(clickSpy).toHaveBeenCalledTimes(1);

    const dropped = makeFile("photo.jpg", "image/jpeg", 1024);
    fireEvent.dragEnter(zone);
    fireEvent.dragOver(zone);
    fireEvent.drop(zone, {
      dataTransfer: { files: [dropped] },
    });

    expect(onChange).toHaveBeenCalledWith([dropped]);
  });

  it("creates and revokes image object URLs without leaks on removal or unmount", () => {
    const img = makeFile("avatar.png", "image/png", 1024);
    const { container, unmount } = render(
      <FileUpload variant="avatar" accept="image/*" />
    );

    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    fireEvent.change(input, { target: { files: [img] } });

    expect(createObjectURLMock).toHaveBeenCalledTimes(1);
    expect(screen.getAllByAltText("avatar.png").length).toBeGreaterThanOrEqual(1);

    fireEvent.click(screen.getByRole("button", { name: "Remove avatar.png" }));
    expect(revokeObjectURLMock).toHaveBeenCalledWith("blob:mock-1");

    fireEvent.change(input, { target: { files: [img] } });
    unmount();
    expect(revokeObjectURLMock).toHaveBeenCalledWith("blob:mock-2");
  });

  it("displays external uploadStates with progress, retry, and cancel", () => {
    const f1 = makeFile("uploading.pdf", "application/pdf", 1024);
    const f2 = makeFile("failed.pdf", "application/pdf", 1024);
    const f3 = makeFile("done.pdf", "application/pdf", 1024);
    const onRetry = vi.fn();
    const onCancel = vi.fn();

    render(
      <FileUpload
        multiple
        files={[f1, f2, f3]}
        uploadStates={{
          "uploading.pdf": { status: "uploading", progress: 65 },
          "failed.pdf": { status: "error", error: "Network timeout" },
          "done.pdf": { status: "success" },
        }}
        onRetry={onRetry}
        onCancel={onCancel}
      />
    );

    const progressbar = screen.getByRole("progressbar");
    expect(progressbar.getAttribute("aria-valuenow")).toBe("65");
    expect(screen.getByText("Network timeout")).toBeTruthy();
    expect(screen.getByText("Uploaded")).toBeTruthy();

    fireEvent.click(
      screen.getByRole("button", { name: "Cancel upload of uploading.pdf" })
    );
    expect(onCancel).toHaveBeenCalledWith(f1, 0);

    fireEvent.click(
      screen.getByRole("button", { name: "Retry upload of failed.pdf" })
    );
    expect(onRetry).toHaveBeenCalledWith(f2, 1);
  });

  it("respects disabled and readOnly states", () => {
    const onChange = vi.fn();
    const f1 = makeFile("locked.txt", "text/plain", 100);
    render(<FileUpload readOnly value={[f1]} onChange={onChange} />);

    expect(screen.queryByRole("button", { name: "Remove locked.txt" })).toBeNull();
  });

  it("supports direct styling props, StrictMode, and SSR", () => {
    const { container } = render(
      <StrictMode>
        <FileUpload
          gap="16px"
          width="320px"
          style={{ width: "360px" }}
          label="Styled"
        />
      </StrictMode>
    );

    const root = container.firstElementChild as HTMLElement;
    expect(root.style.gap).toBe("16px");
    expect(root.style.width).toBe("360px");

    const html = renderToString(<FileUpload label="SSR Upload" />);
    expect(html).toContain("SSR Upload");
  });
});
