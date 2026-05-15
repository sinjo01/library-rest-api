import { useState, useEffect } from "react";
import { apiClient } from "@/lib/api-client";
import { Author } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { HttpInspector } from "@/components/http-inspector";
import { Trash2, Edit, Plus, Search, Users } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function AuthorsManager() {
  const [authors, setAuthors] = useState<Author[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [lastResult, setLastResult] = useState<any>(null);
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingAuthor, setEditingAuthor] = useState<Author | null>(null);
  const [formData, setFormData] = useState({ name: "", nationality: "", bio: "" });
  
  const { toast } = useToast();

  const fetchAuthors = async () => {
    try {
      const res = await apiClient({ method: "GET", url: "/authors" });
      setAuthors(res.data || []);
      setLastResult(res);
    } catch (e: any) {
      toast({ title: "Failed to fetch authors", description: e.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAuthors();
  }, []);

  const handleOpenDialog = (author?: Author) => {
    if (author) {
      setEditingAuthor(author);
      setFormData({
        name: author.name,
        nationality: author.nationality || "",
        bio: author.bio || ""
      });
    } else {
      setEditingAuthor(null);
      setFormData({ name: "", nationality: "", bio: "" });
    }
    setIsDialogOpen(true);
  };

  const handleSave = async () => {
    try {
      let res;
      if (editingAuthor) {
        res = await apiClient({ method: "PUT", url: `/authors/${editingAuthor.id}`, body: formData });
        toast({ title: "Author updated successfully" });
      } else {
        res = await apiClient({ method: "POST", url: "/authors", body: formData });
        toast({ title: "Author created successfully" });
      }
      setLastResult(res);
      setIsDialogOpen(false);
      fetchAuthors();
    } catch (e: any) {
      toast({ title: "Save failed", description: e.message, variant: "destructive" });
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this author?")) return;
    try {
      const res = await apiClient({ method: "DELETE", url: `/authors/${id}` });
      setLastResult(res);
      toast({ title: "Author deleted" });
      fetchAuthors();
    } catch (e: any) {
      toast({ title: "Delete failed", description: e.message, variant: "destructive" });
    }
  };

  const filteredAuthors = authors.filter(a => 
    a.name.toLowerCase().includes(search.toLowerCase()) || 
    (a.nationality && a.nationality.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8 flex flex-col h-[calc(100vh-4rem)]">
      <div className="flex flex-col gap-2 flex-shrink-0">
        <h1 className="text-3xl font-bold tracking-tight">Authors Manager</h1>
        <p className="text-muted-foreground">
          Manage the authors directory. Every action captures full HTTP details.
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
                placeholder="Filter by name or nationality..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 bg-zinc-950 border-zinc-800"
              />
            </div>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => handleOpenDialog()}><Plus className="w-4 h-4 mr-2" /> Add Author</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px] border-zinc-800 bg-zinc-950">
              <DialogHeader>
                <DialogTitle>{editingAuthor ? "Edit Author" : "Add New Author"}</DialogTitle>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <label className="text-sm font-medium">Name</label>
                  <Input value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="bg-zinc-900 border-zinc-800" />
                </div>
                <div className="grid gap-2">
                  <label className="text-sm font-medium">Nationality</label>
                  <Input value={formData.nationality} onChange={e => setFormData({...formData, nationality: e.target.value})} className="bg-zinc-900 border-zinc-800" />
                </div>
                <div className="grid gap-2">
                  <label className="text-sm font-medium">Bio</label>
                  <Input value={formData.bio} onChange={e => setFormData({...formData, bio: e.target.value})} className="bg-zinc-900 border-zinc-800" />
                </div>
              </div>
              <DialogFooter>
                <Button onClick={handleSave}>{editingAuthor ? "Save Changes" : "Create Author"}</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent className="flex-1 p-0 overflow-auto">
          {loading ? (
            <div className="flex items-center justify-center h-full text-muted-foreground">Loading authors...</div>
          ) : filteredAuthors.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-muted-foreground py-12">
              <Users className="w-12 h-12 mb-4 opacity-20" />
              <p>No authors found.</p>
            </div>
          ) : (
            <Table>
              <TableHeader className="bg-zinc-900/50 sticky top-0">
                <TableRow className="border-zinc-800 hover:bg-transparent">
                  <TableHead className="w-[100px]">ID</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Nationality</TableHead>
                  <TableHead>Books</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAuthors.map(author => (
                  <TableRow key={author.id} className="border-zinc-800">
                    <TableCell className="font-mono text-xs text-muted-foreground">#{author.id}</TableCell>
                    <TableCell className="font-medium">{author.name}</TableCell>
                    <TableCell>{author.nationality || "—"}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="bg-zinc-800 text-zinc-300 font-normal">{author.bookCount} books</Badge>
                    </TableCell>
                    <TableCell className="text-right space-x-2">
                      <Button variant="ghost" size="icon" onClick={() => handleOpenDialog(author)}>
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => handleDelete(author.id)}>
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