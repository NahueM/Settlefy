import type { ReactNode } from "react";
import { NavLink } from "react-router-dom";

interface DashboardRouteItem {
  readonly path: string;
  readonly label: string;
}

interface DashboardLayoutProps {
  readonly children: ReactNode;
  readonly routes: readonly DashboardRouteItem[];
}

export function DashboardLayout({ children, routes }: DashboardLayoutProps) {
  return (
    <div className="min-h-dvh bg-neutral-50 text-neutral-950">
      <a
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-white focus:px-3 focus:py-2 focus:text-sm focus:shadow"
        href="#settlefy-content"
      >
        Skip to content
      </a>
      <div className="mx-auto grid min-h-dvh w-full max-w-7xl grid-cols-1 lg:grid-cols-[16rem_1fr]">
        <aside className="border-b border-neutral-200 bg-white px-4 py-4 lg:border-b-0 lg:border-r">
          <p className="text-sm font-semibold tracking-tight">Settlefy</p>
          <p className="mt-1 text-xs text-neutral-500">Single-user billing cockpit</p>
          <nav aria-label="Primary navigation" className="mt-4 flex gap-2 overflow-x-auto lg:flex-col">
            {routes.map((route) => (
              <NavLink
                className={({ isActive }) =>
                  `min-h-10 rounded-md px-3 py-2 text-sm transition-colors hover:bg-neutral-100 hover:text-neutral-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 ${
                    isActive ? "bg-neutral-950 text-white" : "text-neutral-600"
                  }`
                }
                key={route.path}
                to={route.path}
              >
                {route.label}
              </NavLink>
            ))}
          </nav>
        </aside>
        <main className="px-4 py-6 lg:px-8" id="settlefy-content">
          {children}
        </main>
      </div>
    </div>
  );
}
