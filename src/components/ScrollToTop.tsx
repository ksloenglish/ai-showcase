import { restoreRouteScroll } from "@/lib/routeScroll";
import { useLayoutEffect } from "react";
import { useLocation } from "wouter";

export function ScrollToTop() {
  const [pathname] = useLocation();

  useLayoutEffect(() => restoreRouteScroll(window), [pathname]);

  return null;
}
