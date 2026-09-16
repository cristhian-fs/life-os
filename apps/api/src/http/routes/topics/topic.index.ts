import { createAuthedRouter } from "@/lib/create-app";

import * as handlers from "./topic.handlers";
import * as routes from "./topic.routes";

const router = createAuthedRouter();

export default router
  .openapi(routes.list, handlers.list)
  .openapi(routes.get, handlers.get)
  .openapi(routes.update, handlers.update)
  .openapi(routes.create, handlers.create)
  .openapi(routes.deleteTopic, handlers.deleteTopic)
  .openapi(routes.tree, handlers.tree);
