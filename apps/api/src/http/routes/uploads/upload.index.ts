import { createAuthedRouter } from "@/lib/create-app";
import * as handlers from "./upload.handlers";
import * as routes from "./upload.routes";

const router = createAuthedRouter();

export default router
  .openapi(routes.uploadImage, handlers.uploadImage)
  .openapi(routes.fetchOgImage, handlers.fetchOgImage);
