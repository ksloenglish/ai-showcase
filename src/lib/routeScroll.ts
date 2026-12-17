type RouteScrollWindow = {
  history: { scrollRestoration: "auto" | "manual" };
  scrollTo: (options: ScrollToOptions) => void;
  requestAnimationFrame: (callback: FrameRequestCallback) => number;
  cancelAnimationFrame: (handle: number) => void;
};

/** Reset before paint, then clear the final frames of an interrupted native scroll. */
export function restoreRouteScroll(target: RouteScrollWindow) {
  let cancelled = false;
  let secondFrame: number | undefined;
  const reset = () => {
    if (!cancelled) target.scrollTo({ top: 0, left: 0, behavior: "instant" });
  };

  target.history.scrollRestoration = "manual";
  reset();
  const firstFrame = target.requestAnimationFrame(() => {
    if (cancelled) return;
    reset();
    secondFrame = target.requestAnimationFrame(reset);
  });

  // A previous route must never scroll a newer route or run after unmount.
  return () => {
    cancelled = true;
    target.cancelAnimationFrame(firstFrame);
    if (secondFrame !== undefined) target.cancelAnimationFrame(secondFrame);
  };
}
