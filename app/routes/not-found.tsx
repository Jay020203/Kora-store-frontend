import { SearchX } from "lucide-react";
import { Link } from "react-router";

import { EmptyState } from "~/shared/components/StateViews";

import type { Route } from "./+types/not-found";

export function meta({}: Route.MetaArgs) {
  return [{ title: "Page Not Found — Kora Store" }];
}

export default function NotFoundPage() {
  return (
    <div className="container">
      <EmptyState
        icon={<SearchX size={26} />}
        title="Page not found"
        description="The page you are looking for doesn't exist or may have moved."
        action={
          <Link to="/" className="btn btn--primary">
            Back to store
          </Link>
        }
      />
    </div>
  );
}
