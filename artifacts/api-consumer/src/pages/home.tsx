import { useState, useEffect } from "react";
import { apiClient } from "@/lib/api-client";
import { BookStats, Book } from "@/lib/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Activity, Database, Users, BookOpen, Clock } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDistanceToNow } from "date-fns";

export default function Home() {
  const [health, setHealth] = useState<{ status: string; uptime: number } | null>(null);
  const [stats, setStats] = useState<BookStats | null>(null);
  const [loadingHealth, setLoadingHealth] = useState(true);
  const [loadingStats, setLoadingStats] = useState(true);

  useEffect(() => {
    async function fetchHealth() {
      try {
        const { data } = await apiClient({ method: "GET", url: "/healthz" });
        setHealth(data);
      } catch (e) {
        setHealth({ status: "error", uptime: 0 });
      } finally {
        setLoadingHealth(false);
      }
    }
    fetchHealth();

    async function fetchStats() {
      try {
        const { data } = await apiClient({ method: "GET", url: "/books/stats" });
        setStats(data);
      } catch (e) {
        setStats(null);
      } finally {
        setLoadingStats(false);
      }
    }
    fetchStats();
  }, []);

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">API Consumer Overview</h1>
        <p className="text-muted-foreground">
          This application demonstrates consuming a REST API using HTTP methods GET, POST, PUT, DELETE with full error handling.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">API Status</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loadingHealth ? (
              <Skeleton className="h-7 w-20" />
            ) : (
              <div className="flex items-center gap-2">
                <div className={`h-3 w-3 rounded-full ${health?.status === "ok" ? "bg-green-500" : "bg-red-500"}`} />
                <div className="text-2xl font-bold capitalize">{health?.status || "Unknown"}</div>
              </div>
            )}
            <p className="text-xs text-muted-foreground mt-1">GET /api/healthz</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Books</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loadingStats ? (
              <Skeleton className="h-7 w-20" />
            ) : (
              <div className="text-2xl font-bold">{stats?.totalBooks || 0}</div>
            )}
            <p className="text-xs text-muted-foreground mt-1">From /api/books/stats</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Authors</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
             {loadingStats ? (
              <Skeleton className="h-7 w-20" />
            ) : (
              <div className="text-2xl font-bold">{stats?.totalAuthors || 0}</div>
            )}
            <p className="text-xs text-muted-foreground mt-1">From /api/books/stats</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle>Genre Breakdown</CardTitle>
            <CardDescription>Distribution of books by genre</CardDescription>
          </CardHeader>
          <CardContent className="flex-1">
            {loadingStats ? (
              <div className="space-y-4">
                {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-10 w-full" />)}
              </div>
            ) : !stats || stats.genres.length === 0 ? (
              <div className="text-muted-foreground text-sm flex items-center justify-center h-full min-h-[150px]">
                No genre data available.
              </div>
            ) : (
              <div className="space-y-4">
                {stats.genres.map(g => (
                  <div key={g.genre} className="flex items-center">
                    <div className="w-32 text-sm font-medium">{g.genre}</div>
                    <div className="flex-1 h-3 bg-muted rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-primary rounded-full" 
                        style={{ width: `${Math.max(5, (g.count / stats.totalBooks) * 100)}%` }} 
                      />
                    </div>
                    <div className="w-10 text-right text-sm text-muted-foreground">{g.count}</div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle>Recently Added</CardTitle>
            <CardDescription>Latest books in the library</CardDescription>
          </CardHeader>
          <CardContent className="flex-1">
            {loadingStats ? (
              <div className="space-y-4">
                {[1, 2, 3].map(i => <Skeleton key={i} className="h-16 w-full" />)}
              </div>
            ) : !stats || stats.recentlyAdded.length === 0 ? (
               <div className="text-muted-foreground text-sm flex items-center justify-center h-full min-h-[150px]">
                No recent books available.
              </div>
            ) : (
              <div className="space-y-4">
                {stats.recentlyAdded.map(book => (
                  <div key={book.id} className="flex items-start justify-between border-b pb-4 last:border-0 last:pb-0">
                    <div className="space-y-1">
                      <p className="text-sm font-medium leading-none">{book.title}</p>
                      <p className="text-xs text-muted-foreground">By {book.authorName}</p>
                      <div className="flex items-center gap-2 pt-1">
                        <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                          {book.genre}
                        </Badge>
                      </div>
                    </div>
                    <div className="text-xs text-muted-foreground flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {formatDistanceToNow(new Date(book.createdAt), { addSuffix: true })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}