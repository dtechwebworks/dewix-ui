import { createRef, StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Skeleton } from "./Skeleton.js";
import { SkeletonGroup } from "./SkeletonGroup.js";
import {
  ArticleSkeleton,
  CardSkeleton,
  ChatSkeleton,
  GridSkeleton,
  ListSkeleton,
  ProductSkeleton,
  ProfileSkeleton,
  TableSkeleton
} from "./compositions/index.js";
import type { SkeletonAnimation, SkeletonVariant } from "./Skeleton.types.js";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("Skeleton", () => {
  it("supports all base variants, animation modes, multi-line text, custom dimensions, and styling precedence", () => {
    const variants: SkeletonVariant[] = [
      "text",
      "circular",
      "rectangular",
      "rounded",
      "avatar"
    ];
    const animations: SkeletonAnimation[] = ["pulse", "wave", "none"];
    const ref = createRef<HTMLDivElement>();

    const { rerender } = render(
      <Skeleton
        ref={ref}
        variant="rectangular"
        animation="pulse"
        animationDuration={900}
        width={200}
        height={80}
        background="#e2e8f0"
        radius="12px"
        style={{ background: "#cbd5e1" }}
      />
    );

    const el = ref.current!;
    expect(el).toBeInstanceOf(HTMLDivElement);
    expect(el.getAttribute("aria-hidden")).toBe("true");
    expect(el.getAttribute("role")).toBeNull();
    expect(el.style.width).toBe("200px");
    expect(el.style.height).toBe("80px");
    expect(el.style.borderRadius).toBe("12px");
    expect(el.style.background).toBe("rgb(203, 213, 225)");
    expect(el.style.animation).toContain("900ms");

    rerender(
      <Skeleton
        variant="rectangular"
        animation="wave"
        animationDuration={900}
        data-testid="wave-skel"
      />
    );
    expect(screen.getByTestId("wave-skel").style.animation).toContain("dewix-skeleton-wave");

    for (const v of variants) {
      for (const a of animations) {
        rerender(<Skeleton variant={v} animation={a} data-testid="skel" />);
        const s = screen.getByTestId("skel");
        expect(s.getAttribute("data-variant")).toBe(v);
        expect(s.getAttribute("data-animation")).toBe(a);
        if (a === "none") {
          expect(s.style.animation).toBe("");
        }
      }
    }

    // Multi-line text
    rerender(
      <Skeleton variant="text" lines={3} lastLineWidth="50%" lineGap={10} data-testid="lines" />
    );
    const linesRoot = screen.getByTestId("lines");
    expect(linesRoot.children).toHaveLength(3);
    expect((linesRoot.children[2] as HTMLElement).style.width).toBe("50%");

    // Reduced motion disables animation
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    rerender(<Skeleton variant="text" animation="pulse" data-testid="reduced" />);
    expect(screen.getByTestId("reduced").style.animation).toBe("");
  });

  it("supports SkeletonGroup with accessible loading label, layout props, and inherited animation", () => {
    render(
      <SkeletonGroup label="Loading profile" direction="row" gap={16} animation="wave">
        <Skeleton variant="avatar" data-testid="g-avatar" />
        <Skeleton variant="text" data-testid="g-text" />
      </SkeletonGroup>
    );

    const group = screen.getByRole("status", { name: "Loading profile" });
    expect(group.getAttribute("aria-busy")).toBe("true");
    expect(group.style.flexDirection).toBe("row");
    expect(group.style.gap).toBe("16px");
    expect(screen.getByTestId("g-avatar").getAttribute("data-animation")).toBe("wave");
    expect(screen.getByTestId("g-text").getAttribute("data-animation")).toBe("wave");
  });

  it("renders all 8 composition components with configurable counts, optional sections, StrictMode, and SSR", () => {
    const { container } = render(
      <StrictMode>
        <CardSkeleton image title description footer actions lines={3} />
        <ProfileSkeleton avatar title description metadata actions avatarPosition="top" />
        <TableSkeleton rows={4} columns={3} header checkbox actions striped />
        <GridSkeleton count={5} columns={3} variant="image" />
        <ArticleSkeleton coverImage title subtitle author lines={2} related />
        <ProductSkeleton previousPrice rating action imagePosition="left" />
        <ListSkeleton count={3} leading="thumbnail" description trailing />
        <ChatSkeleton count={4} avatars timestamps />
      </StrictMode>
    );

    expect(container.querySelector('[data-skeleton-composition="card"]')).toBeTruthy();
    expect(container.querySelector('[data-skeleton-composition="profile"]')).toBeTruthy();
    expect(container.querySelectorAll('[data-table-row="true"]')).toHaveLength(4);
    expect(container.querySelector('[data-table-header="true"]')).toBeTruthy();
    expect(container.querySelector('[data-skeleton-composition="grid"]')?.children).toHaveLength(5);
    expect(container.querySelector('[data-skeleton-composition="article"]')).toBeTruthy();
    expect(container.querySelector('[data-skeleton-composition="product"]')).toBeTruthy();
    expect(container.querySelectorAll('[data-list-item="true"]')).toHaveLength(3);
    expect(container.querySelectorAll('[data-chat-message]')).toHaveLength(4);

    // SSR smoke check
    const html = renderToString(
      <SkeletonGroup label="Loading">
        <CardSkeleton />
        <TableSkeleton rows={2} columns={2} />
      </SkeletonGroup>
    );
    expect(html).toContain('aria-label="Loading"');
    expect(html).toContain('data-skeleton-composition="card"');
    expect(html).toContain('data-skeleton-composition="table"');
  });
});
