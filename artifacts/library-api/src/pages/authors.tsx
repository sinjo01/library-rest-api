import { useState } from "react";
import {
  useListAuthors,
  useCreateAuthor,
  useUpdateAuthor,
  useDeleteAuthor,
  getListAuthorsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Trash2, Users, X, BookOpen, Globe } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { Author } from "@workspace/api-client-react";

type AuthorForm = {
  name: string;
  nationality: string;
  bio: string;
};

const emptyForm: AuthorForm = { name: "", nationality: "", bio: "" };

export default function AuthorsPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editingAuthor, setEditingAuthor] = useState<Author | null>(null);
  const [form, setForm] = useState<AuthorForm>(emptyForm);

  const { data: authors, isLoading } = useListAuthors();
  const createAuthor = useCreateAuthor();
  const updateAuthor = useUpdateAuthor();
  const deleteAuthor = useDeleteAuthor();

  function openCreate() {
    setEditingAuthor(null);
    setForm(emptyForm);
    setShowForm(true);
  }

  function openEdit(author: Author) {
    setEditingAuthor(author);
    setForm({
      name: author.name,
      nationality: author.nationality ?? "",
      bio: author.bio ?? "",
    });
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingAuthor(null);
    setForm(emptyForm);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const data = {
      name: form.name,
      nationality: form.nationality || null,
      bio: form.bio || null,
    };

    if (editingAuthor) {
      updateAuthor.mutate(
        { id: editingAuthor.id, data },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getListAuthorsQueryKey() });
            toast({ title: "Author updated" });
            closeForm();
          },
          onError: () => toast({ title: "Failed to update author", variant: "destructive" }),
        }
      );
    } else {
      createAuthor.mutate(
        { data },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getListAuthorsQueryKey() });
            toast({ title: "Author created" });
            closeForm();
          },
          onError: () => toast({ title: "Failed to create author", variant: "destructive" }),
        }
      );
    }
  }

  async function handleDelete(id: number, name: string) {
    if (!confirm(`Delete author "${name}"? This may fail if they have books.`)) return;
    deleteAuthor.mutate(
      { id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListAuthorsQueryKey() });
          toast({ title: "Author deleted" });
        },
        onError: () =>
          toast({ title: "Cannot delete author with books", variant: "destructive" }),
      }
    );
  }

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Authors</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Manage authors via REST API
          </p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium hover:opacity-90 transition-opacity"
        >
          <Plus className="w-4 h-4" />
          Add Author
        </button>
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-muted-foreground">Loading authors...</div>
      ) : authors && authors.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {authors.map((author) => (
            <div
              key={author.id}
              className="bg-card border rounded-xl p-5 hover:border-primary/30 transition-colors"
            >
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold text-sm">
                    {author.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")
                      .slice(0, 2)
                      .toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm">{author.name}</h3>
                    {author.nationality && (
                      <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                        <Globe className="w-3 h-3" />
                        {author.nationality}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => openEdit(author)}
                    className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(author.id, author.name)}
                    className="p-1.5 rounded-md hover:bg-red-50 text-muted-foreground hover:text-red-600 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {author.bio && (
                <p className="text-xs text-muted-foreground line-clamp-3 mb-3">{author.bio}</p>
              )}

              <div className="flex items-center gap-1.5 text-xs text-muted-foreground border-t pt-3 mt-3">
                <BookOpen className="w-3.5 h-3.5" />
                <span>{author.bookCount} book{author.bookCount !== 1 ? "s" : ""}</span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 text-muted-foreground bg-card border rounded-xl">
          <Users className="w-8 h-8 mx-auto mb-2 opacity-30" />
          <p className="font-medium">No authors yet</p>
          <p className="text-sm mt-1">Add an author to get started</p>
        </div>
      )}

      {/* Form modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-card rounded-2xl shadow-xl w-full max-w-md">
            <div className="flex items-center justify-between px-6 py-4 border-b">
              <h2 className="font-semibold">{editingAuthor ? "Edit Author" : "Add New Author"}</h2>
              <button onClick={closeForm} className="p-1.5 rounded-md hover:bg-muted">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1.5">Name *</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="form-input"
                  placeholder="Author full name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Nationality</label>
                <input
                  value={form.nationality}
                  onChange={(e) => setForm({ ...form, nationality: e.target.value })}
                  className="form-input"
                  placeholder="e.g. British"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Bio</label>
                <textarea
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                  className="form-input min-h-[100px] resize-none"
                  placeholder="Short biography..."
                />
              </div>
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
                  {editingAuthor ? "Save Changes" : "Create Author"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
