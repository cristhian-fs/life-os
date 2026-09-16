import { createAuthedRouter } from "@/lib/create-app";
import * as handlers from "./purchase-wishlist.handlers";
import * as routes from "./purchase-wishlist.routes";

const router = createAuthedRouter();

export default router
  .openapi(routes.list, handlers.list)
  .openapi(routes.summary, handlers.summary)
  .openapi(routes.monthlyCounts, handlers.monthlyCounts)
  .openapi(routes.get, handlers.get)
  .openapi(routes.create, handlers.create)
  .openapi(routes.update, handlers.update)
  .openapi(routes.deletePurchaseWishlist, handlers.deletePurchaseWishlist);
