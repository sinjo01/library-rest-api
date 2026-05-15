import { useState, useEffect } from "react";
import { apiClient } from "@/lib/api-client";
import { Book, Author } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { HttpInspector } from "@/components/http-inspector";
import { Trash2, Edit, Plus, Search, BookOpen } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function BooksManager() {
  const [books, setBooks] = useState<Book[]>([]);
  const [authors, setAuthors] = useState<Author[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [lastResult, setLastResult] = useState<any>(null);
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [formData, setFormData] = useState({ title: "", genre: "", isbn: "", authorId: "", publishedYear: "", description: "" });
  
  const { toast } = useToast();

  const fetchBooks = async () => {
    try {
      const res = await apiClient({ method: "GET", url: "/books" });
      setBooks(res.data || []);
      setLastResult(res);
    } catch (e: any) {
      toast({ title: "Failed to fetch books", description: e.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const fetchAuthors = async () => {
    try {
      const res = await apiClient({ method: "GET", url: "/authors" });
      setAuthors(res.data || []);
    } catch (e: any) {}
  };

  useEffect(() => {
    fetchBooks();
    fetchAuthors();
  }, []);

  const handleOpenDialog = (book?: Book) => {
    if (book) {
      setEditingBook(book);
      setFormData({
        title: book.title,
        genre: book.genre,
        isbn: book.isbn,
        authorId: book.authorId.toString(),
        publishedYear: book.publishedYear ? book.publishedYear.toString() : "",
        description: book.description || ""
      });
    } else {
      setEditingBook(null);
      setFormData({ title: "", genre: "", isbn: "", authorId: "", publishedYear: "", description: "" });
    }
    setIsDialogOpen(true);
  };

  const handleSave = async () => {
    const payload = {
      ...formData,
      authorId: parseInt(formData.authorId),
      publishedYear: formData.publishedYear ? parseInt(formData.publishedYear) : undefined
    };

    try {
      let res;
      if (editingBook) {
        res = await apiClient({ method: "PUT", url: `/books/${editingBook.id}`, body: payload });
        toast({ title: "Book updated successfully" });
      } else {
        res = await apiClient({ method: "POST", url: "/books", body: payload });
        toast({ title: "Book created successfully" });
      }
      setLastResult(res);
      setIsDialogOpen(false);
      fetchBooks();
    } catch (e: any) {
      toast({ title: "Save failed", description: e.message, variant: "destructive" });
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this book?")) return;
    try {
      const res = await apiClient({ method: "DELETE", url: `/books/${id}` });
      setLastResult(res);
      toast({ title: "Book deleted" });
      fetchBooks();
    } catch (e: any) {
      toast({ title: "Delete failed", description: e.message, variant: "destructive" });
    }
  };

  const filteredBooks = books.filter(b => 
    b.title.toLowerCase().includes(search.toLowerCase()) || 
    b.genre.toLowerCase().includes(search.toLowerCase()) ||
    b.authorName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8 flex flex-col h-[calc(100vh-4rem)]">
      <div className="flex flex-col gap-2 flex-shrink-0">
        <h1 className="text-3xl font-bold tracking-tight">Books Manager</h1>
        <p className="text-muted-foreground">
          Manage the library catalog. Every action captures full HTTP details.
        </p>
      </div>

      <div className="flex-shrink-0">
        <HttpInspector result={lastResult} title="Last Request Details" defaultOpen={true} />
      </div>

      <Card className="flex flex-col flex-1 border-zinc-800 min-h-0">
        <CardHeader className="flex-shrink-0 border-b border-zinc-800 pb-4 bg-zinc-900/50 flex flex-row justify-between items-center space-y-0">
          <div className="flex items-center gap-4 w-1/3">
            <div className="relative w-full">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Filter by title, genre..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 bg-zinc-950 border-zinc-800"
              />
            </div>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => handleOpenDialog()}><Plus className="w-4 h-4 mr-2" /> Add Book</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px] border-zinc-800 bg-zinc-950">
              <DialogHeader>
                <DialogTitle>{editingBook ? "Edit Book" : "Add New Book"}</DialogTitle>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <label className="text-sm font-medium">Title</label>
                  <Input value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="bg-zinc-900 border-zinc-800" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <label className="text-sm font-medium">Genre</label>
                    <Input value={formData.genre} onChange={e => setFormData({...formData, genre: e.target.value})} className="bg-zinc-900 border-zinc-800" />
                  </div>
                  <div className="grid gap-2">
                    <label className="text-sm font-medium">ISBN</label>
                    <Input value={formData.isbn} onChange={e => setFormData({...formData, isbn: e.target.value})} className="bg-zinc-900 border-zinc-800" />
                  </div>
                </div>
                <div className="grid gap-2">
                  <label className="text-sm font-medium">Author</label>
                  <Select value={formData.authorId} onValueChange={v => setFormData({...formData, authorId: v})}>
                    <SelectTrigger className="bg-zinc-900 border-zinc-800">
                      <SelectValue placeholder="Select an author" />
                    </SelectTrigger>
                    <SelectContent className="bg-zinc-950 border-zinc-800">
                      {authors.map(a => (
                        <SelectItem key={a.id} value={a.id.toString()}>{a.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <label className="text-sm font-medium">Published Year</label>
                  <Input type="number" value={formData.publishedYear} onChange={e => setFormData({...formData, publishedYear: e.target.value})} className="bg-zinc-900 border-zinc-800" />
                </div>
                <div className="grid gap-2">
                  <label className="text-sm font-medium">Description</label>
                  <Input value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="bg-zinc-900 border-zinc-800" />
                </div>
              </div>
              <DialogFooter>
                <Button onClick={handleSave}>{editingBook ? "Save Changes" : "Create Book"}</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent className="flex-1 p-0 overflow-auto">
          {loading ? (
            <div className="flex items-center justify-center h-full text-muted-foreground">Loading books...</div>
          ) : filteredBooks.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-muted-foreground py-12">
              <BookOpen className="w-12 h-12 mb-4 opacity-20" />
              <p>No books found.</p>
            </div>
          ) : (
            <Table>
              <TableHeader className="bg-zinc-900/50 sticky top-0">
                <TableRow className="border-zinc-800 hover:bg-transparent">
                  <TableHead className="w-[100px]">ID</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Author</TableHead>
                  <TableHead>Genre</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredBooks.map(book => (
                  <TableRow key={book.id} className="border-zinc-800">
                    <TableCell className="font-mono text-xs text-muted-foreground">#{book.id}</TableCell>
                    <TableCell className="font-medium">{book.title}</TableCell>
                    <TableCell>{book.authorName}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="bg-zinc-800 text-zinc-300 hover:bg-zinc-700 font-normal">{book.genre}</Badge>
                    </TableCell>
                    <TableCell className="text-right space-x-2">
                      <Button variant="ghost" size="icon" onClick={() => handleOpenDialog(book)}>
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => handleDelete(book.id)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}