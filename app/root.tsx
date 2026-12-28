import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import {
  isRouteErrorResponse,
  Link,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";
import { AuthProvider } from "~/features/auth/AuthContext";
import { queryClient } from "~/shared/api";
import { AppShell } from "~/shared/components/AppShell";
import { PageLoader } from "~/shared/components/StateViews";
import { ToastProvider } from "~/shared/components/ToastProvider";

import type { Route } from "./+types/root";
import "./app.css";

export const links: Route.LinksFunction = () => [
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  {
    rel: "preconnect",
    href: "https://fonts.gstatic.com",
    crossOrigin: "anonymous",
  },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap",
  },
];

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta
          name="description"
          content="Kora Store — Modern e-commerce shopping platform built with React, TypeScript, TanStack Query, and Axios."
        />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export function HydrateFallback() {
  return <PageLoader label="Starting Kora Store..." />;
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <AuthProvider>
          <AppShell>
            <Outlet />
          </AppShell>
        </AuthProvider>
      </ToastProvider>
      {import.meta.env.DEV && <ReactQueryDevtools initialIsOpen={false} />}
    </QueryClientProvider>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let title = "Unexpected Error";
  let details = "Something went wrong while rendering this page.";
  let stack: string | undefined;

  if (isRouteErrorResponse(error)) {
    title = error.status === 404 ? "Page not found" : `Error ${error.status}`;
    details =
      error.status === 404
        ? "The page you are looking for doesn't exist or may have moved."
        : error.statusText || details;
  } else if (import.meta.env.DEV && error instanceof Error) {
    details = error.message;
    stack = error.stack;
  }

  return (
    <main className="container main-content">
      <section className="card state-view" style={{ marginTop: "2rem" }}>
        <h1 className="state-view__title">{title}</h1>
        <p className="state-view__text">{details}</p>
        <Link to="/" className="btn btn--primary">
          Back to store
        </Link>
        {stack && (
          <pre
            style={{
              textAlign: "left",
              width: "100%",
              overflow: "auto",
              padding: "1rem",
              background: "var(--color-surface-subtle)",
              borderRadius: "var(--radius-sm)",
              fontSize: "0.75rem",
              marginTop: "1rem",
            }}
          >
            <code>{stack}</code>
          </pre>
        )}
      </section>
    </main>
  );
}
