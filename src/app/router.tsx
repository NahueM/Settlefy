import { Route, Routes } from "react-router-dom";

import { DashboardLayout } from "./layouts/DashboardLayout";
import { DashboardPage } from "../modules/dashboard";

export const appRoutes = [
  { path: "/", label: "Dashboard", element: <DashboardPage /> },
  { path: "/clients", label: "Clients", element: <PlaceholderPage title="Clients" /> },
  { path: "/work-logs", label: "Work logs", element: <PlaceholderPage title="Work logs" /> },
  { path: "/billing-periods", label: "Billing periods", element: <PlaceholderPage title="Billing periods" /> },
  { path: "/invoices", label: "Invoices", element: <PlaceholderPage title="Invoices" /> },
  { path: "/settings", label: "Settings", element: <PlaceholderPage title="Settings" /> },
] as const;

export function AppRouter() {
  return (
    <DashboardLayout routes={appRoutes}>
      <Routes>
        {appRoutes.map((route) => (
          <Route element={route.element} key={route.path} path={route.path} />
        ))}
      </Routes>
    </DashboardLayout>
  );
}

interface PlaceholderPageProps {
  readonly title: string;
}

function PlaceholderPage({ title }: PlaceholderPageProps) {
  return (
    <section className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-sm">
      <p className="text-sm font-medium text-neutral-500">Coming next</p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight">{title}</h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-neutral-600">
        This route is reserved for the local-first MVP workflow. The current PR slice keeps the dashboard shell wired without expanding persistence UI scope.
      </p>
    </section>
  );
}
