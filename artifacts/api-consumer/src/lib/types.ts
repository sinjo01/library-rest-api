export type Book = {
  id: number;
  title: string;
  genre: string;
  isbn: string;
  publishedYear: number | null;
  description: string | null;
  authorId: number;
  authorName: string;
  createdAt: string;
  updatedAt: string;
};

export type Author = {
  id: number;
  name: string;
  nationality: string | null;
  bio: string | null;
  bookCount: number;
  createdAt: string;
  updatedAt: string;
};

export type BookStats = {
  totalBooks: number;
  totalAuthors: number;
  genres: { genre: string; count: number }[];
  recentlyAdded: Book[];
};
