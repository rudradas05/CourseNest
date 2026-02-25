import { Link } from "react-router-dom";
import { Compass } from "lucide-react";
import { Button } from "@/components/ui/button";

export function NotFoundPage() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center justify-center gap-4 py-20 text-center">
      <div className="rounded-full bg-secondary p-4 text-secondary-foreground">
        <Compass className="h-8 w-8" />
      </div>
      <h1 className="font-heading text-3xl font-bold">Page not found</h1>
      <p className="text-muted-foreground">The page you requested does not exist.</p>
      <Button asChild>
        <Link to="/">Back home</Link>
      </Button>
    </div>
  );
}
