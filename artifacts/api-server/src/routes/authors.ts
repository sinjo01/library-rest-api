import { Router, type IRouter } from "express";
import { eq, sql } from "drizzle-orm";
import { db, authorsTable, booksTable } from "@workspace/db";
import {
  CreateAuthorBody,
  UpdateAuthorBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/authors", async (req, res): Promise<void> => {
  req.log.info("Fetching all authors");
  const authorsWithCount = await db
    .select({
      id: authorsTable.id,
      name: authorsTable.name,
      nationality: authorsTable.nationality,
      bio: authorsTable.bio,
      createdAt: authorsTable.createdAt,
      updatedAt: authorsTable.updatedAt,
      bookCount: sql<number>`cast(count(${booksTable.id}) as int)`,
    })
    .from(authorsTable)
    .leftJoin(booksTable, eq(booksTable.authorId, authorsTable.id))
    .groupBy(authorsTable.id)
    .orderBy(authorsTable.name);

  res.json(
    authorsWithCount.map((a) => ({
      ...a,
      createdAt: a.createdAt.toISOString(),
      updatedAt: a.updatedAt.toISOString(),
    }))
  );
});

router.post("/authors", async (req, res): Promise<void> => {
  const parsed = CreateAuthorBody.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn({ error: parsed.error.message }, "Invalid author body");
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [author] = await db.insert(authorsTable).values(parsed.data).returning();

  const result = {
    ...author,
    bookCount: 0,
    createdAt: author.createdAt.toISOString(),
    updatedAt: author.updatedAt.toISOString(),
  };

  req.log.info({ id: author.id }, "Author created");
  res.status(201).json(result);
});

router.get("/authors/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid author ID" });
    return;
  }

  const [author] = await db
    .select({
      id: authorsTable.id,
      name: authorsTable.name,
      nationality: authorsTable.nationality,
      bio: authorsTable.bio,
      createdAt: authorsTable.createdAt,
      updatedAt: authorsTable.updatedAt,
      bookCount: sql<number>`cast(count(${booksTable.id}) as int)`,
    })
    .from(authorsTable)
    .leftJoin(booksTable, eq(booksTable.authorId, authorsTable.id))
    .where(eq(authorsTable.id, id))
    .groupBy(authorsTable.id);

  if (!author) {
    res.status(404).json({ error: "Author not found" });
    return;
  }

  res.json({
    ...author,
    createdAt: author.createdAt.toISOString(),
    updatedAt: author.updatedAt.toISOString(),
  });
});

router.put("/authors/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid author ID" });
    return;
  }

  const parsed = UpdateAuthorBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [updated] = await db
    .update(authorsTable)
    .set(parsed.data)
    .where(eq(authorsTable.id, id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Author not found" });
    return;
  }

  const [withCount] = await db
    .select({
      bookCount: sql<number>`cast(count(${booksTable.id}) as int)`,
    })
    .from(booksTable)
    .where(eq(booksTable.authorId, id));

  req.log.info({ id }, "Author updated");
  res.json({
    ...updated,
    bookCount: withCount?.bookCount ?? 0,
    createdAt: updated.createdAt.toISOString(),
    updatedAt: updated.updatedAt.toISOString(),
  });
});

router.delete("/authors/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid author ID" });
    return;
  }

  const [deleted] = await db
    .delete(authorsTable)
    .where(eq(authorsTable.id, id))
    .returning();

  if (!deleted) {
    res.status(404).json({ error: "Author not found" });
    return;
  }

  req.log.info({ id }, "Author deleted");
  res.sendStatus(204);
});

export default router;
