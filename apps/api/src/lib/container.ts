import type { DataSource, EntityManager } from "typeorm";
import { TypeORMArticleDetailRepository } from "@/repositories/typeorm/typeorm-article-detail-repository";
import { TypeORMBookDetailRepository } from "@/repositories/typeorm/typeorm-book-detail-repository";
import { TypeORMCourseDetailRepository } from "@/repositories/typeorm/typeorm-course-detail-repository";
import { TypeORMEntryRepository } from "@/repositories/typeorm/typeorm-entry-repository";
import { TypeORMHabitRepository } from "@/repositories/typeorm/typeorm-habit-repository";
import { TypeORMMovieDetailRepository } from "@/repositories/typeorm/typeorm-movie-detail-repository";
import { TypeORMPurchaseWishlistRepository } from "@/repositories/typeorm/typeorm-purchase-wishlist-repository";
import { TypeORMTopicRepository } from "@/repositories/typeorm/typeorm-topic-repository";
import { TypeORMVideoDetailRepository } from "@/repositories/typeorm/typeorm-video-detail-repository";
import { TypeORMWorkAnalyticsRepository } from "@/repositories/typeorm/typeorm-work-analytics-repository";
import { TypeORMWorkRepository } from "@/repositories/typeorm/typeorm-work-repository";
import type { EntryRepository } from "@/repositories/entry-repository";
import type { HabitRepository } from "@/repositories/habit-repository";
import type { PurchaseWishlistRepository } from "@/repositories/purchase-wishlist-repository";
import type { TopicRepository } from "@/repositories/topic-repository";
import type { WorkAnalyticsRepository } from "@/repositories/work-analytics-repository";
import type { WorkDetailRepositories } from "@/repositories/work-detail-repositories";
import type { WorkRepository } from "@/repositories/work-repository";

/**
 * The repositories a handler (or use case) can reach, all bound to the same
 * EntityManager. Inside `runInTransaction` that manager is the transactional
 * one, so a container obtained there gives repositories that enlist in the
 * transaction automatically.
 */
export interface Repositories {
  habits: HabitRepository;
  entries: EntryRepository;
  works: WorkRepository;
  workAnalytics: WorkAnalyticsRepository;
  workDetails: WorkDetailRepositories;
  purchaseWishlist: PurchaseWishlistRepository;
  topics: TopicRepository;
}

export function createRepositories(manager: EntityManager): Repositories {
  return {
    habits: new TypeORMHabitRepository(manager),
    entries: new TypeORMEntryRepository(manager),
    works: new TypeORMWorkRepository(manager),
    workAnalytics: new TypeORMWorkAnalyticsRepository(manager),
    workDetails: {
      book: new TypeORMBookDetailRepository(manager),
      movie: new TypeORMMovieDetailRepository(manager),
      article: new TypeORMArticleDetailRepository(manager),
      course: new TypeORMCourseDetailRepository(manager),
      video: new TypeORMVideoDetailRepository(manager),
    },
    purchaseWishlist: new TypeORMPurchaseWishlistRepository(manager),
    topics: new TypeORMTopicRepository(manager),
  };
}

/**
 * The application's composition root. Handlers receive this via
 * `c.get("container")` instead of importing concrete TypeORM classes and
 * newing them up one by one, so swapping an implementation, adding caching,
 * or wrapping work in a transaction is a change in this file only.
 */
export interface Container {
  readonly repositories: Repositories;
  /**
   * Runs `fn` inside a single database transaction. Every repository on the
   * container handed to `fn` shares the transactional EntityManager, so a
   * failure anywhere rolls back every write — which is what makes multi-write
   * use cases (a work plus its detail row) atomic.
   */
  runInTransaction<T>(fn: (tx: Container) => Promise<T>): Promise<T>;
}

export function createContainer(
  dataSource: DataSource,
  manager: EntityManager = dataSource.manager,
): Container {
  return {
    repositories: createRepositories(manager),
    runInTransaction<T>(fn: (tx: Container) => Promise<T>): Promise<T> {
      // Already inside a transaction: reuse it rather than opening a nested
      // one, so a use case calling another still commits or rolls back once.
      if (manager.queryRunner?.isTransactionActive) {
        return fn(createContainer(dataSource, manager));
      }

      return dataSource.transaction((txManager) =>
        fn(createContainer(dataSource, txManager)),
      );
    },
  };
}
