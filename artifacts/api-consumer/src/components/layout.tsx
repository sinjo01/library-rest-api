import { Link, useLocation } from "wouter";
import { Terminal, Database, Users, BookOpen, AlertTriangle, FileText } from "lucide-react";
import { RequestLogDrawer } from "./request-log-drawer";

const navItems = [
  { href: "/", label: "Overview", icon: Terminal },
  { href: "/explorer", label: "API Explorer", icon: Database },
  { href: "/books", label: "Books", icon: BookOpen },
  { href: "/authors", label: "Authors", icon: Users },
  { href: "/errors", label: "Error Handling", icon: AlertTriangle },
  { href: "/docs", label: "Documentation", icon: FileText },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  return (
    <div className="flex min-h-[100dvh] w-full bg-background text-foreground">
      {/* Sidebar */}
      <aside className="w-64 border-r bg-sidebar flex-shrink-0 flex flex-col">
        <div className="h-16 flex items-center px-6 border-b border-sidebar-border">
          <Terminal className="h-6 w-6 text-primary mr-3" />
          <span className="font-bold text-lg tracking-tight">API Consumer</span>
        </div>
        
        <nav className="p-4 space-y-1 flex-1">
          <div className="text-xs font-semibold text-sidebar-foreground/50 uppercase tracking-wider mb-4 mt-2 px-2">
            Navigation
          </div>
          {navItems.map((item) => (
            <Link key={item.href} href={item.href}>
              <div
                className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors cursor-pointer text-sm font-medium ${
                  location === item.href
                    ? "bg-primary/10 text-primary"
                    : "text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent"
                }`}
              >
                <item.icon className={`h-4 w-4 ${location === item.href ? "text-primary" : ""}`} />
                {item.label}
              </div>
            </Link>
          ))}
        </nav>
        
        <div className="p-4 border-t border-sidebar-border">
          <div className="flex items-center gap-2 px-3 py-2 text-xs text-muted-foreground">
            <div className="h-2 w-2 rounded-full bg-green-500" />
            System Online
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        <div className="flex-1 overflow-auto">
          {children}
        </div>
        <RequestLogDrawer />
      </main>
    </div>
  );
}
