import { describe, expect, it } from "vitest";
import app from "@/app";

// Every feature router is built with `createAuthedRouter`, which attaches the
// `loggedIn` guard centrally. Handlers no longer carry their own `if (!user)`
// check, so this suite is what proves the guard is actually mounted: if someone
// builds a router with the plain `createRouter`, its routes show up here as a
// non-401 and the build fails rather than silently exposing user data.
//
// One representative route per router, covering read and write verbs.
const PROTECTED_ROUTES: Array<[string, RequestInit?]> = [
  ["/api/habits"],
  ["/api/habits/today"],
  ["/api/habits", { method: "POST" }],
  ["/api/entries?habitId=x&startDate=2026-01-01&endDate=2026-01-31"],
  ["/api/entries", { method: "POST" }],
  ["/api/works"],
  ["/api/works", { method: "POST" }],
  ["/api/works/analytics/status-funnel?from=2026-01-01&to=2026-01-31"],
  ["/api/purchase-wishlist"],
  ["/api/purchase-wishlist", { method: "POST" }],
  ["/api/topics"],
  ["/api/topics", { method: "POST" }],
  ["/api/uploads/images", { method: "POST" }],
  ["/api/uploads/og-image", { method: "POST" }],
];

describe("[E2E] Auth guard", () => {
  it.each(PROTECTED_ROUTES)(
    "rejects anonymous requests to %s",
    async (path, init) => {
      const res = await app.request(path, init);

      // 401 specifically — a 404 would mean the path moved and this test
      // silently stopped guarding anything.
      expect(res.status).toBe(401);
    },
  );
});
