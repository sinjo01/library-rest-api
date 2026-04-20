import { useState } from "react";
import {
  useListBooks,
  useCreateBook,
  useUpdateBook,
  useDeleteBook,
  useListAuthors,
  getListBooksQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Plus, Search, Pencil, Trash2, BookOpen, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { Book } from "@workspace/api-client-react";

type BookForm = {
  title: string;
  genre: string;
  isbn: string;
  publishedYear: string;
  description: string;
  authorId: string;
};

const emptyForm: BookForm = {
  title: "",
  genre: "",
  isbn: "",
  publishedYear: "",
  description: "",
  authorId: "",
};

export default function BooksPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [form, setForm] = useState<BookForm>(emptyForm);

  const { data: books, isLoading } = useListBooks(
    search ? { search } : {},
    { query: { queryKey: getListBooksQueryKey(search ? { search } : {}) } }
  );
  const { data: authors } = useListAuthors();

  const createBook = useCreateBook();
  const updateBook = useUpdateBook();
  const deleteBook = useDeleteBook();

  function openCreate() {
    setEditingBook(null);
    setForm(emptyForm);
    setShowForm(true);
  }

  function openEdit(book: Book) {
    setEditingBook(book);
    setForm({
      title: book.title,
      genre: book.genre,
      isbn: book.isbn,
      publishedYear: book.publishedYear?.toString() ?? "",
      description: book.description ?? "",
      authorId: book.authorId.toString(),
    });
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingBook(null);
    setForm(emptyForm);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const data = {
      title: form.title,
      genre: form.genre,
      isbn: form.isbn,
      publishedYear: form.publishedYear ? parseInt(form.publishedYear) : null,
      description: form.description || null,
      authorId: parseInt(form.authorId),
    };

    if (editingBook) {
      updateBook.mutate(
        { id: editingBook.id, data },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getListBooksQueryKey() });
            toast({ title: "Book updated successfully" });
            closeForm();
          },
          onError: () => toast({ title: "Failed to update book", variant: "destructive" }),
        }
      );
    } else {
      createBook.mutate(
        { data },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getListBooksQueryKey() });
            toast({ title: "Book created successfully" });
            closeForm();
          },
          onError: () => toast({ title: "Failed to create book", variant: "destructive" }),
        }
      );
    }
  }

  async function handleDelete(id: number, title: string) {
    if (!confirm(`Delete "${title}"?`)) return;
    deleteBook.mutate(
      { id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListBooksQueryKey() });
          toast({ title: "Book deleted" });
        },
        onError: () => toast({ title: "Failed to delete book", variant: "destructive" }),
      }
    );
  }

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Books</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Manage your book catalog via REST API
          </p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium hover:opacity-90 transition-opacity"
        >
          <Plus className="w-4 h-4" />
          Add Book
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          type="search"
          placeholder="Search books or authors..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-9 pr-4 py-2.5 border rounded-lg text-sm bg-card focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      {/* Books list */}
      {isLoading ? (
        <div className="text-center py-12 text-muted-foreground">Loading books...</div>
      ) : books && books.length > 0 ? (
        <div className="grid gap-3">
          {books.map((book) => (
            <div
              key={book.id}
              className="bg-card border rounded-xl p-4 flex items-start gap-4 hover:border-primary/30 transition-colors"
            >
              <div className="w-10 h-13 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                <BookOpen className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-semibold text-sm">{book.title}</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {book.authorName}
                      {book.publishedYear && ` · ${book.publishedYear}`}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="text-xs px-2 py-0.5 rounded-full bg-accent text-accent-foreground font-medium">
                      {book.genre}
                    </span>
                  </div>
                </div>
                {book.description && (
                  <p className="text-xs text-muted-foreground mt-2 line-clamp-2">{book.description}</p>
                )}
                <div className="flex items-center gap-3 mt-3">
                  <span className="text-xs text-muted-foreground font-mono">ISBN: {book.isbn}</span>
                  <div className="ml-auto flex gap-2">
                    <button
                      onClick={() => openEdit(book)}
                      className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(book.id, book.title)}
                      className="p-1.5 rounded-md hover:bg-red-50 text-muted-foreground hover:text-red-600 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 text-muted-foreground bg-card border rounded-xl">
          <BookOpen className="w-8 h-8 mx-auto mb-2 opacity-30" />
          <p className="font-medium">No books found</p>
          <p className="text-sm mt-1">Add a book to get started</p>
        </div>
      )}

      {/* Form modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-card rounded-2xl shadow-xl w-full max-w-lg">
            <div className="flex items-center justify-between px-6 py-4 border-b">
              <h2 className="font-semibold">{editingBook ? "Edit Book" : "Add New Book"}</h2>
              <button onClick={closeForm} className="p-1.5 rounded-md hover:bg-muted">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <FormField label="Title *">
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="form-input"
                  placeholder="Book title"
                />
              </FormField>
              <FormField label="Author *">
                <select
                  required
                  value={form.authorId}
                  onChange={(e) => setForm({ ...form, authorId: e.target.value })}
                  className="form-input"
                >
                  <option value="">Select an author</option>
                  {authors?.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
              </FormField>
              <div className="grid grid-cols-2 gap-4">
                <FormField label="Genre *">
                  <input
                    required
                    value={form.genre}
                    onChange={(e) => setForm({ ...form, genre: e.target.value })}
                    className="form-input"
                    placeholder="e.g. Fiction"
                  />
                </FormField>
                <FormField label="Published Year">
                  <input
                    type="number"
                    value={form.publishedYear}
                    onChange={(e) => setForm({ ...form, publishedYear: e.target.value })}
                    className="form-input"
                    placeholder="e.g. 2024"
                    min="1000"
                    max="2100"
                  />
                </FormField>
              </div>
              <FormField label="ISBN *">
                <input
                  required
                  value={form.isbn}
                  onChange={(e) => setForm({ ...form, isbn: e.target.value })}
                  className="form-input"
                  placeholder="978-0000000000"
                />
              </FormField>
              <FormField label="Description">
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="form-input min-h-[80px] resize-none"
                  placeholder="Brief description..."
                />
              </FormField>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeForm}
                  className="px-4 py-2 rounded-lg border text-sm font-medium hover:bg-muted transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity"
                >
                  {editingBook ? "Save Changes" : "Create Book"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function FormField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-medium mb-1.5">{label}</label>
      {children}
    </div>
  );
}
