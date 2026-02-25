import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { BookOpen, LogOut, Menu, UserCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";

const baseLinks = [
  { to: "/", label: "Home" },
  { to: "/courses", label: "Courses" },
];

export function AppHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const links = isAuthenticated
    ? [...baseLinks, { to: "/dashboard", label: "Dashboard" }]
    : baseLinks;

  const handleLogout = () => {
    logout();
    navigate("/");
    setMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4 md:px-6">
        <Link to="/" className="inline-flex items-center gap-2">
          <div className="rounded-lg bg-primary/95 p-2 text-primary-foreground shadow-soft">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <p className="font-heading text-lg font-semibold tracking-tight">CourseNest</p>
            <p className="text-xs text-muted-foreground">Learn. Build. Launch.</p>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                cn(
                  "rounded-md px-3 py-2 text-sm font-medium transition",
                  isActive ? "bg-secondary text-secondary-foreground" : "hover:bg-muted",
                )
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {isAuthenticated && user ? (
            <>
              <div className="flex items-center gap-2 rounded-full border border-border/80 bg-card px-3 py-1.5">
                <UserCircle2 className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">{user.name}</span>
                <Badge variant="outline">{user.role.toLowerCase()}</Badge>
              </div>
              <Button variant="outline" size="sm" onClick={handleLogout}>
                <LogOut className="h-4 w-4" />
                Logout
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" asChild>
                <Link to="/login">Login</Link>
              </Button>
              <Button asChild>
                <Link to="/signup">Create account</Link>
              </Button>
            </>
          )}
        </div>

        <Dialog open={menuOpen} onOpenChange={setMenuOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" size="icon" className="md:hidden" aria-label="Open menu">
              <Menu className="h-5 w-5" />
            </Button>
          </DialogTrigger>
          <DialogContent className="w-[92vw] max-w-sm">
            <DialogHeader>
              <DialogTitle>Navigation</DialogTitle>
              <DialogDescription>Jump between key pages.</DialogDescription>
            </DialogHeader>

            <div className="grid gap-2">
              {links.map((link) => (
                <Button
                  key={link.to}
                  variant="outline"
                  className="justify-start"
                  asChild
                  onClick={() => setMenuOpen(false)}
                >
                  <Link to={link.to}>{link.label}</Link>
                </Button>
              ))}
            </div>

            <div className="mt-2 border-t border-border pt-4">
              {isAuthenticated && user ? (
                <div className="grid gap-3">
                  <div className="rounded-lg bg-muted/60 p-3 text-sm">
                    <p className="font-semibold">{user.name}</p>
                    <p className="text-muted-foreground">{user.email}</p>
                    <p className="mt-1 text-xs uppercase tracking-wide text-muted-foreground">
                      {user.role}
                    </p>
                  </div>
                  <Button variant="outline" onClick={handleLogout}>
                    <LogOut className="h-4 w-4" />
                    Logout
                  </Button>
                </div>
              ) : (
                <div className="grid gap-2">
                  <Button variant="outline" asChild onClick={() => setMenuOpen(false)}>
                    <Link to="/login">Login</Link>
                  </Button>
                  <Button asChild onClick={() => setMenuOpen(false)}>
                    <Link to="/signup">Create account</Link>
                  </Button>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </header>
  );
}
