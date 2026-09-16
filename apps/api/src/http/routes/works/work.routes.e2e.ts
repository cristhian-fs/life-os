import app from "@/app";
import { TestDataSource } from "@/db/data-source.e2e";
import { describe, beforeAll, afterAll, beforeEach, expect, it } from "vitest";
import type { TestHelpers } from "better-auth/plugins";
import { auth } from "@/lib/auth";
import { Work, WorkType } from "@/db/entities/work.entity";
import { BookDetail } from "@/db/entities/book-detail.entity";
import { makeWork } from "@/test/factories";

describe("[E2E] Works Routes", () => {
  let test: TestHelpers;

  beforeAll(async () => {
    await TestDataSource.initialize();
    const ctx = await auth.$context;
    test = ctx.test;
  });

  beforeEach(async () => {
    // TRUNCATE (unlike DELETE) refuses tables with incoming FKs unless
    // truncated together, so clear every work table + user in one CASCADE statement.
    await TestDataSource.query(
      `TRUNCATE TABLE "book_detail", "movie_detail", "course_detail", "article_detail", "work", "user" CASCADE`,
    );
  });

  afterAll(async () => {
    await TestDataSource.destroy();
  });

  it("should list an empty list for the user with no works added", async () => {
    const user = test.createUser({ email: "test@example.com" });
    await test.saveUser(user);

    const headers = await test.getAuthHeaders({ userId: user.id });

    const res = await app.request("/api/works", { headers });
    const works = await res.json();

    expect(works).toEqual([]);
  });

  it("should list the user's works with their detail relation loaded", async () => {
    const user = test.createUser({ email: "test@example.com" });
    await test.saveUser(user);

    const headers = await test.getAuthHeaders({ userId: user.id });

    const work = await TestDataSource.getRepository(Work).save(
      TestDataSource.getRepository(Work).create(
        makeWork({ user_id: user.id, type: WorkType.BOOK, title: "The Hobbit" }),
      ),
    );
    await TestDataSource.getRepository(BookDetail).save(
      TestDataSource.getRepository(BookDetail).create({
        work_id: work.id,
        isbn: "9780618968633",
      }),
    );

    const res = await app.request("/api/works", { headers });
    const works = await res.json();

    expect(works).toHaveLength(1);
    expect(works[0]).toEqual(
      expect.objectContaining({
        id: work.id,
        title: "The Hobbit",
        detail: expect.objectContaining({ isbn: "9780618968633" }),
      }),
    );

    await test.deleteUser(user.id);
  });

  it("should not list works belonging to another user", async () => {
    const owner = test.createUser({ email: "owner@example.com" });
    await test.saveUser(owner);
    const other = test.createUser({ email: "other@example.com" });
    await test.saveUser(other);

    await TestDataSource.getRepository(Work).save(
      TestDataSource.getRepository(Work).create(makeWork({ user_id: owner.id })),
    );

    const headers = await test.getAuthHeaders({ userId: other.id });

    const res = await app.request("/api/works", { headers });
    const works = await res.json();

    expect(works).toEqual([]);

    await test.deleteUser(owner.id);
    await test.deleteUser(other.id);
  });

  it("should create a work item on POST", async () => {
    const user = test.createUser({ email: "test@example.com" });
    await test.saveUser(user);

    const headers = await test.getAuthHeaders({ userId: user.id });
    headers.set("Content-Type", "application/json");

    const res = await app.request("/api/works", {
      method: "POST",
      headers,
      body: JSON.stringify({
        type: "book",
        title: "The Hobbit",
        creator: "J.R.R. Tolkien",
        status: "to_consume",
        image_url: "https://example.com/covers/the-hobbit.png",
        detail: { isbn: "9780618968633", pages: 310 },
      }),
    });
    const work = await res.json();

    expect(res.status).toBe(200);
    expect(work).toEqual(
      expect.objectContaining({
        user_id: user.id,
        type: "book",
        title: "The Hobbit",
        image_url: "https://example.com/covers/the-hobbit.png",
        detail: expect.objectContaining({ isbn: "9780618968633", pages: 310 }),
      }),
    );

    await test.deleteUser(user.id);
  });

  it("should return the updated work item after a PATCH request", async () => {
    const user = test.createUser({ email: "test@example.com" });
    await test.saveUser(user);

    const headers = await test.getAuthHeaders({ userId: user.id });

    const work = await TestDataSource.getRepository(Work).save(
      TestDataSource.getRepository(Work).create(
        makeWork({ user_id: user.id, type: WorkType.BOOK }),
      ),
    );

    headers.set("Content-Type", "application/json");
    const res = await app.request(`/api/works/${work.id}`, {
      method: "PATCH",
      headers,
      body: JSON.stringify({
        title: "Updated title",
        status: "completed",
        rating: 5,
        image_url: "https://example.com/covers/updated-cover.png",
      }),
    });
    const updated = await res.json();

    expect(res.status).toBe(200);
    expect(updated).toEqual(
      expect.objectContaining({
        id: work.id,
        title: "Updated title",
        status: "completed",
        rating: 5,
        type: "book",
        image_url: "https://example.com/covers/updated-cover.png",
      }),
    );

    await test.deleteUser(user.id);
  });

  it("should not change a work item's type on PATCH", async () => {
    const user = test.createUser({ email: "test@example.com" });
    await test.saveUser(user);

    const headers = await test.getAuthHeaders({ userId: user.id });

    const work = await TestDataSource.getRepository(Work).save(
      TestDataSource.getRepository(Work).create(
        makeWork({ user_id: user.id, type: WorkType.BOOK }),
      ),
    );

    headers.set("Content-Type", "application/json");
    // "type" isn't in UpdateWorkSchema, so it's silently ignored rather than applied.
    const res = await app.request(`/api/works/${work.id}`, {
      method: "PATCH",
      headers,
      body: JSON.stringify({ title: "New title", type: "movie" }),
    });
    const updated = await res.json();

    expect(res.status).toBe(200);
    expect(updated.type).toBe("book");

    await test.deleteUser(user.id);
  });

  it("should return 404 patching a work item that does not exist", async () => {
    const user = test.createUser({ email: "test@example.com" });
    await test.saveUser(user);

    const headers = await test.getAuthHeaders({ userId: user.id });
    headers.set("Content-Type", "application/json");

    const res = await app.request(
      "/api/works/00000000-0000-0000-0000-000000000000",
      {
        method: "PATCH",
        headers,
        body: JSON.stringify({ title: "Anything" }),
      },
    );
    const body = await res.json();

    expect(res.status).toBe(404);
    expect(body).toEqual(
      expect.objectContaining({ message: "Work item not found" }),
    );

    await test.deleteUser(user.id);
  });

  it("should delete a work item on DELETE", async () => {
    const user = test.createUser({ email: "test@example.com" });
    await test.saveUser(user);

    const headers = await test.getAuthHeaders({ userId: user.id });

    const work = await TestDataSource.getRepository(Work).save(
      TestDataSource.getRepository(Work).create(makeWork({ user_id: user.id })),
    );

    const res = await app.request(`/api/works/${work.id}`, {
      method: "DELETE",
      headers,
    });
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body).toEqual(
      expect.objectContaining({ success: true, message: "Work item deleted" }),
    );

    const stored = await TestDataSource.getRepository(Work).findOneBy({
      id: work.id,
    });
    expect(stored).toBeNull();

    await test.deleteUser(user.id);
  });

  it("should return 404 deleting a work item that does not exist", async () => {
    const user = test.createUser({ email: "test@example.com" });
    await test.saveUser(user);

    const headers = await test.getAuthHeaders({ userId: user.id });

    const res = await app.request(
      "/api/works/00000000-0000-0000-0000-000000000000",
      { method: "DELETE", headers },
    );
    const body = await res.json();

    expect(res.status).toBe(404);
    expect(body).toEqual(
      expect.objectContaining({ success: false, message: "Work item not found" }),
    );

    await test.deleteUser(user.id);
  });

  it("should not delete a work item that belongs to another user", async () => {
    const owner = test.createUser({ email: "owner@example.com" });
    await test.saveUser(owner);
    const other = test.createUser({ email: "other@example.com" });
    await test.saveUser(other);

    const work = await TestDataSource.getRepository(Work).save(
      TestDataSource.getRepository(Work).create(makeWork({ user_id: owner.id })),
    );

    const headers = await test.getAuthHeaders({ userId: other.id });

    const res = await app.request(`/api/works/${work.id}`, {
      method: "DELETE",
      headers,
    });

    expect(res.status).toBe(404);

    const stored = await TestDataSource.getRepository(Work).findOneBy({
      id: work.id,
    });
    expect(stored).not.toBeNull();

    await test.deleteUser(owner.id);
    await test.deleteUser(other.id);
  });

  // The container-level rollback is covered in lib/transaction.e2e.ts; this
  // asserts the wiring is real end to end — that the POST handler actually
  // runs inside the transaction, so a failure partway through leaves no
  // orphan work behind for the list endpoint to trip over.
  it("should not leave an orphan work when the detail write fails", async () => {
    const user = test.createUser({ email: "orphan@example.com" });
    await test.saveUser(user);

    // getAuthHeaders returns a Headers instance: spreading it into an object
    // literal silently drops the session cookie, so set content-type on it.
    const headers = await test.getAuthHeaders({ userId: user.id });
    headers.set("content-type", "application/json");

    // Force the second write to fail at the database level: book_detail.pages
    // is an int column, so a value past int4 range aborts the detail INSERT
    // after the work INSERT has already happened.
    const res = await app.request("/api/works", {
      method: "POST",
      headers,
      body: JSON.stringify({
        type: "book",
        title: "Orphan Check",
        creator: "Author",
        status: "completed",
        detail: { isbn: "1", pages: 2147483648, publisher: "P" },
      }),
    });

    // Specifically a server error from the failed detail INSERT, not a 401:
    // an auth failure would never reach the transaction and would make this
    // test pass without proving anything.
    expect(res.status).toBe(500);

    // The work row must not have survived its own failed creation.
    const works = await TestDataSource.getRepository(Work).findBy({
      title: "Orphan Check",
    });
    expect(works).toEqual([]);

    await test.deleteUser(user.id);
  });

  // Same guarantee for the update path: the work row and its detail row must
  // move together, so a failed detail write must not leave the work's own
  // columns updated.
  it("should not apply a partial update when the detail write fails", async () => {
    const user = test.createUser({ email: "partial@example.com" });
    await test.saveUser(user);

    const headers = await test.getAuthHeaders({ userId: user.id });
    headers.set("content-type", "application/json");

    const created = await app.request("/api/works", {
      method: "POST",
      headers,
      body: JSON.stringify({
        type: "book",
        title: "Original Title",
        creator: "Author",
        status: "completed",
        detail: { isbn: "1", pages: 10, publisher: "P" },
      }),
    });
    expect(created.status).toBe(200);
    const { id } = await created.json();

    const res = await app.request(`/api/works/${id}`, {
      method: "PATCH",
      headers,
      body: JSON.stringify({
        title: "Changed Title",
        detail: { pages: 2147483648 },
      }),
    });

    expect(res.status).toBe(500);

    // The title change must have rolled back with the failed detail write.
    const stored = await TestDataSource.getRepository(Work).findOneBy({ id });
    expect(stored?.title).toBe("Original Title");

    await test.deleteUser(user.id);
  });
});
