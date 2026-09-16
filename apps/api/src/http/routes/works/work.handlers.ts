import * as HttpStatusCodes from "stoker/http-status-codes";
import type { AuthedRouteHandler } from "@/lib/types";
import { WorkPresenter } from "@/presenters/work-presenter";
import { CreateWorkUseCase } from "@/use-cases/create-work";
import { DeleteUserWorkUseCase } from "@/use-cases/delete-user-work";
import { GetUserWorksUseCase } from "@/use-cases/get-user-works";
import { UpdateUserWorkUseCase } from "@/use-cases/update-user-work";
import type {
  CreateWorkRoute,
  DeleteWorkRoute,
  ListWorksRoute,
  UpdateWorkRoute,
} from "./work.routes";

export const create: AuthedRouteHandler<CreateWorkRoute> = async (c) => {
  const user = c.get("user");

  const payload = c.req.valid("json");

  // Creating a work writes the work row and its detail row. Both happen in
  // one transaction so a failure on the second cannot leave an orphan work
  // that every read path assumes cannot exist.
  const { work, detail } = await c.get("container").runInTransaction((tx) => {
    const useCase = new CreateWorkUseCase(
      tx.repositories.works,
      tx.repositories.workDetails,
    );

    return useCase.execute({ userId: user.id, payload });
  });

  return c.json(WorkPresenter.toHTTP(work, detail), HttpStatusCodes.OK);
};

export const list: AuthedRouteHandler<ListWorksRoute> = async (c) => {
  const user = c.get("user");

  const worksRepository = c.get("container").repositories.works;
  const detailRepositories = c.get("container").repositories.workDetails;
  const useCase = new GetUserWorksUseCase(worksRepository, detailRepositories);

  const { works } = await useCase.execute({ userId: user.id });

  return c.json(WorkPresenter.toHTTPList(works), HttpStatusCodes.OK);
};

export const update: AuthedRouteHandler<UpdateWorkRoute> = async (c) => {
  const user = c.get("user");

  const { id } = c.req.valid("param");
  const payload = c.req.valid("json");

  // Updating a work touches the work row and may insert or update its detail
  // row; a partial apply would leave the two disagreeing.
  const { work } = await c.get("container").runInTransaction((tx) => {
    const useCase = new UpdateUserWorkUseCase(
      tx.repositories.works,
      tx.repositories.workDetails,
    );

    return useCase.execute({ userId: user.id, workId: id, payload });
  });

  if (!work) {
    return c.json(
      { message: "Work item not found" },
      HttpStatusCodes.NOT_FOUND,
    );
  }

  const detailRepositories = c.get("container").repositories.workDetails;
  const detail = await detailRepositories[work.type].findByWorkId(work.id);

  return c.json(WorkPresenter.toHTTP(work, detail), HttpStatusCodes.OK);
};

export const deleteWork: AuthedRouteHandler<DeleteWorkRoute> = async (c) => {
  const user = c.get("user");

  const { id } = c.req.valid("param");

  const worksRepository = c.get("container").repositories.works;
  const useCase = new DeleteUserWorkUseCase(worksRepository);

  const { success } = await useCase.execute({ userId: user.id, workId: id });

  if (!success) {
    return c.json(
      { success, message: "Work item not found" },
      HttpStatusCodes.NOT_FOUND,
    );
  }

  return c.json(
    { success, message: "Work item deleted" },
    HttpStatusCodes.OK,
  );
};
