import { Link } from "react-router";

import type { Route } from "./+types/not-found";

export function meta({}: Route.MetaArgs) {
  return [{ title: "Page Not Found" }];
}

export default function NotFoundPage() {
  return (
    <div className="container">
      <h1>404 — Page Not Found</h1>
      <p>The page you're looking for doesn't exist.</p>
      <Link to="/" className="btn btn--accent">
        Go home
      </Link>
    </div>
  );
}
