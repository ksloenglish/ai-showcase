import { describe, expect, it, vi } from "vitest";
import { restoreRouteScroll } from "./routeScroll";

function scrollHarness() {
  let nextFrame = 1;
  let scrollY = 800;
  const frames = new Map<number, FrameRequestCallback>();
  const target = {
    history: { scrollRestoration: "auto" as "auto" | "manual" },
    scrollTo: vi.fn((options: ScrollToOptions) => { scrollY = options.top ?? scrollY; }),
    requestAnimationFrame: vi.fn((callback: FrameRequestCallback) => {
      const id = nextFrame++;
      frames.set(id, callback);
      return id;
    }),
    cancelAnimationFrame: vi.fn((id: number) => { frames.delete(id); }),
  };
  const runFrame = () => {
    const next = frames.entries().next().value as [number, FrameRequestCallback] | undefined;
    if (!next) throw new Error("No animation frame is pending");
    frames.delete(next[0]);
    next[1](0);
  };
  return { target, frames, runFrame, get scrollY() { return scrollY; }, set scrollY(value: number) { scrollY = value; } };
}

describe("route-scroll restoration", () => {
  it("disables native history restoration and resets both axes instantly before paint", () => {
    const harness = scrollHarness();
    const cleanup = restoreRouteScroll(harness.target);
    expect(harness.target.history.scrollRestoration).toBe("manual");
    expect(harness.target.scrollTo).toHaveBeenCalledTimes(1);
    expect(harness.target.scrollTo).toHaveBeenCalledWith({ top: 0, left: 0, behavior: "instant" });
    expect(harness.scrollY).toBe(0);
    expect(harness.frames.size).toBe(1);
    cleanup();
  });

  it("clears residual native smooth-scroll movement across only two subsequent frames", () => {
    const harness = scrollHarness();
    restoreRouteScroll(harness.target);
    harness.scrollY = 2;
    harness.runFrame();
    expect(harness.scrollY).toBe(0);
    harness.scrollY = 2;
    harness.runFrame();
    expect(harness.scrollY).toBe(0);
    expect(harness.target.scrollTo).toHaveBeenCalledTimes(3);
    expect(harness.frames.size).toBe(0);
    // No later callback can fight the teacher's deliberate scrolling.
    harness.scrollY = 300;
    expect(harness.scrollY).toBe(300);
  });

  it("cancels the first pending frame and prevents stale callbacks after route change or unmount", () => {
    const harness = scrollHarness();
    const cleanup = restoreRouteScroll(harness.target);
    const staleCallback = [...harness.frames.values()][0];
    cleanup();
    expect(harness.target.cancelAnimationFrame).toHaveBeenCalledWith(1);
    expect(harness.frames.size).toBe(0);
    harness.scrollY = 300;
    staleCallback(0);
    expect(harness.scrollY).toBe(300);
    expect(harness.target.scrollTo).toHaveBeenCalledTimes(1);
    expect(harness.frames.size).toBe(0);
  });

  it("also cancels the second frame when a newer route replaces a partially completed reset", () => {
    const harness = scrollHarness();
    const cleanup = restoreRouteScroll(harness.target);
    harness.runFrame();
    const staleCallback = [...harness.frames.values()][0];
    cleanup();
    expect(harness.target.cancelAnimationFrame).toHaveBeenCalledWith(2);
    expect(harness.frames.size).toBe(0);
    harness.scrollY = 400;
    staleCallback(0);
    expect(harness.scrollY).toBe(400);
    expect(harness.target.scrollTo).toHaveBeenCalledTimes(2);
  });
});
