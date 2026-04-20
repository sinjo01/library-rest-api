import { Router, type IRouter } from "express";
import { eq, ilike, or, sql, desc } from "drizzle-orm";
import { db, booksTable, authorsTable } from "@workspace/db";
import { CreateBookBody, UpdateBookBody } from "@workspace/api-zod";

const router: IRouter = Router();

const bookWithAuthor = {
  id: booksTable.id,
  title: booksTable.title,
  genre: booksTable.genre,
  isbn: booksTable.isbn,
  publishedYear: booksTable.publishedYear,
  description: booksTable.description,
  authorId: booksTable.authorId,
  authorName: authorsTable.name,
  createdAt: booksTable.createdAt,
  updatedAt: booksTable.updatedAt,
};

function formatBook(book: {
  id: number;
  title: string;
  genre: string;
  isbn: string;
  publishedYear: number | null;
  description: string | null;
  authorId: number;
  authorName: string;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    ...book,
    createdAt: book.createdAt.toISOString(),
    updatedAt: book.updatedAt.toISOString(),
  };
}

router.get("/books/stats", async (req, res): Promise<void> => {
  req.log.info("Fetching book stats");

  const [totalBooks] = await db
    .select({ count: sql<number>`cast(count(*) as int)` })
    .from(booksTable);

  const [totalAuthors] = await db
    .select({ count: sql<number>`cast(count(*) as int)` })
    .from(authorsTable);

  const genres = await db
    .select({
      genre: booksTable.genre,
      count: sql<number>`cast(count(*) as int)`,
    })
    .from(booksTable)
    .groupBy(booksTable.genre)
    .orderBy(desc(sql`count(*)`));

  const recentlyAdded = await db
    .select(bookWithAuthor)
    .from(booksTable)
    .innerJoin(authorsTable, eq(booksTable.authorId, authorsTable.id))
    .orderBy(desc(booksTable.createdAt))
    .limit(5);

  res.json({
    totalBooks: totalBooks?.count ?? 0,
    totalAuthors: totalAuthors?.count ?? 0,
    genres,
    recentlyAdded: recentlyAdded.map(formatBook),
  });
});

router.get("/books", async (req, res): Promise<void> => {
  req.log.info("Fetching all books");

  const { search, genre } = req.query as { search?: string; genre?: string };

  let query = db
    .select(bookWithAuthor)
    .from(booksTable)
    .innerJoin(authorsTable, eq(booksTable.authorId, authorsTable.id))
    .$dynamic();

  if (search) {
    query = query.where(
      or(
        ilike(booksTable.title, `%${search}%`),
        ilike(authorsTable.name, `%${search}%`)
      )
    );
  } else if (genre) {
    query = query.where(ilike(booksTable.genre, `%${genre}%`));
  }

  const books = await query.orderBy(booksTable.title);

  res.json(books.map(formatBook));
});

router.post("/books", async (req, res): Promise<void> => {
  const parsed = CreateBookBody.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn({ error: parsed.error.message }, "Invalid book body");
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [author] = await db
    .select()
    .from(authorsTable)
    .where(eq(authorsTable.id, parsed.data.authorId));

  if (!author) {
    res.status(400).json({ error: "Author not found" });
    return;
  }

  const [book] = await db.insert(booksTable).values(parsed.data).returning();

  req.log.info({ id: book.id }, "Book created");
  res.status(201).json(formatBook({ ...book, authorName: author.name }));
});

router.get("/books/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid book ID" });
    return;
  }

  const [book] = await db
    .select(bookWithAuthor)
    .from(booksTable)
    .innerJoin(authorsTable, eq(booksTable.authorId, authorsTable.id))
    .where(eq(booksTable.id, id));

  if (!book) {
    res.status(404).json({ error: "Book not found" });
    return;
  }

  res.json(formatBook(book));
});

router.put("/books/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid book ID" });
    return;
  }

  const parsed = UpdateBookBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [author] = await db
    .select()
    .from(authorsTable)
    .where(eq(authorsTable.id, parsed.data.authorId));

  if (!author) {
    res.status(400).json({ error: "Author not found" });
    return;
  }

  const [updated] = await db
    .update(booksTable)
    .set(parsed.data)
    .where(eq(booksTable.id, id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Book not found" });
    return;
  }

  req.log.info({ id }, "Book updated");
  res.json(formatBook({ ...updated, authorName: author.name }));
});

router.delete("/books/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid book ID" });
    return;
  }

  const [deleted] = await db
    .delete(booksTable)
    .where(eq(booksTable.id, id))
    .returning();

  if (!deleted) {
    res.status(404).json({ error: "Book not found" });
    return;
  }

  req.log.info({ id }, "Book deleted");
  res.sendStatus(204);
});

export default router;
