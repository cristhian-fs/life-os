import * as HttpStatusCodes from "stoker/http-status-codes";
import { ensureInitialized } from "@/lib/utils";
import type { AuthedRouteHandler } from "@/lib/types";
import type {
  CreateTopicRoute,
  DeleteTopicRoute,
  GetTopicRoute,
  ListTopicsRoute,
  TopicTreeRoute,
  UpdateTopicRoute,
} from "./topic.routes";
import { GetUserTopicsUseCase } from "@/use-cases/get-user-topics";
import { GetUserTopicUseCase } from "@/use-cases/get-user-topic";
import { UpdateUserTopicUseCase } from "@/use-cases/update-user-topic";
import { DeleteUserTopicUseCase } from "@/use-cases/delete-user-topic";
import { CreateUserTopicUseCase } from "@/use-cases/create-user-topic";
import { GetUserTopicTreeUseCase } from "@/use-cases/get-user-topic-tree";
import { TypeORMTopicRepository } from "@/repositories/typeorm/typeorm-topic-repository";
import { TopicPresenter } from "@/presenters/topic-presenter";

export const create: AuthedRouteHandler<CreateTopicRoute> = async (c) => {
  const dataSource = await ensureInitialized();
  const user = c.get("user");

  const payload = c.req.valid("json");

  const topicsRepository = new TypeORMTopicRepository(dataSource);
  const useCase = new CreateUserTopicUseCase(topicsRepository);

  const { topic } = await useCase.execute({
    payload,
    userId: user.id,
  });

  return c.json(TopicPresenter.toHTTP(topic), HttpStatusCodes.OK);
};

export const list: AuthedRouteHandler<ListTopicsRoute> = async (c) => {
  const dataSource = await ensureInitialized();
  const user = c.get("user");

  const topicsRepository = new TypeORMTopicRepository(dataSource);
  const useCase = new GetUserTopicsUseCase(topicsRepository);

  const { topics } = await useCase.execute({ userId: user.id });

  return c.json(TopicPresenter.toHTTPList(topics), HttpStatusCodes.OK);
};

export const get: AuthedRouteHandler<GetTopicRoute> = async (c) => {
  const dataSource = await ensureInitialized();
  const user = c.get("user");

  const { id } = c.req.valid("param");

  const topicsRepository = new TypeORMTopicRepository(dataSource);
  const useCase = new GetUserTopicUseCase(topicsRepository);

  const result = await useCase.execute({ userId: user.id, topicId: id });

  if (!result.success) {
    return c.json({ message: "Topic not found" }, HttpStatusCodes.NOT_FOUND);
  }

  return c.json(TopicPresenter.toHTTP(result.data), HttpStatusCodes.OK);
};

export const update: AuthedRouteHandler<UpdateTopicRoute> = async (c) => {
  const dataSource = await ensureInitialized();
  const user = c.get("user");

  const { id } = c.req.valid("param");
  const payload = c.req.valid("json");

  const topicsRepository = new TypeORMTopicRepository(dataSource);
  const useCase = new UpdateUserTopicUseCase(topicsRepository);

  const { topic } = await useCase.execute({
    userId: user.id,
    topicId: id,
    payload,
  });

  if (!topic) {
    return c.json({ message: "Topic not found" }, HttpStatusCodes.NOT_FOUND);
  }

  return c.json(TopicPresenter.toHTTP(topic), HttpStatusCodes.OK);
};

export const deleteTopic: AuthedRouteHandler<DeleteTopicRoute> = async (c) => {
  const dataSource = await ensureInitialized();
  const user = c.get("user");

  const { id } = c.req.valid("param");

  const topicsRepository = new TypeORMTopicRepository(dataSource);
  const useCase = new DeleteUserTopicUseCase(topicsRepository);

  const { success } = await useCase.execute({
    userId: user.id,
    topicId: id,
  });

  if (!success) {
    return c.json(
      { success, message: "Topic not found" },
      HttpStatusCodes.NOT_FOUND,
    );
  }

  return c.json({ success, message: "Topic deleted" }, HttpStatusCodes.OK);
};

export const tree: AuthedRouteHandler<TopicTreeRoute> = async (c) => {
  const dataSource = await ensureInitialized();
  const user = c.get("user");

  const { id } = c.req.valid("param");

  const topicsRepository = new TypeORMTopicRepository(dataSource);
  const useCase = new GetUserTopicTreeUseCase(topicsRepository);

  const result = await useCase.execute({ userId: user.id, rootTopicId: id });

  if (!result.success) {
    return c.json({ message: "Topic not found" }, HttpStatusCodes.NOT_FOUND);
  }

  return c.json(TopicPresenter.toHTTPTree(result.data, id), HttpStatusCodes.OK);
};
