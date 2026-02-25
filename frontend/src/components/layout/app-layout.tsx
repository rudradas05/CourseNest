import { Outlet } from "react-router-dom";
import { AppHeader } from "@/components/layout/app-header";

export function AppLayout() {
  return (
    <div className="min-h-screen">
      <AppHeader />
      <main className="page-shell">
        <Outlet />
      </main>
    </div>
  );
}
