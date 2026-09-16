import { describe, expect, it } from "vitest";
import app from "@/app";

// Every feature router is built with `createAuthedRouter`, which attaches the
// `loggedIn` guard centrally. Handlers no longer carry their own `if (!user)`
// check, so this suite is what proves the guard is actually mounted.
//
// The route list is read off the app at runtime rather than hand-maintained,
// so a newly added route is covered automatically: if someone builds a router
// with the plain `createRouter`, or mounts a new feature without the guard,
// its routes appear here and fail rather than silently exposing user data.

// Public by design: better-auth's own sign-in/sign-up endpoints, the OpenAPI
// document, and the Scalar reference UI.
const PUBLIC_PATHS = ["/api/auth/*", "/doc", "/reference"];

// Hono records params as :id; app.request needs a concrete value.
const CONCRETE_PARAMS: Record<string, string> = {
  ":id": "00000000-0000-0000-0000-000000000000",
};

function toRequestPath(path: string): string {
  return path
    .split("/")
    .map((segment) => CONCRETE_PARAMS[segment] ?? segment)
    .join("/");
}

const protectedRoutes = [
  ...new Map(
    (app.routes as Array<{ method: string; path: string }>)
      .filter(
        (route) =>
          route.method !== "ALL" && !PUBLIC_PATHS.includes(route.path),
      )
      .map((route) => [`${route.method} ${route.path}`, route]),
  ).values(),
].sort((a, b) => `${a.path}${a.method}`.localeCompare(`${b.path}${b.method}`));

describe("[E2E] Auth guard", () => {
  it("finds every protected route (guards against an empty test matrix)", () => {
    // If the route table ever fails to load, the it.each below would silently
    // assert nothing. 40 is the current count across the seven feature routers.
    expect(protectedRoutes.length).toBe(40);
  });

  it.each(protectedRoutes)(
    "rejects anonymous $method $path",
    async ({ method, path }) => {
      const res = await app.request(toRequestPath(path), { method });

      // 401 specifically. A 404 would mean the path never resolved and the
      // request never reached the guard, proving nothing.
      expect(res.status).toBe(401);
    },
  );
});
