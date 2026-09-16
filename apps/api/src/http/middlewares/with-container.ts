import { createMiddleware } from "hono/factory";
import { AppDataSource } from "@/db/data-source";
import { createContainer } from "@/lib/container";
import type { AppBindings as Context } from "@/lib/types";

/**
 * Builds the request's container and puts it on the context.
 *
 * This is the one place that knows about AppDataSource, so handlers no longer
 * import concrete TypeORM repositories or call `ensureInitialized()` themselves.
 * The DataSource is initialized once at boot in index.ts; this keeps the lazy
 * fallback for tests and scripts that import the app without booting it.
 */
export const withContainer = createMiddleware<Context>(async (c, next) => {
  if (!AppDataSource.isInitialized) {
    await AppDataSource.initialize();
  }

  c.set("container", createContainer(AppDataSource));

  await next();
});

export default withContainer;
