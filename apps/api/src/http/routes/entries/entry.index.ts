import { createAuthedRouter } from "@/lib/create-app";

import * as handlers from "./entry.handlers";
import * as routes from "./entry.routes";

const router = createAuthedRouter();

export default router
  .openapi(routes.list, handlers.list)
  .openapi(routes.create, handlers.create)
  .openapi(routes.update, handlers.update)
  .openapi(routes.deleteEntry, handlers.deleteEntry);
