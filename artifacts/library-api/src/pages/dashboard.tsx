import { useGetBookStats, useListBooks, useListAuthors } from "@workspace/api-client-react";
import { BookOpen, Users, BarChart3, Clock, ArrowUpRight } from "lucide-react";

export default function DashboardPage() {
  const { data: stats, isLoading: statsLoading } = useGetBookStats();
  const { data: books } = useListBooks();
  const { data: authors } = useListAuthors();

  return (
    <div className="p-6 lg:p-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Book Library REST API — live data from the backend
        </p>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard
          label="Total Books"
          value={statsLoading ? "..." : (stats?.totalBooks ?? books?.length ?? 0)}
          icon={BookOpen}
          color="bg-primary/10 text-primary"
        />
        <StatCard
          label="Total Authors"
          value={statsLoading ? "..." : (stats?.totalAuthors ?? authors?.length ?? 0)}
          icon={Users}
          color="bg-purple-100 text-purple-600"
        />
        <StatCard
          label="Genres"
          value={statsLoading ? "..." : (stats?.genres?.length ?? 0)}
          icon={BarChart3}
          color="bg-amber-100 text-amber-600"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Genre breakdown */}
        {stats?.genres && stats.genres.length > 0 && (
          <div className="bg-card border rounded-xl p-5">
            <h2 className="font-semibold text-sm text-foreground mb-4 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-primary" />
              Books by Genre
            </h2>
            <div className="space-y-3">
              {stats.genres.map((g) => {
                const pct = stats.totalBooks > 0 ? Math.round((g.count / stats.totalBooks) * 100) : 0;
                return (
                  <div key={g.genre}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium">{g.genre}</span>
                      <span className="text-muted-foreground">{g.count} book{g.count !== 1 ? "s" : ""}</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary rounded-full transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Recently added */}
        {stats?.recentlyAdded && stats.recentlyAdded.length > 0 && (
          <div className="bg-card border rounded-xl p-5">
            <h2 className="font-semibold text-sm text-foreground mb-4 flex items-center gap-2">
              <Clock className="w-4 h-4 text-primary" />
              Recently Added
            </h2>
            <div className="space-y-3">
              {stats.recentlyAdded.map((book) => (
                <div key={book.id} className="flex items-start gap-3 group">
                  <div className="w-8 h-10 rounded bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <BookOpen className="w-3.5 h-3.5 text-primary" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-sm truncate">{book.title}</p>
                    <p className="text-xs text-muted-foreground">{book.authorName} · {book.genre}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* API Endpoints reference */}
      <div className="bg-card border rounded-xl p-5">
        <h2 className="font-semibold text-sm text-foreground mb-4">REST API Endpoints</h2>
        <div className="space-y-2">
          {[
            { method: "GET", path: "/api/books", desc: "List all books (with search/genre filter)" },
            { method: "POST", path: "/api/books", desc: "Create a new book" },
            { method: "GET", path: "/api/books/:id", desc: "Get a book by ID" },
            { method: "PUT", path: "/api/books/:id", desc: "Update a book (full update)" },
            { method: "DELETE", path: "/api/books/:id", desc: "Delete a book" },
            { method: "GET", path: "/api/books/stats", desc: "Library statistics" },
            { method: "GET", path: "/api/authors", desc: "List all authors" },
            { method: "POST", path: "/api/authors", desc: "Create a new author" },
            { method: "GET", path: "/api/authors/:id", desc: "Get an author by ID" },
            { method: "PUT", path: "/api/authors/:id", desc: "Update an author" },
            { method: "DELETE", path: "/api/authors/:id", desc: "Delete an author" },
          ].map(({ method, path, desc }) => (
            <div key={`${method}-${path}`} className="flex items-center gap-3 text-sm py-1.5">
              <span className={`font-mono text-xs px-2 py-0.5 rounded font-semibold min-w-[52px] text-center ${
                method === "GET" ? "bg-green-100 text-green-700" :
                method === "POST" ? "bg-blue-100 text-blue-700" :
                method === "PUT" ? "bg-amber-100 text-amber-700" :
                "bg-red-100 text-red-700"
              }`}>
                {method}
              </span>
              <code className="text-xs font-mono text-primary">{path}</code>
              <span className="text-muted-foreground text-xs hidden sm:block">{desc}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon: Icon,
  color,
}: {
  label: string;
  value: string | number;
  icon: React.ElementType;
  color: string;
}) {
  return (
    <div className="bg-card border rounded-xl p-5">
      <div className="flex items-center justify-between">
        <div className={`w-10 h-10 rounded-lg ${color} flex items-center justify-center`}>
          <Icon className="w-5 h-5" />
        </div>
        <ArrowUpRight className="w-4 h-4 text-muted-foreground" />
      </div>
      <p className="text-2xl font-bold mt-3">{value}</p>
      <p className="text-sm text-muted-foreground mt-0.5">{label}</p>
    </div>
  );
}
