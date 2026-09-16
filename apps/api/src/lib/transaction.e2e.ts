import { describe, beforeAll, afterAll, beforeEach, expect, it } from "vitest";
import { TestDataSource } from "@/db/data-source.e2e";
import { Work, WorkStatus, WorkType } from "@/db/entities/work.entity";
import { BookDetail } from "@/db/entities/book-detail.entity";
import { createContainer } from "@/lib/container";
import { CreateWorkUseCase } from "@/use-cases/create-work";

// CreateWorkUseCase writes two rows: the work, then its detail. Without a
// transaction a failure on the second leaves an orphan work with no detail --
// a shape every read path assumes cannot exist. These tests run against the
// real database because that is the only place the rollback is real.
describe("[E2E] Work write atomicity", () => {
  beforeAll(async () => {
    await TestDataSource.initialize();
  });

  beforeEach(async () => {
    await TestDataSource.query(
      `TRUNCATE TABLE "book_detail", "movie_detail", "course_detail", "article_detail", "video_detail", "work", "user" CASCADE`,
    );
  });

  afterAll(async () => {
    await TestDataSource.destroy();
  });

  async function seedUser(id = "user_atomicity") {
    await TestDataSource.query(
      `INSERT INTO "user" ("id","name","email","emailVerified","createdAt","updatedAt")
       VALUES ($1,'Atomicity','atomicity@example.com',true,now(),now())`,
      [id],
    );
    return id;
  }

  it("commits both the work and its detail on success", async () => {
    const userId = await seedUser();
    const container = createContainer(TestDataSource);

    await container.runInTransaction(async (tx) => {
      const useCase = new CreateWorkUseCase(
        tx.repositories.works,
        tx.repositories.workDetails,
      );

      return useCase.execute({
        userId,
        payload: {
          type: WorkType.BOOK,
          title: "Atomic Book",
          creator: "Author",
          status: WorkStatus.COMPLETED,
          detail: { isbn: "123", pages: 100, publisher: "Pub" },
        },
      });
    });

    expect(await TestDataSource.getRepository(Work).count()).toBe(1);
    expect(await TestDataSource.getRepository(BookDetail).count()).toBe(1);
  });

  it("rolls the work back when writing its detail fails", async () => {
    const userId = await seedUser();
    const container = createContainer(TestDataSource);

    await expect(
      container.runInTransaction(async (tx) => {
        const work = await tx.repositories.works.create({
          user_id: userId,
          type: WorkType.BOOK,
          title: "Doomed Book",
          creator: "Author",
          status: WorkStatus.COMPLETED,
          external_url: null,
          image_url: null,
        });

        expect(work.id).toBeTruthy();

        // Stand-in for any failure between the two writes: a constraint
        // violation, a dropped connection, a bug in detail mapping.
        throw new Error("detail write failed");
      }),
    ).rejects.toThrow("detail write failed");

    // The work must not survive its own failed creation.
    expect(await TestDataSource.getRepository(Work).count()).toBe(0);
    expect(await TestDataSource.getRepository(BookDetail).count()).toBe(0);
  });

  it("leaves no work without a detail row after a failed detail insert", async () => {
    const userId = await seedUser();
    const container = createContainer(TestDataSource);

    await expect(
      container.runInTransaction(async (tx) => {
        const work = await tx.repositories.works.create({
          user_id: userId,
          type: WorkType.BOOK,
          title: "Bad Detail",
          creator: "Author",
          status: WorkStatus.COMPLETED,
          external_url: null,
          image_url: null,
        });

        // Real constraint violation: book_detail.work_id is a FK to work, so
        // pointing it at a work that does not exist aborts the statement.
        await tx.repositories.workDetails.book.create({
          work_id: "00000000-0000-0000-0000-000000000000",
        });
      }),
    ).rejects.toThrow();

    expect(await TestDataSource.getRepository(Work).count()).toBe(0);
    expect(await TestDataSource.getRepository(BookDetail).count()).toBe(0);
  });

  it("reuses the outer transaction instead of nesting", async () => {
    const userId = await seedUser();
    const container = createContainer(TestDataSource);

    await expect(
      container.runInTransaction(async (tx) => {
        await tx.repositories.works.create({
          user_id: userId,
          type: WorkType.BOOK,
          title: "Outer",
          creator: "Author",
          status: WorkStatus.COMPLETED,
          external_url: null,
          image_url: null,
        });

        // A nested call must join the outer transaction, so this inner write
        // rolls back with it rather than committing independently.
        await tx.runInTransaction(async (inner) => {
          await inner.repositories.works.create({
            user_id: userId,
            type: WorkType.MOVIE,
            title: "Inner",
            creator: "Author",
            status: WorkStatus.COMPLETED,
            external_url: null,
            image_url: null,
          });
        });

        throw new Error("outer failed");
      }),
    ).rejects.toThrow("outer failed");

    expect(await TestDataSource.getRepository(Work).count()).toBe(0);
  });
});
