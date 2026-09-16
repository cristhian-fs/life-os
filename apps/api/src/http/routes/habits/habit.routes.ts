import { createRoute, z } from "@hono/zod-openapi";
import * as HttpStatusCodes from "stoker/http-status-codes";
import { jsonContent, jsonContentRequired } from "stoker/openapi/helpers";
import { IdUUIDParamsSchema } from "stoker/openapi/schemas";
import { NotFoundSchema } from "@/schemas/common.schema";
import {
  BestStreaksResponseSchema,
  CalendarMapResponseSchema,
  CreateHabitSchema,
  DeleteHabitResponseSchema,
  HabitProgressSummaryResponseSchema,
  HabitsResponseSchema,
  HistoryBarResponseSchema,
  ScoreHistoryQuerySchema,
  ScoreHistoryResponseSchema,
  UpdateHabitSchema,
} from "@/schemas/habits.schema";

const tags = ["Habits"];

export const create = createRoute({
  tags,
  method: "post",
  path: "/habits",
  summary: "Create a user habit",
  request: {
    body: jsonContentRequired(CreateHabitSchema, "The habit fields to create"),
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(HabitsResponseSchema, "Habit created"),
  },
});

export type CreateHabitRoute = typeof create;

export const list = createRoute({
  tags,
  method: "get",
  path: "/habits",
  summary: "List all user habits",
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      z.array(HabitsResponseSchema),
      "Tag list",
    ),
  },
});

export type ListHabitsRoute = typeof list;

export const today = createRoute({
  tags,
  method: "get",
  path: "/habits/today",
  summary: "List active habits with no entry logged today",
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      z.array(HabitsResponseSchema),
      "Active habits missing today's entry",
    ),
  },
});

export type TodayHabitsRoute = typeof today;

export const progressSummary = createRoute({
  tags,
  method: "get",
  path: "/habits/progress-summary",
  summary:
    "Current streak per active habit, plus week/month completion rate across all of them",
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      HabitProgressSummaryResponseSchema,
      "Progress summary across active habits",
    ),
  },
});

export type HabitProgressSummaryRoute = typeof progressSummary;

export const get = createRoute({
  tags,
  method: "get",
  path: "/habits/{id}",
  summary: "Get a user habit by id",
  request: {
    params: IdUUIDParamsSchema,
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(HabitsResponseSchema, "The habit"),
    [HttpStatusCodes.NOT_FOUND]: jsonContent(NotFoundSchema, "Habit not found"),
  },
});

export type GetHabitRoute = typeof get;

export const update = createRoute({
  tags,
  method: "patch",
  path: "/habits/{id}",
  summary: "Update a user habit",
  request: {
    params: IdUUIDParamsSchema,
    body: jsonContentRequired(UpdateHabitSchema, "The habit fields to update"),
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      HabitsResponseSchema,
      "The updated habit",
    ),
    [HttpStatusCodes.NOT_FOUND]: jsonContent(NotFoundSchema, "Habit not found"),
  },
});

export type UpdateHabitRoute = typeof update;

export const deleteHabit = createRoute({
  tags,
  method: "delete",
  path: "/habits/{id}",
  summary: "Delete a user habit",
  request: {
    params: IdUUIDParamsSchema,
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      DeleteHabitResponseSchema,
      "Habit deleted",
    ),
    [HttpStatusCodes.NOT_FOUND]: jsonContent(
      DeleteHabitResponseSchema,
      "Habit not found",
    ),
  },
});

export type DeleteHabitRoute = typeof deleteHabit;

export const archiveHabit = createRoute({
  tags,
  method: "patch",
  path: "/habits/{id}/archive",
  summary: "Archive a user habit",
  request: {
    params: IdUUIDParamsSchema,
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(HabitsResponseSchema, "Habit archived"),
    [HttpStatusCodes.NOT_FOUND]: jsonContent(NotFoundSchema, "Habit not found"),
  },
});

export type ArchiveHabitRoute = typeof archiveHabit;

export const bestStreaks = createRoute({
  tags,
  method: "get",
  path: "/habits/{id}/best-streaks",
  summary: "Get a habit's best streaks",
  request: {
    params: IdUUIDParamsSchema,
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      BestStreaksResponseSchema,
      "The habit's streaks, longest first",
    ),
    [HttpStatusCodes.NOT_FOUND]: jsonContent(NotFoundSchema, "Habit not found"),
  },
});

export type BestStreaksRoute = typeof bestStreaks;

export const scoreHistory = createRoute({
  tags,
  method: "get",
  path: "/habits/{id}/score-history",
  summary: "Get a habit's score history",
  request: {
    params: IdUUIDParamsSchema,
    query: ScoreHistoryQuerySchema,
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      ScoreHistoryResponseSchema,
      "The habit's score history, bucketed by period",
    ),
    [HttpStatusCodes.NOT_FOUND]: jsonContent(NotFoundSchema, "Habit not found"),
  },
});

export type ScoreHistoryRoute = typeof scoreHistory;

export const historyBar = createRoute({
  tags,
  method: "get",
  path: "/habits/{id}/history-bar",
  summary: "Get a habit's history bar graph (accomplished-day count per bucket)",
  request: {
    params: IdUUIDParamsSchema,
    query: ScoreHistoryQuerySchema,
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      HistoryBarResponseSchema,
      "The habit's accomplished-day counts, bucketed by period",
    ),
    [HttpStatusCodes.NOT_FOUND]: jsonContent(NotFoundSchema, "Habit not found"),
  },
});

export type HistoryBarRoute = typeof historyBar;

export const calendarMap = createRoute({
  tags,
  method: "get",
  path: "/habits/{id}/calendar-map",
  summary: "Get a habit's calendar map (one score per day, full lifetime)",
  request: {
    params: IdUUIDParamsSchema,
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      CalendarMapResponseSchema,
      "The habit's day-by-day scores across its full lifetime",
    ),
    [HttpStatusCodes.NOT_FOUND]: jsonContent(NotFoundSchema, "Habit not found"),
  },
});

export type CalendarMapRoute = typeof calendarMap;
