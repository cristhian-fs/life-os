import type { OpenAPIHono, RouteConfig, RouteHandler } from "@hono/zod-openapi";
import type { Schema } from "hono";
import type { PinoLogger } from "hono-pino";

import type { env as Environment } from "@life-os/env";

import { auth } from "./auth";
import type { Container } from "./container";

export interface AppBindings {
  Bindings: Environment;
  Variables: {
    logger: PinoLogger;
    user: typeof auth.$Infer.Session.user | null;
    session: typeof auth.$Infer.Session.session | null;
    container: Container;
  };
}

// Bindings for routes mounted behind `createAuthedRouter` — the `loggedIn`
// middleware has already rejected anonymous requests by the time a handler
// runs, so `user`/`session` are non-nullable here. Handlers must not re-check.
export interface AuthedBindings extends AppBindings {
  Variables: AppBindings["Variables"] & {
    user: typeof auth.$Infer.Session.user;
    session: typeof auth.$Infer.Session.session;
  };
}

// eslint-disable-next-line ts/no-empty-object-type
export type AppOpenAPI<S extends Schema = {}> = OpenAPIHono<AppBindings, S>;

export type AppRouteHandler<R extends RouteConfig> = RouteHandler<
  R,
  AppBindings
>;

// eslint-disable-next-line ts/no-empty-object-type
export type AuthedOpenAPI<S extends Schema = {}> = OpenAPIHono<
  AuthedBindings,
  S
>;

export type AuthedRouteHandler<R extends RouteConfig> = RouteHandler<
  R,
  AuthedBindings
>;
